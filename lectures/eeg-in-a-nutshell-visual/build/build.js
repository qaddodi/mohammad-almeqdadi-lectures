// Builds the visual edition of "EEG in a Nutshell" (same talk, richer figures) in the style of Mohammad Almeqdadi's existing decks.
// EEG tracings in img/ are drawn by eeg_draw.py (simulated, no patient data); 3D heads, brains and scalp maps by eeg_3d.py and eeg_maps.py.
const pptxgen = require("pptxgenjs");
const path = require("path");
const fs = require("fs");
const { applyTheme } = require(process.env.SKILL + "/scripts/apply_theme.js");

const OUT = process.argv[2];
const SHORT = process.env.SHORT === "1";
const COVER_IMG = process.argv[3];
const LOGO_IMG = process.argv[4];

const THEME = {
  name: "Office",
  headFontFace: "Georgia",
  bodyFontFace: "Georgia",
  colors: {
    dk1: "000000", lt1: "FFFFFF", dk2: "44546A", lt2: "E7E6E6",
    accent1: "4472C4", accent2: "ED7D31", accent3: "A5A5A5", accent4: "FFC000",
    accent5: "5B9BD5", accent6: "70AD47", hlink: "0563C1", folHlink: "954F72",
  },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5, same as the existing decks
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.author = "Mohammad Almeqdadi, MD";
pres.title = "EEG in a Nutshell";

const W = 13.333;
const RED = "C00000";
const GREY = "595959";
const HL = "FFFF00";
const TBL_FONT = "Calibri";

pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: "FFFFFF" },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.25, w: W - 1.2, h: 1.0,
      fontFace: "Georgia", fontSize: 30, color: "000000", align: "center", valign: "middle" }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "SECTION",
  background: { color: "FFFFFF" },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.6, w: W - 1.6, h: 1.4,
      fontFace: "Georgia", fontSize: 44, color: "000000", align: "center", valign: "middle" }, text: "" } },
  ],
});
pres.defineSlideMaster({ title: "BLANK", background: { color: "FFFFFF" } });

// Slide numbers count ideas, not clicks: every step of a reveal shares one number, shown as "X/Y".
// Call cont() right before building a reveal step that continues the previous slide.
const NUMBERED = [];
let LOGICAL = 0, CONT = false;
const _addSlide = pres.addSlide.bind(pres);
pres.addSlide = (o) => {
  const s = _addSlide(o);
  if (!CONT) LOGICAL++;
  CONT = false;
  NUMBERED.push({ s, n: LOGICAL });
  return s;
};
function cont() { CONT = true; }
// The closing "Questions?" slide is the last counted slide; the appendix after it is A1, A2, ...
let MAIN_END = null;
function endMain() { MAIN_END = LOGICAL; }
function addSlideNumbers() {
  const total = MAIN_END || LOGICAL;
  NUMBERED.forEach(({ s, n }, i) => {
    if (i === 0) return; // not on the cover
    s.addText(n > total ? `A${n - total}` : `${n}/${total}`, { x: W - 1.3, y: 7.0, w: 0.9, h: 0.3, fontSize: 9, color: "A6A6A6", fontFace: "Georgia",
      align: "right", isTextBox: true, margin: 0, objectName: "SlideNumber" });
  });
}

let section = null;
function sec(title) { section = title; pres.addSection({ title }); }
function slide(title, opts = {}) {
  const s = pres.addSlide({ masterName: opts.master || "CONTENT", sectionTitle: section });
  if (title != null) {
    const t = typeof title === "string" ? title : title;
    s.addText(t, { placeholder: "title", bold: !!opts.bold });
  }
  return s;
}

// Paragraph builder. Items are strings or objects:
// { t, lvl, b, i, hl, red, nb (no bullet), size, color, runs:[...] }
function paras(items, base = {}) {
  const out = [];
  items.forEach((it, idx) => {
    if (typeof it === "string") it = { t: it };
    const last = idx === items.length - 1;
    const size = it.size || (it.lvl ? (base.subSize || base.size - 2) : base.size);
    const pOpts = {
      bullet: it.nb ? false : { code: "2013", indent: 18 },
      indentLevel: it.lvl || 0,
      paraSpaceBefore: it.gap != null ? it.gap : (it.lvl ? 2 : (base.gap != null ? base.gap : 8)),
      fontSize: size,
      align: it.align,
    };
    const runs = it.runs || [{ t: it.t, b: it.b, i: it.i, hl: it.hl, red: it.red, color: it.color }];
    runs.forEach((r, ri) => {
      if (typeof r === "string") r = { t: r };
      const o = ri === 0 ? { ...pOpts } : { fontSize: size };
      if (r.b || it.b) o.bold = true;
      if (r.i || it.i) o.italic = true;
      if (r.hl) o.highlight = HL;
      if (r.red) o.color = RED;
      else if (r.color) o.color = r.color;
      if (ri === runs.length - 1 && !last) o.breakLine = true;
      out.push({ text: r.t, options: o });
    });
  });
  return out;
}
function body(s, items, box = {}) {
  const b = { x: 0.9, y: 1.45, w: W - 1.8, h: 5.4, size: 22, ...box };
  s.addText(paras(items, b), { x: b.x, y: b.y, w: b.w, h: b.h, valign: b.valign || "top",
    fontFace: "Georgia", color: "000000", isTextBox: true, margin: 4, objectName: b.name || "Body" });
}

// Table helper. rows: array of arrays of cell strings or {t, b, red, hl, fill, align, i}
// Columns are sized from the measured text so cells stay on one line when they can.
// First column (labels) is left-aligned; the header and the value cells are centered unless the text has to wrap.
const CW = JSON.parse(fs.readFileSync(path.join(__dirname, "carlito-widths.json"), "utf8"));
const TBL_PAD = 0.24; // cell margins plus a little slack, inches
function textW(t, size, bold) {
  const m = bold ? CW.b : CW.r;
  let w = 0;
  for (const ch of String(t)) w += m[ch] != null ? m[ch] : 0.55;
  return (w * size) / 72;
}
// hidden answers (ans) are measured but not shown, so both steps of a reveal get the same layout
const unhide = (x) => (x && typeof x === "object" && "hidden" in x ? x.hidden : x);
function cellLines(c, fs, header) {
  c = unhide(c);
  if (c == null) c = "";
  if (typeof c === "string") c = { t: c };
  const runs = Array.isArray(unhide(c.t)) ? unhide(c.t) : [{ ...c, t: unhide(c.t) }];
  const lines = [[]];
  runs.forEach((rr) => {
    rr = unhide(rr);
    if (typeof rr === "string") rr = { t: rr };
    lines[lines.length - 1].push({ t: String(unhide(rr.t) ?? ""), size: rr.size || c.size || fs, b: !!(rr.b || c.b || header) });
    if (rr.br) lines.push([]);
  });
  return lines;
}
function lineW(line) { return line.reduce((a, r) => a + textW(r.t, r.size, r.b), 0); }
function wrapCount(line, width) {
  // greedy word wrap of one line of runs
  let n = 1, cur = 0;
  line.forEach((r) => r.t.split(/(\s+)/).forEach((word) => {
    const ww = textW(word, r.size, r.b);
    if (cur + ww > width && cur > 0 && word.trim()) { n++; cur = textW(word.trimStart(), r.size, r.b); }
    else cur += ww;
  }));
  return n;
}
function table(s, rows, o) {
  const fs = (o.size || 14) + (o.bump != null ? o.bump : 2);
  const nc = Math.max(...rows.map((r) => r.length));
  const hasHead = o.header !== false;
  const meas = rows.map((r, ri) => r.map((c) => cellLines(c, fs, hasHead && ri === 0)));
  const shortFirst = o.noLabel !== false && meas.every((r) => !r[0] || r[0].every((ln) => ln.map((x) => x.t).join("").length <= 16));
  // column widths: water-fill so short columns get what they need and long ones share the rest
  let colW = o.colW;
  if (!o.keepW) {
    const need = [...Array(nc)].map((_, ci) => Math.max(0.5, ...meas.map((r) => (r[ci] ? Math.max(...r[ci].map(lineW)) : 0))) + TBL_PAD);
    const total = need.reduce((a, b) => a + b, 0);
    if (total <= o.w) {
      const extra = o.w - total;
      colW = need.map((n) => n + (extra * n) / total);
    } else {
      colW = Array(nc).fill(0);
      let open = need.map((_, i) => i), left = o.w, changed = true;
      // the label column keeps its width if it is not too greedy
      if (need[0] <= 0.4 * o.w) { colW[0] = need[0]; left -= need[0]; open = open.slice(1); }
      while (changed && open.length) {
        changed = false;
        const fair = left / open.length;
        const fit = open.filter((i) => need[i] <= fair);
        if (fit.length) {
          fit.forEach((i) => { colW[i] = need[i]; left -= need[i]; });
          open = open.filter((i) => !fit.includes(i)); changed = true;
        }
      }
      const sumOpen = open.reduce((a, i) => a + need[i], 0);
      open.forEach((i) => { colW[i] = (left * need[i]) / sumOpen; });
    }
    colW = colW.map((w) => Math.round(w * 100) / 100);
    colW[nc - 1] = Math.round((o.w - colW.slice(0, -1).reduce((a, b) => a + b, 0)) * 100) / 100;
  }
  // row heights from the number of lines each cell needs
  const lineH = (fs * 1.22) / 72, rowPad = 0.14;
  const lines = meas.map((r) => r.map((cl, ci) => cl.reduce((a, l) => a + wrapCount(l, colW[ci] - TBL_PAD + 0.1), 0)));
  const rowH = lines.map((r) => Math.max(o.minRowH || Math.max(rows.length <= 6 ? 0.6 : 0.5, fs * 0.026), Math.max(...r) * lineH + rowPad));
  lines.forEach((r, ri) => r.forEach((n, ci) => {
    if (n > meas[ri][ci].length) console.warn(`wrap: slide ${NUMBERED.length} r${ri} c${ci} (${n} lines): ${meas[ri][ci].map((l) => l.map((x) => x.t).join("")).join(" / ").slice(0, 70)}`);
  }));
  // a column is centered only if every body cell in it is a single line
  const first = hasHead ? 1 : 0;
  const colCenter = [...Array(nc)].map((_, ci) => lines.slice(first).every((r, k) => {
    const m = meas[first + k][ci];
    return !m || (m.length === 1 && r[ci] <= 1);
  }));
  const data = rows.map((r, ri) => r.map((c, ci) => {
    if (c && typeof c === "object" && "hidden" in c) c = "";
    if (c == null) c = "";
    if (typeof c === "string") c = { t: c };
    if (c.t && typeof c.t === "object" && "hidden" in c.t) c = { ...c, t: "" };
    const header = hasHead && ri === 0;
    const runs = Array.isArray(c.t) ? c.t : [c];
    const text = runs.map((rr) => {
      if (rr && typeof rr === "object" && "hidden" in rr) rr = "";
      if (typeof rr === "string") rr = { t: rr };
      const ro = { fontFace: TBL_FONT, fontSize: rr.size || c.size || fs };
      if (rr.b || header || c.b) ro.bold = true;
      if (rr.red || c.red) ro.color = RED;
      else if (rr.grey || c.grey) ro.color = "8C8C8C";
      if (rr.hl || c.hl) ro.highlight = HL;
      if (rr.i || c.i) ro.italic = true;
      if (rr.br) ro.breakLine = true;
      return { text: rr.t, options: ro };
    });
    // a first column of short values (signs, panel names, test names) is centered like the rest
    const label = ci === 0 && !o.noLabel && !shortFirst;
    const auto = label ? "left" : (header || colCenter[ci] ? "center" : "left");
    return { text, options: {
      fill: { color: c.fill || (header ? (o.headFill || "F2F2F2") : "FFFFFF") },
      align: c.align || auto,
      valign: o.valign === "top" && !header ? "top" : "middle", color: "000000",
    } };
  }));
  s.addTable(data, { x: o.x, y: o.y, w: o.w, colW, rowH,
    border: { type: "solid", pt: 0.75, color: "A6A6A6" }, margin: o.margin || [3, 6, 3, 6],
    fontFace: TBL_FONT, fontSize: fs, color: "000000", autoPage: false, objectName: o.name || "Table" });
  return { h: rowH.reduce((a, b) => a + b, 0), colW };
}

function q(s, text, y, opts = {}) {
  s.addText(text, { x: opts.x != null ? opts.x : 0.9, y, w: opts.w || W - 1.8, h: opts.h || 0.6, fontFace: "Georgia", fontSize: opts.size || 24,
    bold: true, align: "center", valign: "middle", color: "000000", isTextBox: true, margin: 0,
    highlight: opts.hl ? HL : undefined, objectName: opts.name || "Question" });
}
function src(s, text) {
  s.addText(text, { x: 0.6, y: 6.95, w: W - 1.8, h: 0.35, fontFace: "Georgia", fontSize: 10, italic: true,
    color: GREY, isTextBox: true, margin: 0, valign: "bottom", objectName: "Source" });
}
function box(s, x, y, w, h, text, o = {}) {
  s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: o.fill || "FFFFFF" },
    line: { color: o.line || "000000", width: o.lw || 1 }, objectName: o.name || "Box" });
  s.addText(text, { x, y, w, h, fontFace: "Georgia", fontSize: o.size || 16, align: "center",
    valign: "middle", color: o.color || "000000", bold: !!o.b, isTextBox: true, margin: 4 });
}
function arrow(s, x1, y1, x2, y2) {
  s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.001,
    h: Math.abs(y2 - y1) || 0.001, flipH: x2 < x1, flipV: y2 < y1,
    line: { color: "000000", width: 1.5, endArrowType: "triangle" }, objectName: "Arrow" });
}

const IMG = path.join(__dirname, "img");

// Every question gets two slides: blank first, then the answer
const ans = (step, v) => (step === 1 ? { hidden: v } : v);
function twoStep(fn) { fn(1); cont(); return fn(2); }
function threeStep(fn) { fn(1); cont(); fn(2); cont(); return fn(3); }

// Picture at its own aspect ratio, fitted in a box and centered in it
function pngSize(f) {
  const b = fs.readFileSync(f);
  if (b[0] !== 0xff) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  for (let i = 2; i < b.length;) {
    const m = b[i + 1], len = b.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + len;
  }
  throw new Error("no size: " + f);
}
function pic(s, file, x, y, maxW, maxH, alt, o = {}) {
  const f = path.join(IMG, file); const [pw, ph] = pngSize(f);
  let w = maxW, h = (maxW * ph) / pw;
  if (h > maxH) { h = maxH; w = (maxH * pw) / ph; }
  const px = o.left ? x : x + (maxW - w) / 2;
  const py = o.middle ? y + (maxH - h) / 2 : y;
  s.addImage({ path: f, x: px, y: py, w, h, altText: alt });
  return { x: px, y: py, w, h };
}
// Screenshot from a paper, placed as it is
function shot(s, file, x, y, maxW, maxH, alt) {
  return pic(s, file, x, y, maxW, maxH, alt); // no border or outline on paper screenshots (MY_STYLE)
}
// Spot picture centered under a question
function qPic(s, file, y, h, alt) { return pic(s, file, 0.9, y, W - 1.8, h, alt); }
// The paper itself: title block from the PDF, then a figure or the authors' conclusion
function paper(title, top, bottom, source, alt, topH = 3.0, top1) {
  return twoStep((step) => paperStep(step, title, top, bottom, source, alt, topH, top1));
}
// top1: a crop of the title block without the paper's title, when the title itself gives away the result
function paperStep(step, title, top, bottom, source, alt, topH, top1) {
  const s = slide(title);
  const a = pic(s, step === 1 && top1 ? top1 : top, 1.4, 1.2, W - 2.8, topH, alt + ": title", { line: true });
  if (step === 1) q(s, "What do you think they found?", a.y + a.h + 0.6, { size: 24 });
  if (step === 2 && bottom) pic(s, bottom, 1.4, a.y + a.h + 0.25, W - 2.8, 6.75 - (a.y + a.h + 0.25), alt, { line: true });
  src(s, source);
  return s;
}

// Bar chart in the deck's style: white, black and grey, red only for the harmful value, labels on the bars
function bars(s, data, o) {
  s.addChart(pres.charts.BAR, data, {
    x: o.x, y: o.y, w: o.w, h: o.h, barDir: "col", barGrouping: "clustered", barGapWidthPct: o.gap || 60,
    chartColors: o.colors || ["000000", "A6A6A6"],
    valAxisMinVal: o.min != null ? o.min : 0, valAxisMaxVal: o.max != null ? o.max : 100, valAxisMajorUnit: o.unit || 25,
    valAxisLabelFormatCode: o.valFmt || '0"%"', valAxisHidden: !!o.hideVal,
    valGridLine: { color: "E3E3E3", size: 0.5 }, catGridLine: { style: "none" },
    catAxisLabelFontFace: TBL_FONT, valAxisLabelFontFace: TBL_FONT, catAxisLabelFontSize: o.catSize || 15, valAxisLabelFontSize: 12,
    catAxisLabelColor: "000000", valAxisLabelColor: GREY,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: o.fmt || '0"%"', dataLabelFontSize: o.labSize || 16,
    dataLabelFontFace: TBL_FONT, dataLabelColor: "000000", dataLabelFontBold: true,
    showLegend: !!o.legend, legendPos: "b", legendFontFace: TBL_FONT, legendFontSize: 14,
    showTitle: !!o.title, title: o.title, titleFontFace: "Georgia", titleFontSize: 16, titleColor: "000000",
    catAxisLabelPos: o.catPos || "nextTo",
    layout: o.layout,
  });
}

// Section divider: big centered title, grey subtitle, optional picture
function divider(title, sub, img) {
  const s = pres.addSlide({ masterName: "BLANK", sectionTitle: section });
  const ty = img ? 0.9 : 2.5;
  s.addText(title, { x: 0.8, y: ty, w: W - 1.6, h: 1.2, fontFace: "Georgia", fontSize: 48, align: "center", valign: "middle",
    color: "000000", isTextBox: true, margin: 0 });
  if (sub) s.addText(sub, { x: 0.8, y: ty + 1.2, w: W - 1.6, h: 0.6, fontFace: "Georgia", fontSize: 24, align: "center",
    color: "7F7F7F", isTextBox: true, margin: 0 });
  if (img) {
    s.addImage({ path: img.path, x: (W - img.w) / 2, y: 3.0, w: img.w, h: img.h, altText: img.alt });
    if (img.caption) s.addText(img.caption, { x: 0.8, y: 3.05 + img.h, w: W - 1.6, h: 0.45, fontFace: "Georgia", fontSize: 15,
      italic: true, align: "center", color: GREY, isTextBox: true, margin: 0 });
  }
  return s;
}

// Section page on one of Mohammad's Gemini watercolors: full-bleed, title on the plain half
function bgDivider(title, sub, file, alt, side = "left") {
  const s = pres.addSlide({ masterName: "BLANK", sectionTitle: section });
  s.addImage({ path: path.join(IMG, file), x: -0.05, y: 0, w: 13.43, h: 7.5, altText: alt });
  const tx = side === "left" ? 0.5 : 7.35, tw = side === "left" ? 5.9 : 5.6;
  // bottom-anchored so a two-line title grows upward instead of into the subtitle
  s.addText(title, { x: tx, y: 1.0, w: tw, h: 2.6, fontFace: "Georgia", fontSize: 42, align: "center", valign: "bottom",
    color: "000000", isTextBox: true, margin: 0, lineSpacingMultiple: 0.95 });
  if (sub) s.addText(sub, { x: tx, y: 3.8, w: tw, h: 1.2, fontFace: "Georgia", fontSize: 22, align: "center", valign: "top",
    color: "404040", isTextBox: true, margin: 0 });
  return s;
}

const ext = (fn) => { if (!SHORT) fn(); };
const CAP = (s, t, x, y, w) => s.addText(t, { x, y, w, h: 0.5, fontFace: "Georgia", fontSize: 15, italic: true, align: "center", color: GREY, isTextBox: true, margin: 0 });

const NAVY = "1F4E79", SLATE = "9DB4CA", TEAL = "2E7D8C", OCHRE = "C08A3E";

// Stand-in for a screenshot that still has to come from the paper itself
function holder(s, x, y, w, h, text) {
  s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: "FFFFFF" }, line: { color: "A6A6A6", width: 1, dashType: "dash" }, objectName: "Placeholder" });
  s.addText(text, { x, y, w, h, fontFace: "Georgia", fontSize: 16, italic: true, align: "center", valign: "middle", color: "7F7F7F", isTextBox: true, margin: 10 });
  console.warn("placeholder: slide " + NUMBERED.length + ": " + text.slice(0, 60));
}

// Horizontal timeline: items [{ y: "1965", t: "text" }], evenly spaced
function timeline(s, items, y0, x0 = 0.9, x1 = W - 0.9, size = 17) {
  const n = items.length, step = (x1 - x0) / n;
  s.addShape(pres.shapes.LINE, { x: x0, y: y0, w: x1 - x0, h: 0, line: { color: "595959", width: 2 } });
  items.forEach((it, i) => {
    const cx = x0 + step * (i + 0.5);
    s.addShape(pres.shapes.OVAL, { x: cx - 0.09, y: y0 - 0.09, w: 0.18, h: 0.18, fill: { color: NAVY }, line: { color: NAVY, width: 1 } });
    s.addText(it.y, { x: cx - step / 2, y: y0 - 0.85, w: step, h: 0.6, fontFace: "Georgia", fontSize: 28, bold: true, align: "center", valign: "bottom", color: "000000", isTextBox: true, margin: 0 });
    s.addText(it.t, { x: cx - step / 2 + 0.08, y: y0 + 0.3, w: step - 0.16, h: 3.4, fontFace: "Georgia", fontSize: size, align: "center", valign: "top", color: "000000", isTextBox: true, margin: 0 });
  });
}

// Bars drawn as shapes so a reveal can add bars without moving anything. items: { label, v, show, color, text }
function vbars(s, items, o) {
  const { x, y, w, h, max } = o;
  const n = items.length, slot = w / n, bw = Math.min(1.6, slot * 0.55);
  s.addShape(pres.shapes.LINE, { x, y: y + h, w, h: 0, line: { color: "595959", width: 1.5 } });
  items.forEach((it, i) => {
    const cx = x + slot * (i + 0.5);
    const bh = (h * it.v) / max;
    if (it.show !== false) {
      s.addShape(pres.shapes.RECTANGLE, { x: cx - bw / 2, y: y + h - bh, w: bw, h: bh, fill: { color: it.color || NAVY }, line: { color: it.color || NAVY, width: 0.5 } });
      if (o.inside) s.addText(it.text || `${it.v}%`, { x: cx - slot / 2, y: y + h - bh + 0.04, w: slot, h: 0.42, fontFace: "Calibri", fontSize: 20, bold: true, align: "center", valign: "top", color: "FFFFFF", isTextBox: true, margin: 0 });
      else s.addText(it.text || `${it.v}%`, { x: cx - slot / 2, y: y + h - bh - 0.5, w: slot, h: 0.45, fontFace: "Calibri", fontSize: 22, bold: true, align: "center", valign: "bottom", color: it.red ? RED : "000000", isTextBox: true, margin: 0 });
    }
    s.addText(it.label, { x: cx - slot / 2 + 0.05, y: y + h + 0.08, w: slot - 0.1, h: 0.8, fontFace: "Calibri", fontSize: 18, align: "center", valign: "top", color: "000000", isTextBox: true, margin: 0 });
  });
}

// Paired bars drawn as shapes: groups [{ label, a: {v, text}, b: {v, text} }], two colours, legend names on top
function pairs(s, groups, o) {
  const { x, y, w, h, max } = o;
  const slot = w / groups.length, bw = Math.min(1.1, slot * 0.32);
  s.addShape(pres.shapes.LINE, { x, y: y + h, w, h: 0, line: { color: "595959", width: 1.5 } });
  groups.forEach((g, i) => {
    const cx = x + slot * (i + 0.5);
    [[g.a, -1, o.colA || "A6A6A6"], [g.b, 1, o.colB || NAVY]].forEach(([d, side, col]) => {
      if (!d || d.show === false) return;
      const bh = (h * d.v) / max, bx = cx + (side < 0 ? -bw - 0.04 : 0.04);
      s.addShape(pres.shapes.RECTANGLE, { x: bx, y: y + h - bh, w: bw, h: bh, fill: { color: col }, line: { color: col, width: 0.5 } });
      const nl = d.text.split("\n").length;
      s.addText(d.text, { x: bx - 0.35, y: y + h - bh - 0.03 - 0.45 * nl, w: bw + 0.7, h: 0.45 * nl, fontFace: "Calibri", fontSize: o.labSize || 20, bold: true, align: "center", valign: "bottom", color: "000000", isTextBox: true, margin: 0 });
    });
    s.addText(g.label, { x: cx - slot / 2 + 0.05, y: y + h + 0.08, w: slot - 0.1, h: 0.8, fontFace: "Calibri", fontSize: 18, align: "center", valign: "top", color: "000000", isTextBox: true, margin: 0 });
  });
  if (o.names) o.names.forEach((nm, k) => {
    const lx = x + w - 2.6 * (2 - k);
    s.addShape(pres.shapes.RECTANGLE, { x: lx, y: y - 0.42, w: 0.28, h: 0.28, fill: { color: k ? (o.colB || NAVY) : (o.colA || "A6A6A6") }, line: { color: "FFFFFF", width: 0 } });
    s.addText(nm, { x: lx + 0.36, y: y - 0.5, w: 2.2, h: 0.44, fontFace: "Calibri", fontSize: 17, valign: "middle", color: "000000", isTextBox: true, margin: 0 });
  });
}

// Time axis with bars: o.ticks = labels evenly spaced, rows = [{ label, from, to, fill, text, show }] in tick units
function gantt(s, o) {
  const lx = o.x, lw = o.labelW || 3.2, ax = lx + lw, aw = o.w - lw, n = o.ticks.length, step = aw / (n - 1);
  const rh = o.rowH || 0.75;
  o.ticks.forEach((t, i) => {
    const tx = ax + step * i;
    s.addShape(pres.shapes.LINE, { x: tx, y: o.y, w: 0, h: rh * o.rows.length + 0.1, line: { color: "D9D9D9", width: 0.75 } });
    s.addText(t, { x: tx - step / 2, y: o.y + rh * o.rows.length + 0.15, w: step, h: 0.4, fontFace: "Calibri", fontSize: 16, align: "center", color: "595959", isTextBox: true, margin: 0 });
  });
  o.rows.forEach((r, i) => {
    const ry = o.y + i * rh + 0.08;
    s.addText(r.label, { x: lx, y: ry, w: lw - 0.15, h: rh - 0.16, fontFace: "Georgia", fontSize: 16, align: "right", valign: "middle", color: "000000", isTextBox: true, margin: 0 });
    if (r.show === false) return;
    const bx = ax + step * r.from, bw = Math.max(0.12, step * (r.to - r.from));
    s.addShape(pres.shapes.RECTANGLE, { x: bx, y: ry, w: bw, h: rh - 0.16, fill: { color: r.fill || NAVY }, line: { color: r.fill || NAVY, width: 0.5 } });
    if (r.text) s.addText(r.text, { x: bx, y: ry, w: Math.max(bw, 2.2), h: rh - 0.16, fontFace: "Calibri", fontSize: 15, bold: true, align: bw < 2.2 ? "left" : "center", valign: "middle", color: r.dark ? "000000" : "FFFFFF", isTextBox: true, margin: bw < 2.2 ? [0, 0, 0, bw + 0.08] : 0 });
  });
}

// A table slide: title, table, optional question and source
function tableSlide(title, rows, o, notes, source) {
  const s = slide(title);
  const t = table(s, rows, { x: 0.8, y: o.y || 1.5, w: W - 1.6, size: o.size || 20, ...o.tbl });
  if (o.after) o.after(s, t);
  if (source) src(s, source);
  s.addNotes(notes);
  return s;
}

const COVER = path.join(IMG, "cover-eeg.jpg");
const HAS_COVER = fs.existsSync(COVER);
// Summary-slide flowchart pieces. kind: q (grey question box), treat (navy), decide (slate), watch (white), cond (plain condition)
function fbox(s, text, x, y, w, h, kind = "cond", size = 17) {
  const st = {
    q: { fill: "F2F2F2", line: "7F7F7F", color: "000000", b: true },
    treat: { fill: NAVY, line: NAVY, color: "FFFFFF", b: true },
    decide: { fill: SLATE, line: SLATE, color: "000000", b: true },
    watch: { fill: "FFFFFF", line: "595959", color: "000000", b: true },
    cond: { fill: "FFFFFF", line: "BFBFBF", color: "000000", b: false },
  }[kind];
  s.addText(text, { shape: pres.shapes.RECTANGLE, x, y, w, h, fill: { color: st.fill }, line: { color: st.line, width: 1 },
    fontFace: TBL_FONT, fontSize: size, bold: st.b, color: st.color, align: "center", valign: "middle", margin: 4 });
}
// Straight arrow, horizontal or vertical
function farrow(s, x1, y1, x2, y2, label) {
  s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1),
    flipH: x2 < x1, flipV: y2 < y1, line: { color: "595959", width: 1.5, endArrowType: "triangle" } });
  if (label) s.addText(label, { x: Math.min(x1, x2), y: Math.min(y1, y2) - 0.32, w: Math.max(Math.abs(x2 - x1), 0.6), h: 0.3,
    fontFace: TBL_FONT, fontSize: 14, bold: true, align: "center", color: GREY, isTextBox: true, margin: 0 });
}
function fline(s, x1, y1, x2, y2) {
  s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1), line: { color: "595959", width: 1.5 } });
}
// Audience question with four options; the answer is highlighted on the second step
function mcq(title, question, opts, correct, img, notes, source) {
  return twoStep((step) => {
    const s = slide(title);
    const tw = img ? 7.5 : W - 1.8;
    s.addText(question, { x: 0.6, y: 1.25, w: tw, h: 1.0, fontFace: "Georgia", fontSize: 24, bold: true, valign: "middle", color: "000000", isTextBox: true, margin: 0 });
    opts.forEach((o, i) => {
      const hit = step === 2 && i === correct;
      s.addText([{ text: "ABCD"[i] + ".  " + o, options: { highlight: hit ? HL : undefined, bold: hit } }],
        { x: 0.8, y: 2.55 + i * 0.95, w: tw - 0.2, h: 0.8, fontFace: "Georgia", fontSize: 22, valign: "middle", color: "000000", isTextBox: true, margin: 0 });
    });
    if (img) pic(s, img.file, 8.3, 1.2, 4.8, 5.7, img.alt);
    if (source) src(s, source);
    s.addNotes(notes);
    return s;
  });
}
// Forest plot drawn as shapes. rows: { label, hr, lo, hi }; linear axis from o.min to o.max
function forest(s, rows, o) {
  const ax = o.x + o.labelW, aw = o.w - o.labelW, X = (v) => ax + ((v - o.min) / (o.max - o.min)) * aw;
  const rh = o.rowH || 0.9, y1 = o.y + rh * rows.length;
  s.addShape(pres.shapes.LINE, { x: X(1), y: o.y - 0.1, w: 0, h: y1 - o.y + 0.2, line: { color: "7F7F7F", width: 1, dashType: "dash" } });
  s.addShape(pres.shapes.LINE, { x: ax, y: y1 + 0.1, w: aw, h: 0, line: { color: "595959", width: 1 } });
  o.ticks.forEach((v) => s.addText(String(v), { x: X(v) - 0.4, y: y1 + 0.15, w: 0.8, h: 0.3, fontFace: TBL_FONT, fontSize: 14, align: "center", color: GREY, isTextBox: true, margin: 0 }));
  if (o.axisL) s.addText(o.axisL, { x: ax, y: y1 + 0.5, w: X(1) - ax, h: 0.35, fontFace: TBL_FONT, fontSize: 14, align: "center", color: GREY, isTextBox: true, margin: 0 });
  if (o.axisR) s.addText(o.axisR, { x: X(1), y: y1 + 0.5, w: ax + aw - X(1), h: 0.35, fontFace: TBL_FONT, fontSize: 14, align: "center", color: GREY, isTextBox: true, margin: 0 });
  rows.forEach((r, i) => {
    const cy = o.y + rh * (i + 0.5);
    s.addText(r.label, { x: o.x, y: cy - rh / 2, w: o.labelW - 0.2, h: rh, fontFace: TBL_FONT, fontSize: 17, align: "right", valign: "middle", color: "000000", isTextBox: true, margin: 0 });
    s.addShape(pres.shapes.LINE, { x: X(r.lo), y: cy, w: X(r.hi) - X(r.lo), h: 0, line: { color: NAVY, width: 2.5 } });
    s.addShape(pres.shapes.RECTANGLE, { x: X(r.hr) - 0.11, y: cy - 0.11, w: 0.22, h: 0.22, fill: { color: NAVY }, line: { color: NAVY, width: 1 } });
    s.addText(`${r.hr.toFixed(2)} (${r.lo.toFixed(2)} to ${r.hi.toFixed(2)})`, { x: ax + aw + 0.15, y: cy - 0.25, w: 2.6, h: 0.5, fontFace: TBL_FONT, fontSize: 16, valign: "middle", color: "000000", isTextBox: true, margin: 0 });
  });
}


// ---------------------------------------------------------------- Helpers for this deck
const QR_PDF = "qr-slides.png";
const has = (f) => fs.existsSync(path.join(IMG, f));
function spot(s, file, x, y, w, h, alt, desc) {
  if (has(file)) return pic(s, file, x, y, w, h, alt);
  holder(s, x, y, w, h, desc || alt);
  return { x, y, w, h };
}
// Section page on a Gemini watercolor; until the picture exists, a white page with the title and a box for it
function patientPage(title, sub, file, alt, side, notes) {
  let s;
  if (has(file)) s = bgDivider(title, sub, file, alt, side);
  else {
    s = pres.addSlide({ masterName: "BLANK", sectionTitle: section });
    const tx = side === "left" ? 0.6 : 7.1, px = side === "left" ? 6.9 : 0.6;
    s.addText(title, { x: tx, y: 1.55, w: 5.7, h: 2.2, fontFace: "Georgia", fontSize: 44, align: "center", valign: "bottom", color: "000000", isTextBox: true, margin: 0 });
    if (sub) s.addText(sub, { x: tx, y: 3.75, w: 5.7, h: 0.9, fontFace: "Georgia", fontSize: 22, align: "center", valign: "top", color: "595959", isTextBox: true, margin: 0 });
    holder(s, px, 0.9, 5.8, 5.7, "Gemini watercolor: " + alt + " (" + file + ")");
  }
  s.addNotes(notes);
  return s;
}
const TL = (s, t, x, y, w, h, o = {}) => s.addText(t, { x, y, w, h, fontFace: "Georgia", fontSize: o.size || 20, bold: !!o.b, italic: !!o.i,
  align: o.align || "left", valign: o.valign || "top", color: o.color || "000000", highlight: o.hl ? HL : undefined, isTextBox: true, margin: 0 });
const DRAWN = "Illustrative tracing drawn for this talk (simulated, longitudinal bipolar montage, negative up).";
const DRAWN_REF = "Illustrative tracing drawn for this talk (simulated, referential montage to the linked ears, A; negative up).";
// On the answer slide, the same page with the finding shaded and drawn in colour (img/name-hl.png), if there is one
const hlFile = (f) => (has(f.replace(".png", "-hl.png")) ? f.replace(".png", "-hl.png") : f);
// Full-width EEG page with a question; the answer line replaces it on step 2
const MAPSRC = " Scalp map: the same simulated signal on the FreeSurfer fsaverage head (MNE-Python).";
// Reading aid on the question step, scalp map of the finding on the answer step (right column)
function sideHead(s, step, map, cap, alt) {
  if (step === 1) {
    const r = pic(s, "head-banana.png", 9.75, 1.25, 3.35, 3.8, "Reference diagram: the double banana montage");
    TL(s, "The montage", 9.6, r.y + r.h + 0.05, 3.6, 0.4, { size: 15, i: true, color: GREY, align: "center" });
  } else {
    const r = pic(s, map, 9.6, 1.1, 3.6, 4.25, alt || "3D head colored where the finding is largest");
    TL(s, cap, 9.5, r.y + r.h + 0.04, 3.75, 0.75, { size: 15, i: true, color: GREY, align: "center" });
  }
}
function eegQ(title, file, qText, aText, notes, source, o = {}) {
  return twoStep((step) => {
    const s = slide(title);
    if (o.map) {
      pic(s, step === 2 ? (o.file2 || hlFile(file)) : (o.file1 || file), 0.3, 1.15, 9.3, o.h || 4.95, o.alt || "EEG page", { left: true });
      sideHead(s, step, o.map, o.mapCap, o.mapAlt);
    } else pic(s, step === 2 ? (o.file2 || hlFile(file)) : (o.file1 || file), 0.6, 1.15, W - 1.2, o.h || 4.95, o.alt || "EEG page");
    q(s, step === 1 ? qText : aText, o.qy || 6.2, { hl: step === 2, size: o.size || (step === 2 && aText.length > 70 ? 19 : 22) });
    src(s, (source || DRAWN) + (o.map && step === 2 && !o.noMapSrc ? MAPSRC : ""));
    s.addNotes(Array.isArray(notes) ? notes[step - 1] : notes);
    return s;
  });
}
// Two EEG pages side by side, labeled A and B
function eegAB(title, fa, fb, qText, capA, capB, notes, source) {
  return twoStep((step) => {
    const s = slide(title);
    const a = pic(s, step === 2 ? hlFile(fa) : fa, 0.35, 1.55, 6.25, 3.6, "EEG page A");
    const b = pic(s, step === 2 ? hlFile(fb) : fb, 6.73, 1.55, 6.25, 3.6, "EEG page B");
    TL(s, "A", a.x, 1.15, 1, 0.4, { b: true, size: 22 });
    TL(s, "B", b.x, 1.15, 1, 0.4, { b: true, size: 22 });
    if (step === 1) q(s, qText, 5.75);
    else {
      TL(s, capA, a.x, a.y + a.h + 0.15, a.w, 1.4, { size: 18, hl: true, align: "center" });
      TL(s, capB, b.x, b.y + b.h + 0.15, b.w, 1.4, { size: 18, hl: true, align: "center" });
    }
    src(s, source || DRAWN);
    s.addNotes(Array.isArray(notes) ? notes[step - 1] : notes);
    return s;
  });
}
function paperQ(title, titleImg, cite, result, source, notes) {
  return twoStep((step) => {
    const s = slide(title);
    if (has(titleImg)) shot(s, titleImg, 0.6, 1.3, 6.0, 2.6, "Title block: " + cite);
    else holder(s, 0.6, 1.3, 6.0, 2.6, "Title block from the PDF: " + cite + " (" + titleImg + ")");
    const R = { x: 7.0, y: 1.3, w: 5.8, h: 5.4 };
    if (step === 1) q(s, "What do you think they found?", 3.6, { x: R.x, w: R.w, h: 1.0 });
    else result(s, R);
    src(s, source);
    s.addNotes(Array.isArray(notes) ? notes[step - 1] : notes);
    return s;
  });
}

// ---------------------------------------------------------------- Cover
sec("Opening");
{
  const s = pres.addSlide({ masterName: "BLANK", sectionTitle: section });
  if (HAS_COVER) s.addImage({ path: COVER, x: -0.05, y: 0, w: 13.43, h: 7.5, altText: "Watercolor of a 1940s ink-writing EEG machine on a cart with fan-fold paper" });
  else holder(s, 0.5, 0.6, 6.2, 6.3, "Gemini watercolor: 1940s ink-writing EEG machine with fan-fold paper, quiet zone on the right (cover-eeg.jpg)");
  const tx = 7.1, tw = W - 7.1 - 0.45;
  s.addText("EEG in a Nutshell", { x: tx, y: 1.45, w: tw, h: 1.9, fontFace: "Georgia", fontSize: 40, bold: true, align: "center", valign: "middle", color: "000000", isTextBox: true, margin: 0 });
  s.addShape(pres.shapes.LINE, { x: tx + 1.2, y: 3.6, w: tw - 2.4, h: 0, line: { color: "A6A6A6", width: 1 } });
  s.addText([
    { text: "Mohammad Almeqdadi, MD", options: { bold: true, fontSize: 20, breakLine: true } },
    { text: "Transplant Hepatologist and Gastroenterologist", options: { fontSize: 16, breakLine: true } },
    { text: "Assistant Professor of Medicine and Surgery", options: { fontSize: 16, breakLine: true } },
    { text: "X: @mfalmeqdadi", options: { fontSize: 16, color: "595959" } },
  ], { x: tx, y: 4.0, w: tw, h: 1.6, fontFace: "Georgia", align: "center", valign: "top", color: "000000", isTextBox: true, margin: 0, paraSpaceAfter: 4 });
  s.addImage({ path: LOGO_IMG, x: tx + 0.15, y: 5.85, w: 3.79, h: 0.77, altText: "Tufts University School of Medicine" });
  s.addImage({ path: path.join(IMG, QR_PDF), x: W - 1.7, y: 5.3, w: 1.3, h: 1.3, altText: "QR code linking to the slides PDF" });
  s.addText("Slides (PDF)", { x: W - 1.83, y: 6.65, w: 1.55, h: 0.3, fontFace: "Georgia", fontSize: 11, align: "center", color: "595959", isTextBox: true, margin: 0 });
  s.addText("Illustrations generated with Google Gemini", { x: 0.4, y: 7.0, w: 5, h: 0.3, fontFace: "Georgia", fontSize: 11, italic: true, color: "7F7F7F", isTextBox: true, margin: 0 });
  s.addNotes("I'm a hepatologist, but my patients get a lot of EEGs, and most of us read the report without ever looking at the page. Today we read it the way the neurologist does. The patients are made up for teaching, and every EEG in this talk is a simulated tracing I drew for it, not a patient recording.");
}
{
  const s = slide("Objectives");
  body(s, [
    "Know where the EEG came from",
    "Read a routine EEG in a fixed order",
    "Recognize normal sleep, common artifacts and the patterns that matter",
    "Use the ICU EEG terms and know what counts as a seizure",
    "Interpret the EEG in patients with liver disease",
    "Know what automated and AI EEG reading can do today",
  ], { size: 22, gap: 12, x: 0.7, w: 7.3, y: 1.45, h: 5.3 });
  pic(s, "glass-head-hero.png", 7.9, 1.15, 5.2, 5.75, "3D render of a translucent head with the brain inside and gold 10-20 electrodes on the scalp");
  src(s, "Head and brain: FreeSurfer fsaverage template, rendered for this talk.");
  s.addNotes("Six things. The last one is where this is all going, and it is moving fast.");
}

// ---------------------------------------------------------------- 61M
sec("61M with cirrhosis");
patientPage("61M with cirrhosis", "Admitted with SBP and AKI", "divider-ward.jpg", "a hospital ward bed by a window", "right",
  "Alcohol-associated cirrhosis, abstinent for a year, MELD-Na 27. He was discharged 10 days ago after a variceal bleed and came back with abdominal pain and confusion.");
{
  const s = slide("Day 0");
  table(s, [["", "Day 0", "Normal"],
    ["Creatinine, mg/dL", { t: "2.9 (baseline 1.1)", red: true }, "0.7 to 1.2"],
    ["Na, mEq/L", { t: "129", red: true }, "135 to 145"],
    ["Total bilirubin, mg/dL", { t: "4.8", red: true }, "<1.2"],
    ["INR", { t: "2.1", red: true }, "<1.1"],
    ["WBC, /µL", { t: "13,800", red: true }, "4,000 to 11,000"],
    ["Ammonia, µmol/L", { t: "92", red: true }, "<50"],
    ["Ascitic fluid PMN, /µL", { t: "1,100", red: true }, "<250"]],
    { x: 0.6, y: 1.4, w: 7.2, size: 18 });
  table(s, [["Started on"], ["Cefepime 2 g IV q8h"], ["Vancomycin IV, by levels"], ["Albumin 1.5 g/kg"], ["Lactulose 30 mL TID"], ["Rifaximin 550 mg BID"]],
    { x: 8.3, y: 1.4, w: 4.4, size: 18, noLabel: true });
  q(s, "What's on your list?", 6.25);
  s.addNotes("Health care-associated SBP, so broader coverage than ceftriaxone. AKI on top: think HRS-AKI after volume. HE grade 1 to 2 on admission. Don't point at the antibiotic dose; let them find it later. His CrCl is about 25 mL/min, and cefepime 2 g q8h is a normal-kidney dose.");
}
{
  const s = slide("Day 3");
  table(s, [["", "Day 0", "Day 3"],
    ["Mental status", "Confused, oriented to person and place", { t: "Opens eyes to voice, no commands", red: true }],
    ["Movements", "Asterixis", { t: "Multifocal myoclonus", red: true }],
    ["Bowel movements a day", "3", "5"],
    ["Creatinine, mg/dL", { t: "2.9", red: true }, { t: "3.4", red: true }],
    ["Ammonia, µmol/L", { t: "92", red: true }, { t: "88", red: true }],
    ["Temperature, °C", "38.1", "37.2"],
    ["Ascitic PMN, /µL", { t: "1,100", red: true }, "180"],
    ["Cefepime", "2 g IV q8h", "2 g IV q8h"],
    ["Head CT", "", "No bleed"]],
    { x: 0.6, y: 1.3, w: W - 1.2, size: 17, minRowH: 0.46 });
  q(s, "What's your next step?", 6.25);
  s.addNotes("The SBP is treated: fever gone, PMN down. He has five bowel movements a day and an ammonia that didn't move, and he is worse. Glucose, sodium and CT are fine. Most people say more lactulose, maybe add something for HE. Neurology came by and asked for an EEG because of the myoclonus.");
}
{
  const s = slide("His EEG on day 3");
  pic(s, "eeg-61m-day3.png", 0.3, 1.15, 9.3, 4.95, "Ten-second EEG page from the patient on day 3", { left: true });
  sideHead(s, 1);
  q(s, "What do you see?", 6.2);
  src(s, DRAWN);
  s.addNotes("Leave it up. Most of the room will say 'abnormal'. Hold the answer: by the end of the next two sections you'll read this page yourself. We'll come back to him.");
}

// ---------------------------------------------------------------- History
sec("History");
patientPage("A little history", "1875 to now", "divider-history.jpg", "a stack of old fan-fold EEG paper with ink pens", "left",
  "Five minutes of history. It explains why we still write negative up and why the bands have Greek letters.");
{
  const s = slide("Liverpool, 1875");
  const pr = pic(s, "caton-portrait.jpg", 0.45, 1.25, 2.6, 3.75, "Portrait photograph of Richard Caton");
  CAP(s, "Richard Caton (1842 to 1926)", pr.x - 0.4, pr.y + pr.h + 0.05, pr.w + 0.8);
  const b = pic(s, "caton-1875-bench-w.jpg", 3.3, 1.1, 9.9, 4.55, "Watercolor of a Victorian lab bench: a reflecting galvanometer under a glass bell jar, an oil lamp whose beam hits the galvanometer mirror, and a bright spot of light on a long scale on the wall");
  // labels on the pale paper above and below the picture, each with a thin line to its object
  const lab = (t, lx, ly, fx, fy, w = 2.3) => {
    const X = b.x + b.w * fx, Y = b.y + b.h * fy, LX = b.x + b.w * lx, LY = b.y + b.h * ly, above = LY < Y;
    const y0 = above ? LY + 0.33 : Y, y1 = above ? Y : LY;
    const down = above ? X > LX : X < LX; // line runs top-left to bottom-right unless flipped
    s.addShape(pres.shapes.LINE, { x: Math.min(LX, X), y: y0, w: Math.abs(X - LX) || 0.001, h: y1 - y0, flipH: !down,
      line: { color: "404040", width: 1 }, objectName: "Leader" });
    TL(s, t, LX - w / 2, LY, w, 0.33, { size: 14, i: true, color: "404040", align: "center" });
  };
  lab("Spot of light on the scale", 0.24, 0.02, 0.31, 0.3, 2.7);
  lab("Lamp", 0.78, 0.02, 0.745, 0.28, 1.0);
  lab("Galvanometer mirror", 0.36, 0.9, 0.49, 0.47);
  lab("Wires to the electrodes", 0.72, 0.9, 0.6, 0.715, 2.5);
  body(s, [
    "Physiologist in Liverpool",
    "Exposed cortex of rabbits and monkeys",
  ], { x: 3.4, w: 4.6, y: 5.7, h: 1.15, size: 18, gap: 4 });
  body(s, [
    "The currents changed with sleep, and when light hit the eyes",
    "Almost nobody noticed",
  ], { x: 8.1, w: 5.0, y: 5.7, h: 1.15, size: 18, gap: 4 });
  src(s, "Caton R. The electric currents of the brain. Br Med J 1875;2:278. Portrait: public domain. Bench: illustration generated with Google Gemini.");
  s.addNotes("Caton presented this to the British Medical Association in 1875. He used a Thomson reflecting galvanometer; the needle moved a mirror and a spot of light on the wall. Beck in Poland and Cybulski confirmed it around 1890. All on animals, all on exposed brain.");
}
twoStep((step) => {
  const s = slide("Jena, 6 July 1924");
  pic(s, "berger-jena.jpg", 0.6, 1.3, 6.4, 4.6, "Photograph of Hans Berger at his desk in Jena");
  body(s, [
    "Hans Berger, psychiatrist",
    "First EEG from the scalp of a living person",
    "Waited 5 years to publish (1929)",
    "Named the alpha and beta waves",
  ], { x: 7.4, w: 5.4, y: 1.3, h: 2.6, size: 20, gap: 8 });
  const tr = pic(s, "berger-1929-trace.png", 7.3, 4.0, 5.7, 0.9, "Berger's first published human EEG, 1929, with a 10 Hz timing line under it");
  CAP(s, "His 1929 tracing; the lower line is a 10 Hz timer", 7.2, tr.y + tr.h + 0.05, 5.9);
  q(s, step === 1 ? "What was he looking for?" : "Proof of telepathy", 5.75, { x: 7.2, w: 5.8, hl: step === 2 });
  src(s, "Berger H. Über das Elektrenkephalogramm des Menschen. Arch Psychiatr Nervenkr 1929;87:527-70. Photo: Universität Jena. Tracing: public domain.");
  s.addNotes(step === 1 ? "Let them guess. Epilepsy is the usual answer."
    : "In 1892, as a young cavalry soldier, Berger fell from his horse in front of a gun carriage and nearly died. That evening his sister, far away, insisted that their father telegraph him because she sensed he was in danger. He spent the rest of his career looking for the 'psychic energy' that could do that. What he found was the alpha rhythm. He was mocked and largely ignored, was pushed out of his post, and died in 1941.");
  return s;
});
{
  const s = slide("Then people believed him");
  const items = [
    { y: "1934", t: "Adrian and Matthews, Cambridge, confirm the 'Berger rhythm' over the occipital lobes", img: "alpha-strip.png", alt: "Drawn alpha rhythm that stops when the eyes open" },
    { y: "1935", t: "Gibbs, Davis and Lennox, Boston: the EEG in epilepsy", img: "gibbs-1935-title.png", alt: "Title block of Gibbs, Davis and Lennox 1935" },
    { y: "1958", t: "Jasper: the 10-20 electrode system", img: "head-1020.png", alt: "Head with the 10-20 electrode positions" },
    { y: "1990s", t: "Paper and ink pens give way to digital EEG and video", img: "inkwriter-1935-w.jpg", alt: "Watercolor of an early ink-writing EEG recorder: brass pen arms on a strip of paper, a valve amplifier beside it" },
  ];
  const x0 = 0.6, step = (W - 1.2) / items.length, ly = 1.95;
  s.addShape(pres.shapes.LINE, { x: x0, y: ly, w: W - 1.2, h: 0, line: { color: "595959", width: 2 } });
  items.forEach((it, i) => {
    const cx = x0 + step * (i + 0.5);
    s.addShape(pres.shapes.OVAL, { x: cx - 0.09, y: ly - 0.09, w: 0.18, h: 0.18, fill: { color: NAVY }, line: { color: NAVY, width: 1 } });
    s.addText(it.y, { x: cx - step / 2, y: 1.2, w: step, h: 0.6, fontFace: "Georgia", fontSize: 26, bold: true, align: "center", valign: "bottom", color: "000000", isTextBox: true, margin: 0 });
    pic(s, it.img, cx - step / 2 + 0.15, 2.25, step - 0.3, 2.7, it.alt, { middle: true });
    s.addText(it.t, { x: cx - step / 2 + 0.1, y: 5.15, w: step - 0.2, h: 1.6, fontFace: "Georgia", fontSize: 17, align: "center", valign: "top", color: "000000", isTextBox: true, margin: 0 });
  });
  src(s, "Adrian ED, Matthews BHC. Brain 1934;57:355-85 (rhythm redrawn). Gibbs FA, Davis H, Lennox WG. Arch Neurol Psychiatry 1935;34:1133-48. Jasper HH. Electroencephalogr Clin Neurophysiol 1958;10:371-5.");
  s.addNotes("Berger's work was taken seriously only when Lord Adrian, already a Nobel laureate, reproduced it in Cambridge in 1934, on himself: the rhythm stopped when he opened his eyes. A year later Gibbs, Davis and Lennox at Harvard and Boston City Hospital recorded the EEG during seizures; we'll see what they found later. Jasper's 10-20 system in 1958 meant a recording in Montreal could be read in Boston. Paper EEG ran at 30 mm/s, which is why we still read 10-second pages.");
}

// ---------------------------------------------------------------- Basics
sec("Basics");
patientPage("Reading the page", "Where the signal comes from and how it gets on the screen", "divider-electrodes.jpg", "a tray of EEG cup electrodes with coiled wires", "right",
  "The basics a neurologist takes for granted.");
{
  const s = slide("Under one electrode");
  const a = pic(s, "glass-head-left.png", 0.3, 1.35, 3.8, 4.4, "Translucent 3D head from the left with the brain inside and the electrodes on the scalp, C3 labeled");
  const b = pic(s, "brain-under-c3.png", 4.75, 1.35, 4.0, 4.4, "3D left hemisphere with a teal patch of cortex on the central region, under C3", { middle: true });
  const c = pic(s, "dipole.png", 9.3, 1.35, 3.8, 4.4, "Cross-section from the scalp down to the cortex with pyramidal neurons lined up perpendicular to the surface");
  // zoom lines: from C3 on the head to the brain panel, and from the teal patch to the cross-section
  const zoom = (px, py, r) => [[r.x, r.y], [r.x, r.y + r.h]].forEach(([qx, qy]) => {
    s.addShape(pres.shapes.LINE, { x: px, y: Math.min(py, qy), w: qx - px, h: Math.abs(qy - py) || 0.001, flipV: qy < py,
      line: { color: "A6A6A6", width: 1, dashType: "dash" }, objectName: "Zoom" });
  });
  zoom(a.x + a.w * 0.54, a.y + a.h * 0.155, b);
  zoom(b.x + b.w * 0.585, b.y + b.h * 0.33, c);
  [[a, "C3 on the scalp"], [b, "About 10 cm² of cortex under it"], [c, "The pyramidal neurons in that cortex"]].forEach(([r, t]) =>
    TL(s, t, r.x - 0.2, 5.95, r.w + 0.4, 0.7, { size: 17, align: "center" }));
  src(s, "Head and brain: FreeSurfer fsaverage template with MNE-Python standard 10-20 positions, rendered for this talk. Cross-section drawn for this talk.");
  s.addNotes("Zoom in on one electrode. Under C3 sit about 2 cm of scalp and skull, then CSF, then the cortex. What C3 records is the sum of a patch of cortex several square centimeters wide, and inside that patch, millions of pyramidal neurons lined up in parallel. Next slide: why those neurons and not the others.");
}
{
  const s = slide("What the scalp electrode sees");
  pic(s, "dipole.png", 0.35, 1.2, 7.5, 5.6, "Shaded cross-section: hair, scalp, skull, dura, CSF, cortex with pyramidal neurons lined up perpendicular to the surface, an electrode in gel on top");
  body(s, [
    "Summed postsynaptic potentials of pyramidal neurons, not action potentials",
    "They have to fire together, lined up perpendicular to the surface",
    "A spike needs about 10 cm² of cortex to show on the scalp",
    "Deep, small or tangential sources can be missed",
    "Skull and scalp smear the signal",
  ], { x: 8.05, w: 4.95, y: 1.35, h: 5.5, size: 18, gap: 10 });
  src(s, "Tao JX et al. Intracranial EEG substrates of scalp EEG interictal spikes. Epilepsia 2005;46:669-76.");
  s.addNotes("Excitatory input on the apical dendrites near the surface makes the surface negative and the deep end positive: a dipole. Thousands of these in parallel add up. In Tao's intracranial study, about 90% of cortical spikes with a source area over 10 cm² showed on the scalp, and very few small ones did; 6 cm² is about the lower limit. That's why a normal scalp EEG doesn't rule out epilepsy, and why mesial temporal and deep foci can hide.");
}
{
  const s = slide("How much cortex it takes");
  pic(s, "cortex-patch-3d.png", 0.3, 1.15, 8.9, 5.6, "Two 3D renders of the same left hemisphere: a 2 cm² red patch on the central sulcus with a flat scalp trace above it, and a 10 cm² patch with a spike above it");
  body(s, [
    "Below about 6 cm², almost nothing reaches the scalp",
    "Above 10 cm², about 90% of spikes do",
    "A normal routine EEG doesn't rule out epilepsy",
  ], { x: 9.3, w: 3.75, y: 1.6, h: 4.6, size: 19, gap: 14 });
  src(s, "Tao JX et al. Intracranial EEG substrates of scalp EEG interictal spikes. Epilepsia 2005;46:669-76. Cortex: FreeSurfer fsaverage, patches grown along the surface to each area.");
  s.addNotes("Tao recorded scalp and subdural electrodes at the same time. Cortical spikes that involved less than about 6 cm² were almost never seen on the scalp; above 10 cm², about 90% were. One routine EEG catches about half of people with epilepsy; repeat studies and sleep raise the yield.");
}
{
  const s = slide("The 10-20 system");
  pic(s, "head-1020-side.png", 0.3, 1.1, 6.6, 5.75, "3D head seen from the front left: the nasion-to-inion line over the top marked 10, 20, 20, 20, 20 and 10% through Fpz, Fz, Cz, Pz and Oz, and the line from the preauricular point up through T7 and C3 to Cz marked 10, 20 and 20%");
  const t = pic(s, "tech-measuring-head.jpg", 7.1, 1.15, 5.9, 3.35, "Watercolor of a technologist's gloved hands measuring a head with a tape and marking it with a red wax pencil, cup electrodes on a towel beside");
  body(s, [
    "Measured with a tape, nasion to inion and ear to ear",
    "Electrodes at 10% or 20% of each distance",
    "Marked with a wax pencil before every study",
  ], { x: 7.2, w: 5.8, y: t.y + t.h + 0.15, h: 2.1, size: 19, gap: 8 });
  src(s, "Jasper HH. Electroencephalogr Clin Neurophysiol 1958;10:371-5. Head: FreeSurfer fsaverage with MNE-Python standard 10-20 positions. Tech: illustration generated with Google Gemini.");
  s.addNotes("Measured, not eyeballed: that's what makes two EEGs comparable. The tech measures from the bridge of the nose to the bump at the back of the skull, and from one ear to the other, and marks 10% and 20% points. That takes time, which is part of why an EEG isn't on in 10 minutes in most hospitals.");
}
{
  const s = slide("Naming the electrodes");
  pic(s, "head-1020.png", 0.5, 1.2, 5.8, 5.6, "Head diagram with the 21 standard electrode positions");
  body(s, [
    "Odd numbers left, even right, z on the midline",
    "Fp frontopolar, F frontal, C central, T temporal, P parietal, O occipital",
    "T7, T8, P7, P8 are the old T3, T4, T5, T6",
  ], { x: 6.8, w: 6.1, y: 1.5, h: 5.2, size: 21, gap: 14 });
  src(s, "Jasper HH. Electroencephalogr Clin Neurophysiol 1958;10:371-5. Acharya JN et al. ACNS guideline 2: guidelines for standard electrode position nomenclature. J Clin Neurophysiol 2016;33:308-11.");
  s.addNotes("Many reports and older papers still use T3/T4/T5/T6; the newer names line up with the 10-10 system. The ear electrodes (A1, A2) are used as references. Keep this map in your head: every page from here on has it in the corner.");
}
{
  const s = slide("The montage");
  pic(s, "head-banana-3d.png", 0.25, 1.2, 8.3, 5.6, "The 3D head from the left and from the right, side by side, with all five chains drawn on the scalp as arrows from front to back: temporal, parasagittal and midline on each side", { middle: true });
  body(s, [
    "Each channel is one electrode minus the next one: Fp1-F7, F7-T7…",
    "Five chains front to back: left temporal, left parasagittal, midline, right parasagittal, right temporal",
    "The 'double banana'",
    "By convention, negative is up",
    "Referential montages compare every electrode to one reference",
  ], { x: 8.75, w: 4.3, y: 1.3, h: 5.5, size: 18, gap: 10 });
  src(s, "Acharya JN et al. ACNS guideline 3: a proposal for standard montages. J Clin Neurophysiol 2016;33:312-6. Head: FreeSurfer fsaverage.");
  s.addNotes("Negative up is a leftover from the first amplifiers and nobody changed it. In a bipolar channel you see the difference between two neighbors. If both see the same thing, the channel is flat. That's why a widespread pattern can look small in bipolar and big in referential, and why we localize by phase reversal, next slide.");
}
twoStep((step) => {
  const s = slide("Where is it coming from?");
  const r = pic(s, step === 2 ? "chain-phase-reversal-hl.png" : "chain-phase-reversal.png", 1.2, 1.2, 8.0, 4.7, "Four channels of the left temporal chain with a sharp transient");
  if (step === 1) q(s, "Which electrode?", 2.9, { x: 9.3, w: 3.6, h: 1.2 });
  else {
    body(s, [
      { t: "F7", b: true, hl: true, nb: true, size: 30 },
      { t: "The two channels that share F7 point at each other: a phase reversal", nb: true, size: 18 },
    ], { x: 9.3, w: 3.7, y: 1.2, h: 2.4 });
    const m = pic(s, "map-spike-f7.png", 9.4, 3.45, 3.6, 2.95, "3D head from the left, red where the spike is most negative, peaking at F7");
    TL(s, "Where the spike is most negative", 9.2, m.y + m.h + 0.02, 4.0, 0.4, { size: 13, i: true, color: GREY, align: "center" });
  }
  src(s, DRAWN);
  s.addNotes(step === 1 ? "Two seconds of the left temporal chain. Give them a minute."
    : "Fp1-F7 goes down, F7-T7 goes up. Both channels contain F7, once as the second electrode and once as the first. When the deflections point toward each other, the electrode they share is the most negative: that's where the spike is. If the deflections at the ends of a chain are biggest and nothing reverses, the maximum is at the end of the chain, and you need a referential montage.");
  return s;
});
{
  const s = slide("Why they point at each other");
  pic(s, "chain-profile.png", 0.35, 1.1, 7.9, 5.85, "Profile of how negative each electrode in the left temporal chain is, peaking at F7, and under each pair the deflection that bipolar channel draws");
  body(s, [
    "Each channel shows the first electrode minus the second",
    "Fp1-F7: -35 minus -100 is positive, so it goes down",
    "F7-T7: -100 minus -40 is negative, so it goes up",
    "The electrode the two channels share is the most negative one",
  ], { x: 8.5, w: 4.5, y: 1.5, h: 5.0, size: 19, gap: 14 });
  src(s, DRAWN);
  s.addNotes("The arithmetic behind the phase reversal. Negative is up by convention. The voltages are made up but the shape is the usual one: the field falls off with distance from the source. T7-P7 and P7-O1 still deflect a little because T7 is more negative than P7. If the biggest value were at Fp1 or O1, nothing would reverse; the end channel would just be the biggest.");
}
twoStep((step) => {
  const s = slide("Name the band");
  const r = pic(s, "bands-strips.png", 1.6, 1.15, 8.0, 4.45, "Four three-second single-channel strips of different frequencies, gray line every second", { left: true });
  if (step === 2) pic(s, "band-ruler.png", 1.6, 5.7, 8.0, 1.3, "Frequency ruler from 0 to 26 Hz: delta below 4, theta 4 to 7, alpha 8 to 13, beta above 13, each with a sample wave and its name above");
  const names = [["Alpha", "8 to 13 Hz"], ["Delta", "<4 Hz"], ["Beta", ">13 Hz"], ["Theta", "4 to 7 Hz"]];
  names.forEach((nm, i) => {
    const y = r.y + (r.h / 4) * i;
    TL(s, "ABCD"[i], 0.8, y + r.h / 8 - 0.25, 0.6, 0.5, { b: true, size: 24, align: "center" });
    if (step === 2) TL(s, nm[0] + ", " + nm[1], 9.8, y + r.h / 8 - 0.25, 3.3, 0.5, { size: 21, hl: true });
  });
  if (step === 1) TL(s, "Gray lines are 1 second apart", 9.8, 3.3, 3.2, 1.0, { size: 18, color: GREY, i: true });
  src(s, DRAWN);
  s.addNotes(step === 1 ? "Count the waves between two gray lines." : "Greek letters in the order they were named, not in order of frequency: Berger named alpha and beta, Walter named delta in 1936 and theta came later. Fast activity in a sedated patient is usually a drug effect: benzodiazepines and barbiturates.");
  return s;
});
eegQ("Healthy adult, awake", "eeg-normal-awake.png", "What happens halfway through?",
  "Eyes open. The posterior rhythm attenuates with eye opening: it is reactive",
  ["Healthy adult, awake, eyes closed at the start.",
    "The posterior dominant rhythm sits over P and O, 8.5 to 13 Hz in adults, and it attenuates when the eyes open. The cornea is positive. When the eyes open they come down from under the lids, the cornea moves away from Fp1 and Fp2, and the Fp channels go up. The later down-going wave is a blink: the eyes roll up and the cornea comes close to Fp1 and Fp2. Reactivity matters. A posterior rhythm that is slow (<8 Hz) or doesn't react is abnormal, and in the ICU reactivity is one of the best signs we have."],
  null, { map: "map-alpha.png", mapCap: "Alpha power, eyes closed. Seen from above", mapAlt: "3D head seen from above, nose up, teal over both occipital regions" });
eegQ("Drowsy, then asleep", "eeg-sleep-n2.png", "What are these?",
  "A vertex wave, spindles and a K-complex: stage N2 sleep",
  ["No alpha now. Point at the sharp wave around 1 second and the bursts after it.",
    "Vertex waves are sharp and negative over Cz; in young people they can look alarming and get called spikes. Spindles are 11 to 15 Hz bursts over the center of the head; a K-complex is a big slow biphasic wave, often with a spindle after it. Normal sleep on an ICU EEG is a good sign: the brain still cycles."],
  null, { map: "map-vertex.png", mapCap: "The vertex wave, at Cz. Seen from above", mapAlt: "3D head seen from above, nose up, teal centered on Cz" });

// artifacts
eegQ("What is this?", "art-blink.png", "Brain or artifact?",
  "Eye blinks: Fp1 and Fp2 go positive, so the Fp channels deflect down",
  ["Four down-going waves, only in the channels that start at Fp1 or Fp2.",
    "The eye is a dipole: cornea positive, retina negative. Eyes roll up with a blink, the cornea comes closer to Fp1 and Fp2, and they go positive. No field behind F3 or F4, nothing on the other side of the head that a brain source would make. Frontal slow waves in the ICU are often eye movements: ask the tech to put electrodes below the eyes."],
  null, { map: "map-blink.png", mapCap: "Fp1 and Fp2 go positive. Seen from above", mapAlt: "3D head seen from above, nose up, orange over the front at Fp1 and Fp2" });
eegQ("What is this?", "art-muscle.png", "Brain or artifact?",
  "Muscle: a jaw clench, then chewing. Temporal channels, too fast for the brain",
  ["Look at which channels and how fast.",
    "Temporalis and frontalis muscle. Very fast, spiky, in the temporal chains, with the brain rhythm still visible underneath in the parasagittal chains. Chewing makes rhythmic bursts. In the ICU, shivering, myoclonus and a patient grinding the teeth all do this, and they can hide or mimic a seizure."],
  null, { map: "map-muscle.png", mapCap: "Fast muscle activity over both temples. Seen from above", mapAlt: "3D head seen from above, nose up, orange over both temporal regions at F7, T7, F8 and T8" });
eegQ("What is this?", "art-ecg.png", "Brain or artifact?",
  "EKG artifact: every sharp wave lines up with a QRS",
  ["Small sharp waves, regularly spaced. Where would you look?",
    "Now with the EKG channel at the bottom. EKG artifact is worst in the left-sided and referential channels and in people with a short, wide neck. Always look at the EKG channel before calling periodic sharp waves. Pulse artifact is a slower wave from an electrode over a scalp artery, a little after each QRS."],
  null, { file1: "art-ecg-q.png", h: 5.0 });
eegQ("ICU, the nurse calls", "art-percussion.png", "'Rhythmic activity on the EEG. Is she seizing?'",
  "Chest percussion artifact: it starts and stops at once and never changes",
  ["Intubated patient on continuous EEG. The alarm went off and the nurse calls you.",
    "Respiratory therapy was doing chest physiotherapy. The rhythm is about 4 per second in almost every channel at once, with uneven amplitudes that make no field on the head, and it starts and stops abruptly without any evolution. A seizure builds up, changes frequency and spreads. Ask what was happening at the bedside; good EEG techs annotate it. CRRT, ventilators and bed oscillators do the same."]);

// ---------------------------------------------------------------- Advanced reading
sec("Abnormal patterns");
patientPage("Abnormal patterns", "Slowing, spikes and the ICU patterns", "divider-reading-room.jpg", "an EEG reading station with two dark monitors", "left",
  "Now the abnormal. First, the order a neurologist reads every page in.");
{
  const steps = [
    "Background: what is the posterior rhythm, and how fast?",
    "Symmetry: left against right",
    "Reactivity: eyes open, voice, pain",
    "State: awake, drowsy or asleep",
    "What's on top? Then the report: normal or abnormal, and why",
  ];
  const notes = [
    "This is how the neurologist reads a page: the background first, before anything superimposed catches your eye. The healthy page from earlier. Over P and O, about 10 per second.",
    "Same rhythm, same size on both sides. A difference of more than about 50% in amplitude, or a slower rhythm on one side, points to that side.",
    "The posterior rhythm goes away when the eyes open. In the ICU you test it with voice and a painful stimulus. A page that never changes is a bad sign.",
    "Blinks and an alpha rhythm: awake. Vertex waves and spindles would mean sleep, which in the ICU is a good sign.",
    "Nothing on top here. A report that says 'diffuse slowing, no epileptiform discharges' is answering steps 1 and 5.",
  ];
  steps.forEach((t, i) => {
    if (i) cont();
    const s = slide("Read it in the same order every time");
    pic(s, `eeg-read${i + 1}.png`, 0.6, 1.15, W - 1.2, 4.95, "The healthy awake page with step " + (i + 1) + " of the reading order marked");
    q(s, `${i + 1}. ${t}`, 6.2, { size: i === 4 ? 20 : 22 });
    src(s, "Drawn for this talk (simulated). Tatum WO et al. ACNS guideline 7: EEG reporting. J Clin Neurophysiol 2016;33:328-32.");
    s.addNotes(notes[i]);
  });
}
eegQ("Slowing, page A", "eeg-focal-slowing.png", "What does it tell you?",
  "Left temporal polymorphic delta: look for a structural lesion",
  ["Compare the left temporal chain with everything else.",
    "Focal polymorphic delta means something is wrong under those electrodes: stroke, tumor, abscess, contusion."],
  null, { map: "map-focal-delta.png", mapCap: "Delta power, left temporal", mapAlt: "3D head from the left, red over the left temporal region" });
eegQ("Slowing, page B", "eeg-generalized-slowing.png", "What does it tell you?",
  "Diffuse theta and delta, no posterior rhythm: encephalopathy (toxic, metabolic, drugs)",
  ["Compare the whole page with the healthy awake page.",
    "Generalized slowing tells you the brain is not working well, not why. The more delta and the less reactive, the worse the encephalopathy. It's the EEG of most of our inpatients with HE, sepsis or uremia."],
  null, { map: "diffuse-spectra.png", mapCap: "Average of all channels against a normal page", mapAlt: "Two spectra: the normal page peaks at 10 Hz; page B has its power in theta and delta and no 10 Hz peak", noMapSrc: true });
eegQ("Spike or not? Page A", "eeg-spike-left-temporal.png", "Would you call this epileptiform?",
  "Yes: left anterior temporal spikes, phase reversal at F7",
  ["A real spike stands out from the background, has an after-going slow wave and a field.",
    "Three spikes in the left temporal chain, each followed by a slow wave, with the phase reversal at F7 we saw earlier. This is epileptiform."],
  null, { map: "map-spike-f7.png", mapCap: "Where the spike is most negative", mapAlt: "3D head from the left, red peaking at F7" });
eegQ("Spike or not? Page B", "eeg-wicket.png", "Would you call this epileptiform?",
  "No: wicket spikes in drowsiness, a benign variant. Don't report them as epileptiform",
  ["A drowsy adult. Benign variants come in runs and look like the background.",
    "Runs of arch-shaped 7 to 8 Hz waves over the temporal regions, sometimes one side, sometimes the other, with no after-going slow wave: wicket spikes. Other benign variants that get overcalled: small sharp spikes of sleep, 14 and 6 positive spikes, rhythmic midtemporal theta of drowsiness. Overreading normal variants is one of the common reasons people carry a wrong diagnosis of epilepsy."]);
twoStep((step) => {
  const s = slide("A 9-year-old who stares");
  pic(s, step === 1 ? "eeg-3hz-spike-wave.png" : "eeg-3hz-spike-wave-hl.png", 0.3, 1.2, 7.7, 4.8, step === 1 ? "EEG page" : "EEG page with the spike-and-wave run marked", { left: true });
  if (step === 2) {
    const g = pic(s, "gibbs-1935-chart3.png", 8.2, 1.3, 4.85, 3.9, "Chart 3 from Gibbs, Davis and Lennox 1935: petit mal seizures in seven patients, 3 per second spike and wave");
    CAP(s, "Gibbs, Davis and Lennox, Boston, 1935", g.x - 0.2, g.y + g.h + 0.08, g.w + 0.4);
  }
  q(s, step === 1 ? "What is this?" : "Generalized 3 Hz spike-and-wave: an absence seizure", 6.2, { hl: step === 2 });
  src(s, step === 1 ? DRAWN : DRAWN + " Gibbs FA, Davis H, Lennox WG. Arch Neurol Psychiatry 1935;34:1133-48, chart 3.");
  s.addNotes(step === 1 ? "Her teacher says she 'zones out' twenty times a day. They had her hyperventilate."
    : "This is what Gibbs, Davis and Lennox recorded at Harvard and Boston City Hospital in 1935: the same 3 per second spike and wave in every one of their petit mal patients, starting and stopping abruptly. Hyperventilation brings it out. The fact that a seizure type had its own signature is what made the EEG a clinical test.");
  return s;
});
{
  const s = slide("ICU EEG terms (ACNS 2021)");
  table(s, [["Where", "What", "Plus"],
    ["G: generalized", "PD: periodic discharges", "+F: fast activity"],
    ["L: lateralized", "RDA: rhythmic delta", "+R: rhythmic activity"],
    ["BI: bilateral independent", "SW: spike-and-wave", "+S: sharp waves"],
    ["UI: unilateral independent", "", ""],
    ["Mf: multifocal", "", ""]],
    { x: 0.5, y: 1.4, w: 7.6, size: 15, noLabel: true });
  const g = pic(s, "acns-gpd.png", 8.4, 1.3, 4.5, 3.6, "Eight channels with periodic discharges on both sides at the same time, about 1 per second");
  TL(s, "G + PD = GPDs", g.x, g.y + g.h + 0.1, g.w, 0.5, { b: true, size: 22, align: "center" });
  q(s, "Then frequency, prevalence, duration, sharpness, evolution", 5.6, { size: 22 });
  src(s, "Hirsch LJ et al. American Clinical Neurophysiology Society's Standardized Critical Care EEG Terminology: 2021 version. J Clin Neurophysiol 2021;38:1-29. PMID 33475321.");
  s.addNotes("Put where and what together: GPDs, LPDs, GRDA, LRDA, BIPDs. The strip on the right has discharges on both sides at the same time, about once a second: generalized periodic discharges. Since 2012 the ACNS terms replaced vague words like 'PLEDs' and, importantly for us, 'triphasic waves'. The 2021 version calls them GPDs with triphasic morphology, because the shape doesn't tell you the cause.");
}
{
  const s = slide("Where is it? The first part of the name");
  pic(s, "where-acns.png", 0.3, 1.15, W - 0.6, 4.55, "Five heads seen from above, nose up, red where the pattern is: the whole head (G), the left half (L), one spot on each side (BI), two spots on the left (UI), three spots across both sides (Mf). Under each, short strips: G and L fire in step on both sides; BI, UI and Mf fire each on its own schedule");
  body(s, [
    "BI: both sides, each on its own schedule",
    "UI: two or more spots on one side, each on its own schedule",
  ], { x: 1.4, w: W - 2.8, y: 5.8, h: 1.0, size: 18, gap: 4 });
  src(s, "Hirsch LJ et al. J Clin Neurophysiol 2021;38:1-29. PMID 33475321. Heads and strips drawn for this talk.");
  s.addNotes("The first part of each name: where. Where is one of these five. Generalized includes bilateral synchronous patterns, even if they're bigger in front. Lateralized means one side, or both sides but clearly bigger on one. BI, UI and Mf all mean the spots fire on their own schedules: look at the strips.");
}
{
  const nm = ["BIPDs", "LPDs", "GRDA", "LRDA"];
  const mean = ["High seizure risk", "High seizure risk", "Low seizure risk", "High seizure risk"];
  [1, 2, 3].forEach((step) => {
    if (step > 1) cont();
    const s = slide("Name them");
    const r = pic(s, "acns-examples.png", 0.9, 1.25, W - 1.8, 5.0, "Four EEG snippets, each with a left and a right channel");
    const pos = [[r.x, r.y], [r.x + r.w * 0.505, r.y], [r.x, r.y + r.h * 0.475], [r.x + r.w * 0.505, r.y + r.h * 0.475]];
    pos.forEach(([x, y], i) => {
      TL(s, "ABCD"[i], x + 0.1, y - 0.02, 0.4, 0.45, { b: true, size: 22 });
      if (step >= 2) TL(s, nm[i], x + 0.55, y, 1.2, 0.45, { b: true, size: 20, hl: true });
      if (step === 3) TL(s, mean[i], x + 1.8, y + 0.02, 3.6, 0.45, { size: 19, color: mean[i].startsWith("High") ? RED : "000000" });
    });
    src(s, DRAWN + " One left and one right channel per pattern." + (step === 3 ? " Rodriguez Ruiz A et al. JAMA Neurol 2017;74:181-8." : ""));
    s.addNotes(["Two questions for each: both sides or one, and if both, together or each on its own schedule. Then: discharges or rhythmic waves.",
      "A: discharges on both sides but out of step: bilateral independent. B: one side only. C and D: rhythmic delta, both sides or one.",
      "In about 5,000 cEEG patients, LPDs, BIPDs and LRDA all went with seizures, more so the faster they were. GRDA did not. LPDs, the old PLEDs, usually mean an acute structural injury on that side. LRDA is the one people underrate."][step - 1]);
  });
}
{
  const s = slide("When is it a seizure?");
  table(s, [["", "ACNS 2021"],
    ["Electrographic seizure", "Epileptiform discharges >2.5 Hz for ≥10 s, or definite evolution for ≥10 s"],
    ["Electrographic status", "≥10 min continuous, or ≥20% of any 60 min"],
    ["Ictal-interictal continuum", "PDs or SW averaging >1.0 to 2.5 Hz over 10 s, or 0.5 to 1.0 Hz with plus or fluctuation; LRDA >1 Hz with plus or fluctuation"]],
    { x: 0.6, y: 1.3, w: W - 1.2, size: 16 });
  pic(s, "criteria-ruler.png", 1.8, 4.05, W - 3.6, 2.85, "Frequency ruler from 0 to 4 Hz with lines at 1.0 and 2.5 Hz, and a strip with a 10-second bracket");
  src(s, "Hirsch LJ et al. J Clin Neurophysiol 2021;38:1-29. PMID 33475321.");
  s.addNotes("Two numbers to remember: 2.5 per second and 10 seconds. Evolution means a change in frequency, location or morphology over time, not just waxing and waning. The ictal-interictal continuum is the gray zone: patterns that may be doing harm but don't meet seizure criteria. Some of these patients get an antiseizure drug trial.");
}
twoStep((step) => {
  const s = slide("Which one is a seizure?");
  const r = pic(s, step === 2 ? "iic-strips-hl.png" : "iic-strips.png", 1.3, 1.15, W - 1.9, 4.9, "Three single-channel 10-second strips, labeled A, B and C");
  ["A", "B", "C"].forEach((L, i) => TL(s, L, 0.55, r.y + (r.h / 3) * i + r.h / 6 - 0.3, 0.6, 0.6, { b: true, size: 30, align: "center", valign: "middle" }));
  q(s, step === 1 ? "A, B or C?" : "C: 28 discharges in 10 seconds, and speeding up. B is on the continuum. A is steady at about 1 Hz",
    6.2, { hl: step === 2, size: step === 2 ? 19 : 24 });
  src(s, DRAWN + " Gray lines are 1 second apart.");
  s.addNotes(step === 1 ? "Three single channels, 10 seconds each. Count the waves between two gray lines, and watch whether anything changes from left to right."
    : "A: periodic discharges at 1 Hz, steady, not a seizure on its own (one channel can't tell you if they are generalized). B: the same at 2 Hz for the whole 10 seconds: ictal-interictal continuum. C: 28 sharp waves in 10 seconds, so the average is above 2.5 Hz, which makes it a seizure on frequency alone; they also speed up from about 2 to 3.5 Hz and get bigger. Either route counts: more than 2.5 Hz for 10 seconds, or definite evolution for 10 seconds. A single channel is fine for counting, but on a real EEG you would look at the whole page.");
  return s;
});
eegQ("70F, not waking up after a fall", "eeg-seizure.png", "What's happening?",
  "Electrographic seizure, left temporal: about 13 seconds, builds up, slows and spreads",
  ["Subdural hematoma on the left, evacuated yesterday. She hasn't woken up. Nobody has seen her shake.",
    "A nonconvulsive seizure: low-amplitude rhythmic theta in the left temporal chain that gets bigger, slows to delta and spreads to the parasagittal chain, then stops and leaves slowing behind. This page is 20 seconds, twice the usual, so the whole seizure fits: longer than 10 seconds and evolving. Without the EEG this is 'slow to wake up after surgery'."],
  null, { map: "map-seizure-left.png", mapCap: "3 to 7 Hz power, seconds 10 to 16. It shows the side, not the exact focus", mapAlt: "3D head from the left, red over the left temporal region" });
eegQ("ICU, day 4, intubated", "eeg-burst-suppression.png", "What is this, and what do you need to know before you read it?",
  "Burst suppression. Know the sedation (propofol, pentobarbital, midazolam) and whether he had a cardiac arrest",
  ["ICU patient, intubated, not waking up.",
    "Bursts of mixed activity separated by flat periods. Two big causes: drugs (propofol, pentobarbital, midazolam at high doses, sometimes used on purpose for refractory status) and severe brain injury, classically after cardiac arrest. Bursts that look identical every time after an arrest are a bad sign. Always know the sedation before you interpret it."],
  null, { size: 20 });
// ---- Landmark trials: cardiac arrest
twoStep((step) => {
  const s = slide("Prognosis after cardiac arrest");
  const r = pic(s, "eeg-burst-suppression.png", 0.4, 1.3, 6.2, 2.7, "Burst-suppression EEG page", { left: true });
  TL(s, "Burst suppression, one of the highly malignant patterns", r.x, r.y + r.h + 0.03, r.w, 0.35, { size: 14, i: true, color: GREY, align: "center" });
  body(s, [
    "103 comatose patients from the TTM trial",
    "EEG recorded after rewarming",
    "Highly malignant: suppressed background, with or without periodic discharges, or burst suppression",
  ], { x: 0.4, y: 4.45, w: 6.2, h: 1.7, size: 16, gap: 6 });
  TL(s, "Specificity for a poor outcome, %", 7.0, 1.25, 5.9, 0.5, { size: 18, color: GREY, align: "center" });
  vbars(s, [
    { label: "Highly malignant pattern", v: 100, show: step === 2, color: RED, red: true },
    { label: "Two malignant features", v: 96, show: step === 2, color: SLATE },
    { label: "One malignant feature", v: 48, show: step === 2, color: SLATE }],
    { x: 7.1, y: 2.3, w: 5.7, h: 2.9, max: 100 });
  q(s, step === 1 ? "Highly malignant EEG: how many of them had a good outcome?" : "None. But only half of those who did poorly had one",
    6.25, { hl: step === 2, size: 22 });
  src(s, "Westhall E et al. Standardized EEG interpretation accurately predicts prognosis after cardiac arrest. Neurology 2016;86:1482-90.");
  s.addNotes(step === 1 ? "A substudy of the Target Temperature Management trial. The EEGs were read with the ACNS terms by people who didn't know the outcome. Highly malignant means a suppressed background, with or without continuous periodic discharges, or burst suppression, with or without discharges."
    : "Specificity 100%: nobody with a highly malignant EEG had a good outcome. Sensitivity was only 50%, so a better-looking EEG doesn't mean a good outcome. Any single malignant feature on its own was useless (48%); two together reached 96%. A benign EEG was almost never seen in patients who did poorly. This is why the European guidelines use the EEG as one of the tests, never the only one, and never while the patient is still sedated.");
  return s;
});
twoStep((step) => {
  const s = slide("Treating the patterns after cardiac arrest (TELSTAR)");
  pairs(s, [
    { label: "Patterns gone for 48 hours", a: { v: 2, text: "2%", show: step === 2 }, b: { v: 56, text: "56%", show: step === 2 } },
    { label: "Poor outcome at 3 months", a: { v: 92, text: "92%", show: step === 2 }, b: { v: 90, text: "90%", show: step === 2 } }],
    { x: 0.8, y: 1.95, w: 7.2, h: 3.4, max: 100, names: ["Standard care", "Antiseizure drugs"] });
  body(s, [
    "172 comatose patients after cardiac arrest with rhythmic or periodic patterns on continuous EEG",
    "Randomized: antiseizure drugs to suppress the patterns for 48 hours, or standard care",
    "Outcome read by people who didn't know the group",
  ], { x: 8.6, w: 4.4, y: 1.55, h: 4.2, size: 18, gap: 10 });
  q(s, step === 1 ? "What do you think they found?" : "The drugs cleaned up the EEG. Outcomes didn't change", 6.25, { hl: step === 2, size: 22 });
  src(s, "Ruijter BJ et al. Treating rhythmic and periodic EEG patterns in comatose survivors of cardiac arrest. N Engl J Med 2022;386:724-34.");
  s.addNotes(step === 1 ? "The Netherlands and Belgium. The patterns showed up a median of 35 hours after the arrest. Treatment was stepped up, antiseizure drugs first and sedatives if needed, until the patterns were gone."
    : "Poor outcome in 79 of 88 treated (90%) and 77 of 84 controls (92%); 3-month mortality 80% and 82%. Suppression for 48 hours in 56% vs 2%. Treated patients stayed longer in the ICU and on the ventilator. The confidence interval (minus 7 to 11 points) can't exclude a small benefit. This is the ictal-interictal continuum question after anoxic injury: in most of these brains the pattern is a sign of the injury, not something you can fix with drugs.");
  return s;
});
// ---- Landmark trials: status epilepticus and monitoring
twoStep((step) => {
  const s = slide("Status that a benzodiazepine didn't stop (ESETT)");
  TL(s, "Seizures stopped and more responsive at 60 minutes, %", 0.8, 1.25, 7.4, 0.5, { size: 18, color: GREY, align: "center" });
  vbars(s, [
    { label: "Levetiracetam", v: 47, show: step === 2 },
    { label: "Fosphenytoin", v: 45, show: step === 2 },
    { label: "Valproate", v: 46, show: step === 2 }],
    { x: 0.9, y: 2.0, w: 7.2, h: 3.3, max: 100 });
  body(s, [
    "384 children and adults in convulsive status after an adequate benzodiazepine dose",
    "Randomized and blinded to one of three IV drugs",
    "Doses per kg (maximum): levetiracetam 60 mg (4,500), fosphenytoin 20 mg PE (1,500), valproate 40 mg (3,000)",
    "Known liver disease or severe kidney disease excluded",
  ], { x: 8.6, w: 4.4, y: 1.55, h: 4.2, size: 18, gap: 10 });
  q(s, step === 1 ? "Which one works best?" : "No drug was better. About half responded to each", 6.25, { hl: step === 2, size: 22 });
  src(s, "Kapur J et al. Randomized trial of three anticonvulsant medications for status epilepticus. N Engl J Med 2019;381:2103-13. PMID 31774955.");
  s.addNotes(step === 1 ? "The Established Status Epilepticus Treatment Trial, funded by the NIH. Primary outcome: seizures stopped and the patient more responsive at 60 minutes, without another drug."
    : "47%, 45% and 46%. The trial stopped early for futility: none was going to beat the others. Hypotension and intubation were a little more frequent with fosphenytoin, deaths a little more frequent with levetiracetam; none of the differences was significant. So you pick by the patient. ESETT excluded known liver disease and severe kidney disease, and valproate is contraindicated in significant hepatic dysfunction: in our patients it's the one to avoid. This is convulsive status after benzodiazepines; it doesn't tell you anything about a diagnostic levetiracetam trial for GPDs. And half didn't respond, which is the next slide.");
  return s;
});
twoStep((step) => {
  const s = slide("After the shaking stops");
  TL(s, "Patients, %", 0.8, 1.25, 7.4, 0.5, { size: 18, color: GREY, align: "center" });
  vbars(s, [
    { label: "Any seizure on the EEG", v: 48, show: step === 2, red: true, color: RED },
    { label: "Still in nonconvulsive status", v: 14, show: step === 2, red: true, color: RED },
    { label: "Coma, no clinical seizures: in NCSE", v: 8, show: step === 2, color: SLATE }],
    { x: 0.9, y: 2.0, w: 7.2, h: 3.3, max: 100 });
  body(s, [
    "DeLorenzo 1998: 164 patients on EEG after convulsive status was controlled (first two bars)",
    "Towne 2000: 236 comatose patients with no clinical signs of seizures (third bar)",
  ], { x: 8.6, w: 4.4, y: 1.55, h: 4.2, size: 18, gap: 12 });
  q(s, step === 1 ? "How many are still seizing on the EEG?" : "Half had seizures on the EEG. One in seven was still in status", 6.25, { hl: step === 2, size: 22 });
  src(s, "DeLorenzo RJ et al. Persistent nonconvulsive status epilepticus after the control of convulsive status epilepticus. Epilepsia 1998;39:833-40. Towne AR et al. Prevalence of nonconvulsive status epilepticus in comatose patients. Neurology 2000;54:340-5.");
  s.addNotes(step === 1 ? "Both from the Medical College of Virginia in Richmond. These two papers are why ICU EEG exists."
    : "DeLorenzo: 79 of 164 (48%) had electrographic seizures after the convulsions stopped, and 23 (14%) were in nonconvulsive status; that group had the highest mortality. Towne: 8% of comatose patients with no clinical signs had NCSE, many after a hypoxic injury or a stroke. The patient who 'stopped seizing but isn't waking up' needs an EEG.");
  return s;
});
twoStep((step) => {
  const s = slide("How long should you record?");
  vbars(s, [
    { label: "Not comatose: first seizure within 24 h", v: 95, show: step === 2, color: SLATE },
    { label: "Comatose: first seizure within 24 h", v: 80, show: step === 2 },
    { label: "Comatose: first seizure after 48 h", v: 13, show: step === 2, red: true, color: RED }],
    { x: 1.0, y: 1.9, w: 7.8, h: 3.3, max: 100 });
  TL(s, "Patients who had a seizure on cEEG", 1.0, 1.25, 7.8, 0.5, { size: 18, color: GREY, align: "center" });
  body(s, [
    "570 ICU patients on continuous EEG",
    "19% had seizures",
    "92% of those were only nonconvulsive",
  ], { x: 9.2, w: 3.8, y: 1.9, h: 3.5, size: 19, gap: 12 });
  q(s, step === 1 ? "How long would you record?" : "24 hours finds most. Comatose patients often need longer", 6.15, { hl: step === 2, size: 22 });
  src(s, "Claassen J et al. Detection of electrographic seizures with continuous EEG monitoring in critically ill patients. Neurology 2004;62:1743-8. PMID 15159471.");
  s.addNotes(step === 1 ? "A routine EEG is 20 to 30 minutes."
    : "Columbia, New York. Of the patients who had seizures, 88% had the first one in the first 24 hours. Not comatose: 95% in 24 hours. Comatose: only 80%, and 13% didn't show a seizure until after 48 hours. A 30-minute EEG misses most of these.");
  return s;
});
twoStep((step) => {
  const s = slide("Who needs more than an hour?");
  table(s, [["2HELPS2B", "Points"],
    ["Frequency >2 Hz of any periodic or rhythmic pattern", "1"],
    ["Sporadic epileptiform discharges", "1"],
    ["LPDs, LRDA or BIPDs", "1"],
    ["Plus features", "1"],
    ["Prior seizure", "1"],
    ["Brief ictal rhythmic discharges (BIRDs)", "2"]],
    { x: 0.6, y: 1.3, w: 7.6, size: 17 });
  table(s, [["Score", "Seizure risk", "Record"], ["0", "~5%", "1 hour"], ["1", "~12%", "12 hours"], ["≥2", ">25%", "≥24 hours"]], { x: 8.6, y: 1.3, w: 4.3, size: 17, noLabel: true });
  if (step === 1) q(s, "Score these two after their first hour", 5.55, { size: 22 });
  else {
    table(s, [["", "First hour", "Score", "Record"],
      ["65M, slow to wake after cardiac surgery", "GRDA at 1.5 Hz, no plus", "0", "1 hour"],
      ["70F after a fall (if her first hour showed only LPDs)", "LPDs at 1 Hz", "1", "12 hours"]],
      { x: 0.6, y: 5.0, w: W - 1.2, size: 16 });
  }
  src(s, "Struck AF et al. JAMA Neurol 2017;74:1419-24, PMID 29052706. Struck AF et al. JAMA Neurol 2020;77:500-7 (1-hour screening).");
  s.addNotes(step === 1 ? "A 65-year-old slow to wake after cardiac surgery whose first hour shows GRDA at 1.5 Hz, and the 70F from earlier if her first hour had shown only LPDs."
    : "Built from a multicenter cEEG database. The 2020 study showed that one hour of screening EEG is enough to sort patients: score 0, the risk of a later seizure is low and an hour is enough; score 1, record 12 hours; 2 or more, at least 24 hours. GRDA isn't on the list and is under 2 Hz with no plus features, so he scores 0. LPDs score 1. Not validated after cardiac arrest.");
  return s;
});
twoStep((step) => {
  const s = slide("Continuous or routine EEG? (CERTA)");
  pairs(s, [
    { label: "Seizures found", a: { v: 4.4, text: "4.4%", show: step === 2 }, b: { v: 15.7, text: "15.7%", show: step === 2 } },
    { label: "Dead at 6 months", a: { v: 48.4, text: "48.4%", show: step === 2 }, b: { v: 48.9, text: "48.9%", show: step === 2 } }],
    { x: 0.8, y: 1.95, w: 7.2, h: 3.4, max: 60, names: ["Two routine EEGs", "Continuous EEG"] });
  body(s, [
    "364 adults with altered consciousness and no recent seizure, Switzerland",
    "Continuous EEG for 30 to 48 hours, or two 20-minute EEGs",
    "Primary outcome: death at 6 months",
  ], { x: 8.6, w: 4.4, y: 1.55, h: 4.2, size: 18, gap: 10 });
  q(s, step === 1 ? "What do you think they found?" : "Three times more seizures found. Same survival", 6.25, { hl: step === 2, size: 22 });
  src(s, "Rossetti AO et al. Continuous vs routine electroencephalogram in critically ill adults with altered consciousness and no recent seizure: a multicenter randomized clinical trial. JAMA Neurol 2020;77:1225-32.");
  s.addNotes(step === 1 ? "The only randomized trial of continuous EEG so far, led from Lausanne."
    : "Mortality 89 of 182 with continuous EEG and 88 of 182 with routine EEG. Continuous EEG found more seizures and led to more antiseizure drug changes, but that didn't change survival or function at 6 months. Small, and many deaths were from the underlying disease. My take: where you can't get continuous EEG, two routine EEGs are a reasonable substitute; it doesn't mean the seizures don't matter.");
  return s;
});
// Salzburg criteria as a flowchart; hi = "possible" lights the path for 'EEG improves, the patient doesn't'
function salzburg(s, X, Y, Wd, Ht, hi) {
  const u = Wd / 12, v = Ht / 5.2, sz = Math.round(12 + 6 * Math.min(1, Wd / 12));
  fbox(s, "Epileptiform discharges >2.5 Hz?", X + 0.2 * u, Y, 6.4 * u, 0.85 * v, "q", sz);
  fbox(s, "NCSE", X + 8.6 * u, Y + 0.1 * v, 3.2 * u, 0.65 * v, "treat", sz);
  farrow(s, X + 6.6 * u, Y + 0.42 * v, X + 8.6 * u, Y + 0.42 * v, "Yes");
  farrow(s, X + 3.4 * u, Y + 0.85 * v, X + 3.4 * u, Y + 1.45 * v);
  s.addText("No", { x: X + 3.5 * u, y: Y + 0.95 * v, w: 0.6, h: 0.3, fontFace: TBL_FONT, fontSize: 14, bold: true, color: GREY, isTextBox: true, margin: 0 });
  fbox(s, "≤2.5 Hz discharges, or rhythmic delta or theta >0.5 Hz, plus one of:", X + 0.2 * u, Y + 1.45 * v, 6.4 * u, 0.95 * v, "q", sz);
  const rows = [["Subtle clinical ictal signs", "NCSE"], ["Typical evolution", "NCSE"],
    ["EEG and patient improve after an IV antiseizure drug", "NCSE"], ["EEG improves, the patient doesn't", "Possible NCSE"]];
  rows.forEach(([c, r], i) => {
    const yy = Y + (2.65 + i * 0.66) * v, lit = hi === "possible" && i === 3;
    fbox(s, c, X + 0.6 * u, yy, 6.0 * u, 0.56 * v, lit ? "decide" : "cond", sz - 1);
    farrow(s, X + 6.6 * u, yy + 0.28 * v, X + 8.6 * u, yy + 0.28 * v);
    fbox(s, r, X + 8.6 * u, yy, 3.2 * u, 0.56 * v, i === 3 ? (lit ? "decide" : "watch") : "treat", sz - 1);
  });
  fline(s, X + 0.35 * u, Y + 2.4 * v, X + 0.35 * u, Y + (2.65 + 3 * 0.66 + 0.28) * v);
  rows.forEach((_, i) => farrow(s, X + 0.35 * u, Y + (2.65 + i * 0.66 + 0.28) * v, X + 0.6 * u, Y + (2.65 + i * 0.66 + 0.28) * v));
}
{
  const s = slide("Nonconvulsive status: the Salzburg criteria");
  salzburg(s, 0.9, 1.35, W - 1.8, 5.3);
  src(s, "Leitinger M et al. Lancet Neurol 2016;15:1054-62 (sensitivity 97.7%, specificity 89.6% in the validation cohort). For patients without a known epileptic encephalopathy.");
  s.addNotes("Salzburg, Austria. This is how the benzodiazepine or levetiracetam trial fits in. If the discharges go away and the patient wakes up, it was NCSE. If the EEG cleans up but the patient doesn't change, it is only possible NCSE: benzodiazepines make GPDs disappear from almost any cause, including metabolic ones. Independent cohorts since 2016 found good sensitivity but more false positives than the original paper.");
}

// ---------------------------------------------------------------- Back to 61M and the liver
sec("The liver");
patientPage("Back to our patient", "61M with cirrhosis, day 3", "divider-ward.jpg", "a hospital ward bed by a window", "right",
  "Now you can read his EEG.");
[1, 2, 3].forEach((step) => {
  if (step > 1) cont();
  const s = slide("His EEG on day 3");
  const alts = ["Ten-second EEG page from the patient on day 3", "The same page with the periodic discharges marked", "Three seconds of the page in a referential montage, a mark over each discharge, a slanted line for the front-to-back lag, and one complex enlarged with its three phases labeled A, B and C"];
  if (step < 3) {
    pic(s, ["eeg-61m-day3.png", "eeg-61m-day3-hl.png"][step - 1], 0.3, 1.15, 9.3, 4.95, alts[step - 1], { left: true });
    sideHead(s, step, "map-gpd-frontal.png", "The big positive phase, largest frontally. Seen from above", "3D head seen from above, nose up, red over the frontal region at Fp1, Fp2 and Fz");
  } else pic(s, "eeg-61m-day3-zoom.png", 0.6, 1.15, W - 1.2, 4.95, alts[2]);
  q(s, ["Now, what do you see?", "GPDs with triphasic morphology, 1.5 to 2 Hz, frontal maximum, slow background",
    "Three phases (A, B, C), about 1.7 a second, a little later toward the back"][step - 1], 6.2, { hl: step > 1, size: step === 1 ? 22 : 20 });
  src(s, step === 3 ? DRAWN_REF : DRAWN + (step === 2 ? MAPSRC : ""));
  s.addNotes(["Go through the order: background, symmetry, reactivity, state, then what's on top.",
    "Slow background, symmetric, no reactivity to voice. On top, generalized periodic discharges at about 1.5 to 2 per second, biggest frontally. A few years ago the report would have said 'triphasic waves, consistent with metabolic encephalopathy', and everybody would have read that as HE.",
    "Here is what makes them triphasic. One complex at F3: a small negative phase up (A), a big positive phase down (B), and a slower negative phase (C). Count the red marks against the 1-second lines: a little under 2 a second. And they reach the back of the head a little over 100 ms after the front: the anterior-posterior lag (ACNS: a consistent delay of more than 100 ms). This view is referential, each electrode against the linked ears, because that's where lag and polarity are read. Neither the morphology nor the lag tells you the cause."][step - 1]);
});
twoStep((step) => {
  const s = slide("Is he seizing?");
  pic(s, step === 1 ? "eeg-61m-day3.png" : "eeg-61m-day3-hl.png", 0.6, 1.15, W - 1.2, 4.6, step === 1 ? "His day 3 page" : "His day 3 page with the discharges marked");
  if (step === 1) q(s, "Does it meet the criteria for a seizure?", 6.0);
  else body(s, [
    { t: "No seizure on this page: 2.5 Hz or less and no evolution", hl: true, b: true, nb: true, align: "center" },
    { t: "GPDs at about 1.7 Hz, more than 1 and up to 2.5 Hz over 10 seconds: the ictal-interictal continuum", nb: true, align: "center", size: 19 },
  ], { x: 0.6, y: 5.8, w: W - 1.2, h: 1.15, size: 21, gap: 4 });
  src(s, DRAWN + " Hirsch LJ et al. J Clin Neurophysiol 2021;38:1-29.");
  s.addNotes(step === 1 ? "Use the ruler from earlier: how fast, and does it change?"
    : "About 1.7 per second, the same for the whole page, no evolution: no definite seizure in this epoch. More than 1 and up to 2.5 Hz averaged over 10 seconds puts it on the ictal-interictal continuum. That is a description of the EEG, not a treatment order: whether to do a drug trial depends on the patient, how much of the record it fills and the likely cause. Triphasic morphology doesn't protect against seizures either.");
  return s;
});
{
  const s = slide("Where the name came from");
  table(s, [["1949", "Asterixis (Adams, Foley)"],
    ["1950", "Slow waves in hepatic coma"],
    ["1955", "'Triphasic waves' (Bickford, Butt)"],
    ["1957", "EEG grades (Sherlock's group)"]],
    { x: 0.5, y: 1.5, w: 5.3, size: 17, header: false });
  CAP(s, "1949 and 1950: Boston City Hospital", 0.5, 4.5, 5.3);
  spot(s, "bickford-1955.png", 6.0, 1.2, 7.0, 5.6, "Title and Figure 1 of Bickford and Butt 1955: 1950s ink tracings from two patients in hepatic coma with groups of triphasic waves");
  src(s, "Foley JM, Watson CW, Adams RD. Trans Am Neurol Assoc 1950;51:161-5. Bickford RG, Butt HR. J Clin Invest 1955;34:790-9, PMID 14381508. Parsons-Smith BG et al. Lancet 1957;273:867-71.");
  s.addNotes("Raymond Adams and Joseph Foley named asterixis, from the Greek for 'not fixed', at Boston City Hospital, about a mile from here, and then described the EEG in hepatic coma. Bickford and Butt at Mayo gave the triphasic wave its name in 1955: these are their tracings. Two years later Sheila Sherlock's group in London graded the EEG in liver disease. So triphasic waves and the liver have been linked from the start, which is part of why people still read them as HE.");
}
twoStep((step) => {
  const s = slide("What else does this?");
  table(s, [["Cause", "In a patient with cirrhosis"],
    [ans(step, "Hepatic encephalopathy"), ans(step, "Precipitant, lactulose response")],
    [ans(step, "Uremia, AKI"), ans(step, "HRS-AKI, ATN")],
    [ans(step, "Sepsis"), ans(step, "SBP, pneumonia, line")],
    [ans(step, { t: "Drugs: cefepime, lithium, baclofen, ifosfamide", b: true }), ans(step, { t: "Renal dose for the real GFR", b: true })],
    [ans(step, "Hyponatremia, hypercalcemia, hypoglycemia"), ans(step, "Na 129")],
    [ans(step, "Nonconvulsive status"), ans(step, "EEG plus an IV drug trial")]],
    { x: 0.6, y: 1.4, w: W - 1.2, size: 18, noLabel: true });
  if (step === 1) q(s, "What can cause GPDs with triphasic morphology?", 5.9);
  src(s, "Faigle R, Sutter R, Kaplan PW. J Clin Neurophysiol 2013;30:505-16, PMID 24084183. Kaplan PW, Sutter R. J Clin Neurophysiol 2015;32:401-5.");
  s.addNotes(step === 1 ? "Ask the room. They'll get HE and uremia."
    : "The pattern is not specific for HE, or even for metabolic encephalopathy. Older series found more renal than hepatic causes, and plenty of patients with no metabolic problem at all. In our patient three of these overlap: HE, AKI and a drug that builds up in AKI.");
  return s;
});
twoStep((step) => {
  const s = slide("Day 3: your call");
  const r = pic(s, step === 1 ? "eeg-61m-day3.png" : "eeg-61m-day3-hl.png", 0.4, 1.3, 6.6, 3.9, step === 1 ? "His day 3 EEG" : "His day 3 EEG with the discharges marked");
  CAP(s, "His EEG, day 3. Creatinine 3.4, cefepime 2 g q8h", r.x, r.y + r.h + 0.08, r.w);
  s.addText("What would you do first?", { x: 7.3, y: 1.3, w: 5.7, h: 0.7, fontFace: "Georgia", fontSize: 24, bold: true, valign: "middle", color: "000000", isTextBox: true, margin: 0 });
  ["More lactulose", "An antiseizure drug", "Stop cefepime, change the antibiotic", "Dialysis"].forEach((o, i) => {
    const hit = step === 2 && i === 2;
    s.addText([{ text: "ABCD"[i] + ".  " + o, options: { highlight: hit ? HL : undefined, bold: hit } }],
      { x: 7.4, y: 2.2 + i * 0.85, w: 5.6, h: 0.75, fontFace: "Georgia", fontSize: 21, valign: "middle", color: "000000", isTextBox: true, margin: 0 });
  });
  if (step === 2) TL(s, "Meropenem, renally dosed. Neurology asks for an IV levetiracetam trial on the EEG", 7.4, 5.75, 5.6, 1.0, { size: 17 });
  src(s, "Hirsch LJ et al. J Clin Neurophysiol 2021;38:1-29. Payne LE et al. Crit Care 2017;21:276.");
  s.addNotes(step === 1 ? "Let them vote."
    : "The single most useful step is stopping the drug. Keep the lactulose and rifaximin. Many neurologists would do a trial with a nonsedating drug (levetiracetam), or a small benzodiazepine dose while watching the EEG and the patient. In a patient with HE, lorazepam can make him sleepier and muddy the answer. Dialysis clears cefepime if he gets worse.");
  return s;
});
paperQ("Cefepime", "payne-2017.png", "Payne LE et al. Cefepime-induced neurotoxicity: a systematic review. Crit Care 2017;21:276",
  (s, R) => {
    TL(s, "EEG findings, in those who had an EEG", R.x, R.y - 0.05, R.w, 0.4, { size: 16, color: GREY, align: "center" });
    vbars(s, [{ label: "Triphasic waves", v: 40 }, { label: "Focal sharp waves", v: 39 }, { label: "NCSE", v: 25, red: true, color: RED }, { label: "Myoclonic status", v: 7 }],
      { x: R.x, y: R.y + 0.85, w: R.w, h: 1.3, max: 50 });
    TL(s, "Dose, all 135 patients", R.x, R.y + 3.2, R.w, 0.4, { size: 16, color: GREY, align: "center" });
    vbars(s, [{ label: "Too high for the kidney", v: 48, color: SLATE }, { label: "Toxic at a correct dose", v: 26, red: true, color: RED }],
      { x: R.x + 0.9, y: R.y + 4.05, w: R.w - 1.8, h: 0.85, max: 50 });
  },
  "Payne LE et al. Crit Care 2017;21:276. PMID 29137682.",
  ["A systematic review of case reports and series, 1980 to 2016: 135 patients in 37 reports.",
    "Of those who had an EEG: triphasic waves in 40%, focal sharp waves 39%, NCSE 25%, myoclonic status 7%. Almost half got a dose too high for their kidney function, but a quarter were toxic at an appropriate dose, which is the more useful number. Symptoms started a median of a few days after the first dose and got better in 89% once the drug was stopped or dialyzed. Cirrhosis makes it worse: creatinine overestimates the GFR, so the 'renal dose' is often still too high."]);
twoStep((step) => {
  const s = slide("The levetiracetam trial");
  pic(s, "eeg-61m-lev.png", 0.6, 1.15, W - 1.2, 4.9, "Two 8-channel pages: before, with periodic discharges, and 15 minutes after IV levetiracetam, with only slow background");
  if (step === 1) q(s, "An hour later he is no more awake. What do you call this?", 6.25, { size: 22 });
  else q(s, "Possible NCSE at most. Cefepime is still the likely cause", 6.25, { hl: true, size: 22 });
  src(s, DRAWN + " Leitinger M et al. Lancet Neurol 2016;15:1054-62. Leitinger M et al. Epilepsia 2023;64:2351-60. Hirsch LJ et al. J Clin Neurophysiol 2021;38:1-29.");
  s.addNotes(step === 1 ? "Same 8 channels, before and after. A diagnostic trial: about two thirds to three quarters of a status loading dose, for levetiracetam 40 mg/kg over 5 minutes, up to 60 mg/kg or 4,500 mg in all, given on the EEG, with a set exam before and after and at least 15 minutes of watching."
    : "The discharges went away, the patient didn't change, and what's left is slow background, not a normal one. By Salzburg that is possible NCSE, not NCSE. ACNS 2021 also wants the pattern to have filled at least 10 continuous minutes or 20% of an hour before the drug, which two 10-second samples can't show. Antiseizure drugs can make GPDs go away in toxic and metabolic encephalopathy without fixing the encephalopathy. So how do you know the discharges were making him worse? You don't; the exam, the background and the next days decide. Don't escalate to anesthetic coma to get rid of this pattern. Neurology kept levetiracetam for now; we had already stopped the cefepime.");
  return s;
});
twoStep((step) => {
  const s = slide("Day 5");
  pic(s, "eeg-61m-day3v5.png", 0.3, 1.2, 7.8, 5.4, "Day 3 page above the day 5 page, 8 channels each", { left: true });
  if (step === 1) q(s, "What changed?", 3.2, { x: 8.3, w: 4.8, h: 1.0 });
  else {
    table(s, [["", "Day 3", "Day 5"],
      ["Mental status", { t: "Opens eyes to voice", red: true }, "Awake, follows commands"],
      ["Ammonia, µmol/L", { t: "88", red: true }, { t: "85", red: true }],
      ["Creatinine, mg/dL", { t: "3.4", red: true }, { t: "3.1", red: true }],
      ["Cefepime", "2 g q8h", "Stopped day 3"]],
      { x: 8.3, y: 1.3, w: 4.8, size: 14 });
    TL(s, "No periodic discharges, mild diffuse slowing", 8.3, 5.0, 4.8, 1.0, { size: 19, hl: true, b: true });
  }
  src(s, DRAWN);
  s.addNotes(step === 1 ? "Day 3 on top, day 5 below, same channels."
    : "He woke up over 48 hours with almost the same ammonia and kidney function. The EEG still shows mild to moderate generalized slowing, which is what you expect with cirrhosis and some HE. This was cefepime neurotoxicity on top of HE.");
  return s;
});
{
  const s = slide("His week");
  pic(s, "course-61m.png", 0.4, 1.2, W - 0.8, 5.6, "Days 0 to 5 on one chart: cefepime until day 3, then meropenem and levetiracetam; mental status worst on day 3 and awake by day 5; ammonia 92, 88, 85; creatinine 2.9, 3.4, 3.1; EEG GPDs on day 3, slowing without GPDs on day 5");
  src(s, "Case course drawn for this talk.");
  s.addNotes("The whole case on one page. The ammonia barely moved and the creatinine was about the same on day 5 as on day 3. What changed was the cefepime. The EEG followed the drug, and so did he.");
}
twoStep((step) => {
  const s = slide("How does the EEG change as HE worsens?");
  const r = pic(s, "he-strips.png", 1.2, 1.25, 6.6, 4.6, "Four unlabeled 4-second strips with more and more slowing, shown out of order");
  const lab = [["Third", "Delta, GPDs with triphasic morphology"], ["First, mildest", "Alpha about 8 Hz, the low edge of normal"],
    ["Fourth, most severe", "Low-voltage delta"], ["Second", "Theta, some delta"]];
  lab.forEach((l, i) => {
    const y = r.y + (r.h / 4) * i + r.h / 8;
    TL(s, "ABCD"[i], 0.5, y - 0.3, 0.6, 0.6, { b: true, size: 26, align: "center", valign: "middle" });
    if (step === 2) s.addText([{ text: l[0], options: { bold: true, highlight: HL, breakLine: true } }, { text: l[1], options: { fontSize: 16 } }],
      { x: 8.05, y: y - 0.45, w: 5.0, h: 0.9, fontFace: "Georgia", fontSize: 19, valign: "middle", color: "000000", isTextBox: true, margin: 0 });
  });
  if (step === 1) q(s, "Put these in order, mildest first", 6.2);
  else body(s, [
    { t: "B, D, A, C", hl: true, b: true, nb: true, align: "center", size: 22 },
    { t: "The EEG slows as HE worsens, but it can't give you the grade", nb: true, align: "center", size: 19 },
  ], { x: 0.6, y: 5.95, w: W - 1.2, h: 0.95, gap: 2 });
  src(s, DRAWN + " Single channel, 4 s each, gray lines 1 s apart. Typical findings; the pattern varies.");
  s.addNotes(step === 1 ? "Count waves between the gray lines. One of them has discharges on it."
    : "The usual progression: the posterior rhythm slows toward 8 Hz (which can still be normal), then theta takes over, then delta, often with GPDs with triphasic morphology, then slow low-voltage activity and in the worst cases suppression. West Haven grades are clinical, and the EEG follows them only loosely, so don't grade HE from the EEG; covert HE takes in both minimal HE and grade 1. One channel can't show you that a pattern is generalized, and triphasic morphology doesn't belong to one grade. Where the EEG really earns its place in HE: an unexplained coma, myoclonus, a patient not improving on treatment, or the question of seizures.");
  return s;
});
{
  const s = slide("London, 1957");
  pic(s, "parsons-smith-1957-title.png", 0.5, 1.3, 6.4, 4.5, "Title block: Parsons-Smith, Summerskill, Dawson and Sherlock, The electroencephalograph in liver disease, Lancet 1957");
  const f = pic(s, "parsons-smith-1957-fig6.png", 7.4, 1.2, 5.4, 5.3, "Figure 6 of Parsons-Smith 1957: EEG grade (0, A to E) plotted against neuropsychiatric grade (0 to 4), one dot per record");
  TL(s, "EEG grade rose with the clinical grade, but each clinical grade spans several EEG grades", 0.6, 6.0, 6.3, 0.9, { size: 18 });
  src(s, "Parsons-Smith BG, Summerskill WHJ, Dawson AM, Sherlock S. The electroencephalograph in liver disease. Lancet 1957;273:867-71, figure 6.");
  s.addNotes("Sheila Sherlock's group graded 157 EEGs from 66 patients, A to E, and plotted them against the bedside grade. You can see the trend, and you can see the spread. And 17 records from patients with no detectable neuropsychiatric problem already showed grade B changes: covert HE, before anyone called it that.");
}
{
  const s = slide("Covert HE: where the EEG fits");
  table(s, [["Test", "Catch"],
    ["PHES (paper and pencil)", "Norms by country, learning effect"],
    ["Animal naming, Stroop (EncephalApp)", "Education and age"],
    ["Critical flicker frequency", "A device, color vision"],
    ["Spectral EEG", "Needs an EEG and software; no cooperation, no learning effect"]],
    { x: 0.5, y: 1.4, w: 6.9, size: 15 });
  pic(s, "covert-spectra.png", 7.6, 1.3, 5.4, 3.9, "Two power spectra: a normal one peaking at 10 Hz and one in covert HE peaking at 7 Hz");
  q(s, "Spectral EEG: the peak frequency moves down, theta power goes up", 5.85, { size: 21 });
  src(s, "Vilstrup H et al. Hepatology 2014;60:715-35. Amodio P et al. J Hepatol 2008;49:346-53. Spectra drawn for this talk.");
  s.addNotes("The guideline lists EEG among the accepted tests for covert HE. Its advantages are that the patient doesn't have to do anything and it can't be practiced. The disadvantage is that it needs an EEG and someone to analyze it, so in the US almost nobody uses it clinically. Automated EEG measures (and the bispectral index, studied for grading overt HE) are the bridge between this and the AI section.");
}
patientPage("24F, day 2", "Acetaminophen, grade 3 HE, intubated", "divider-icu.jpg", "an ICU bed with a patient's head wrapped in EEG electrode gauze", "left",
  "Second patient. Acetaminophen overdose three days ago, grade 3 HE, intubated for airway on day 2.");
{
  const s = slide("Day 2");
  table(s, [["", "Day 2"],
    ["GCS", { t: "E1 VT M4", red: true }],
    ["Pupils", "3 mm, reactive"],
    ["Ammonia, µmol/L", { t: "180", red: true }],
    ["INR", { t: "6.8", red: true }],
    ["Lactate, mmol/L", { t: "4.1", red: true }],
    ["Creatinine, mg/dL", { t: "2.4, on CRRT", red: true }],
    ["Sedation", "Propofol"]],
    { x: 0.6, y: 1.3, w: 6.6, size: 17 });
  pic(s, "icu-bed-w.jpg", 7.5, 1.3, 5.5, 4.4, "Watercolor of an ICU bed with a patient's head wrapped in EEG electrode gauze");
  q(s, "Does she need an EEG? An antiseizure drug?", 6.0, { size: 22 });
  s.addNotes("She meets King's College criteria and is listed. On propofol, you can't examine her for seizures, and seizures raise intracranial pressure. Ask the room before the next slide.");
}
eegQ("24F, hour 6 of her EEG", "eeg-24f-hour6.png", "The nurse saw nothing. What is this?",
  "An electrographic seizure: about 13 seconds, starts right temporal, slows and spreads",
  ["Same patient, propofol running. Nothing moved at the bedside.",
    "A nonconvulsive seizure in a sedated patient with ALF: low-amplitude rhythmic activity in the right temporal chain that gets bigger and slower and spreads to the right parasagittal chain, then stops, with right-sided slowing after. A 20-second page so the whole seizure is on one screen: about 13 seconds, evolving. Nobody would have known without the EEG. Seizures raise ICP and cerebral oxygen demand, which is the argument the phenytoin trials were testing."],
  null, { map: "map-seizure-right.png", mapCap: "3 to 7 Hz power, seconds 10 to 16. It shows the side, not the exact focus", mapAlt: "3D head from the right, red over the right temporal region" });
twoStep((step) => {
  const s = slide("Phenytoin in ALF: two trials");
  if (step === 2) {
    pic(s, "ellis-2000-title.png", 0.6, 1.2, 5.9, 1.0, "Title block: Ellis, Wendon and Williams, Hepatology 2000");
    pic(s, "bhatia-2004-title.png", 6.85, 1.2, 5.9, 1.0, "Title block: Bhatia, Batra and Acharya, J Hepatol 2004");
  }
  pairs(s, [
    { label: "Ellis 2000, London: seizures confirmed on the EEG", a: { v: 32, text: "7 of 22\n32%", show: step === 2 }, b: { v: 15, text: "3 of 20\n15%", show: step === 2 } },
    { label: "Bhatia 2004, New Delhi: clinical seizures", a: { v: 23, text: "5 of 22\n23%", show: step === 2 }, b: { v: 25, text: "5 of 20\n25%", show: step === 2 } }],
    { x: 1.6, y: 3.0, w: 10.1, h: 2.3, max: 40, names: ["Control", "Phenytoin"], labSize: 17 });
  q(s, step === 1 ? "What do you think they found?" : "No survival benefit in either. Consider continuous EEG in grade 3 to 4 HE; don't give prophylactic phenytoin", 6.3,
    { hl: step === 2, size: step === 1 ? 24 : 19 });
  src(s, "Ellis AJ, Wendon JA, Williams R. Hepatology 2000;32:536-41. Bhatia V, Batra Y, Acharya SK. J Hepatol 2004;41:89-96.");
  s.addNotes(step === 1 ? "Both trials randomized 42 patients with ALF to phenytoin or not. Ellis looked for seizures on a bedside EEG monitor, Bhatia at the bedside."
    : "Ellis at King's: the bedside monitor confirmed seizures in 7 of 22 controls and 3 of 20 on phenytoin. Three more controls were suspected but the scalp contact was too poor to confirm, so the abstract and Table 2 say 10 of 22. If someone quotes 10, that's why. There was less cerebral edema at autopsy (2 of 9 against 7 of 10) but no survival difference. Bhatia at AIIMS: 5 of 22 controls and 5 of 20 on phenytoin had clinical seizures, no difference in edema or survival, about 70% mortality in both. Different endpoints, both small. In grade 3 to 4 HE, and especially once she is sedated and paralyzed or has myoclonus or an unexplained change, continuous EEG is reasonable; treat seizures you find; don't give prophylactic phenytoin. Nobody has shown that monitoring everyone improves outcomes.");
  return s;
});
twoStep((step) => {
  const s = slide("Day 10 after liver transplant");
  TL(s, "55M on tacrolimus, trough 14 ng/mL, BP 178/96. First generalized seizure. His EEG after the seizure:", 0.6, 1.2, W - 1.2, 0.8, { size: 20 });
  pic(s, step === 1 ? "eeg-pres.png" : "eeg-pres-hl.png", 0.3, 1.95, 8.1, 4.3, step === 1 ? "EEG page from the patient after transplant" : "His EEG with the occipital slowing and sharp waves marked", { left: true });
  if (step === 1) {
    q(s, "Where would you look on his MRI?", 3.4, { x: 8.6, w: 4.4, h: 1.2 });
    src(s, DRAWN);
  } else {
    const m = pic(s, "pres-mri.png", 8.6, 1.95, 4.4, 3.8, "Axial T2 MRI with bright vasogenic edema in both parieto-occipital regions");
    CAP(s, "Axial T2: parieto-occipital edema", m.x - 0.3, m.y + m.h + 0.05, m.w + 0.6);
    q(s, "The back of the head: PRES", 6.4, { x: 0.6, w: W - 1.2, hl: true, size: 22 });
    src(s, "Hinchey J et al. A reversible posterior leukoencephalopathy syndrome. N Engl J Med 1996;334:494-500. MRI: Radiopaedia.org, posterior reversible encephalopathy syndrome, case 9. EEG drawn for this talk.");
  }
  s.addNotes(step === 1 ? "Look at which channels are abnormal."
    : "Posterior reversible encephalopathy syndrome. The EEG shows posterior slowing and occipital sharp waves, sometimes occipital seizures. Calcineurin inhibitors, hypertension and low magnesium after transplant. Control the blood pressure, correct magnesium, lower the tacrolimus or switch, and treat seizures. Hinchey and Caplan's group described it in 1996; I believe the Boston authors were at New England Medical Center, which is now Tufts Medical Center, but check the affiliations before saying so.");
  return s;
});

// ---------------------------------------------------------------- Future
sec("Where it's heading");
patientPage("Where it's heading", "Trends, rapid EEG and AI", "divider-future.jpg", "a slim EEG headband resting on a folded hospital blanket", "right",
  "The EEG hardware has changed little in 70 years. This section is about faster set-up, compressed displays and automated reads.");
{
  const s = slide("How a spectrogram is made");
  pic(s, "spectrogram-howto.png", 0.3, 1.4, W - 0.6, 4.6, "Four panels with arrows: a few seconds of EEG, its power spectrum, the spectrum turned into one vertical column of color, and many columns side by side making a spectrogram");
  TL(s, "Time runs left to right, frequency goes up, and the color is how much power there is", 0.9, 6.1, W - 1.8, 0.6, { size: 20, align: "center" });
  src(s, "Drawn for this talk (simulated).");
  s.addNotes("Before the next slide, how the picture is built. Take a few seconds of one channel, ask how much of each frequency is in it, and paint that as one column: blue for little power, red for a lot. Do it again for the next few seconds and put the column beside the first. Four hours fit on one screen. This is how ICU teams screen hours of EEG.");
}
threeStep((step) => {
  const s = slide("Four hours on one screen");
  if (step < 3) {
    pic(s, step === 1 ? "spectrogram.png" : "spectrogram-hl.png", 0.6, 1.2, W - 1.2, 4.7, step === 1 ? "Four-hour EEG spectrogram" : "The same spectrogram with each seizure bracketed and the treatment marked");
    q(s, step === 1 ? "What happened?" : "Eleven seizures before treatment, none after", 6.2, { hl: step === 2, size: 22 });
  } else {
    pic(s, "spectrogram-hl.png", 0.6, 1.2, 7.4, 3.0, "The spectrogram with the seizures marked, smaller");
    const r = pic(s, "flame-raw.png", 8.3, 1.2, 4.7, 4.0, "Ten seconds of raw EEG from the left temporal chain during one seizure");
    CAP(s, "The start of one flame on the raw EEG", r.x - 0.2, r.y + r.h + 0.05, r.w + 0.4);
    q(s, "The raw EEG still has to be read", 6.2, { size: 22 });
  }
  src(s, "Illustrative spectrogram and page drawn for this talk (simulated).");
  s.addNotes(step === 1 ? "A spectrogram from the left hemisphere: time across, frequency up, power as color."
    : step === 3 ? "Each flame on the trend is a stretch of raw EEG like this one. Chewing, suction and patting make flames too, so somebody has to open the page."
    : "Quantitative EEG compresses hours into one picture. Each 'flame' is a seizure: power climbs, then slides down in frequency as the seizure slows, like the 70-year-old's page. ICU nurses and fellows can learn to spot them and call neurology, but the raw EEG still has to be read: chewing and suction make flames too.");
  return s;
});
{
  const s = slide("EEG in 5 minutes");
  spot(s, "rapid-eeg-headband-w.jpg", 0.6, 1.3, 5.6, 5.4, "Watercolor of a disposable EEG headband", "Gemini spot: disposable EEG headband (rapid-eeg-headband.jpg)");
  body(s, [
    "A disposable headband any trained ICU nurse can place",
    "Automated seizure-burden alert",
    "Answers 'is she seizing?' before a tech can come in",
    "DECIDE: the bedside call on NCSE, before and after the headband: sensitivity 77.8% to 100%, specificity 63.9% to 89%",
    "EEG on in about 5 minutes, against 239 minutes for a conventional EEG",
    "Still needs a full EEG if it's positive",
  ], { x: 6.7, w: 6.2, y: 1.4, h: 5.4, size: 19, gap: 10 });
  src(s, "Vespa PM et al. Evaluating the clinical impact of rapid response electroencephalography: the DECIDE multicenter prospective observational clinical study. Crit Care Med 2020;48:1249-57.");
  s.addNotes("Most hospitals don't have an EEG tech in-house around the clock. These systems use a limited set of electrodes and an algorithm that measures seizure burden; the tracing goes to a neurologist remotely. The DECIDE study was manufacturer-supported and observational.");
}
paperQ("SCORE-AI", "score-ai-2023.png", "Tveit J et al. Automated interpretation of clinical electroencephalograms using artificial intelligence. JAMA Neurol 2023;80:805-12",
  (s, R) => {
    table(s, [["Trained on", "30,493 routine EEGs, 17 experts"],
      ["Tested on", "9,785 EEGs and 100 multicenter EEGs"],
      ["AUC by abnormality", "0.89 to 0.96"],
      ["Epileptiform or not, 60 video-EEG cases", { t: "88.3% accurate, similar to experts", b: true }],
      ["ICU recordings", { t: "Not tested", red: true }]],
      { x: R.x, y: R.y + 0.4, w: R.w, size: 17, header: false });
    pic(s, "score-ai-roc.png", 0.6, 2.85, 6.0, 4.0, "ROC curves from the SCORE-AI paper for the five categories");
  },
  "Tveit J et al. JAMA Neurol 2023;80:805-12. PMID 37338864.",
  ["A deep learning model that reads a whole routine EEG and sorts it: normal, or abnormal and which kind (epileptiform focal or generalized, nonepileptiform focal or diffuse).",
    "Developed by a Scandinavian group on EEGs read with the SCORE structured system. It matched experts on the main categories. It is meant for routine outpatient EEGs, not ICU recordings, and the authors pitch it for places without enough readers. The model doesn't see the patient."]);
twoStep((step) => {
  const s = slide("SPaRCNet: the ICU patterns");
  if (has("sparcnet-2023.png")) shot(s, "sparcnet-2023.png", 0.6, 1.3, 5.2, 2.2, "Title block: Jing J et al. Neurology 2023");
  else holder(s, 0.6, 1.3, 5.2, 2.2, "Title block from the PDF: Jing J et al. Neurology 2023;100:e1750-62 (sparcnet-2023.png)");
  body(s, ["6,095 EEGs from 2,711 patients at MGH", "50,697 segments, each read by 20 experts", "Six classes: seizure, LPD, GPD, LRDA, GRDA, other"],
    { x: 0.6, y: 2.55, w: 5.2, h: 2.8, size: 19, gap: 10 });
  TL(s, "Experts it outperformed, %", 6.2, 1.3, 6.8, 0.5, { size: 18, color: GREY, align: "center" });
  // the median line goes behind the bars, so it never crosses a number
  if (step === 2) s.addShape(pres.shapes.LINE, { x: 6.2, y: 3.7, w: 5.9, h: 0, line: { color: RED, width: 1.75, dashType: "dash" } });
  vbars(s, [
    { label: "Seizure", v: 45, show: step === 2 }, { label: "LPD", v: 20, show: step === 2, color: SLATE },
    { label: "GPD", v: 50, show: step === 2, color: SLATE }, { label: "LRDA", v: 75, show: step === 2, color: SLATE },
    { label: "GRDA", v: 55, show: step === 2, color: SLATE }],
    { x: 6.2, y: 1.9, w: 5.8, h: 3.6, max: 100, inside: true });
  if (step === 1) q(s, "How do you think it did?", 6.3, { x: 6.2, w: 6.8 });
  else {
    s.addText("Median expert", { x: 12.15, y: 3.45, w: 1.0, h: 0.5, fontFace: "Calibri", fontSize: 15, color: RED, valign: "middle", isTextBox: true, margin: 0 });
  }
  src(s, "Jing J et al. Development of expert-level classification of seizures and rhythmic and periodic patterns during EEG interpretation. Neurology 2023;100:e1750-62. PMID 36878708.");
  s.addNotes(step === 1 ? "Boston, the Westover group at MGH and Beth Israel."
    : "For seizures it did better than 45% of the 20 experts, for LRDA better than 75%. Anything above the line beat the median expert. Expert-level, not super-human, and the experts disagree with each other on these patterns, so a model that gives the same answer every time is useful even when it is no better than they are. None of this is approved to replace the neurologist's read.");
  return s;
});
{
  const s = slide("EEG at home");
  spot(s, "behind-ear-eeg-w.jpg", 0.6, 1.3, 5.2, 5.4, "Watercolor of a small behind-the-ear EEG recorder", "Gemini spot: small behind-the-ear recorder with a thin lead (behind-ear-eeg.jpg)");
  body(s, [
    "Behind-the-ear and subscalp EEG: weeks to months at home",
    "Counting seizures patients don't notice, and trying to forecast them",
    "Sleep and anesthesia depth already use processed EEG",
  ], { x: 6.3, w: 6.6, y: 1.5, h: 5.2, size: 21, gap: 14 });
  src(s, "Devices in clinical use and trials; examples only.");
  s.addNotes("A 30-minute EEG in the lab samples a tiny part of someone's life. Patients count their seizures badly; a recorder under the scalp counts them for months.");
}
twoStep((step) => {
  const s = slide("Responsive neurostimulation");
  const r = pic(s, "rns-loop.png", 0.4, 1.3, 6.5, 3.25, "Simulated intracranial EEG: a rhythmic seizure starts, the device detects it, a short stimulation follows, and the background returns");
  TL(s, "Simulated recording from an electrode on the seizure focus", r.x, r.y + r.h + 0.03, r.w, 0.35, { size: 14, i: true, color: GREY, align: "center" });
  body(s, [
    "191 adults with focal seizures that drugs didn't control",
    "Electrodes on the focus, the device in the skull",
    "Randomized to stimulation or sham for the blinded period",
  ], { x: 0.4, y: 5.0, w: 6.5, h: 1.2, size: 16, gap: 4 });
  TL(s, "Fewer seizures than before, %", 7.2, 1.25, 5.8, 0.5, { size: 18, color: GREY, align: "center" });
  vbars(s, [
    { label: "Sham, blinded", v: 17, show: step === 2, color: SLATE },
    { label: "Stimulation, blinded", v: 38, show: step === 2 },
    { label: "Stimulation at 9 years", v: 75, show: step === 2 }],
    { x: 7.3, y: 2.1, w: 5.6, h: 3.2, max: 100 });
  q(s, step === 1 ? "How much does it help?" : "38% fewer seizures, against 17% with sham. 75% fewer by 9 years", 6.25, { hl: step === 2, size: 22 });
  src(s, "Morrell MJ et al. Neurology 2011;77:1295-1304, PMID 21917777. Nair DR et al. Nine-year prospective efficacy and safety of brain-responsive neurostimulation for focal epilepsy. Neurology 2020;95:e1244-56, PMID 32690786. Trace simulated.");
  s.addNotes(step === 1 ? "An EEG that reads itself and acts. The device watches the intracranial EEG all the time, and when it sees the pattern that starts this patient's seizures it delivers a short burst of current to the focus. FDA approved in 2013."
    : "In the 12-week blinded period, seizures fell by a mean of 37.9% with stimulation and 17.3% with sham. In the open-label follow-up of 230 patients the median reduction kept growing: 75% at 9 years, and about a third had at least 90% fewer seizures. That last number has no control group, so part of it is selection and time. The bonus: years of intracranial EEG from people living their lives, which is where the next slide comes from.");
  return s;
});
twoStep((step) => {
  const s = slide("Can the EEG forecast a seizure?");
  pic(s, step === 2 ? "forecast.png" : "forecast-q.png", 0.4, 1.2, 6.9, 5.0, "Two schematic panels. A: discharge rate rising and falling over weeks with seizures on the rising slope. B: a week of hourly risk lights in red, grey and blue", { left: true });
  body(s, [
    "A. Baud 2018: 37 patients with responsive stimulators. Discharges rise and fall over days to weeks; seizures cluster on the rising slope",
    "B. Cook 2013: 15 patients with an implanted EEG and a handheld light: red for high risk, blue for low",
  ], { x: 7.6, w: 5.4, y: 1.35, h: 4.6, size: 18, gap: 14 });
  q(s, step === 1 ? "How many seizures came during a red light?" : "65% to 100%, depending on the patient", 6.25, { hl: step === 2, size: 22 });
  src(s, "Baud MO et al. Multi-day rhythms modulate seizure risk in epilepsy. Nat Commun 2018;9:88. Cook MJ et al. Lancet Neurol 2013;12:563-71. Panels are schematics.");
  s.addNotes(step === 1 ? "The first in-human study of a seizure advisory system, from Melbourne. Electrodes under the skull, a device in the chest, and a handheld that showed red, white or blue."
    : "In the 11 patients whose algorithm was good enough to switch on, 65% to 100% of seizures came while the light was red. The trouble is that the red light was on a lot of the time in some patients, and the device company folded. Baud's group then found, in years of RNS data, that discharges rise and fall over cycles of days to weeks, most often around 20 to 30 days, and seizures cluster on the rising slope. That makes forecasting a weather report: not when, but whether today is a high-risk day.");
  return s;
});
twoStep((step) => {
  const s = slide("EEG-guided anesthesia (ENGAGES)");
  pairs(s, [
    { label: "Delirium after surgery", a: { v: 23.0, text: "23.0%", show: step === 2 }, b: { v: 26.0, text: "26.0%", show: step === 2 } },
    { label: "Dead at 30 days", a: { v: 3.1, text: "3.1%", show: step === 2 }, b: { v: 0.7, text: "0.7%", show: step === 2 } }],
    { x: 0.8, y: 1.95, w: 7.2, h: 3.4, max: 30, names: ["Usual care", "EEG-guided"] });
  body(s, [
    "1,232 adults 60 and older having major surgery",
    "Anesthetic turned down when a processed frontal EEG showed suppression",
    "Primary outcome: delirium in the first 5 days",
  ], { x: 8.6, w: 4.4, y: 1.55, h: 4.2, size: 18, gap: 10 });
  q(s, step === 1 ? "Did it prevent delirium?" : "No. Fewer deaths, but the trial wasn't built to show that", 6.25, { hl: step === 2, size: 22 });
  src(s, "Wildes TS et al. Effect of electroencephalography-guided anesthetic administration on postoperative delirium among older adults undergoing major surgery: the ENGAGES randomized clinical trial. JAMA 2019;321:473-83.");
  s.addNotes(step === 1 ? "St. Louis, Washington University. Earlier observational studies linked burst suppression under anesthesia to delirium afterward."
    : "Delirium 157 of 604 (26.0%) guided vs 140 of 609 (23.0%) usual care. The guided group got less volatile anesthetic and had less suppression. 30-day deaths 4 vs 19, a secondary outcome the authors called unexpected; nobody should change practice on that. The idea that EEG suppression in the OR causes delirium wasn't supported, at least at this dose difference.");
  return s;
});
{
  const s = slide("Berger's idea, 100 years later");
  const b = pic(s, "berger-1924-lab-w.jpg", 0.3, 1.5, 5.5, 4.2, "Watercolor of a 1920s laboratory in Jena: a man in a dark suit, seen from behind, at a string galvanometer with a photographic recording drum beside it");
  CAP(s, "A string galvanometer in Jena, 1920s (illustration)", b.x - 0.2, b.y + b.h + 0.05, b.w + 0.4);
  pic(s, "willett-2023-title.png", 5.9, 1.3, 7.0, 1.9, "Title block: Willett FR et al. A high-performance speech neuroprosthesis. Nature 2023");
  body(s, [
    "A woman with ALS who can't speak clearly",
    "Microelectrode arrays in her speech motor cortex",
    "Attempted speech turned into text on a screen",
  ], { x: 5.9, w: 7.0, y: 3.4, h: 1.9, size: 20, gap: 8 });
  TL(s, "62 words per minute", 5.9, 5.45, 7.0, 0.8, { b: true, size: 34, align: "center" });
  src(s, "Willett FR et al. A high-performance speech neuroprosthesis. Nature 2023;620:1031-6. Lab: illustration generated with Google Gemini.");
  s.addNotes("Berger spent his life looking for a way for one mind to reach another. In 2023 the Stanford group put electrode arrays in the speech motor cortex of a woman with ALS and decoded her attempted speech at 62 words a minute, with about a 24% word error rate on a 125,000-word vocabulary. Normal conversation is about 160. It isn't scalp EEG and it isn't telepathy, but it is the closest anyone has come to what he was after in 1924.");
}

// ---------------------------------------------------------------- Close
sec("Close");
{
  const s = slide("Back to our patients");
  table(s, [["", "EEG", "What we did"],
    ["61M, cirrhosis", "GPDs with triphasic morphology", "Stopped cefepime; awake by day 5"],
    ["24F, acetaminophen ALF", "Continuous EEG: a seizure at hour 6", "Treated it; no prophylaxis"]],
    { x: 0.4, y: 1.3, w: 8.1, size: 14, minRowH: 0.42 });
  table(s, [["Scenario", "Which EEG", "How long"],
    ["Confused, seizure unlikely", "Routine", "20 to 30 minutes"],
    ["Coma or fluctuating exam in the ICU", "Continuous", "1 hour, then by 2HELPS2B: 12 to 24 hours or more"],
    ["Is she seizing now? No tech in-house", "Rapid (headband)", "Until a full EEG is on"],
    ["Grade 3 to 4 HE in ALF", "Consider continuous", "While she is sedated or paralyzed"]],
    { x: 0.4, y: 3.1, w: 8.1, size: 14, minRowH: 0.42 });
  [["eeg-61m-day3v5.png", "61M: day 3 and day 5"], ["eeg-24f-hour6-hl.png", "24F: hour 6"]].forEach(([f, c], i) => {
    const r = pic(s, f, 8.75, 1.25 + i * 2.85, 4.35, 2.35, c);
    TL(s, c, r.x, r.y + r.h + 0.03, r.w, 0.35, { size: 14, i: true, color: GREY, align: "center" });
  });
  s.addNotes("What I'd do. And ask your neurologist to show you the page; they like it when someone asks.");
}
{
  const s = slide(null, { master: "BLANK" });
  s.addImage({ path: path.join(IMG, "pause-stethoscope.jpg"), x: -0.05, y: 0, w: 13.43, h: 7.5, altText: "Watercolor of a coiled stethoscope on ivory paper" });
  const cx = 0.8, cw = 5.7;
  s.addText("Questions?", { x: cx, y: 1.3, w: cw, h: 1.3, fontFace: "Georgia", fontSize: 54, align: "center", valign: "middle", color: "000000", isTextBox: true, margin: 0 });
  s.addText("X: @mfalmeqdadi", { x: cx, y: 2.75, w: cw, h: 0.5, fontFace: "Georgia", fontSize: 20, align: "center", color: "595959", isTextBox: true, margin: 0 });
  s.addImage({ path: path.join(IMG, QR_PDF), x: cx + cw / 2 - 1.25, y: 3.5, w: 2.5, h: 2.5, altText: "QR code linking to the slides PDF" });
  s.addText("Slides (PDF)", { x: cx, y: 6.1, w: cw, h: 0.35, fontFace: "Georgia", fontSize: 14, align: "center", color: "595959", isTextBox: true, margin: 0 });
  s.addNotes("The QR code opens the slides PDF.");
  endMain();
}

(async () => {
  addSlideNumbers();
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
