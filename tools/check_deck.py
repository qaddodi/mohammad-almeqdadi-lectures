#!/usr/bin/env python3
"""Check a lecture deck against the rules in MY_STYLE.md.

  python3 tools/check_deck.py DECK.pptx [--pdf DECK.pdf] [--minutes 50] [--pubmed] [--out report.md]

FIX lines must be cleared before Mohammad sees the deck. LOOK lines need a person's eye:
they may be fine. The script never changes the deck. Exit code 1 if anything needs fixing.

It can't tell whether the medicine is right or whether a picture gives an answer away.
That is what REVIEW_CHECKLIST.md is for.
"""
import argparse, collections, hashlib, json, re, subprocess, sys, time, urllib.request, zipfile
from pptx import Presentation
from pptx.enum.shapes import PP_PLACEHOLDER

IN = 914400
PACE = 0.9  # minutes per numbered slide, from how long his talks really ran; update it after debriefs
A = "{http://schemas.openxmlformats.org/drawingml/2006/main}"
P = "{http://schemas.openxmlformats.org/presentationml/2006/main}"
R = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"

BED = re.compile(r"(?<!head of )(?<!head of the )(?<!-of-)\bbeds? ?#?\d+\b(?! ?(°|degrees|to \d))", re.I)
FIX_WORDS = [
    (BED, "bed number as a patient label"),
    (re.compile(r"\b(transfer|refer)\w* (her |him |them |the patient )?to an? (liver )?transplant cent(er|re)", re.I), "transfer to a transplant center"),
    (re.compile(r"\b(tonight|night shift|midnight|this afternoon|this morning)\b", re.I), "time of day"),
]
AI = re.compile(r"\b(delv\w+|crucial|pivotal|robust|leverag\w+|landscape|tapestry|realm|multifaceted|seamless\w*|underscor\w+|showcas\w+)\b", re.I)
HOLDER = re.compile(r"\.(png|jpe?g)\b|\bPDF needed\b|\bplaceholder\b|\bTBD\b|\bdossier ref\b|\bsee paper\b", re.I)
RESULT_TITLE = re.compile(r"\b(works?|replaced|improves?|reduces?|prevents?|beats?|fails?|better than|worse than|no benefit|superior|lowers?)\b", re.I)
RESULT_LABEL = re.compile(r"\(\s*\d+ ?(of|/) ?\d+\s*\)|\d+(\.\d+)? ?%")
DASHES = {"solid", "dot", "dash", "lgDash", "dashDot", "lgDashDot", "lgDashDotDot", "sysDash", "sysDot", "sysDashDot", "sysDashDotDot"}


def flat(shapes):
    for x in shapes:
        yield x
        if x.shape_type == 6:
            yield from flat(x.shapes)


def text_of(x):
    if x.has_text_frame:
        return x.text_frame.text
    if getattr(x, "has_table", False) and x.has_table:
        return "\n".join(c.text for r in x.table.rows for c in r.cells)
    return ""


def box(x):
    if None in (x.left, x.top, x.width, x.height):
        return None
    h = sum(r.height for r in x.table.rows) if getattr(x, "has_table", False) and x.has_table else x.height
    return x.left / IN, x.top / IN, x.width / IN, h / IN


def text_box(x):
    """Rough area the words cover, not the whole text box."""
    b = box(x)
    if not b or not x.text_frame.text.strip():
        return None
    lines_h = 0
    for p in x.text_frame.paragraphs:
        size = max([r.font.size.pt for r in p.runs if r.font.size] or [18])
        n = max(1, -(-len("".join(r.text for r in p.runs)) * size * 0.5 / 72 // max(b[2] - 0.1, 0.3)))
        lines_h += n * size * 1.2 / 72
    h = min(lines_h, b[3]) if b[3] > 0.05 else lines_h
    body = x._element.find(f".//{A}bodyPr")
    anchor = body.get("anchor", "t") if body is not None else "t"
    y = b[1] if anchor == "t" else b[1] + (b[3] - h) / (2 if anchor == "ctr" else 1)
    return b[0], y, b[2], h


def text_lines(x):
    """One rectangle per paragraph, only as wide as its words. text_box() uses the full
    width of the box, which puts short left-aligned lines on top of a table beside them."""
    whole = text_box(x)
    if not whole:
        return []
    out, y = [], whole[1]
    for p in x.text_frame.paragraphs:
        size = max([r.font.size.pt for r in p.runs if r.font.size] or [18])
        text = "".join(r.text for r in p.runs)
        want = max((len(line) for line in text.split("\v")), default=0) * size * 0.55 / 72 + 0.1
        n = max(1, -(-len(text) * size * 0.5 / 72 // max(whole[2] - 0.1, 0.3)))
        h = n * size * 1.2 / 72
        w = min(want, whole[2])
        pPr = p._p.find(f"{A}pPr")
        algn = pPr.get("algn", "l") if pPr is not None else "l"
        left = whole[0] + {"ctr": (whole[2] - w) / 2, "r": whole[2] - w}.get(algn, 0)
        if text.strip():
            out.append((left, y, w, h))
        y += h
    return out


def overlap(a, b):
    w = min(a[0] + a[2], b[0] + b[2]) - max(a[0], b[0])
    h = min(a[1] + a[3], b[1] + b[3]) - max(a[1], b[1])
    return (w, h) if w > 0 and h > 0 else (0, 0)


def title_shape(s):
    """pptxgenjs titles don't use index 0, so python-pptx's own .title misses them."""
    for x in s.placeholders:
        if x.placeholder_format.type in (PP_PLACEHOLDER.TITLE, PP_PLACEHOLDER.CENTER_TITLE):
            return x
    return None


def title_of(s):
    t = title_shape(s)
    return " ".join(t.text_frame.text.split()) if t is not None and t.has_text_frame else ""


def number_of(s):
    for x in s.shapes:
        if x.has_text_frame:
            m = re.fullmatch(r"\s*(A?\d+)(?:\s*/\s*(\d+))?\s*", x.text_frame.text)
            if m and x.top is not None and x.top / IN > 6.5:
                return m.group(1)
    return None


def pages(prs):
    """[(page, slide, number)] and the reveal sets: number -> list of pages in a row."""
    rows = [(i, s, number_of(s)) for i, s in enumerate(prs.slides, 1)]
    sets, prev = [], None
    for i, s, n in rows:
        if n is not None and n == prev:
            sets[-1][1].append(i)
        else:
            sets.append((n, [i]))
        prev = n
    return rows, sets


def pic_hash(s, x):
    b = x._element.find(f".//{A}blip")
    rid = b.get(f"{R}embed") if b is not None else None
    try:
        return hashlib.md5(s.part.related_part(rid).blob).hexdigest()
    except Exception:
        return None


def chart_info(x):
    try:
        ch = x.chart
        cats = [str(c) for c in ch.plots[0].categories]
        vals = [v for pl in ch.plots for se in pl.series for v in se.values if v]
        return cats, vals
    except Exception:
        return [], []


def check(path, pdf=None, minutes=None, pubmed=False):
    prs = Presentation(path)
    W, H = prs.slide_width / IN, prs.slide_height / IN
    fix, look = collections.OrderedDict(), collections.OrderedDict()

    def add(d, kind, page, note=""):
        d.setdefault(kind, []).append((page, note))

    rows, sets = pages(prs)
    slides = {i: s for i, s, _ in rows}
    main_end = max([i for i, s, n in rows if n and not n.startswith("A")] or [len(rows)])
    question_pages = {p for _, ps in sets if len(ps) > 1 for p in ps[:-1]}

    for i, s, n in rows:
        shapes = list(flat(s.shapes))
        words = "\n".join(text_of(x) for x in shapes)
        notes = s.notes_slide.notes_text_frame.text if s.has_notes_slide and s.notes_slide.notes_text_frame else ""
        for rx, name in FIX_WORDS:
            for where, t in (("slide", words), ("notes", notes)):
                m = rx.search(t)
                if m:
                    add(fix, name, i, f'{where}: "{m.group(0)}"')
        m = AI.search(words)
        if m:
            add(look, "word he doesn't use", i, m.group(0))
        if "\u2014" in words:
            add(look, "em dash", i)
        for x in shapes:
            if x.has_text_frame and HOLDER.search(x.text_frame.text) and "http" not in x.text_frame.text:
                add(fix, "placeholder left on the slide", i, x.text_frame.text.strip()[:70])
            if x.shape_type == 13:
                ln = x._element.find(f"{P}spPr/{A}ln")
                if ln is not None and ln.find(f"{A}noFill") is None and ln.find(f"{A}solidFill") is not None:
                    add(fix, "outline on a picture", i)
        xml = s._element
        if xml.find(f"{P}transition") is not None or xml.find(f".//{P}timing//{P}anim") is not None or xml.find(f".//{P}timing//{P}animEffect") is not None:
            add(fix, "PowerPoint animation or transition", i)
        # words printed over a table
        for t in (x for x in s.shapes if getattr(x, "has_table", False) and x.has_table):
            for x in s.shapes:
                if x.has_text_frame and (title_shape(s) is None or x._element is not title_shape(s)._element) and number_of(s) != x.text_frame.text.strip():
                    if box(t) and any(overlap(line, box(t))[1] > 0.12 and overlap(line, box(t))[0] > 0.3 for line in text_lines(x)):
                        add(fix, "words overlap a table", i, x.text_frame.text.strip()[:60])
        # words printed over other words, and boxes with nothing in them
        tx = [(x, text_box(x)) for x in s.shapes if x.has_text_frame and x.text_frame.text.strip()]
        tx = [(x, b) for x, b in tx if b]
        for k, (x, b) in enumerate(tx):
            for y, c in tx[k + 1:]:
                o = overlap(b, c)
                if o[1] > 0.18 and o[0] > 0.5:
                    add(look, "words may overlap other words", i, f"{x.text_frame.text.strip()[:35]!r} and {y.text_frame.text.strip()[:35]!r}")
        for x in s.shapes:
            sp = x._element.find(f"{P}spPr")
            if x.shape_type != 1 or not box(x) or sp is None or x.text_frame.text.strip():
                continue
            b = box(x)
            ln = sp.find(f"{A}ln")
            drawn = sp.find(f"{A}solidFill") is not None or (ln is not None and ln.find(f"{A}solidFill") is not None)
            if drawn and b[2] > 1 and b[3] > 0.5 and not any(
                    y is not x and box(y) and overlap(b, box(y))[0] > 0.1 and overlap(b, box(y))[1] > 0.1 for y in s.shapes):
                add(fix, "empty box", i)
        # box behind a title
        order = list(s.shapes)
        ti = title_shape(s)
        tops = [ti] if ti is not None else [x for x in order if x.has_text_frame and any(r.font.size and r.font.size.pt >= 40 for p in x.text_frame.paragraphs for r in p.runs)]
        for t in tops:
            tb = text_box(t) if t.left is not None else (0.6, 0.45, W - 1.2, 0.6)
            for x in order:
                if x._element is t._element:
                    break
                sp = x._element.find(f"{P}spPr")
                if x.shape_type == 1 and tb and sp is not None and sp.find(f"{A}solidFill") is not None and box(x):
                    o = overlap(tb, box(x))
                    if o[0] > 0.5 and o[1] > 0.2:
                        add(fix, "box behind a title", i)
        # is there something to look at
        has_fig = any(x.shape_type in (13, 3, 6) or getattr(x, "has_table", False) and x.has_table for x in shapes) \
            or any(x.shape_type in (1, 5, 9) for x in shapes) or xml.find(f".//{P}bg//{A}blip") is not None
        if not has_fig and i <= main_end and title_of(s).lower() not in ("objectives", "summary", "questions?"):
            add(look, "text-only slide", i, title_of(s)[:60])
        pics = [x for x in shapes if x.shape_type == 13 and box(x)]
        if len(pics) == 1 and len(shapes) > 2:
            b = box(pics[0])
            if b[2] * b[3] < 0.08 * W * H and max(b[2], b[3]) < 2.6:
                add(look, "small picture", i, f"{b[2]:.1f} x {b[3]:.1f} in")
        if len(words.split()) > 90 and i <= main_end:
            add(look, "crowded slide (over 90 words)", i, f"{len(words.split())} words")
        if not notes.strip() and 1 < i <= main_end and title_of(s) and title_of(s).lower() not in ("questions?", "objectives", "summary"):
            add(fix if n and i not in question_pages else look, "no speaker notes", i, title_of(s)[:60] if n else "")
        if any(x.shape_type == 3 for x in shapes) and not re.search(r"PMID|doi|\b(19|20)\d\d\b", words):
            add(look, "chart with no source line", i)
        if i in question_pages:
            for x in shapes:
                if x.shape_type == 3:
                    cats, vals = chart_info(x)
                    if any(RESULT_LABEL.search(c) for c in cats):
                        add(fix, "chart label gives a result on a question slide", i, "; ".join(cats)[:80])
                    if vals:
                        add(look, "question slide shows chart values", i)
            if RESULT_TITLE.search(title_of(s)) and "?" not in title_of(s):
                add(look, "title may give the answer away", i, title_of(s))
            if xml.find(f".//{A}highlight") is not None:
                add(look, "yellow highlight on a question slide", i)
        elif n is None and i > 1 and i <= main_end:
            add(look, "no slide number", i)

    # nothing but the answer should change between steps
    for n, ps in sets:
        for a, b in zip(ps, ps[1:]):
            A_, B_ = slides[a], slides[b]
            if title_of(A_) != title_of(B_):
                continue
            ta = [x for x in A_.shapes if getattr(x, "has_table", False) and x.has_table]
            tb = [x for x in B_.shapes if getattr(x, "has_table", False) and x.has_table]
            if len(ta) == len(tb):
                for x, y in zip(ta, tb):
                    cx, cy = [c.width for c in x.table.columns], [c.width for c in y.table.columns]
                    if len(cx) != len(cy) or max(abs(p - q) for p, q in zip(cx, cy)) > 0.05 * IN or max(abs(p - q) for p, q in zip(box(x)[:2], box(y)[:2])) > 0.05:
                        add(fix, "table moves or resizes at the reveal", b, f"from page {a}")
            pa = {pic_hash(A_, x): box(x) for x in A_.shapes if x.shape_type == 13}
            for y in B_.shapes:
                if y.shape_type == 13 and pa.get(pic_hash(B_, y)) and box(y):
                    if max(abs(p - q) for p, q in zip(pa[pic_hash(B_, y)], box(y))) > 0.05:
                        add(look, "picture moves or resizes at the reveal", b, f"from page {a}")

    # things PowerPoint can't read
    with zipfile.ZipFile(path) as z:
        for name in z.namelist():
            if name.endswith(".xml"):
                bad = {d for d in re.findall(r'<a:prstDash val="([^"]*)"', z.read(name).decode("utf-8", "ignore")) if d not in DASHES}
                if bad:
                    add(fix, "PowerPoint may ask to repair this file", 0, f"{name}: line style {bad}")

    pairs = sum(1 for n, ps in sets if n and not n.startswith("A") and len(ps) > 1)
    plain = sum(1 for n, ps in sets if n and not n.startswith("A") and len(ps) == 1)
    est = PACE * (pairs + plain)
    info = [f"{len(rows)} pages, {pairs + plain} numbered slides: {pairs} question-and-answer sets and {plain} single slides.",
            f"Estimated time: about {est:.0f} minutes ({PACE} per numbered slide, his pace in past talks), before questions at the end."]
    if minutes:
        if est > 1.1 * minutes:
            add(fix, "too long for the slot", 0, f"about {est:.0f} minutes for {minutes}")
    else:
        info.append("No speaking time was given, so length wasn't checked. Add --minutes.")
    if pdf:
        out = subprocess.run(["pdfinfo", pdf], capture_output=True, text=True).stdout
        m = re.search(r"Pages:\s+(\d+)", out)
        if m and int(m.group(1)) != len(rows):
            add(fix, "PDF doesn't match the deck", 0, f"PDF has {m.group(1)} pages, deck has {len(rows)}")
        elif m:
            txt = subprocess.run(["pdftotext", "-layout", pdf, "-"], capture_output=True, text=True).stdout.split("\f")
            old = []
            for i, s, n in rows:
                want = set(re.findall(r"[A-Za-z]{4,}", "\n".join(text_of(x) for x in flat(s.shapes))))
                have = set(re.findall(r"[A-Za-z]{4,}", txt[i - 1]))
                if len(want) >= 3 and len(want - have) > max(2, 0.35 * len(want)):
                    old.append(i)
            for i in old:
                add(fix, "PDF is older than the deck", i)
        fonts = subprocess.run(["pdffonts", pdf], capture_output=True, text=True).stdout
        if "DejaVuSerif" in fonts and not re.search("Gelasio|Georgia", fonts):
            add(look, "PDF made without Georgia", 0, "it used a wider substitute; run tools/setup_fonts.sh and render again")
    if pubmed:
        for page, note, hard in pmids(prs):
            add(fix if hard else look, "PMID doesn't match PubMed" if hard else "PMID to check by eye", page, note)
    return info, fix, look


def pmids(prs):
    """Look up every PMID on the slides and compare the citation printed before it with PubMed."""
    seen = collections.OrderedDict()
    for i, s in enumerate(prs.slides, 1):
        for x in flat(s.shapes):
            t, last = text_of(x), 0
            for m in re.finditer(r"PMIDs?:?\s*(\d{6,9})", t):
                start = max(last, t.rfind("\n", 0, m.start()), m.start() - 300)
                ctx = t[start:m.start()].strip(" ;,.[]()\n")
                seen.setdefault(m.group(1), (i, ctx))
                more = re.match(r"(?:\s*[/,]\s*\d{7,9}\b)+", t[m.end():])   # "PMID 111 / 222"
                for pid in re.findall(r"\d{7,9}", more.group(0)) if more else []:
                    seen.setdefault(pid, (i, ctx))
                last = m.end() + (more.end() if more else 0)
    ids, data = list(seen), {}
    for k in range(0, len(ids), 100):
        url = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&retmode=json&id=" + ",".join(ids[k:k + 100])
        for attempt in range(4):
            try:
                data.update(json.load(urllib.request.urlopen(url, timeout=30))["result"])
                break
            except Exception as e:
                err = e
                time.sleep(2 * (attempt + 1))
        else:
            yield 0, f"PubMed could not be reached ({err}); PMIDs were NOT checked", False
            return
    for pid, (page, ctx) in seen.items():
        d = data.get(pid, {})
        if not d or "error" in d:
            yield page, f"{pid}: no such record ({ctx[-60:]})", True
            continue
        low = ctx.lower()
        name = any(a["name"].split(",")[0].split(" ")[0].lower() in low for a in d.get("authors", [])[:1])
        vol, first = d.get("volume", ""), re.split(r"[-\u2013]", d.get("pages", ""))[0]
        place = bool(vol and first and re.search(rf"\b{re.escape(vol)}\b", ctx) and first.lower() in low)
        nums = set(re.findall(r"(?<![:\d\-\u2013])(?:18|19|20)\d\d(?![\d:(]|[-\u2013]\d)", ctx))
        years = {d.get("pubdate", "")[:4], d.get("epubdate", "")[:4]} - {""}
        year = any(abs(int(a) - int(b)) <= 1 for a in nums for b in years)
        if place or (name and (year or not nums)):
            continue
        real = f"{d.get('sortfirstauthor', '')}, {d.get('source', '')} {d.get('pubdate', '')[:4]};{vol}:{d.get('pages', '')}. {d.get('title', '')[:90]}"
        yield page, f'{pid}: slide says "{ctx[-90:]}", PubMed says {real}', bool(nums) and not year


def show(title, d, out):
    out.append(f"\n## {title}\n")
    if not d:
        out.append("None.")
    for kind, hits in d.items():
        notes = [(p, n) for p, n in hits if n]
        pp = ", ".join(str(p) for p in sorted({p for p, _ in hits if p}))
        out.append(f"- **{kind}**" + (f": page {pp}" if pp else ""))
        for p, n in notes[:40]:
            out.append(f"    - {'p' + str(p) + ': ' if p else ''}{n}".replace("\n", " "))
        if len(notes) > 40:
            out.append(f"    - and {len(notes) - 40} more")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("deck")
    ap.add_argument("--pdf")
    ap.add_argument("--minutes", type=float, help="minutes he will actually speak")
    ap.add_argument("--pubmed", action="store_true", help="look up every PMID on the slides")
    ap.add_argument("--out")
    a = ap.parse_args()
    info, fix, look = check(a.deck, a.pdf, a.minutes, a.pubmed)
    out = [f"# Check of {a.deck.split('/')[-1]}\n"] + info
    show("FIX before he sees it", fix, out)
    show("LOOK at these", look, out)
    text = "\n".join(out) + "\n"
    if a.out:
        open(a.out, "w").write(text)
    print(text)
    sys.exit(1 if fix else 0)
