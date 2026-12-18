// Builds "How Ascites Forms" (pathophysiology of ascites in cirrhosis) in Mohammad Almeqdadi's style.
const pptxgen = require("pptxgenjs");
const path = require("path");
const fs = require("fs");
const { applyTheme } = require("./apply_theme.js");

const OUT = process.argv[2] || "../How Ascites Forms.pptx";
const LOGO_IMG = process.argv[3] || "logo.png";

const THEME = {
  name: "Office",
  headFontFace: "Georgia",
  bodyFontFace: "Georgia",
  colors: {
    dk1: "000000", lt1: "FFFFFF", dk2: "44546A", lt2: "E7E6E6",
    accent1: "1F4E79", accent2: "C08A3E", accent3: "9DB4CA", accent4: "2E7D8C",
    accent5: "6F9A72", accent6: "8E7C99", hlink: "0563C1", folHlink: "954F72",
  },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.author = "Mohammad Almeqdadi, MD";
pres.title = "How Ascites Forms";

const W = 13.333;
const RED = "C00000";
const GREY = "595959";
const HL = "FFFF00";
const TBL_FONT = "Calibri";
const NAVY = "1F4E79", SLATE = "9DB4CA", TEAL = "2E7D8C", SAGE = "6F9A72", OCHRE = "C08A3E", MAUVE = "8E7C99";
const IMG = path.join(__dirname, "img");

pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: "FFFFFF" },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.25, w: W - 1.2, h: 0.95,
      fontFace: "Georgia", fontSize: 30, color: "000000", align: "center", valign: "middle" }, text: "" } },
  ],
});
pres.defineSlideMaster({ title: "BLANK", background: { color: "FFFFFF" } });

// Slide numbers count logical slides, not reveal clicks.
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
let MAIN_END = null;
function endMain() { MAIN_END = LOGICAL; }
function addSlideNumbers() {
  const total = MAIN_END || LOGICAL;
  NUMBERED.forEach(({ s, n }, i) => {
    if (i === 0) return; // cover unnumbered
    s.addText(n > total ? `A${n - total}` : `${n}/${total}`, {
      x: W - 1.3, y: 7.02, w: 0.9, h: 0.28, fontSize: 9, color: "A6A6A6",
      fontFace: "Georgia", align: "right", isTextBox: true, margin: 0, objectName: "SlideNumber",
    });
  });
}

let section = null;
function sec(title) { section = title; pres.addSection({ title }); }
function slide(title, opts = {}) {
  const s = pres.addSlide({ masterName: opts.master || "CONTENT", sectionTitle: section });
  if (title != null) s.addText(title, { placeholder: "title", bold: !!opts.bold, fontSize: opts.titleSize });
  return s;
}

// Paragraph builder: en-dash bullets, Georgia
function paras(items, base = {}) {
  const out = [];
  items.forEach((it, idx) => {
    if (typeof it === "string") it = { t: it };
    const last = idx === items.length - 1;
    const size = it.size || (it.lvl ? (base.subSize || base.size - 2) : base.size);
    const pOpts = {
      bullet: it.nb ? false : { code: "2013", indent: 18 },
      indentLevel: it.lvl || 0,
      paraSpaceBefore: it.gap != null ? it.gap : (it.lvl ? 3 : (base.gap != null ? base.gap : 9)),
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
  const b = { x: 0.75, y: 1.4, w: W - 1.5, h: 5.3, size: 20, ...box };
  s.addText(paras(items, b), {
    x: b.x, y: b.y, w: b.w, h: b.h, valign: b.valign || "top",
    fontFace: "Georgia", color: "000000", isTextBox: true, margin: 4, objectName: b.name || "Body",
  });
}

// Measured Carlito-width table helper: keeps cells one-line, reveals identically sized.
const CW = JSON.parse(fs.readFileSync(path.join(__dirname, "carlito-widths.json"), "utf8"));
const TBL_PAD = 0.24;
function textW(t, size, bold) {
  const m = bold ? CW.b : CW.r;
  let w = 0;
  for (const ch of String(t)) w += m[ch] != null ? m[ch] : 0.55;
  return (w * size) / 72;
}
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
  let n = 1, cur = 0;
  line.forEach((r) => r.t.split(/(\s+)/).forEach((word) => {
    const ww = textW(word, r.size, r.b);
    if (cur + ww > width && cur > 0 && word.trim()) { n++; cur = textW(word.trimStart(), r.size, r.b); }
    else cur += ww;
  }));
  return n;
}
function table(s, rows, o) {
  const fs = o.size || 16;
  const nc = Math.max(...rows.map((r) => r.length));
  const hasHead = o.header !== false;
  const meas = rows.map((r, ri) => r.map((c) => cellLines(c, fs, hasHead && ri === 0)));
  const shortFirst = o.noLabel !== false && meas.every((r) => !r[0] || r[0].every((ln) => ln.map((x) => x.t).join("").length <= 16));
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
      if (need[0] <= 0.4 * o.w) { colW[0] = need[0]; left -= need[0]; open = open.slice(1); }
      while (changed && open.length) {
        changed = false;
        const fair = left / open.length;
        const fit = open.filter((i) => need[i] <= fair);
        if (fit.length) {
          fit.forEach((i) => { colW[i] = need[i]; left -= need[i]; });
          open = open.filter((i) => !fit.includes(i));
          changed = true;
        }
      }
      const sumOpen = open.reduce((a, i) => a + need[i], 0);
      open.forEach((i) => { colW[i] = (left * need[i]) / sumOpen; });
    }
    colW = colW.map((w) => Math.round(w * 100) / 100);
    colW[nc - 1] = Math.round((o.w - colW.slice(0, -1).reduce((a, b) => a + b, 0)) * 100) / 100;
  }
  const lineH = (fs * 1.24) / 72, rowPad = 0.14;
  const lines = meas.map((r) => r.map((cl, ci) => cl.reduce((a, l) => a + wrapCount(l, colW[ci] - TBL_PAD + 0.1), 0)));
  const rowH = lines.map((r) => Math.max(o.minRowH || Math.max(rows.length <= 6 ? 0.56 : 0.46, fs * 0.025), Math.max(...r) * lineH + rowPad));
  lines.forEach((r, ri) => r.forEach((n, ci) => {
    if (n > meas[ri][ci].length) console.warn(`wrap: slide ${LOGICAL} r${ri} c${ci} (${n} lines): ${meas[ri][ci].map((l) => l.map((x) => x.t).join("")).join(" / ").slice(0, 70)}`);
  }));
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
    const label = ci === 0 && !o.noLabel && !shortFirst;
    const auto = label ? "left" : (header || colCenter[ci] ? "center" : "left");
    return { text, options: {
      fill: { color: c.fill || (header ? (o.headFill || "F2F2F2") : "FFFFFF") },
      align: c.align || auto,
      valign: o.valign === "top" && !header ? "top" : "middle",
      color: "000000",
    } };
  }));
  s.addTable(data, {
    x: o.x, y: o.y, w: o.w, colW, rowH,
    border: { type: "solid", pt: 0.75, color: "A6A6A6" }, margin: o.margin || [3, 6, 3, 6],
    fontFace: TBL_FONT, fontSize: fs, color: "000000", autoPage: false, objectName: o.name || "Table",
  });
  return { h: rowH.reduce((a, b) => a + b, 0), colW };
}

function q(s, text, y, opts = {}) {
  s.addText(text, {
    x: opts.x != null ? opts.x : 0.75, y, w: opts.w || W - 1.5, h: opts.h || 0.65,
    fontFace: "Georgia", fontSize: opts.size || 22, bold: true, align: opts.align || "center",
    valign: "middle", color: opts.color || "000000", isTextBox: true, margin: 0,
    highlight: opts.hl ? HL : undefined, objectName: opts.name || "Question",
  });
}
function src(s, text) {
  s.addText(text, {
    x: 0.6, y: 6.97, w: W - 1.9, h: 0.34, fontFace: "Georgia", fontSize: 10, italic: true,
    color: GREY, isTextBox: true, margin: 0, valign: "bottom", objectName: "Source",
  });
}
const ans = (step, v) => (step === 1 ? { hidden: v } : v);
function twoStep(fn) { fn(1); cont(); return fn(2); }

function imgSize(f) {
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
  const f = path.join(IMG, file);
  const [pw, ph] = imgSize(f);
  let w = maxW, h = (maxW * ph) / pw;
  if (h > maxH) { h = maxH; w = (maxH * pw) / ph; }
  const px = o.left ? x : x + (maxW - w) / 2;
  const py = o.top ? y : y + (maxH - h) / 2;
  s.addImage({ path: f, x: px, y: py, w, h, altText: alt });
  return { x: px, y: py, w, h };
}
// Cropped journal screenshot — ZERO border or outline, ever.
function paper(title, top, bottom, source, alt, notes1, notes2, topH = 2.9, extraStep2 = null) {
  return twoStep((step) => {
    const s = slide(title);
    const a = pic(s, top, 1.35, 1.25, W - 2.7, topH, alt + ": title", { top: true });
    if (step === 1) {
      q(s, "What do you think they found?", a.y + a.h + 0.55, { size: 24 });
      s.addNotes(notes1);
    } else {
      const remY = a.y + a.h + 0.25;
      const b = pic(s, bottom, 1.35, remY, W - 2.7, (extraStep2 ? 1.75 : 2.55), alt + ": conclusion", { top: true });
      if (extraStep2) extraStep2(s, b.y + b.h + 0.2);
      s.addNotes(notes2);
    }
    src(s, source);
    return s;
  });
}

// Native PowerPoint column chart in muted palette
function bars(s, data, o) {
  s.addChart(pres.charts.BAR, data, {
    x: o.x, y: o.y, w: o.w, h: o.h, barDir: "col", barGrouping: "clustered", barGapWidthPct: o.gap || 55,
    chartColors: o.colors || [NAVY, SLATE],
    valAxisMinVal: o.min != null ? o.min : 0, valAxisMaxVal: o.max != null ? o.max : 100, valAxisMajorUnit: o.unit || 25,
    valAxisLabelFormatCode: o.valFmt || '0"%"', valAxisHidden: !!o.hideVal,
    valGridLine: { color: "E3E3E3", size: 0.5 }, catGridLine: { style: "none" },
    catAxisLabelFontFace: TBL_FONT, valAxisLabelFontFace: TBL_FONT,
    catAxisLabelFontSize: o.catSize || 16, valAxisLabelFontSize: 13,
    catAxisLabelColor: "000000", valAxisLabelColor: GREY,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: o.fmt || '0.0"%"',
    dataLabelFontSize: o.labSize || 16, dataLabelFontFace: TBL_FONT, dataLabelColor: "000000", dataLabelFontBold: true,
    showLegend: !!o.legend, legendPos: "b", legendFontFace: TBL_FONT, legendFontSize: 14,
    showTitle: !!o.title, title: o.title, titleFontFace: "Georgia", titleFontSize: 16, titleColor: "000000",
    catAxisLabelPos: "nextTo",
  });
}

// Shape-based vertical bars so Step 1 can show labels ONLY with zero spoiler.
function vbars(s, items, o) {
  const { x, y, w, h, max } = o;
  const n = items.length, slot = w / n, bw = Math.min(1.65, slot * 0.55);
  s.addShape(pres.shapes.LINE, { x, y: y + h, w, h: 0, line: { color: GREY, width: 1.5 } });
  items.forEach((it, i) => {
    const cx = x + slot * (i + 0.5);
    const bh = Math.max(0.08, (h * it.v) / max);
    if (it.show !== false) {
      s.addShape(pres.shapes.RECTANGLE, { x: cx - bw / 2, y: y + h - bh, w: bw, h: bh, fill: { color: it.color || NAVY }, line: { color: it.color || NAVY, width: 0.5 } });
      s.addText(it.text || `${it.v}%`, {
        x: cx - slot / 2, y: y + h - bh - 0.52, w: slot, h: 0.45,
        fontFace: TBL_FONT, fontSize: it.valSize || 22, bold: true, align: "center", valign: "bottom",
        color: it.red ? RED : "000000", isTextBox: true, margin: 0,
      });
    }
    s.addText(it.label, {
      x: cx - slot / 2 + 0.05, y: y + h + 0.1, w: slot - 0.1, h: 0.85,
      fontFace: TBL_FONT, fontSize: o.labSize || 17, align: "center", valign: "top",
      color: "000000", isTextBox: true, margin: 0,
    });
  });
}

// Horizontal timeline
function timeline(s, items, y0, x0 = 0.75, x1 = W - 0.75, size = 16) {
  const n = items.length, step = (x1 - x0) / n;
  s.addShape(pres.shapes.LINE, { x: x0, y: y0, w: x1 - x0, h: 0, line: { color: GREY, width: 2 } });
  items.forEach((it, i) => {
    const cx = x0 + step * (i + 0.5);
    s.addShape(pres.shapes.OVAL, { x: cx - 0.1, y: y0 - 0.1, w: 0.2, h: 0.2, fill: { color: NAVY }, line: { color: NAVY, width: 1 } });
    s.addText(it.y, {
      x: cx - step / 2, y: y0 - 0.9, w: step, h: 0.65,
      fontFace: "Georgia", fontSize: 27, bold: true, align: "center", valign: "bottom",
      color: "000000", isTextBox: true, margin: 0,
    });
    s.addText(it.t, {
      x: cx - step / 2 + 0.08, y: y0 + 0.32, w: step - 0.16, h: 2.8,
      fontFace: "Georgia", fontSize: size, align: "center", valign: "top",
      color: "000000", isTextBox: true, margin: 0,
    });
  });
}

// Full-bleed watercolor section divider — ZERO boxes/panels behind titles or subtitles!
function bgDivider(title, sub, file, alt, side = "left", notes = "") {
  const s = pres.addSlide({ masterName: "BLANK", sectionTitle: section });
  s.addImage({ path: path.join(IMG, file), x: -0.05, y: 0, w: 13.43, h: 7.5, altText: alt });
  const tx = side === "left" ? 0.55 : 7.05, tw = 5.75;
  s.addText(title, {
    x: tx, y: 1.55, w: tw, h: 2.55, fontFace: "Georgia", fontSize: 44, align: "center", valign: "bottom",
    color: "000000", isTextBox: true, margin: 0,
  });
  if (sub) {
    s.addText(sub, {
      x: tx, y: 4.22, w: tw, h: 0.65, fontFace: "Georgia", fontSize: 22, align: "center", valign: "top",
      color: GREY, isTextBox: true, margin: 0,
    });
  }
  if (notes) s.addNotes(notes);
  return s;
}

// ============================================================================
// S1 — Cover (unnumbered)
// ============================================================================
sec("Intro");
{
  const s = pres.addSlide({ masterName: "BLANK", sectionTitle: section });
  s.addImage({ path: path.join(IMG, "cover-ascites.jpg"), x: -0.05, y: 0, w: 13.43, h: 7.5, altText: "Watercolor nodular cirrhotic liver with pale fluid wash on ivory paper" });
  s.addText("How Ascites Forms", {
    x: 6.95, y: 1.48, w: 5.95, h: 0.9, fontFace: "Georgia", fontSize: 38, bold: true,
    align: "center", valign: "middle", color: "000000", isTextBox: true, margin: 0,
  });
  s.addText("Pathophysiology in Cirrhosis", {
    x: 6.95, y: 2.38, w: 5.95, h: 0.5, fontFace: "Georgia", fontSize: 22,
    align: "center", valign: "middle", color: GREY, isTextBox: true, margin: 0,
  });
  s.addText(
    "Mohammad Almeqdadi, MD\nTransplant Hepatologist and Gastroenterologist\nAssistant Professor of Medicine and Surgery\nX: @mfalmeqdadi",
    {
      x: 6.95, y: 3.18, w: 5.95, h: 1.55, fontFace: "Georgia", fontSize: 15.5,
      align: "center", valign: "top", color: "000000", lineSpacingMultiple: 1.25, isTextBox: true, margin: 0,
    }
  );
  // Tufts logo left under text, QR code right
  s.addImage({ path: path.join(__dirname, LOGO_IMG), x: 7.15, y: 5.25, w: 2.45, h: 0.88, altText: "Tufts University School of Medicine logo" });
  s.addImage({ path: path.join(IMG, "qr-slides.png"), x: 10.45, y: 4.92, w: 1.65, h: 1.65, altText: "QR code to download slide PDF" });
  s.addText("Slides (PDF)", {
    x: 10.15, y: 6.60, w: 2.25, h: 0.3, fontFace: "Georgia", fontSize: 12,
    align: "center", color: GREY, isTextBox: true, margin: 0,
  });
  s.addText("Illustrations generated with Google Gemini", {
    x: 0.45, y: 7.05, w: 5.0, h: 0.3, fontFace: "Georgia", fontSize: 10, italic: true,
    color: GREY, isTextBox: true, margin: 0,
  });
  s.addNotes("Audience: internal medicine residents and GI fellows, 45–60 min. Opening question to hold in mind across the talk: why does a patient with cirrhosis hold onto salt and water and fill the abdomen when total plasma volume is already high? QR code links directly to the PDF on GitHub.");
}

// ============================================================================
// S2 — Objectives (neutral)
// ============================================================================
{
  const s = slide("Objectives");
  body(s, [
    "Trace how models of ascites moved from antiquity and Avicenna to Starling and arterial vasodilation",
    "Explain how sinusoidal pressure, splanchnic vasodilation, and lymph flow form peritoneal fluid",
    "Describe the neurohormonal and inflammatory links to hyponatremia, SBP, and HRS-AKI",
    "Interpret ascitic fluid studies to separate portal hypertension from other causes",
    "Match sodium restriction, diuretics, paracentesis, albumin, and TIPS to the step each targets",
  ], { x: 0.75, y: 1.65, w: 7.1, h: 4.8, size: 20, gap: 14 });
  pic(s, "hypotension-cirrhosis.jpg", 8.15, 1.45, 4.55, 5.15, "Bedside illustration of cirrhosis and low blood pressure");
  s.addNotes("Keep these neutral. Do not preview specific answers like HVPG >12, SAAG 1.1, or spironolactone ratio here. Pause briefly on the organizing question before starting Case 1.");
}

// ============================================================================
// S3 — Case 1 Divider
// ============================================================================
sec("Case 1");
bgDivider("58M, 6 weeks of\nabdominal swelling", "Day 1 clinic", "divider-bed7.jpg", "Watercolor hospital clinic scene", "left",
  "Open with the patient, not the diagnosis. Let the room read the presentation before seeing any labs.");

// ============================================================================
// S4 — Case 1 Presentation & Labs (2-step)
// ============================================================================
twoStep((step) => {
  const s = slide("58M, 6 weeks of abdominal swelling");
  body(s, [
    "Alcohol-related cirrhosis, first episode of ascites",
    "No fever, pain, melena, or confusion",
    "Vitals: BP 104/64 mmHg, HR 88/min, T 36.7 °C",
  ], { x: 0.7, y: 1.35, w: 7.6, h: 1.5, size: 19, gap: 6 });

  table(s, [
    ["Lab", "Value", "Ref"],
    ["Total bilirubin", { t: "2.4 mg/dL", red: true }, "0.2–1.2"],
    ["INR", { t: "1.5", red: true }, "0.9–1.1"],
    ["Albumin", { t: "2.7 g/dL", red: true }, "3.5–5.0"],
    ["Na", { t: "131 mEq/L", red: true }, "135–145"],
    ["Cr", "0.9 mg/dL", "0.7–1.2"],
    ["Platelets", { t: "88 K/µL", red: true }, "150–400"],
    ["Spot urine Na", { t: "8 mEq/L", red: true }, ">20"],
  ], { x: 0.7, y: 2.9, w: 7.35, size: 16, minRowH: 0.42 });

  pic(s, "ascites-bed.jpg", 8.35, 1.4, 4.35, 3.85, "Patient with abdominal distension from ascites");

  if (step === 1) {
    q(s, "What's missing before you pick treatment?", 5.6, { x: 8.3, w: 4.45, h: 0.9, size: 20 });
    s.addNotes("Ask: What test do you need today, and what does spot urine Na 8 tell you? Wait for 'diagnostic paracentesis' before advancing. Trap: starting empiric diuretics before confirming ascites etiology and ruling out SBP.");
  } else {
    s.addText("Diagnostic paracentesis\n(rule out SBP, send albumin & protein)\nSpot urine Na 8 → avid Na retention", {
      x: 8.2, y: 5.45, w: 4.65, h: 1.2, fontFace: "Georgia", fontSize: 16, bold: true,
      align: "center", valign: "middle", color: "000000", highlight: HL, isTextBox: true, margin: 4,
    });
    s.addNotes("Reveal: every patient with new-onset ascites gets a diagnostic paracentesis (AASLD 2021, PMID 33942342). Spot urine Na of 8 mEq/L shows intense renal sodium avidity. We will come back to his fluid results after covering the mechanism.");
  }
  src(s, "AASLD 2021 Ascites Guidance, Hepatology 2021;74:1014–1048 (PMID: 33942342)");
});

// ============================================================================
// S5 — History Divider
// ============================================================================
sec("History");
bgDivider("How we got here", "Antiquity to 2015", "divider-history.jpg", "Antique trocar and cannula beside a blank leather folio", "left",
  "Brief history first: how clinicians watched fluid collect, named it, measured capillary forces, and argued over why the kidney holds salt.");

// ============================================================================
// S6 — Antiquity
// ============================================================================
{
  const s = slide("Antiquity: wineskins and early paracentesis");
  body(s, [
    "Greek askós (wineskin) gave ascites its name",
    "Hippocrates linked dropsy to hardened liver and bad outcomes",
    { t: "Aphorism VII:55: liver full of water bursting into belly", lvl: 1 },
    { t: "Aphorism VI:27: draining all at once can kill", lvl: 1 },
    "Erasistratus (3rd c. BCE) monitored pulse during tapping",
    "Celsus and later surgeons drained via bronze cannula",
  ], { x: 0.75, y: 1.55, w: 6.75, h: 4.95, size: 20, gap: 11 });
  pic(s, "spot-wineskin.png", 7.85, 1.55, 4.75, 4.75, "Watercolor ancient Greek leather wineskin and bronze cannula");
  src(s, "Wong F, Blendis L. Clin Liver Dis (Hoboken) 2021;18(Suppl 1):14–27 (PMID: 34745581)");
  s.addNotes("Hippocrates already recognized both hepatic origin and hemodynamic collapse from sudden large drainage (Aphorism VI:27). Ask the room: what modern complication sounds like VI:27? Hold the answer until PPCD (slide 38). Note: Job van Meekereen's 1668 engraving was paywalled; original wineskin/cannula watercolor shown instead.");
}

// ============================================================================
// S7 — Avicenna (1025 CE) — user-supplied X excerpt!
// ============================================================================
{
  const s = slide("Avicenna on ascites (1025 CE)");
  pic(s, "avicenna-excerpt-clean.jpg", 0.65, 1.20, W - 1.3, 3.45, "Excerpt from Avicenna's Canon of Medicine chapter on ascites", { top: true });
  body(s, [
    "Chapter title: فصل في الاستسقا (On Dropsy / Ascites)",
    "Separates 3 types: anasarca (lahmi), ascites (ziqqi), tympanites (tabli)",
    "States ascites does not occur without liver dysfunction, directly or via another organ",
    "Used percussion before Auenbrugger; warned against first-line or rapid tapping",
  ], { x: 0.75, y: 4.82, w: W - 1.5, h: 1.95, size: 16.5, gap: 5 });
  src(s, "Avicenna, Canon of Medicine (1025 CE), excerpt via X @mfalmeqdadi; Mirzaei & Karimi, Hepat Mon 2018;18(8):e74361; Ghaffari et al. 2022 (PMID: 35419109)");
  s.addNotes("Direct quote from Mohammad's Aug 27, 2021 post (x.com/mfalmeqdadi/status/1431093704522141696): 'Avicenna's described ascites to be caused by liver disease or other organ diseases that affect the liver.' Point out the three-way classification and the sentence stating dropsy does not happen without liver involvement (direct or secondary). Tajik et al. 2026 (PMID 42852795) also summarize his four paracentesis rules: patient selection, gradual drainage, physiologic tolerance, and post-procedure care.");
}

// ============================================================================
// S8 — Starling Forces (1896)
// ============================================================================
{
  const s = slide("Starling forces (1896)");
  pic(s, "starling1896-title.png", 1.5, 1.18, W - 3.0, 1.55, "Ernest Starling 1896 Journal of Physiology title header", { top: true });
  pic(s, "fig-starling.png", 0.95, 2.92, W - 1.9, 3.85, "Starling capillary filtration equation and comparison between peripheral capillary and hepatic sinusoid", { top: true });
  src(s, "Starling EH. J Physiol 1896;19(4):312–326 (PMID: 16992325); public-domain scan via Wikimedia Commons");
  s.addNotes("Starling actually measured serum colloid osmotic pressure with gelatin-coated peritoneal membranes and a mercury manometer at 30–41 mmHg (p. 323 of the 1896 paper). Notice the key liver caveat on the right: normal hepatic sinusoids have open fenestrae (σ ≈ 0), so albumin barely keeps fluid inside them. Hydrostatic pressure Pc drives hepatic lymph.");
}

// ============================================================================
// S9 — Underfill vs Overflow (2-step)
// ============================================================================
twoStep((step) => {
  const s = slide("Underfill vs overflow");
  table(s, [
    ["Hypothesis", "First event", "Plasma vol", "What broke the theory?"],
    [
      "Underfill (classic)",
      "Ascites first → ↓ vol → RAAS",
      "LOW",
      ans(step, { t: "Plasma vol & CO are HIGH", hl: true }),
    ],
    [
      "Overflow (Lieberman)",
      "Renal Na⁺ retention → ascites",
      "HIGH",
      ans(step, { t: "Low BP & high RAAS persist", hl: true }),
    ],
  ], { x: 0.75, y: 1.65, w: W - 1.5, size: 17, minRowH: 1.0 });

  if (step === 1) {
    q(s, "Measured data broke both models. How?", 4.85, { size: 23 });
    s.addNotes("Ask: In patients with cirrhosis and ascites, is plasma volume low or high? And what about systemic BP and renin? Both sides had one piece right and one piece wrong. Trap: thinking underfill means total blood volume is low.");
  } else {
    body(s, [
      "Lieberman, Ito, Reynolds (1969) showed expanded plasma volume before fluid loss",
      "Yet systemic BP stayed low while renin, norepinephrine, and AVP stayed high",
    ], { x: 1.0, y: 4.85, w: W - 2.0, h: 1.7, size: 20, gap: 10 });
    s.addNotes("Neither pure underfill nor pure overflow explained both findings simultaneously: high total plasma volume alongside arterial underfilling. Note: we cite Lieberman 1967 (PMID 16695918) and 1969 (PMID 5771197) directly.");
  }
  src(s, "Lieberman & Reynolds, J Clin Invest 1967 (PMID: 16695918); Lieberman, Ito, Reynolds, J Clin Invest 1969 (PMID: 5771197)");
});

// ============================================================================
// S10 — Schrier 1988 (2-step)
// ============================================================================
twoStep((step) => {
  const s = slide("Peripheral arterial vasodilation (Schrier 1988)");
  if (step === 1) {
    table(s, [
      ["Measured variable", "Cirrhosis with ascites"],
      ["Total plasma volume", { t: "High", b: true }],
      ["Cardiac output", { t: "High", b: true }],
      ["Systemic blood pressure (MAP)", { t: "Low", red: true }],
      ["Plasma renin / norepinephrine / AVP", { t: "High", red: true }],
      ["Urine sodium", { t: "Very low (<10 mEq/d)", red: true }],
    ], { x: 2.35, y: 1.55, w: 8.6, size: 19, minRowH: 0.6 });
    q(s, "How can total volume be high while baroreceptors act empty?", 5.75, { size: 22 });
    s.addNotes("Give the room 15 seconds to reconcile high plasma volume and high cardiac output with low urine sodium and high renin. Answer: the arterial tree is enlarged by splanchnic vasodilation.");
  } else {
    pic(s, "fig-schrier-1988.png", 0.75, 1.35, W - 1.5, 4.3, "Peripheral arterial vasodilation hypothesis flowchart", { top: true });
    body(s, [
      "Reconciled both older models: volume is high overall, low inside effective arterial space",
      "Added later (Bernardi 2015): gut translocation and systemic inflammation worsen the dilation",
    ], { x: 0.85, y: 5.55, w: W - 1.7, h: 1.25, size: 18, gap: 6 });
    s.addNotes("Schrier RW et al. Hepatology 1988;8:1151–1157 (PMID 2971015). This remains the core hemodynamic framework for ascites, hyponatremia, and HRS. Note: original 1988 PDF was paywalled; diagram is redrawn from the hypothesis.");
  }
  src(s, "Schrier RW et al. Hepatology 1988;8(5):1151–1157 (PMID: 2971015); Bernardi et al. J Hepatol 2015 (PMID: 26192220)");
});

// ============================================================================
// S11 — Historical Timeline
// ============================================================================
{
  const s = slide("Five shifts in how we modeled ascites");
  timeline(s, [
    { y: "400 BCE", t: "Hippocrates\n\nAskós & hepatic origin;\nrapid tap harms" },
    { y: "1025", t: "Avicenna\n\n3 types of dropsy;\nrequires liver disease" },
    { y: "1896", t: "Starling\n\nHydrostatic vs oncotic\ncapillary balance" },
    { y: "1988", t: "Schrier\n\nSplanchnic vasodilation\n& arterial underfill" },
    { y: "2015", t: "Bernardi\n\nGut translocation &\nsystemic inflammation" },
  ], 3.15, 0.75, W - 0.75, 16);
  src(s, "Wong & Blendis 2021 (PMID: 34745581); Mirzaei & Karimi 2018; Starling 1896 (PMID: 16992325); Schrier 1988 (PMID: 2971015); Bernardi 2015 (PMID: 26192220)");
  s.addNotes("Each step kept what worked from the last and explained what the last could not. Notice how little changed about Hippocrates' warning on rapid drainage until modern albumin trials.");
}

// ============================================================================
// S12 — Hemodynamics Divider
// ============================================================================
sec("Portal Pressure & Vasodilation");
bgDivider("Portal pressure\nand vasodilation", "Sinusoid to kidney", "divider-hemodynamics.jpg", "Watercolor aorta, superior mesenteric artery, and continuous small-bowel loop", "left",
  "Now trace the exact pathway from the hepatic sinusoid out to the splanchnic bed and back to the kidney.");

// ============================================================================
// S13 — Two components of intrahepatic resistance
// ============================================================================
{
  const s = slide("Two components of intrahepatic resistance");
  pic(s, "fig-sinusoid.png", 0.7, 1.35, W - 1.4, 5.05, "Normal hepatic sinusoid versus cirrhotic sinusoid showing fixed fibrosis and dynamic vasoconstriction", { top: true });
  body(s, [
    "Only the dynamic component (stellate cell tone, ↓ NO, ↑ ET-1) responds rapidly to drugs",
  ], { x: 0.9, y: 6.32, w: W - 1.8, h: 0.55, size: 17, gap: 0 });
  src(s, "Bosch J et al. Nat Rev Gastroenterol Hepatol 2009;6(10):573–582 (PMID: 19724251)");
  s.addNotes("Fixed (structural) resistance comes from collagen deposition in the space of Disse, regenerative nodules, and vascular distortion. Dynamic resistance comes from activated stellate cells/myofibroblasts contracting around narrowed sinusoids with low intrahepatic NO and high endothelin-1.");
}

// ============================================================================
// S14 — Measuring sinusoidal pressure: HVPG
// ============================================================================
{
  const s = slide("Measuring sinusoidal pressure: HVPG");
  pic(s, "fig-hvpg.png", 0.85, 1.25, W - 1.7, 3.65, "Balloon-occluded hepatic vein catheter schematic measuring WHVP minus FHVP", { top: true });
  table(s, [
    ["HVPG (mmHg)", "Interpretation", "Clinical milestone"],
    ["1–5", "Normal", "No portal hypertension"],
    ["6–9", "Mild portal HTN", "Usually compensated"],
    [{ t: "≥10", b: true }, "Clinically significant (CSPH)", "Varices form; decompensation risk rises"],
    [{ t: ">12", red: true, b: true }, "High sinusoidal pressure", "Threshold for ascites & variceal bleed"],
  ], { x: 0.95, y: 4.95, w: W - 1.9, size: 16, minRowH: 0.42 });
  src(s, "Kaplan DE et al. AASLD PHTN Guidance 2024 (PMID: 37870298); de Franchis R et al. Baveno VII 2022 (PMID: 35120736); Casado et al. 1998 (PMID: 9609767)");
  s.addNotes("HVPG = WHVP − FHVP. In sinusoidal cirrhosis, inflating the balloon creates a static blood column transmitting sinusoidal pressure directly. In Casado et al. 1998 (n=122 post-TIPS, PMID 9609767), all 19 measured patients who developed ascites had PPG >12 mmHg. Why not just measure portal vein pressure directly? HVPG is safer via transjugular approach and auto-corrects for intra-abdominal pressure (via FHVP).");
}

// ============================================================================
// S15 — Does every portal hypertension cause ascites? (2-step)
// ============================================================================
twoStep((step) => {
  const s = slide("Does every portal hypertension cause ascites?");
  table(s, [
    ["Site of block", "Example", "Sinusoidal pressure", "Ascites?"],
    [
      "Pre-sinusoidal",
      "PVT, schistosomiasis",
      "Normal",
      ans(step, { t: "Rare (unless cirrhosis too)", hl: true }),
    ],
    [
      "Sinusoidal",
      "Cirrhosis",
      { t: "High (HVPG >12)", red: true },
      ans(step, { t: "Yes (classic)", hl: true }),
    ],
    [
      "Post-sinusoidal",
      "Budd-Chiari, RHF, constriction",
      { t: "High", red: true },
      ans(step, { t: "Yes (high protein)", hl: true }),
    ],
  ], { x: 0.75, y: 1.6, w: W - 1.5, size: 17.5, minRowH: 0.92 });

  if (step === 1) {
    q(s, "Fill the last column. Which sites produce ascites?", 5.35, { size: 22 });
    s.addNotes("Ask: Why does chronic portal vein thrombosis cause huge varices yet usually no ascites? Wait for: the sinusoid itself is protected and sinusoidal pressure stays normal.");
  } else {
    body(s, [
      "Ascites requires elevated sinusoidal pressure, not just elevated portal vein pressure",
      "That explains why HVPG (sinusoidal) tracks ascites, and why chronic PVT rarely fills the belly",
    ], { x: 0.9, y: 5.25, w: W - 1.8, h: 1.35, size: 19, gap: 8 });
    s.addNotes("Pre-sinusoidal portal hypertension (isolated PVT, schistosomiasis, nodular regenerative hyperplasia early) raises portal vein pressure proximal to the sinusoid, keeping WHVP normal. Ascites can still appear transiently after variceal bleed + resuscitation or with concurrent hypoalbuminemia.");
  }
  src(s, "Kaplan DE et al. AASLD PHTN Guidance 2024 (PMID: 37870298); Biggins SW et al. AASLD 2021 (PMID: 33942342)");
});

// ============================================================================
// S16 — Ascites as most common first decompensation (Ripoll 2007 native bars)
// ============================================================================
{
  const s = slide("Ascites as the most common first decompensation");
  bars(s, [
    { name: "First decompensation (%)", labels: ["Ascites\n(46/213)", "Hepatic encephalopathy\n(17/213)", "Variceal hemorrhage\n(6/213)"], values: [21.6, 8.0, 2.8] },
  ], {
    x: 1.35, y: 1.5, w: 10.6, h: 4.55, max: 28, unit: 5,
    colors: [NAVY], fmt: '0.0"%"', valFmt: '0"%"', catSize: 16, labSize: 18,
    title: "Compensated cirrhosis followed median 51 months (n = 213)",
  });
  body(s, [
    "HVPG <10 mmHg: 90% remained free of decompensation at median 4 years",
  ], { x: 1.1, y: 6.18, w: W - 2.2, h: 0.6, size: 18, gap: 0 });
  src(s, "Ripoll C et al. Gastroenterology 2007;133(2):481–488 (PMID: 17681169); 62 (29%) decompensated (some had >1 event; abstract rounds to 22%, 8%, 3%)");
  s.addNotes("In Ripoll et al. 2007 (n=213, median 51.1 mo), predictors of decompensation were HVPG (HR 1.11 per mmHg), MELD (HR 1.15), and albumin (HR 0.37). Also note PREDESCI (Villanueva 2019, PMID 30910320): NSBBs in CSPH cut first ascites HR 0.44 (0.20–0.97, p=0.0297).");
}

// ============================================================================
// S17 — Splanchnic vasodilation and the NO paradox
// ============================================================================
{
  const s = slide("Splanchnic vasodilation and the NO paradox");
  pic(s, "fig-no-paradox.png", 0.75, 1.35, W - 1.5, 5.25, "Side-by-side comparison of intrahepatic nitric oxide deficiency versus splanchnic nitric oxide excess", { top: true });
  src(s, "Bosch J et al. Nat Rev Gastroenterol Hepatol 2009;6(10):573–582 (PMID: 19724251); Wiest R et al. J Hepatol 2014 (PMID: 23993913)");
  s.addNotes("Inside the liver, endothelial dysfunction reduces NO bioavailability, driving sinusoidal constriction. Outside the liver in the splanchnic bed, shear stress, VEGF, and gut-derived cytokines drive excess NO (plus PGI2, carbon monoxide, glucagon, endocannabinoids), causing arterial dilation and higher portal inflow. That is why giving a systemic NO donor or systemic NO blocker fails.");
}

// ============================================================================
// S18 — Hyperdynamic circulation and effective hypovolemia
// ============================================================================
{
  const s = slide("Hyperdynamic circulation and effective hypovolemia");
  pic(s, "fig-hemodynamics.png", 0.8, 1.35, W - 1.6, 5.1, "Hemodynamic shifts showing elevated total volume, flow, and cardiac output with low SVR, MAP, and effective arterial volume", { top: true });
  src(s, "Schrier RW et al. Hepatology 1988 (PMID: 2971015); Bernardi M et al. J Hepatol 2015 (PMID: 26192220)");
  s.addNotes("High cardiac output early masks the low effective arterial blood volume. Later in cirrhosis, cirrhotic cardiomyopathy blunts the heart's ability to keep raising CO during infection or paracentesis, triggering rapid renal drop (Ruiz-del-Arbol 2005, PMID 15977202).");
}

// ============================================================================
// S19 — What do the baroreceptors activate? (2-step)
// ============================================================================
twoStep((step) => {
  const s = slide("What do the baroreceptors activate?");
  table(s, [
    ["System", "Trigger", "Renal effect", "Clinical result"],
    [
      "SNS",
      "↓ arterial stretch",
      ans(step, { t: "Proximal Na⁺ + constriction", hl: false }),
      ans(step, { t: "↓ GFR, low urine Na", hl: false }),
    ],
    [
      "RAAS",
      "↓ JGA perfusion",
      ans(step, { t: "Aldosterone → distal Na⁺", hl: true }),
      ans(step, { t: "Ascites, K⁺ wasting", hl: false }),
    ],
    [
      "AVP (ADH)",
      "Non-osmotic signal",
      ans(step, { t: "AQP2 → free-H₂O uptake", hl: true }),
      ans(step, { t: "Hyponatremia", hl: false }),
    ],
  ], { x: 0.65, y: 1.65, w: 8.55, size: 15.5, minRowH: 0.85 });

  pic(s, "kidney.png", 9.35, 1.55, 3.45, 4.25, "Anatomical watercolor of the kidney");

  if (step === 1) {
    q(s, "How does each system change sodium, water, and GFR?", 5.6, { x: 0.7, w: 8.15, size: 20 });
    s.addNotes("Walk across the three rows before advancing. Emphasize: AVP release here is driven by baroreceptors (non-osmotic), NOT high serum osmolality. That overrides normal osmotic suppression.");
  } else {
    body(s, [
      "Note: ACEi/ARB and NSAIDs block the compensatory signals holding up GFR and MAP",
    ], { x: 0.75, y: 5.55, w: 8.1, h: 0.9, size: 17, gap: 0 });
    s.addNotes("Key point for residents: in compensated/decompensated cirrhosis with ascites, renal prostaglandins preserve afferent flow while angiotensin II preserves MAP and efferent tone. NSAIDs precipitate AKI; ACEi/ARB drop MAP and precipitate HRS.");
  }
  src(s, "Schrier RW et al. Hepatology 1988 (PMID: 2971015); Knepper MA et al. N Engl J Med 2015;372:1349–1358 (PMID: 25830425)");
});

// ============================================================================
// S20 — From sodium retention to hyponatremia
// ============================================================================
{
  const s = slide("From sodium retention to hyponatremia");
  body(s, [
    "Early cirrhosis: Na⁺ retention expands volume → ascites (serum Na often normal)",
    "Later cirrhosis: splanchnic dilation deepens → non-osmotic AVP rises",
    "AVP puts aquaporin-2 (AQP2) channels into collecting duct → retains free water",
    "Free-water retention exceeds Na⁺ retention → dilutional (hypervolemic) hyponatremia",
    "Low distal Na⁺ delivery also blunts free-water clearance",
  ], { x: 0.75, y: 1.55, w: 6.45, h: 4.95, size: 19, gap: 11 });
  pic(s, "splanchnic.png", 7.45, 1.45, 5.25, 5.1, "Diagram of splanchnic vasodilation and hyperdynamic circulation in cirrhosis");
  src(s, "Rondon-Berrios H, Velez JCQ. Clin Liver Dis 2022;26:149–164 (PMID: 35487602); Alukal JJ et al. Am J Gastroenterol 2020 (PMID: 33156095)");
  s.addNotes("Remind the room: in cirrhosis, total body sodium is HIGH even when serum sodium is 124. Serum Na drops because free water is retained out of proportion to sodium, driven by non-osmotic AVP and poor distal tubular delivery.");
}

// ============================================================================
// S21 — Hyponatremia tracks circulatory dysfunction (CAPPS 2006)
// ============================================================================
{
  const s = slide("Hyponatremia in decompensated cirrhosis");
  bars(s, [
    { name: "Prevalence (%)", labels: ["Na ≤135", "Na ≤130", "Na ≤125", "Na ≤120"], values: [49.4, 21.6, 5.7, 1.2] },
  ], {
    x: 1.25, y: 1.48, w: 10.8, h: 4.25, max: 60, unit: 10,
    colors: [NAVY], fmt: '0.0"%"', valFmt: '0"%"', catSize: 17, labSize: 18,
    title: "CAPPS international survey, 28 centers (n = 997)",
  });
  body(s, [
    "Inpatients 57% vs outpatients 40% had Na ≤135  ·  Lower Na tracks refractory ascites, HRS, and mortality (MELD-Na, MELD 3.0)",
  ], { x: 0.9, y: 5.95, w: W - 1.8, h: 0.75, size: 17, gap: 0 });
  src(s, "Angeli P et al. Hepatology 2006;44(6):1535–1542 (PMID: 17133458); Kim WR et al. MELD-Na 2008 (PMID: 18768945) & MELD 3.0 2021 (PMID: 34481845)");
  s.addNotes("CAPPS (n=997) showed nearly half of patients with cirrhosis have Na ≤135 and one in five have Na ≤130. That prognostic signal is why sodium entered MELD-Na (2008, PMID 18768945) and remains in MELD 3.0 (2021, PMID 34481845).");
}

// ============================================================================
// S22 — Back to 58M: Na 131 & new ascites — restrict water? (2-step)
// ============================================================================
twoStep((step) => {
  const s = slide("58M: Na 131 and new ascites");
  table(s, [
    ["Parameter", "Value"],
    ["Serum Na", { t: "131 mEq/L", red: true }],
    ["Cr", "0.9 mg/dL"],
    ["Spot urine Na", { t: "8 mEq/L", red: true }],
    ["Symptoms", "None (no HE)"],
  ], { x: 0.85, y: 1.6, w: 4.85, size: 19, minRowH: 0.72 });

  pic(s, "ascites-bed.jpg", 6.3, 1.55, 6.2, 3.65, "Patient with new ascites");

  if (step === 1) {
    q(s, "Would you restrict free water today?", 5.55, { size: 24 });
    s.addNotes("Trap: knee-jerk fluid restriction at Na 131. Ask what restriction actually helps new ascites at Na 131. Wait for 'No — restrict sodium, not water.'");
  } else {
    s.addText("No. Restrict dietary sodium to ≤2 g/day (88 mmol/d).\nFluid restriction is reserved for Na <125 mEq/L (and hard to sustain).", {
      x: 1.15, y: 5.4, w: W - 2.3, h: 1.15, fontFace: "Georgia", fontSize: 20, bold: true,
      align: "center", valign: "middle", color: "000000", highlight: HL, isTextBox: true, margin: 6,
    });
    s.addNotes("AASLD 2021 (PMID 33942342) does not recommend fluid restriction unless serum Na falls below 125 mEq/L (or severe symptomatic hyponatremia). Sodium restriction + diuretics address volume overload without worsening thirst or protein-calorie malnutrition. Remember also: vaptans carry an FDA boxed warning for liver injury and are not recommended.");
  }
  src(s, "AASLD 2021 Ascites Guidance, Hepatology 2021;74:1014–1048 (PMID: 33942342); EASL 2018 (PMID: 29653741)");
});

// ============================================================================
// S23 — Lymph, Albumin, and Inflammation Divider
// ============================================================================
sec("Lymph, Albumin & Inflammation");
bgDivider("Lymph, albumin,\nand inflammation", "Beyond pressure alone", "divider-inflammation.jpg", "Watercolor intestinal villi with sage-green lacteals draining to a mesenteric lymph node", "left",
  "Three more pieces explain why fluid actually exits into the belly, why cardiac ascites differs from cirrhotic ascites, and why non-infected cirrhosis acts inflamed.");

// ============================================================================
// S24 — Hepatic lymph formation vs drainage capacity
// ============================================================================
{
  const s = slide("Hepatic lymph formation vs drainage capacity");
  pic(s, "fig-lymph-balance.png", 0.75, 1.28, W - 1.5, 4.95, "Schematic curve of hepatic lymph formation crossing the thoracic duct drainage ceiling near HVPG 12 mmHg", { top: true });
  body(s, [
    "Ascites appears when hepatic + splanchnic lymph outstrips thoracic duct return",
  ], { x: 0.9, y: 6.32, w: W - 1.8, h: 0.45, size: 16.5, gap: 0 });
  src(s, "Dumont AE, Mulholland JH. N Engl J Med 1960;263:471–474 (PMID: 13818600) & Ann Surg 1962;156:668–675 (PMID: 17859709); Witte et al. 1980 (PMID: 7380179)");
  s.addNotes("Normal thoracic duct flow is ~1 mL/min. Dumont & Mulholland cannulated the thoracic duct in cirrhosis patients with ascites and found it markedly dilated with flow rising 3–12×; venting it transiently shrank ascites. Note: the 1962 Ann Surg PDF was not accessible via PMC, so this is an explicitly labeled schematic curve.");
}

// ============================================================================
// S25 — Cirrhotic low-protein vs cardiac high-protein ascites (2-step)
// ============================================================================
twoStep((step) => {
  const s = slide("Cirrhotic low-protein vs cardiac high-protein ascites");
  pic(s, step === 1 ? "fig-capillarization-q.png" : "fig-capillarization.png", 0.8, 1.16, W - 1.6, 3.35,
    step === 1 ? "Comparison boxes for cirrhosis and heart failure sinusoids with fenestration details hidden" : "Cirrhotic capillarized sinusoid versus open fenestrae in heart failure or Budd-Chiari", { top: true });

  table(s, [
    ["Feature", "Cirrhosis", "Heart failure / Budd-Chiari"],
    ["Sinusoidal fenestrae", ans(step, { t: "Lost (capillarized)", hl: true }), ans(step, { t: "Open / patent", hl: true })],
    ["Collagen in space of Disse", ans(step, { t: "Thick barrier", hl: false }), ans(step, { t: "Absent", hl: false })],
    ["Typical ascitic total protein", ans(step, { t: "<2.5 g/dL", hl: true }), ans(step, { t: "≥2.5 g/dL", hl: true })],
  ], { x: 1.0, y: 4.65, w: W - 2.0, size: 17, minRowH: 0.52 });

  if (step === 1) {
    s.addNotes("Ask: Both cirrhosis and right heart failure have high sinusoidal pressure. Why is heart-failure ascitic protein ≥2.5 g/dL while cirrhotic fluid is low-protein (<2.5 g/dL)?");
  } else {
    s.addNotes("Capillarization of the sinusoid in cirrhosis traps more albumin inside the lumen, lowering ascitic protein (which also reduces opsonic activity and raises SBP risk!). In heart failure and Budd-Chiari, fenestrae stay open and protein-rich plasma weeps out freely.");
  }
  src(s, "Witte CL, Witte MH, Dumont AE. Gastroenterology 1980;78:1059–1068 (PMID: 7380179); AASLD 2021 (PMID: 33942342)");
});

// ============================================================================
// S26 — Does low albumin cause cirrhotic ascites? (2-step)
// ============================================================================
twoStep((step) => {
  const s = slide("Does low albumin cause cirrhotic ascites?");
  table(s, [
    ["Condition", "Serum albumin", "Portal HTN?", "Ascites?"],
    ["Analbuminemia (genetic)", { t: "<0.1–0.5 g/dL", red: true }, "No", ans(step, { t: "Usually absent / mild", hl: true })],
    ["Malnutrition (isolated)", "Low", "No", ans(step, { t: "Rarely ascites", hl: false })],
    ["Cirrhosis", { t: "2.5–3.0 g/dL", red: true }, "Yes (>12)", ans(step, { t: "Common", hl: true })],
  ], { x: 0.7, y: 1.65, w: 8.6, size: 16, minRowH: 0.78 });

  pic(s, "spot-albumin-bottle.png", 9.5, 1.55, 3.15, 4.45, "Watercolor blank clear glass albumin infusion vial");

  if (step === 1) {
    q(s, "If oncotic pressure drove ascites, what would you see above?", 5.2, { x: 0.75, w: 8.45, size: 20 });
    s.addNotes("Analbuminemia is the classic bedside proof: patients with virtually zero plasma albumin do NOT walk around with tense ascites. Let the room connect that back to Starling σ ≈ 0 in the liver sinusoid and transcapillary albumin balance.");
  } else {
    body(s, [
      "Low albumin alone rarely causes ascites (interstitial albumin drops too, preserving the gradient)",
      "In cirrhosis, low albumin reflects synthetic failure & inflammation and reduces effective binding / oncotic reserve",
    ], { x: 0.75, y: 4.95, w: 8.45, h: 1.55, size: 18, gap: 8 });
    s.addNotes("Levitt & Levitt (2012, PMID 22453061; 2016, PMID 27486341) detail why plasma-to-interstitial oncotic balance buffers simple hypoalbuminemia. Low albumin still matters in cirrhosis as a prognostic marker (Ripoll 2007 HR 0.37) and for albumin's non-oncotic anti-inflammatory and binding roles.");
  }
  src(s, "Levitt DG, Levitt MD. BMC Gastroenterol 2012;12:26 (PMID: 22453061) & Int J Gen Med 2016;9:229–255 (PMID: 27486341)");
});

// ============================================================================
// S27 — ATTIRE paper slide (2-step, ZERO border!)
// ============================================================================
paper(
  "ATTIRE: targeted albumin in hospitalized cirrhosis",
  "attire-title.png",
  "attire-concl.png",
  "China L et al. N Engl J Med 2021;384(9):808–817 (PMID: 33657293) · UK multicenter, n = 777",
  "ATTIRE NEJM 2021 trial",
  "State clearly: UK multicenter trial (not US), n=777 hospitalized patients with decompensated cirrhosis and albumin <30 g/L. Targeted group got daily 20% albumin to keep serum albumin ≥30 g/L (median 200 g vs 20 g). Ask: what do you think they found?",
  "Primary composite endpoint (infection, kidney dysfunction, or death days 3–15): 29.7% vs 30.2%, aOR 0.98 (95% CI 0.71–1.33), p=0.87. More pulmonary edema / fluid overload in albumin arm. Point: chasing a serum albumin number does not help.",
  2.55,
  (s, y) => {
    body(s, [
      { runs: ["UK multicenter (n = 777) · Median albumin: ", { t: "200 g vs 20 g", b: true }, " · Primary endpoint: ", { t: "29.7% vs 30.2%, p = 0.87", b: true }] },
      "More pulmonary edema / fluid overload with daily targeted infusions",
    ], { x: 0.85, y, w: W - 1.7, h: 0.9, size: 16, gap: 4 });
  }
);

// ============================================================================
// S28 — Bacterial translocation and systemic inflammation
// ============================================================================
{
  const s = slide("Bacterial translocation and systemic inflammation");
  pic(s, "fig-inflammation.png", 0.75, 1.35, W - 1.5, 5.15, "Gut-liver axis diagram showing bacterial translocation, PAMPs, cytokines, and vascular, cardiac, renal, and immune effects", { top: true });
  src(s, "Bernardi M et al. J Hepatol 2015;63:1272–1284 (PMID: 26192220); Wiest R et al. 2014 (PMID: 23993913); Albillos A et al. 2022 (PMID: 34703031)");
  s.addNotes("This is the modern extension of Schrier 1988. Even without culture-positive infection, PAMPs (LPS, bacterial DNA) cross the edematous, leaky gut wall, activate immune cells, release TNF-α and IL-6, upregulate iNOS, and worsen vasodilation, myocardial depression, and renal vulnerability.");
}

// ============================================================================
// S29 — Full Pathway (same geometry as S44!)
// ============================================================================
{
  const s = slide("Full pathway");
  pic(s, "fig-master-pathway.png", 0.75, 1.25, W - 1.5, 5.5, "Full six-step pathway from cirrhosis and sinusoidal hypertension to ascites and organ dysfunction", { top: true });
  src(s, "Synthesized from Schrier 1988 (PMID: 2971015), Bernardi 2015 (PMID: 26192220), and Dumont & Mulholland 1962 (PMID: 17859709)");
  s.addNotes("Pause here and walk the room once from Box 1 to Box 6. We will put the exact same diagram back up on slide 44 with every treatment tagged to the step it hits.");
}

// ============================================================================
// S30 — Bedside Bridge Divider
// ============================================================================
sec("From Mechanism to Bedside");
bgDivider("From mechanism\nto the bedside", "Fluid, diuretics, procedures", "divider-bedside.jpg", "Watercolor still life with blank IV bottle, straw-colored fluid tubes, and blank amber pill bottle", "left",
  "Bridge every mechanism straight into diagnostic paracentesis, diuretics, LVP, TIPS, albumin, and HRS.");

// ============================================================================
// S31 — Back to 58M: diagnostic paracentesis (2-step)
// ============================================================================
twoStep((step) => {
  const s = slide("Back to 58M: diagnostic paracentesis");
  table(s, [
    ["Test", "Result"],
    ["Serum albumin", "2.7 g/dL"],
    ["Ascitic albumin", "0.9 g/dL"],
    ["Ascitic total protein", "1.1 g/dL"],
    ["WBC", "240 /µL"],
    ["% PMN", "30%"],
    ["SAAG", ans(step, { t: "1.8 g/dL (≥1.1 → portal HTN)", hl: true, b: true })],
    ["Absolute PMN", ans(step, { t: "72 /µL (<250 → no SBP)", hl: true, b: true })],
    ["Total protein flag", ans(step, { t: "1.1 g/dL (<1.5 → higher SBP risk)", red: true })],
  ], { x: 0.75, y: 1.45, w: 7.55, size: 17, minRowH: 0.54 });

  pic(s, "paracentesis.png", 8.65, 1.55, 4.0, 4.25, "Illustration of bedside diagnostic paracentesis");

  if (step === 1) {
    q(s, "Calculate SAAG and absolute PMN.", 5.9, { x: 8.4, w: 4.5, h: 0.8, size: 19 });
    s.addNotes("Wait for both numbers: 2.7 − 0.9 = 1.8 g/dL, and 240 × 0.30 = 72 PMN/µL. Bonus question: what does total protein 1.1 g/dL tell you about future infection risk?");
  } else {
    s.addText("Portal HTN ascites, no SBP.\nLow protein (<1.5 g/dL): watch for SBP risk.", {
      x: 8.4, y: 5.9, w: 4.5, h: 0.85, fontFace: "Georgia", fontSize: 16, bold: true,
      align: "center", valign: "middle", color: "000000", isTextBox: true, margin: 2,
    });
    s.addNotes("SAAG 1.8 confirms portal hypertension (≥1.1 g/dL). PMN 72 rules out SBP (<250/µL). Note: ascitic total protein <1.5 g/dL reflects sinusoidal capillarization and low opsonic complement activity — one criterion used alongside liver/renal dysfunction when weighing SBP prophylaxis.");
  }
  src(s, "AASLD 2021 Ascites Guidance (PMID: 33942342); Runyon BA et al. Ann Intern Med 1992 (PMID: 1616215)");
});

// ============================================================================
// S32 — Why SAAG replaced transudate vs exudate (2-step vbars)
// ============================================================================
twoStep((step) => {
  const s = slide("Why SAAG replaced transudate vs exudate");
  vbars(s, [
    { label: "SAAG\n(≥1.1 g/dL cutoff)", v: 96.7, text: "96.7%", color: NAVY, show: step === 2 },
    { label: "Ascitic total protein\n(exudate/transudate)", v: 55.6, text: "55.6%", color: SLATE, show: step === 2 },
  ], { x: 2.2, y: 2.55, w: 8.9, h: 3.05, max: 100, labSize: 18 });

  if (step === 1) {
    q(s, "Diagnostic accuracy in 901 paired samples (Runyon 1992)?", 1.25, { size: 22 });
    s.addNotes("Labels only on Step 1. Ask: Roughly how accurate was the old total-protein exudate/transudate rule vs SAAG?");
  } else {
    q(s, "SAAG directly reflects the sinusoidal hydrostatic pressure gradient.", 1.25, { size: 20, hl: true });
    s.addNotes("Runyon BA et al. Ann Intern Med 1992;117(3):215–220 (PMID 1616215), n=901 paired serum-ascites samples. Why did total protein fail? Cardiac ascites has high protein (open fenestrae), and diuretics concentrate ascitic protein, misclassifying portal hypertension as 'exudate'. SAAG tracks sinusoidal pressure via Starling equilibrium.");
  }
  src(s, "Runyon BA et al. Ann Intern Med 1992;117(3):215–220 (PMID: 1616215)");
});

// ============================================================================
// S33 — SAAG + total protein 4-row table (2-step)
// ============================================================================
twoStep((step) => {
  const s = slide("Using SAAG and total protein together");
  table(s, [
    ["SAAG (g/dL)", "Ascitic protein (g/dL)", "Sinusoid / mechanism", "Likely causes"],
    ["≥1.1", "<2.5", "High P, capillarized", ans(step, { t: "Cirrhosis, alcoholic hepatitis", hl: true })],
    ["≥1.1", "≥2.5", "High P, open fenestrae", ans(step, { t: "Heart failure, Budd-Chiari, constrictive pericarditis", hl: false })],
    ["<1.1", "<2.5", "Low oncotic / loss", ans(step, { t: "Nephrotic syndrome, serositis", hl: false })],
    ["<1.1", "≥2.5", "Peritoneal inflammation", ans(step, { t: "Peritoneal carcinomatosis, TB, pancreatitis", hl: false })],
  ], { x: 0.7, y: 1.55, w: W - 1.4, size: 17, minRowH: 0.85 });

  if (step === 1) {
    q(s, "Match each fluid pattern to its likely diagnoses.", 5.35, { size: 22 });
    s.addNotes("Have residents call out at least one cause per row, especially row 2 (high SAAG, high protein) which ties directly back to slide 25.");
  } else {
    body(s, [
      "58M fits row 1 (SAAG 1.8, protein 1.1) — cirrhosis",
    ], { x: 1.0, y: 5.35, w: W - 2.0, h: 0.65, size: 19, gap: 0 });
    s.addNotes("Point out mixed ascites (~5% of cases, e.g., cirrhosis + peritoneal TB or malignancy): SAAG stays ≥1.1 because portal hypertension still governs the pressure gradient.");
  }
  src(s, "AASLD 2021 Ascites Guidance (PMID: 33942342); EASL 2018 (PMID: 29653741)");
});

// ============================================================================
// S34 — 58M: why did furosemide alone fail? (2-step)
// ============================================================================
twoStep((step) => {
  const s = slide("58M: why did furosemide alone fail?");
  body(s, [
    "Clinic follow-up: started on furosemide 40 mg daily alone",
    "Result: minimal weight loss, K⁺ dropped to 3.2 mEq/L",
  ], { x: 0.75, y: 1.5, w: 6.75, h: 1.4, size: 19, gap: 8 });

  pic(s, "spot-salt-shaker.png", 7.85, 1.45, 2.3, 3.2, "Watercolor glass salt shaker");
  pic(s, "spot-diuretic-pills.png", 10.35, 1.85, 2.4, 2.35, "Watercolor uncoated diuretic tablets");

  if (step === 1) {
    q(s, "Why did loop monotherapy fail, and what do you change?", 3.6, { x: 0.75, w: 6.75, h: 1.0, size: 21 });
    s.addNotes("Ask two questions: (1) Where does Na+ get reabsorbed right after the loop of Henle? (2) What ratio do we start? Wait for aldosterone / distal ENaC reabsorption and spironolactone 100 : furosemide 40.");
  } else {
    body(s, [
      { runs: ["High aldosterone reabsorbs Na⁺ distally", { t: " after the loop of Henle", b: true }, " and wastes K⁺"] },
      "Add spironolactone to block aldosterone (start 100 mg + furosemide 40 mg daily)",
      "Pair with dietary sodium ≤2 g/day (88 mmol/d); check K⁺, Cr, and weight",
    ], { x: 0.75, y: 3.55, w: 6.85, h: 2.6, size: 19, gap: 10 });
    s.addNotes("Without aldosterone blockade, sodium blocked at NKCC2 in the thick ascending limb simply gets reclaimed in the collecting duct in exchange for K+ and H+. That is why loop monotherapy causes hypokalemia without steady natriuresis. Remember: full dosing titration table is in Appendix A1.");
  }
  src(s, "AASLD 2021 Ascites Guidance (PMID: 33942342); Pérez-Ayuso RM et al. Gastroenterology 1983 (PMID: 6339312)");
});

// ============================================================================
// S35 — Pérez-Ayuso 1983 RCT (2-step vbars)
// ============================================================================
twoStep((step) => {
  const s = slide("Spironolactone vs furosemide alone (Pérez-Ayuso 1983)");
  vbars(s, [
    { label: "Spironolactone", v: 95, text: "95%  (18/19)", color: NAVY, show: step === 2 },
    { label: "Furosemide alone", v: 52, text: "52%  (11/21)", color: SLATE, show: step === 2 },
  ], { x: 2.2, y: 2.55, w: 8.9, h: 3.05, max: 100, labSize: 18 });

  if (step === 1) {
    q(s, "Response rate in non-azotemic cirrhotic ascites (n = 40)?", 1.25, { size: 22 });
    s.addNotes("Wait for estimates before clicking. Classic 1983 RCT (PMID 6339312) proving aldosterone blockade is the backbone of ascites diuresis.");
  } else {
    q(s, "p < 0.01  ·  9 of 10 furosemide failures then responded to spironolactone", 1.25, { size: 20, hl: true });
    s.addNotes("Notice how cleanly this confirms the physiology: 18/19 (95%) responded to spironolactone vs 11/21 (52%) to furosemide alone; 9 of 10 who failed furosemide responded once switched to spironolactone.");
  }
  src(s, "Pérez-Ayuso RM et al. Gastroenterology 1983;84(5 Pt 1):961–968 (PMID: 6339312)");
});

// ============================================================================
// S36 — Case 2 Divider
// ============================================================================
sec("Case 2");
bgDivider("62F, tense ascites\nevery 2 weeks", "Month 6 clinic", "divider-case2.jpg", "Watercolor vacuum glass drainage bottle with pale straw fluid and coiled tubing", "left",
  "Move to a second patient with recurrent tense ascites. Keep the label purely descriptive — do not call it refractory ascites on the divider.");

// ============================================================================
// S37 — 62F Clinic Labs & Management (2-step)
// ============================================================================
twoStep((step) => {
  const s = slide("62F, tense ascites every 2 weeks");
  body(s, [
    "MASH cirrhosis · Spironolactone 200 mg / furosemide 80 mg daily",
    "Higher doses caused Cr 1.6 mg/dL and Na 124 mEq/L",
    "BP 92/58 mmHg on carvedilol 12.5 mg daily",
  ], { x: 0.7, y: 1.32, w: W - 1.4, h: 1.35, size: 18, gap: 5 });

  table(s, [
    ["Lab", "Value", "Ref"],
    ["Albumin", { t: "2.5 g/dL", red: true }, "3.5–5.0"],
    ["Na", { t: "126 mEq/L", red: true }, "135–145"],
    ["Cr", "1.2 mg/dL", "0.6–1.1"],
    ["Total bilirubin", { t: "2.1 mg/dL", red: true }, "0.2–1.2"],
    ["INR", { t: "1.5", red: true }, "0.9–1.1"],
    ["Platelets", { t: "64 K/µL", red: true }, "150–400"],
    ["Spot urine Na", { t: "12 mEq/L", red: true }, ">20"],
    ["MELD 3.0", { t: "16", b: true }, "—"],
  ], { x: 0.7, y: 2.75, w: 6.3, size: 15.5, minRowH: 0.42 });

  if (step === 1) {
    q(s, "What is this syndrome, and what are your next steps?", 2.9, { x: 7.4, w: 5.3, h: 1.2, size: 22 });
    pic(s, "hypotension-cirrhosis.jpg", 7.85, 4.15, 4.4, 2.55, "Cirrhosis with low blood pressure illustration");
    s.addNotes("Ask: (1) Diuretic-resistant or diuretic-intractable? (2) What about the 7 L tap today? (3) Keep or reassess carvedilol at BP 92/58? (4) Who do you call?");
  } else {
    body(s, [
      { t: "Diuretic-intractable refractory ascites", hl: true, b: true },
      "7 L LVP + IV albumin (6–8 g per L removed)",
      "Reassess / reduce or stop carvedilol (BP 92/58)",
      "Evaluate for TIPS (no HE, MELD 3.0 = 16)",
      "Call transplant hepatology",
    ], { x: 7.4, y: 2.85, w: 5.3, h: 3.9, size: 18, gap: 11 });
    s.addNotes("Diuretic-intractable means dose escalation is blocked by complications (here AKI + Na 124). Say 'call transplant hepatology' (Tufts is a liver transplant center). Also flag carvedilol: AASLD 2021 & Baveno VII advise reducing/stopping NSBBs if SBP <90 mmHg, Na <130, or AKI.");
  }
  src(s, "AASLD 2021 Ascites Guidance (PMID: 33942342); EASL 2018 (PMID: 29653741); Baveno VII (PMID: 35120736)");
});

// ============================================================================
// S38 — 7-liter tap / PPCD (Ginès 1988, 2-step)
// ============================================================================
twoStep((step) => {
  const s = slide("7-liter tap and circulatory dysfunction (PPCD)");
  pic(s, "paracentesis.png", 0.65, 1.45, 4.5, 4.35, "Bedside large-volume paracentesis illustration");
  vbars(s, [
    { label: "LVP + albumin\n(n = 52)", v: 2, text: "2%  (1/52)", color: NAVY, show: step === 2 },
    { label: "LVP alone\n(n = 53)", v: 21, text: "21%  (11/53)", color: RED, red: true, show: step === 2 },
  ], { x: 5.65, y: 2.15, w: 6.9, h: 3.05, max: 28, labSize: 17 });

  if (step === 1) {
    q(s, "Renal impairment or severe hyponatremia after LVP (Ginès 1988)?", 1.32, { x: 5.35, w: 7.4, h: 0.7, size: 19 });
    s.addNotes("Tie back to Hippocrates Aphorism VI:27 (slide 6). Sudden decompression drops intra-abdominal pressure, worsens splanchnic pooling, drops effective arterial volume, and spikes renin = post-paracentesis circulatory dysfunction (PPCD).");
  } else {
    s.addText("p < 0.01  ·  Give 6–8 g albumin per liter removed when >5 L drained (consider when <5 L if borderline hemodynamics)", {
      x: 0.85, y: 6.08, w: W - 1.7, h: 0.65, fontFace: "Georgia", fontSize: 17, bold: true,
      align: "center", valign: "middle", color: "000000", highlight: HL, isTextBox: true, margin: 4,
    });
    s.addNotes("Ginès P et al. Gastroenterology 1988;94(6):1493–1502 (PMID 3360270). Notice total-volume replacement matters: for a 7 L tap, 6–8 g/L = ~42–56 g IV albumin (often 50 g).");
  }
  src(s, "Ginès P et al. Gastroenterology 1988;94(6):1493–1502 (PMID: 3360270); AASLD 2021 (PMID: 33942342)");
});

// ============================================================================
// S39 — Why TIPS works (Bureau 2017, France, 2-step)
// ============================================================================
twoStep((step) => {
  const s = slide("Why TIPS works for recurrent ascites");
  pic(s, "spot-tips-stent.png", 0.65, 1.5, 4.75, 4.1, "Watercolor liver cross-section showing a TIPS stent connecting portal vein to hepatic vein");
  vbars(s, [
    { label: "Covered TIPS\n(n = 29)", v: 93, text: "93%", color: NAVY, show: step === 2 },
    { label: "LVP + albumin\n(n = 33)", v: 52, text: "52%", color: SLATE, show: step === 2 },
  ], { x: 5.75, y: 2.1, w: 6.85, h: 3.05, max: 100, labSize: 17 });

  if (step === 1) {
    q(s, "1-year transplant-free survival?  (France, n = 62, ≥2 LVPs in 3 wk)", 1.32, { x: 5.35, w: 7.5, h: 0.7, size: 19 });
    s.addNotes("State study country plainly: France (not the US), n=62, PTFE-covered TIPS vs LVP + albumin in carefully selected patients (mean age ~57, no recurrent HE, preserved bilirubin/cardiac function). Wait for estimates.");
  } else {
    body(s, [
      "p = 0.003  ·  Directly decompresses the sinusoid (drops PPG <12 mmHg)",
      "Paracenteses: 32 vs 320  ·  Hospital days: 17 vs 35 (p = 0.04)  ·  1-yr HE-free: 65% vs 65%",
    ], { x: 0.8, y: 5.88, w: W - 1.6, h: 0.9, size: 16.5, gap: 4 });
    s.addNotes("Bureau C et al. Gastroenterology 2017;152(1):157–163 (PMID 27663604). Note the caveat: strict selection matters (avoid TIPS in severe overt HE, severe systolic/diastolic cardiac dysfunction, very high MELD/bilirubin, active infection).");
  }
  src(s, "Bureau C et al. Gastroenterology 2017;152(1):157–163 (PMID: 27663604) · France");
});

// ============================================================================
// S40 — When does albumin improve outcomes?
// ============================================================================
{
  const s = slide("When does albumin improve outcomes?");
  table(s, [
    ["Trial / setting", "Albumin regimen", "Outcome", "Supported?"],
    ["LVP >5 L (Ginès 1988)", "6–8 g / L removed", "Renal/Na: 2% vs 21% (p<0.01)", { t: "Yes", b: true, hl: true }],
    ["SBP (Sort 1999)", "1.5 g/kg d1, 1 g/kg d3", "3-mo death: 22% vs 41% (p=0.03)", { t: "Yes", b: true, hl: true }],
    ["ANSWER 2018 (n=431)", "40 g 2×/wk → wkly", "18-mo surv: 77% vs 66% (p=0.028)", "Debated"],
    ["MACHT 2018 (n=196)", "40 g q15d + midodrine", "Complications NS (p=0.402)", { t: "No", red: true }],
    ["ATTIRE 2021 (n=777)", "Target alb ≥30 g/L", "29.7% vs 30.2% (p=0.87)", { t: "No", red: true }],
  ], { x: 0.65, y: 1.55, w: 9.35, size: 14.5, minRowH: 0.68 });

  pic(s, "spot-albumin-bottle.png", 10.15, 1.65, 2.65, 4.35, "Watercolor blank albumin infusion vial");
  body(s, [
    "Give albumin for specific indications (LVP >5 L, SBP, HRS-AKI), not to chase a lab number.",
  ], { x: 0.7, y: 6.15, w: W - 1.4, h: 0.6, size: 18, gap: 0 });
  src(s, "Ginès 1988 (3360270); Sort 1999 (10432325); ANSWER 2018 (29861076); MACHT 2018 (30138685); ATTIRE 2021 (33657293)");
  s.addNotes("Mention ANSWER (Italy, open-label, n=431 mITT, HR 0.62, PMID 29861076) vs MACHT (Spain, placebo-controlled, n=196, lower dose + midodrine, null, PMID 30138685). Why the discrepancy? Different dosing, patient acuity, and open-label design — AASLD 2021 does not yet recommend routine outpatient albumin.");
}

// ============================================================================
// S41 — 62F Week 3: SBP + AKI (2-step)
// ============================================================================
twoStep((step) => {
  const s = slide("62F, Week 3: fever, pain, and rising creatinine");
  body(s, [
    "3 weeks after clinic: fever 38.4 °C, diffuse abdominal pain",
    "BP 86/52 mmHg, HR 106/min · Diagnostic tap performed",
  ], { x: 0.7, y: 1.32, w: 8.15, h: 1.0, size: 18, gap: 4 });

  table(s, [
    ["Lab", "Month 6", "Week 3"],
    ["Cr", "1.2 mg/dL", { t: "2.4 mg/dL", red: true, b: true }],
    ["Na", "126 mEq/L", { t: "122 mEq/L", red: true }],
    ["Total bilirubin", "2.1 mg/dL", { t: "3.8 mg/dL", red: true }],
    ["BP", "92/58", { t: "86/52", red: true }],
    ["Ascitic PMN", "—", { t: "680 /µL", red: true, b: true }],
  ], { x: 0.7, y: 2.38, w: 7.9, size: 17, minRowH: 0.56 });

  pic(s, "kidney.png", 9.05, 1.45, 3.65, 4.15, "Watercolor anatomical kidney");

  if (step === 1) {
    q(s, "Diagnosis and immediate orders?", 5.95, { x: 0.7, w: 8.0, size: 22 });
    s.addNotes("Wait for: SBP (PMN ≥250/µL) + AKI (doubling of Cr). Ask exact albumin dosing from Sort 1999 and what home medications to stop.");
  } else {
    s.addText("SBP + AKI:  ceftriaxone + albumin 1.5 g/kg Day 1, 1 g/kg Day 3\nHold diuretics & carvedilol  ·  Reassess Cr at 48 h for HRS-AKI", {
      x: 0.7, y: 5.88, w: W - 1.4, h: 0.9, fontFace: "Georgia", fontSize: 18, bold: true,
      align: "center", valign: "middle", color: "000000", highlight: HL, isTextBox: true, margin: 4,
    });
    s.addNotes("Sort et al. NEJM 1999;341:403–409 (PMID 10432325): renal impairment 10% (6/63) vs 33% (21/63), p=0.002; in-hospital mortality 10% vs 29%, p=0.01; 3-mo mortality 22% (14 deaths) vs 41% (26 deaths), p=0.03. Note: our build/img folder also holds sort1999-title.png / sort1999-concl.png if needed in handouts.");
  }
  src(s, "Sort P et al. N Engl J Med 1999;341(6):403–409 (PMID: 10432325); AASLD 2021 (PMID: 33942342)");
});

// ============================================================================
// S42 — Hepatorenal syndrome (HRS-AKI)
// ============================================================================
{
  const s = slide("Hepatorenal syndrome (HRS-AKI)");
  pic(s, "fig-hrs-vasoconstriction.png", 0.65, 1.38, 5.75, 4.9, "Schematic comparing normal nephron perfusion with intense afferent vasoconstriction in HRS-AKI");
  body(s, [
    "Extreme splanchnic dilation + inflammation clamp renal blood flow despite normal nephrons",
    "ADQI-ICA 2024 diagnostic criteria:",
    { t: "Cirrhosis with ascites + AKI (Cr ≥0.3 in 48 h or ≥50% rise)", lvl: 1 },
    { t: "No shock, nephrotoxins, or structural kidney disease", lvl: 1 },
    { t: "No improvement after 24–48 h of holding diuretics + albumin", lvl: 1 },
    "Treat trigger + vasoconstrictor + albumin (evaluate for LT)",
  ], { x: 6.65, y: 1.5, w: 6.0, h: 4.95, size: 18, gap: 9 });
  src(s, "Nadim MK et al. ADQI-ICA Consensus, J Hepatol 2024;81(1):163–183 (PMID: 38527522); AASLD 2021 (PMID: 33942342)");
  s.addNotes("HRS is a diagnosis of exclusion AND a functional hemodynamic collapse — normal biopsy, reversible after LT or vasoconstrictor + albumin. ADQI-ICA 2024 shortened the albumin challenge window (24 h vs legacy 48 h) when clinical pretest is clear. Note: Epstein 1970 renal angiogram (Wong & Blendis 2021 Fig 9) was paywalled/gated; schematic diagram shown instead.");
}

// ============================================================================
// S43 — CONFIRM paper slide (2-step, ZERO border!)
// ============================================================================
paper(
  "CONFIRM: terlipressin in HRS-AKI",
  "confirm-title.png",
  "confirm-concl.png",
  "Wong F et al. N Engl J Med 2021;384(9):818–828 (PMID: 33657294) · North America, n = 300",
  "CONFIRM NEJM 2021 trial",
  "North American multicenter RCT (n=300; 199 terlipressin + albumin vs 101 placebo + albumin). Ask: did it reverse HRS, and did patients live longer? Any safety signal?",
  "Verified HRS reversal: 32% vs 17% (p=0.006). 90-day mortality was NOT different (51% vs 45%, NS). Respiratory failure was higher (14% vs 5%) and respiratory deaths 11% vs 2% — especially with high baseline ACLF / volume overload / hypoxia.",
  2.95,
  (s, y) => {
    body(s, [
      { runs: ["Reversal: ", { t: "32% vs 17% (p = 0.006)", b: true }, " · 90-d mortality: ", { t: "51% vs 45% (NS)", b: true }] },
      { runs: ["Respiratory failure: ", { t: "14% vs 5%", red: true, b: true }, " · Respiratory deaths: ", { t: "11% vs 2%", red: true, b: true }] },
    ], { x: 1.0, y, w: W - 2.0, h: 1.0, size: 17, gap: 4 });
  }
);

// ============================================================================
// S44 — What each treatment targets (EXACT same grid as S29!)
// ============================================================================
{
  const s = slide("What each treatment targets");
  pic(s, "fig-treatment-map.png", 0.75, 1.25, W - 1.5, 5.5, "Six-step ascites pathway with each treatment placed on the physiologic step it targets", { top: true });
  src(s, "AASLD 2021 (PMID: 33942342); EASL 2018 (PMID: 29653741); Baveno VII (PMID: 35120736)");
  s.addNotes("Compare side-by-side mentally to slide 29. Notice: diuretics and LVP only address the downstream end (Steps 5 and 6). TIPS, NSBBs, albumin, vasoconstrictors, and SBP antibiotics intervene higher up. Liver transplantation remains the definitive therapy for refractory ascites and HRS.");
}

// ============================================================================
// S45 — Back to both patients
// ============================================================================
{
  const s = slide("Back to both patients");
  table(s, [
    ["Feature", "58M (Day 1 → follow-up)", "62F (Month 6 → Week 3)"],
    ["Mechanism stage", "Portal HTN + Na⁺ avidity", "Severe vasodilation + inflammation"],
    ["Ascitic fluid", "SAAG 1.8, protein 1.1, PMN 72", "Week 3: PMN 680 (SBP)"],
    ["Main error / risk", "Furosemide alone → K⁺ 3.2", "Over-diuresis, NSBB at low BP, delayed Abx"],
    ["Plan", "Na ≤2 g/d + spiro/furosemide", "Abx + albumin; hold diuretics/NSBB; LT eval"],
  ], { x: 0.7, y: 1.34, w: W - 1.4, size: 16, minRowH: 0.56 });

  body(s, [
    "Always tap new ascites and any hospitalized patient with clinical worsening",
    "Sinusoidal pressure >12 mmHg plus splanchnic vasodilation drives Na⁺ retention and lymph spillover",
    "Start combination diuretics (100:40) with ≤2 g/day Na; reserve fluid restriction for Na <125 mEq/L",
    "Give albumin for proven indications (LVP >5 L, SBP, HRS-AKI), and call transplant hepatology early",
  ], { x: 0.75, y: 4.45, w: W - 1.5, h: 2.25, size: 16.5, gap: 6 });
  src(s, "AASLD 2021 Ascites Guidance (PMID: 33942342); EASL 2018 (PMID: 29653741)");
  s.addNotes("Close the loop on both patients plainly. Do not add slogans or aphorisms.");
}

// ============================================================================
// S46 — Closing Questions? (LAST COUNTED SLIDE = 46/46)
// ============================================================================
{
  const s = pres.addSlide({ masterName: "BLANK", sectionTitle: section });
  s.addImage({ path: path.join(IMG, "closing-ascites.jpg"), x: -0.05, y: 0, w: 13.43, h: 7.5, altText: "Watercolor smooth normal liver on warm ochre and cream wash" });
  s.addText("Questions?", {
    x: 0.7, y: 1.55, w: 6.1, h: 1.2, fontFace: "Georgia", fontSize: 52, bold: false,
    align: "center", valign: "middle", color: "000000", isTextBox: true, margin: 0,
  });
  s.addImage({ path: path.join(IMG, "qr-slides.png"), x: 2.5, y: 3.05, w: 2.5, h: 2.5, altText: "QR code to download slide PDF" });
  s.addText("Slides (PDF)  ·  X: @mfalmeqdadi", {
    x: 0.7, y: 5.7, w: 6.1, h: 0.4, fontFace: "Georgia", fontSize: 16,
    align: "center", color: GREY, isTextBox: true, margin: 0,
  });
  endMain();
  s.addNotes("Last counted slide (46/46). Leave QR code visible during questions.");
}

// ============================================================================
// APPENDIX A1 — Diuretic dosing and monitoring
// ============================================================================
sec("Appendix");
{
  const s = slide("Appendix: diuretic dosing and monitoring");
  table(s, [
    ["Parameter", "Spironolactone", "Furosemide"],
    ["Starting dose", "100 mg daily", "40 mg daily"],
    ["Maximum dose", "400 mg daily", "160 mg daily"],
    ["Titration ratio / interval", "Keep 100:40 ratio; step up every 3–5 days", "Same ratio (if K⁺ high/low, adjust individually)"],
    ["Weight loss target", "≤0.5 kg/d without edema", "≤1.0 kg/d with peripheral edema"],
    ["Check labs / urine", "BMP (K⁺, Cr, Na) in 3–5 d and q1–2 wk early", "Spot urine Na/K >1 suggests response"],
    ["Hold / stop triggers", "K⁺ >6.0, AKI, Na <120–125, overt HE", "Gynecomastia → eplerenone / amiloride"],
  ], { x: 0.7, y: 1.55, w: W - 1.4, size: 15.5, minRowH: 0.65 });
  src(s, "AASLD 2021 Ascites Guidance, Hepatology 2021;74:1014–1048 (PMID: 33942342); EASL 2018 (PMID: 29653741)");
  s.addNotes("Dose tables live in the appendix per style convention. Note: amiloride (10–40 mg/d) or eplerenone can substitute for spironolactone-related gynecomastia.");
}

// ============================================================================
// APPENDIX A2 — Sources (1): History and Pathophysiology
// ============================================================================
{
  const s = slide("Appendix: sources (1) — history and pathophysiology");
  table(s, [
    ["Author / Year", "Journal / Title", "Identifier"],
    ["Wong & Blendis 2021", "Clin Liver Dis (Hoboken) 18(Suppl 1):14–27", "PMID: 34745581"],
    ["Mirzaei & Karimi 2018", "Hepat Mon 18(8):e74361 (Avicenna Canon)", "DOI: 10.5812/hepatmon.74361"],
    ["Shahkarami et al. 2013", "Iran J Public Health 42(7):785–786", "PMID: 24455495"],
    ["Ghaffari et al. 2022", "J Med Life 15(2):168–173 (percussion)", "PMID: 35419109"],
    ["Starling EH 1896", "J Physiol 19(4):312–326", "PMID: 16992325"],
    ["Lieberman & Reynolds 1967/1969", "J Clin Invest 46:1297; 48:975", "PMID: 16695918 / 5771197"],
    ["Schrier RW et al. 1988", "Hepatology 8(5):1151–1157", "PMID: 2971015"],
    ["Bernardi M et al. 2015", "J Hepatol 63(5):1272–1284", "PMID: 26192220"],
    ["Bosch J et al. 2009", "Nat Rev Gastroenterol Hepatol 6:573–582", "PMID: 19724251"],
    ["Dumont & Mulholland 1960/1962", "NEJM 263:471; Ann Surg 156:668", "PMID: 13818600 / 17859709"],
    ["Witte, Witte, Dumont 1980", "Gastroenterology 78:1059–1068", "PMID: 7380179"],
    ["Levitt & Levitt 2012/2016", "BMC Gastroenterol 12:26; Int J Gen Med 9:229", "PMID: 22453061 / 27486341"],
    ["Wiest R 2014 / Albillos A 2022", "J Hepatol 60:197; Nat Rev GH 19:112", "PMID: 23993913 / 34703031"],
  ], { x: 0.65, y: 1.38, w: W - 1.3, size: 13, minRowH: 0.36 });
  src(s, "All PMIDs verified against NCBI PubMed. Avicenna Arabic excerpt via X @mfalmeqdadi (Aug 27, 2021).");
  s.addNotes("Reference list part 1. Full source-access notes are in LECTURE_PLAN.md.");
}

// ============================================================================
// APPENDIX A3 — Sources (2): Guidelines and Clinical Trials
// ============================================================================
{
  const s = slide("Appendix: sources (2) — guidelines and clinical trials");
  table(s, [
    ["Author / Trial / Year", "Journal / Volume", "Identifier"],
    ["Biggins SW (AASLD 2021)", "Hepatology 74(2):1014–1048", "PMID: 33942342"],
    ["EASL 2018 Decomp CPG", "J Hepatol 69(2):406–460", "PMID: 29653741"],
    ["Kaplan DE (AASLD PHTN 2024)", "Hepatology 79(5):1180–1211", "PMID: 37870298"],
    ["de Franchis R (Baveno VII 2022)", "J Hepatol 76(4):959–974", "PMID: 35120736"],
    ["Ripoll C et al. 2007", "Gastroenterology 133(2):481–488", "PMID: 17681169"],
    ["Casado M et al. 1998", "Gastroenterology 114(6):1296–1303", "PMID: 9609767"],
    ["Angeli P (CAPPS 2006)", "Hepatology 44(6):1535–1542", "PMID: 17133458"],
    ["Kim WR (MELD-Na 2008 / 3.0 2021)", "NEJM 359:1018; Gastro 161:1887", "PMID: 18768945 / 34481845"],
    ["Runyon BA et al. 1992", "Ann Intern Med 117(3):215–220", "PMID: 1616215"],
    ["Pérez-Ayuso RM et al. 1983", "Gastroenterology 84:961–968", "PMID: 6339312"],
    ["Ginès P et al. 1988", "Gastroenterology 94:1493–1502", "PMID: 3360270"],
    ["Sort P et al. 1999", "N Engl J Med 341(6):403–409", "PMID: 10432325"],
    ["ANSWER 2018 / MACHT 2018", "Lancet 391:2417; J Hepatol 69:1250", "PMID: 29861076 / 30138685"],
    ["ATTIRE 2021 / Bureau 2017", "NEJM 384:808; Gastro 152:157", "PMID: 33657293 / 27663604"],
    ["ADQI-ICA 2024 / CONFIRM 2021", "J Hepatol 81:163; NEJM 384:818", "PMID: 38527522 / 33657294"],
  ], { x: 0.65, y: 1.32, w: W - 1.3, size: 12.2, minRowH: 0.33 });
  src(s, "Also cited: Villanueva et al. PREDESCI 2019 (PMID: 30910320); Knepper et al. 2015 (PMID: 25830425); Ruiz-del-Arbol 2005 (PMID: 15977202).");
  s.addNotes("Reference list part 2. All numbers verified directly against PubMed abstracts.");
}

// ============================================================================
addSlideNumbers();
(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log(`Wrote ${OUT}: ${NUMBERED.length} physical slides, ${MAIN_END} main logical slides, ${LOGICAL - MAIN_END} appendix slides.`);
})();
