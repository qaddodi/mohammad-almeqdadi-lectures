#!/usr/bin/env python3
"""Look for patient identifiers printed inside the pictures of a deck.

  python3 tools/picture_ids.py DECK.pptx [DECK2.pptx ...]

Reads the words in every embedded picture, including parts cropped off the slide, which stay
in the file. Reports the slide and the kind of identifier, never the identifier itself, so the
output is safe to paste. It misses small, blurred or handwritten text: someone still looks at
every clinical picture at full size. Needs tesseract (apt-get install tesseract-ocr).
Exit code 1 if anything was found, 2 if it could not check.
"""
import collections, concurrent.futures, io, posixpath, re, shutil, subprocess, sys, zipfile
from PIL import Image

KINDS = {
    "birth date": re.compile(r"\bD\W?O\W?B\b|date of birth|\bborn:", re.I),
    "record number": re.compile(r"\bMRN\b|medical record (no|num|#)|\baccession\b|\b(patient|pt)\.? ?id\b|^\W*ID ?: ?\w*\d{4,}", re.I | re.M),
    "patient name": re.compile(r"\bpatient name\b|\bpat\w*name\b|^\W*name ?:", re.I | re.M),
    "study date": re.compile(r"\b\d{1,2}[-/](jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[-/]\d{4}\b|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)-\d{1,2}-\d{4}\b"
                             r"|\b\d{1,2}/\d{1,2}/\d{2,4}\W+\d{1,2}:\d{2}", re.I),
}


def used_on(z):
    """picture file -> slides that hold it"""
    out = collections.defaultdict(set)
    for n in z.namelist():
        m = re.fullmatch(r"ppt/(slides|notesSlides|slideLayouts|slideMasters)/_rels/(\w+?)(\d+)\.xml\.rels", n)
        if m:
            for t in re.findall(r'Target="([^"]*media/[^"]+)"', z.read(n).decode("utf8", "ignore")):
                where = f"slide file {m[3]}" if m[1] == "slides" else f"{m[2]} {m[3]}"
                out[posixpath.normpath(posixpath.join("ppt", m[1], t))].add(where)
    return out


def words(data):
    im = Image.open(io.BytesIO(data))
    im = im.convert("RGBA")
    back = Image.new("RGBA", im.size, "white")
    back.alpha_composite(im)
    im = back.convert("L")
    if max(im.size) < 1800:
        k = min(3, 1800 / max(im.size))
        im = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "PNG")
    r = subprocess.run(["tesseract", "-", "-", "--psm", "11"], input=buf.getvalue(), capture_output=True, timeout=120, env={"OMP_THREAD_LIMIT": "1", "PATH": "/usr/bin:/usr/local/bin:/opt/homebrew/bin"})
    r.check_returncode()
    return r.stdout.decode("utf8", "ignore")


def scan(path):
    """-> [(slides, kinds)], [picture files that could not be read]"""
    z = zipfile.ZipFile(path)
    where, found, skipped = used_on(z), [], []
    media = [n for n in z.namelist() if n.startswith("ppt/media/") and re.search(r"\.(png|jpe?g|gif|bmp|tiff?|emf|wmf|svg|wdp)$", n, re.I)]

    def one(n):
        try:
            text = words(z.read(n))
        except Exception:
            return n, None
        return n, [k for k, p in KINDS.items() if p.search(text)]
    with concurrent.futures.ThreadPoolExecutor(6) as ex:
        for n, kinds in ex.map(one, media):
            if kinds is None:
                skipped.append(posixpath.basename(n))
            elif kinds:
                found.append((sorted(where.get(n, {"not on any slide"})), kinds))
    return found, skipped


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    if not shutil.which("tesseract"):
        print("tesseract is not installed, so no picture was checked")
        sys.exit(2)
    bad = False
    for path in sys.argv[1:]:
        found, skipped = scan(path)
        tally = collections.Counter((s, k) for slides, kinds in found for s in slides for k in kinds)
        print(f"{posixpath.basename(path)}: " + ("nothing found" if not tally else ""))
        for (s, k), n in sorted(tally.items()):
            print(f"  {s}: {k} in {n} picture{'s' if n > 1 else ''}")
        if skipped:
            print(f"  could not read, look by eye: {', '.join(skipped)}")
        bad = bad or bool(tally)
    sys.exit(1 if bad else 0)
