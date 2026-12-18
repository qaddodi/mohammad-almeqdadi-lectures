// Builds "How Ascites Forms" in the style of Mohammad Almeqdadi's existing decks.
const pptxgen = require("pptxgenjs");
const path = require("path");
const fs = require("fs");

const OUT = process.argv[2];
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
pres.title = "How Ascites Forms";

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
let LOGICAL = -1, CONT = false;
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
  const fs = o.size || 14;
  const nc = Math.max(...rows.map((r) => r.length));
  const hasHead = o.header !== false;
  const meas = rows.map((r, ri) => r.map((c) => cellLines(c, fs, hasHead && ri === 0)));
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
  const rowH = lines.map((r) => Math.max(o.minRowH || Math.max(0.4, fs * 0.026), Math.max(...r) * lineH + rowPad));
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
    const label = ci === 0 && !o.noLabel && !o.shortLabels;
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
const IMG = path.join(__dirname, "img");

// Every question gets two slides: blank first, then the answer
const ans = (step, v) => (step === 1 ? { hidden: v } : v);
function twoStep(fn) { fn(1); cont(); return fn(2); }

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
  s.addImage({ path: f, x: px, y, w, h, altText: alt });
  return { x: px, y, w, h };
}
// Bar chart in the deck's style: white, black and grey, red only for the harmful value, labels on the bars
function bars(s, data, o) {
  s.addChart(pres.ChartType.bar, data, {
    x: o.x, y: o.y, w: o.w, h: o.h, barDir: "col", barGrouping: "clustered", barGapWidthPct: o.gap || 60,
    chartColors: o.colors || ["000000", "A6A6A6"],
    valAxisMinVal: 0, valAxisMaxVal: o.max || 100, valAxisMajorUnit: o.unit || 25,
    valAxisLabelFormatCode: o.valFmt || '0"%"', valAxisHidden: !!o.hideVal,
    valGridLine: { color: "E3E3E3", size: 0.5 }, catGridLine: { style: "none" },
    catAxisLabelFontFace: TBL_FONT, valAxisLabelFontFace: TBL_FONT, catAxisLabelFontSize: o.catSize || 15, valAxisLabelFontSize: 12,
    catAxisLabelColor: "000000", valAxisLabelColor: GREY,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: o.fmt || '0"%"', dataLabelFontSize: o.labSize || 16,
    dataLabelFontFace: TBL_FONT, dataLabelColor: "000000", dataLabelFontBold: true,
    showLegend: !!o.legend, legendPos: "b", legendFontFace: TBL_FONT, legendFontSize: 14,
    showTitle: !!o.title, title: o.title, titleFontFace: "Georgia", titleFontSize: 16, titleColor: "000000",
    layout: o.layout,
  });
}



const G="AASLD 2021 [PMID: 33942342]     EASL 2018 [PMID: 29653741]"
const L="Henriksen [PMID: 4001822]     Kumar et al. [PMID: 33815674]"
const K="Nadim et al. ICA–ADQI 2024, Box 1 [PMID: 38527522]"
const WAT="Bichet et al. [PMID: 7065556]"
const SCH="Schrier et al. [PMID: 2971015]"
const P="Baveno VII [PMID: 35120736]"
const R=t=>({t,red:true}), Y=t=>({t,hl:true,b:true})
function txt(s,t,x,y,w,h,size=21,bold=false,color="000000",align="center"){
 s.addText(t,{x,y,w,h,fontFace:"Georgia",fontSize:size,color,bold,align,margin:0,valign:"middle",isTextBox:true})
}
function center(s,t,y,size=21){txt(s,t,.52,y,W-1.04,.6,size)}
function answer(s,t,y=5.55,size=23){q(s,t,y,{hl:true,size,h:.69,x:.4,w:W-.8,name:"Answer"})}
function tb(s,rows,y=1.6,w=10,size=21,x=(W-w)/2,minRowH=.58,cols){
 return table(s,rows,{x,y,w,size,minRowH,keepW:!!cols,colW:cols,shortLabels:rows.slice(1).every(r=>String(r[0]?.t||r[0]).split(" ").length<=2)})
}
function fig(s,f,x,y,w,h,alt){return pic(s,f.includes('.')?f:f+'.jpg',x,y,w,h,alt)}
function mid(s,f,y,w,h,alt){return fig(s,f,(W-w)/2,y,w,h,alt)}
function end(s,ref,note){
 if(ref)src(s,ref)
 let cites=[...(ref+' '+note).matchAll(/PMID: (\d+)/g)].map(m=>'https://pubmed.ncbi.nlm.nih.gov/'+m[1]+'/')
 s.addNotes([note,ref,...new Set(cites)].filter(Boolean).join('\n\n'))
}
function pair(title,prompt,ref,draw,note,hold,y=4.45,size=23){
 twoStep(k=>{
  let s=slide(title)
  draw(s,k===2,k)
  q(s,prompt,y,{size,x:.35,w:W-.7,h:.68})
  end(s,ref,k===1?prompt+' '+hold:note)
 })
}
function page(title,ref,draw,note){let s=slide(title);draw(s);end(s,ref,note)}
function art(s){s.addImage({path:path.join(IMG,'cover.jpg'),x:0,y:0,w:W,h:7.5,altText:"Watercolor of the liver"})}
function graph(s,labels,values,title,max=100,unit=25,fmt='0"%"',valFmt='0"%"',x=6.85,y=1.38,w=5.8,h=3.35){
 bars(s,[{name:title,labels,values}],{x,y,w,h,max,unit,fmt,valFmt,colors:values.map(v=>v===Math.max(...values)?'1F4E79':'9DB4CA'),catSize:15,labSize:17,title})
}
sec("History")
{
 const s=slide(null,{master:"BLANK"})
 art(s)
 const line=(t,y,h,sz,b=false)=>txt(s,t,6.35,y,6.85,h,sz,b)
 line("How Ascites Forms",.92,.92,43,true)
 line("Mohammad Almeqdadi, MD",2.19,.56,25,true)
 line("Transplant Hepatologist and Gastroenterologist",2.92,.44,18)
 line("Assistant Professor of Medicine and Surgery",3.4,.44,18)
 line("X: @mfalmeqdadi",4.01,.4,17)
 fig(s,"logo.png",6.8,5.12,3.75,.88,"Tufts University School of Medicine")
 fig(s,"qr-slides.png",10.8,4.6,1.85,1.85,"Slides (PDF)")
 txt(s,"Slides (PDF)",10.7,6.38,2.05,.34,13)
 s.addText("Illustrations generated with Google Gemini",{x:.36,y:7.03,w:5,h:.3,fontFace:"Georgia",fontSize:10,italic:true,color:GREY,margin:0})
 end(s,"","We see people come back for another paracentesis a week or two after we’ve drained them. Where did all that fluid come from? Start with what physicians wrote about the procedure.")
}
page("Objectives","",s=>{
 body(s,["Explain why fluid collects in the abdomen in cirrhosis.","Interpret the results of a diagnostic paracentesis.","Decide what to do when the ascites comes back."],{x:.9,y:1.95,w:6.75,h:4.7,size:23,gap:18})
 fig(s,"liver.png",7.95,2,4.8,4,"Liver and hepatic vessels")
},"We’ll follow one patient from her first tap through an admission for acute kidney injury. The case is fictional. The study populations are separate.")
pair("Hippocrates","What worried him about draining it?","Hippocrates. Aphorisms VI.27. Verhoofd edition, English translation, p. 131.",(s,a)=>{
 mid(s,"head",1.68,10,1,"Aphorisms of Hippocrates, page 131")
 mid(s,a?"aph":"front",2.54,10,2.1,a?"Aphorism 27 on evacuation in dropsy":"Opening words of Aphorism 27")
 if(a){answer(s,"He thought the patient would die.",5.7);center(s,"He was describing removal of a large amount by incision or cautery.",6.38,18)}
},"Read the last line as written. This edition refers to the quantity. The Adams translation also mentions speed. Dropsy covered several conditions. This passage cannot tell us how fast to drain a patient today. Come back to it when we have the trial data. https://classics.mit.edu/Hippocrates/aphorisms.6.vi.html","The text mentions both dropsy and empyema. Ask what the next line says.",4.8)
pair("Ibn Sina (Avicenna)","Which organ did he think had to be involved?","Mirzaei and Karimi. Hepat Mon. 2018. doi:10.5812/hepatmon.74361",(s,a)=>{
 mid(s,"letter",1.33,10.8,1.58,"Letter on ascites in the Canon of Medicine")
 if(a){mid(s,"canon",4.53,10.6,.92,"Passage describing liver involvement");answer(s,"The liver",5.44);center(s,"He described paracentesis but preferred to try other measures first.",6.35,18)}
},"In the Canon he placed the fluid between abdominal structures. Even when he blamed another organ, he still invoked the liver. That generalization goes too far. The letter also describes tapping the abdomen. https://brieflands.com/journals/hepatmon/articles/74361","This letter discusses his description of ascites in the Canon of Medicine.",3.18)
pair("Starling, 1896","What was Starling studying?","Starling. J Physiol. 1896 [PMID: 16992325]     Levick and Michel [PMID: 20200043]",(s,a)=>{
 if(!a)mid(s,"guys",2.61,10,1,"Physiological Laboratory, Guy’s Hospital")
 if(a){
 mid(s,"starling",1.14,10,2.11,"Starling’s original article, page 312")
 answer(s,"Could blood vessels absorb fluid from the tissues?",4.16,22)
 tb(s,[["Across the capillary wall","Effect on filtration"],["Higher capillary pressure","Favors filtration"],["Higher plasma oncotic pressure","Opposes filtration"]],5.08,9.75,19,undefined,.53)
 }
},"He asked whether blood could take up isotonic fluid from connective tissue spaces. Hold the other pressures and permeability constant for each comparison. Protein matters only to the extent that the barrier excludes it. Avoid drawing sustained reabsorption at the venous end of every capillary. https://pmc.ncbi.nlm.nih.gov/articles/PMC1512609/","He worked with connective tissue at Guy’s Hospital. Ask for a measurable experimental question.",3.38)
pair("Which came first?","When did urinary sodium fall relative to the onset of ascites?","Levy [PMID: 596455]     Lieberman [PMID: 2909434]",(s,a)=>{
 tb(s,[["Experimental cirrhosis in dogs","Serial observations"],["Renal handling of sodium","Urinary sodium excretion"],["Abdominal examination","Appearance of ascites"]],1.38,10.5,20)
 if(a){
 answer(s,"About 10 days before ascites appeared.",4.14)
 tb(s,[["Hypothesis","First event","What follows"],["Underfill","Fluid shifts into the abdomen","Kidneys retain sodium"],["Overflow","Kidneys retain sodium","Plasma volume expands"]],5,11.4,19)
 }
},"Levy found sodium retention before detectable ascites in dogs. That timing is difficult to explain if a large peritoneal loss must come first. It does not establish a primary kidney defect in patients. Abnormal sodium handling can also precede clinical ascites in humans [PMID: 12029630].","Ask for the sequence before naming either hypothesis.",3.33,22)
pair("Schrier, 1988","How could both be true?",SCH,(s,a)=>{
 tb(s,[["Observation in cirrhosis","Finding"],["Plasma volume","Expanded"],["Renal sodium retention","Ongoing"]],1.45,8.9,22)
 if(a){
 answer(s,"Peripheral arterial vasodilation",4.37,25)
 center(s,"Plasma volume can expand while the arterial circulation remains underfilled.",5.18,20)
 center(s,"The kidneys respond by retaining sodium.",5.97,21)
 }
},"Schrier and colleagues proposed the peripheral arterial vasodilation hypothesis. Think about the fall in resistance and the increase in vascular capacity. Cardiac output may rise without fully compensating. The kidney responds to the resulting change in perfusion. Renin need not be high early in the disease.","Have someone reconcile the two observations. Ask what they mean by volume.",3.53)


sec("New ascites")
pair("54F with abdominal distension","What would you send on her first tap?",G,(s,a)=>{
 body(s,["Cirrhosis from treated hepatitis C","Two weeks of distension and early satiety","Tense ascites and leg edema","No prior ascites. No diuretics."],{x:.7,y:1.4,w:6.65,h:3.2,size:21})
 tb(s,[["On arrival","Hour 0"],["BP (mmHg)","106/66"],["Na (mmol/L)","136"],["Cr (mg/dL)","0.8"],["Albumin (g/dL)",R("2.8")]],1.3,4.6,20,7.72)
 if(a){answer(s,"Cell count with differential, albumin and total protein",5.35,22);center(s,"If you suspect infection, inoculate blood culture bottles at the bedside.",6.18,19)}
},"Sample the fluid now and drain for relief of tense ascites. Obtain a serum albumin the same day. Send cultures before antibiotics if infection is a concern. Her normal creatinine today will be important later.","She is uncomfortable and this is her first episode. Ask for specific orders.",4.47)
pair("Her paracentesis","What do you make of her fluid?",G,(s,a)=>{
 tb(s,[["Hour 2","Serum","Ascites"],["Albumin (g/dL)",R("2.8"),"0.9"],["Total protein (g/dL)","","1.3"],["PMN (cells/mm³)","","68"]],1.34,8.75,21)
 if(a){answer(s,"SAAG = 2.8 − 0.9 = 1.9 g/dL",4.74)
 center(s,"A gradient ≥1.1 g/dL supports portal hypertension. The low protein fits cirrhosis.",5.57,19)
 center(s,"Her PMN count is below 250 cells/mm³.",6.19,19)}
},"Subtract the ascitic albumin from the serum albumin. SAAG stands for serum–ascites albumin gradient. It tells us about the likely mechanism. It cannot give us a portal pressure in mmHg. A high gradient with fluid protein ≥2.5 g/dL would raise a question about cardiac disease [PMID: 3418089].","Ask the group to interpret all three fluid results. These specimens were obtained on the same day.",3.98)
cont()
page("Her paracentesis","Runyon et al. [PMID: 1616215]     Cardiac ascites [PMID: 3418089]",s=>{
 body(s,["Runyon et al. studied 901 paired samples.","They compared the albumin gradient with the old protein classification.","With a high SAAG and protein ≥2.5 g/dL, consider a cardiac cause."],{x:.65,y:1.68,w:5.95,h:4.8,size:21,gap:15})
 graph(s,["SAAG","Total protein"],[96.7,55.6],"Correctly classified samples",110,25,'0.0"%"','0"%"',6.85,1.53,5.9,4.75)
},"The question was whether portal hypertension contributed to the ascites. The gradient classified 96.7% correctly in this sample series. Protein alone classified 55.6%. We still send protein because it helps us distinguish causes within the high-gradient group.")
pair("The hepatic vein","What does each pressure tell you?",P,(s,a)=>{
 fig(s,"free",1.05,1.28,4.9,2.86,"Catheter free in a hepatic vein")
 fig(s,"wedge",7.39,1.55,4.9,2.43,"Balloon occluding a hepatic vein")
 txt(s,"Free pressure 7 mmHg",.55,4.12,6,.45,19)
 txt(s,"Wedged pressure 18 mmHg",6.78,4.12,6,.45,19)
 if(a){answer(s,"HVPG = 18 − 7 = 11 mmHg",5.42);center(s,"In sinusoidal cirrhosis the wedged pressure estimates sinusoidal pressure.",6.21,19)}
},"These drawings are a separate example. The free hepatic venous pressure reflects the outflow pressure. With occlusion the static column communicates with sinusoids. Subtract the free value to obtain the hepatic venous pressure gradient. A lesion upstream of the sinusoids can raise portal pressure with a normal HVPG. Figures from my HVPG lecture notes.","These are simulated measurements. She has not had a catheter study. Ask what the catheter samples in each position.",4.67)
pair("Portal pressure","Could you tell who had ascites from the pressure alone?","Colle et al. [PMID: 11293444]     Dittrich et al. [PMID: 20721463]     "+P,(s,a)=>{
 tb(s,[["Colle et al.","Patients"],["No ascites","29"],["Nonrefractory ascites","45"]],1.98,5.68,19,.65,.7)
 if(a){
 graph(s,["No ascites","Nonrefractory ascites"],[15.8,18.5],"Mean HVPG (mmHg)",25,5,"0.0","0")
 answer(s,"The mean was 15.8 mmHg even without ascites.",5.32,21)
 center(s,"In viral cirrhosis, HVPG ≥10 mmHg defines clinically significant portal hypertension.",5.98,17)
 center(s,"Ascites is uncommon below about 12 mmHg. There’s no absolute cutoff.",6.44,17)
 }
},"These are the first two groups in Colle’s study. Dittrich also found overlap. In viral cirrhosis an HVPG ≥10 mmHg defines clinically significant portal hypertension. Decompensation risk rises [PMID: 17681169]. The familiar figure of about 12 mmHg [PMID: 30087517] is not a necessary or sufficient cutoff for ascites. Filtration and drainage vary between patients.","These are two groups from one study. Ask whether a single value can separate them.",4.73,22)
page("The sinusoid",P+"     "+L,s=>{
 fig(s,"lobule",.46,1.43,5.67,5.19,"Portal venule and hepatic artery supplying sinusoids that drain toward a hepatic vein")
 fig(s,"disse",6.34,1.45,6.36,3.65,"Fenestrated sinusoid and space of Disse. Simulated pressures in mmHg.")
 txt(s,"Fibrosis and increased vascular tone raise resistance to flow.",6.28,5.2,6.46,.72,19)
 txt(s,"Higher sinusoidal pressure favors filtration into the space of Disse.",6.28,6.02,6.46,.79,19,true)
},"Trace blood from the portal venule toward the central vein. Then follow fluid across the fenestrated endothelium. The space between the endothelium and hepatocytes is the space of Disse. Fibrous septa and contraction of activated stellate cells increase resistance. The pressures are simulator examples, not measurements from the case.")
pair("Where does it go?","Where does the fluid in the space of Disse normally go?",L,(s,a)=>{
 fig(s,"disse",.56,1.33,6.62,3.78,"Space of Disse above a hepatic sinusoid")
 if(a){
 txt(s,"Portal tract lymphatics\n↓\nRegional lymph nodes\n↓\nThoracic duct\n↓\nVenous circulation",7.5,1.43,5.14,3.91,21,true)
 answer(s,"Lymph flow can increase as filtration rises.",6.16,21)
 }
},"Follow one major route. Interstitial fluid moves toward the portal tract, enters lymphatics and eventually returns to the central veins. Other hepatic drainage routes exist. Fine suggested that frothy fluid in a translation of Avicenna might have been lymph [PMID: 27287484]. That is a historical interpretation.","Point to the space between the endothelium and the hepatocyte. Ask someone to trace the next few steps.",5.43,22)
page("Peritoneal fluid",L,s=>{
 fig(s,"abdomen",.5,1.78,6.7,4.48,"Simulated portal circulation before and after ascites develops")
 body(s,["Hepatic lymph can leak across the liver capsule.","Filtration from the intestinal circulation also contributes.","Diaphragmatic lymphatics remove fluid from the abdomen."],{x:7.34,y:1.47,w:5.5,h:4.6,size:20,gap:14})
 center(s,"Ascites accumulates when fluid enters the peritoneal cavity faster than it drains.",6.18,20)
},"Separate the two drainage problems. First, hepatic lymphatic outflow may no longer accommodate hepatic filtration. Second, once fluid reaches the peritoneum, lymphatics under the diaphragm can still remove some of it. The volume shown is a simulator example. There is no single daily capacity that applies to every patient.")
pair("Serum albumin","How many had a normal serum albumin?","Sourianarayanane et al. [PMID: 23177511]",(s,a)=>{
 tb(s,[["Study population","Retrospective series"],["Ascites at evaluation","138 patients"],["Pressure measurement","HVPG"]],1.53,9.2,22,undefined,.68)
 if(a){answer(s,"18.8%",4.93,27);center(s,"Patients in this series had been referred for pressure measurement.",5.93,20)}
},"Almost one in five in this selected group had normal serum albumin. Do not extrapolate the percentage to everyone with cirrhosis. Low albumin can aggravate edema. It is possible to form ascites with a normal albumin.","They all had ascites. Ask for an estimate in this particular group.",3.93)
cont()
page("Serum albumin","Levick and Michel [PMID: 20200043]     Kumar et al. [PMID: 33815674]",s=>{
 fig(s,"pores",.88,1.36,5.52,5.34,"Continuous intestinal capillary above and fenestrated hepatic sinusoid below. Orange dots represent protein.")
 body(s,["The intestinal capillary retains more protein in the circulation.","Protein crosses a normal hepatic sinusoid more easily. The oncotic gradient is smaller.","In cirrhosis the sinusoid loses fenestrae and becomes less permeable to protein."],{x:6.88,y:1.5,w:5.8,h:5.3,size:21,gap:15})
},"The orange dots are protein. The blue arrows show filtration. Compare the protein on the tissue side of each vessel. The serum albumin alone cannot describe the effective oncotic gradient. Capillarization helps explain why ascitic protein can be low in cirrhosis. Figure from my ascites lecture notes.")


sec("The circulation and the kidney")
page("Splanchnic circulation","Shijo et al. [PMID: 8855746]     "+SCH,s=>{
 fig(s,"gut",.48,1.25,5.08,5.59,"Mesenteric veins draining into the portal vein")
 body(s,["Nitric oxide contributes to mesenteric arterial dilation.","More blood reaches the portal vein. Intrahepatic resistance remains high."],{x:5.72,y:1.4,w:7,h:2.38,size:21,gap:12})
 txt(s,"Nitrate in the hepatic and azygos veins",5.53,3.85,7.22,.58,19,true)
 tb(s,[["Shijo et al.","Compared with arterial blood"],["Controls","Lower"],["Cirrhosis","Higher"]],4.6,6.9,18,5.76,.61)
},"Trace mesenteric venous return to the portal vein. Mesenteric resistance falls while resistance to flow through the liver stays high. Shijo sampled the femoral artery, hepatic and azygos veins and pulmonary artery. Nitrate kinetics provide indirect evidence for increased mesenteric NO production. There are other vasodilators.")
pair("Back to our patient","How does the kidney sense arterial underfilling?",SCH+"     Floras et al. [PMID: 1992879]",(s,a)=>{
 tb(s,[["Hour 0","Finding"],["BP (mmHg)","106/66"],["Legs","Edema"],["Abdomen","Tense ascites"]],1.54,5.46,21,.95,.66)
 txt(s,"She has excess extracellular fluid and reduced effective arterial filling.",6.96,1.82,5.42,1.9,23)
 if(a){answer(s,"Less arterial stretch increases sympathetic activity.",5.26,22);center(s,"Renal sympathetic stimulation and reduced perfusion promote renin release.",6.13,19)}
},"A baroreceptor senses stretch. Reduced effective arterial filling may coexist with edema and an expanded plasma volume. Her blood pressure alone does not measure that filling. Floras recorded muscle sympathetic nerve activity, not renal nerve traffic.","Use her initial examination. Ask what senses the change and how the signal reaches the kidney.",4.39)
cont()
page("Renal sodium retention","Floras et al. [PMID: 1992879]     "+WAT+"     "+SCH,s=>{
 fig(s,"arch",.52,1.51,3.48,4.49,"Baroreceptors at the carotid sinus and aortic arch")
 fig(s,"nephron",8.41,2.13,4.57,3.32,"Nephron and collecting duct principal cell")
 txt(s,"Sympathetic activity\n↓\nRenin\n↓\nAngiotensin II\n↓\nAldosterone",3.91,1.44,4.62,3.65,22,true)
 txt(s,"Angiotensin II favors proximal sodium uptake. Aldosterone increases distal sodium uptake.",3.93,5.26,8.73,1.18,20)
 center(s,"Urinary sodium can be very low. Check intake and the timing of diuretics.",6.34,18)
},"The sympathetic nervous system also increases tubular sodium reabsorption directly. Angiotensin II causes vasoconstriction and augments proximal uptake. Aldosterone promotes distal sodium reabsorption through ENaC. A low urine sodium is a possible consequence. We haven’t measured hers. Nephron from Knepper et al. [PMID: 25830425].")
pair("Water excretion","What happened to vasopressin in each group?",WAT,(s,a,k)=>{
 center(s,"Twelve patients with cirrhosis and ascites received 20 mL/kg of water.",1.21,20)
 tb(s,[["Bichet et al.","7 patients","5 patients"],["Water load excreted in 5 hours","27.3%","82.6%"],["Mean plasma AVP (pg/mL)",ans(k,Y("1.34")),ans(k,Y("Undetectable"))],["Lowest urine osmolality (mOsm/kg)",ans(k,"262"),ans(k,"65")]],2.12,10.85,20,undefined,.63,[5.65,2.6,2.6])
 if(a)center(s,"The patients who excreted less water could not dilute their urine as well.",5.97,20)
},"AVP is arginine vasopressin, also called ADH. The group that excreted less water had measurable AVP and higher plasma renin activity and aldosterone. Undetectable is an assay result. It does not imply a measured zero. This was a physiology experiment. Don’t give a water load to test our patient.","The researchers grouped the patients by how much water they excreted over five hours. Ask for both responses.",4.91)
page("The collecting duct","Knepper et al. [PMID: 25830425]     "+WAT,s=>{
 fig(s,"duct",.48,1.57,7.96,5.21,"Vasopressin signaling from basolateral V2 receptor to apical aquaporin 2")
 body(s,["ADH binds the V2 receptor.","Aquaporin 2 moves to the luminal membrane.","More water leaves the tubule.","Serum Na falls when we retain proportionally more water than solute."],{x:8.64,y:1.49,w:4.27,h:5.36,size:19,gap:12})
},"Start on the blood side. V2 activates adenylyl cyclase, cAMP and protein kinase A. Vesicles insert AQP2 on the urine side. Water moves down the osmotic gradient and exits through basolateral channels. A sufficiently strong circulatory stimulus can sustain ADH release despite low plasma osmolality.")
cont()
page("Hyponatremia in cirrhosis","Rondon-Berrios and Velez [PMID: 35487602]",s=>{
 mid(s,"avp",1.18,10.25,5.67,"Cirrhosis, arterial filling, renal sodium retention and vasopressin release")
},"Start at the liver and follow the two renal pathways. Total body sodium can increase while the measured serum sodium falls. Point to the retained water and the fall in serum concentration. EABV means effective arterial blood volume. RAAS is the renin–angiotensin–aldosterone system and SNS is the sympathetic nervous system.")
pair("Mesenteric lymph nodes","How often did the cultures grow enteric organisms?","Cirera et al. [PMID: 11211904]",(s,a)=>{
 body(s,["Mesenteric lymph node cultures at surgery","79 patients with cirrhosis","No selective intestinal decontamination"],{x:.54,y:1.53,w:5.74,h:3.15,size:20,gap:11})
 tb(s,[["Child class","A","B","C"],["Culture positive",a?Y("3.4%"):"",a?Y("8.1%"):"",a?Y("30.8%"):""]],3.45,5.68,17,.62,.53,[2.26,1.14,1.14,1.14])
 if(a){graph(s,["Child A","Child B","Child C"],[3.4,8.1,30.8],"Positive node cultures",40,10,'0.0"%"');center(s,"A positive node culture does not diagnose spontaneous bacterial peritonitis.",5.87,19)}
},"Bacterial translocation here meant recovery of enteric organisms from a mesenteric node. Ask where the sample came from. This surgical series cannot tell us whether any individual patient has infected ascites.","All three groups had the same sampling procedure. Ask for an estimate in each class.",4.78,22)
page("Systemic inflammation","Clària et al. [PMID: 27483394]     Arroyo et al. [PMID: 33301825]",s=>{
 fig(s,"gut",.5,1.34,4.02,5.45,"Intestinal circulation and portal drainage")
 body(s,["Microbial products can cross the gut barrier. Injured cells also release inflammatory signals.","Inflammation can worsen vasodilation and impair organ function."],{x:4.78,y:1.34,w:7.98,h:2.84,size:20,gap:12})
 tb(s,[["Clària et al.","Patients"],["Decompensated cirrhosis","522"],["ACLF at enrollment","237"]],4.03,7.55,19,5,.56)
 txt(s,"Inflammatory markers were higher in patients with ACLF.",4.61,5.93,8.14,.83,19,true)
},"Clària measured cytokines and markers of oxidative stress and circulatory dysfunction. Patients had substantial inflammation even without acute-on-chronic liver failure. The severity of inflammation tracked with the course of ACLF. These associations support a model. They cannot establish what caused her first episode of ascites. Look for infection during deterioration.")
page("How ascites forms",L+"     "+SCH,s=>{
 fig(s,"fluid",.69,1.28,4.11,5.55,"Simulation of ascites and the portal circulation")
 txt(s,"Why the abdomen?",5.2,1.58,7.45,.57,23,true)
 txt(s,"High sinusoidal pressure increases filtration. Hepatic and intestinal fluid reaches the peritoneum faster than lymphatics can clear it.",5.03,2.27,7.77,1.59,20)
 txt(s,"Why does it come back after a tap?",4.98,4.21,7.9,.65,23,true)
 txt(s,"The pressure is still high. The kidneys continue to retain sodium and water, replacing the fluid we removed.",5.03,5.04,7.77,1.43,20)
},"Ask someone to trace one drop from the sinusoid into the abdomen and another from the glomerulus back into the circulation. A tap removes fluid. It leaves the underlying portal pressure and the drive to retain sodium largely uncorrected. The illustrated volume belongs to the simulator.")


sec("Treatment and recurrence")
pair("Hour 3","What else would you order?",G,(s,a,k)=>{
 tb(s,[["Therapeutic paracentesis","Today"],["Admission BP (mmHg)","106/66"],["Admission Cr (mg/dL)","0.8"],["Total removed","7 L"],["Order",ans(k,Y("Albumin 56 g IV"))]],1.3,8.65,20,undefined,.56,[5.17,3.48])
 if(a){answer(s,"7 L × 8 g/L = 56 g",5.17,22)
 center(s,"After >5 L, AASLD recommends 6–8 g/L and EASL 8 g/L of the total removed.",6.02,19)}
},"Use all seven liters. The indication is prevention of postparacentesis circulatory dysfunction. Sudden decompression can aggravate arterial underfilling and neurohumoral activation. Think back to Hippocrates. We can drain tense ascites in one session with appropriate support.","Her fluid studies are back. She feels better after the procedure. Ask for an order with a dose.",4.33)
pair("Paracentesis with or without albumin","How many developed renal impairment or severe hyponatremia?","Ginès et al. [PMID: 3360270]",(s,a,k)=>{
 center(s,"Ginès et al. randomized patients undergoing repeated 4–6 L taps.",1.36,20)
 tb(s,[["Treatment","Albumin","No albumin"],["Patients","52","53"],["Albumin per tap","40 g","None"],["Patients with either event",ans(k,Y("1 of 52")),ans(k,Y("11 of 53"))]],2.28,10.32,21,undefined,.59,[4.86,2.73,2.73])
 if(a)center(s,"The investigators drained fluid daily until the ascites resolved.",6.02,19)
},"One patient receiving albumin and eleven controls developed renal impairment or severe hyponatremia. The trial used a fixed dose after repeated drainage. Our patient had a single large-volume tap with replacement based on total volume. Keep those regimens separate.","Ask for counts in each group. The trial used the same drainage schedule in both arms.",4.99,21)
pair("Serum albumin during admission","How many developed infection, kidney dysfunction or died?","China et al. ATTIRE [PMID: 33657293]",(s,a,k)=>{
 mid(s,"attire",1.18,6.65,2.06,"ATTIRE article title and investigators")
 tb(s,[["Hospitalized patients","Target ≥30 g/L","Usual care"],["Primary composite outcome",ans(k,Y("113/380 (29.7%)")),ans(k,Y("120/397 (30.2%)"))]],3.54,10.66,20,undefined,.63,[4.82,2.92,2.92])
 if(a){center(s,"The target did not improve the primary outcome.",5.76,20);center(s,"There were more severe or life-threatening adverse events in the targeted group.",6.33,17)}
},"ATTIRE enrolled hospitalized patients with decompensated cirrhosis and albumin below 30 g/L. Usual care allowed albumin for clinical indications. The trial does not support giving repeated infusions just to reach a serum target. It did not test the outpatient regimens or withdrawal of indicated postparacentesis albumin.","The patients started with albumin below 30 g/L. Ask about the composite endpoint in the two arms.",4.92,21)
pair("Day 2","What would you send her home on?",G,(s,a)=>{
 tb(s,[["After drainage","Day 2"],["Oral intake","Improved"],["Na (mmol/L)","136"],["Cr (mg/dL)","0.8"]],1.47,7.68,21,undefined,.59)
 if(a){
 answer(s,"About 2 g of sodium a day and spironolactone",4.83,22)
 center(s,"Add furosemide if needed. She does not need water restriction.",5.66,19)
 center(s,"Call transplant hepatology after this first decompensation.",6.26,19)
 }
},"Review what she actually eats and preserve protein and calorie intake. Start spironolactone for this first episode, with a loop diuretic as needed. Arrange daily weights, blood pressure and early checks of creatinine, sodium and potassium. Start transplant evaluation now.","She is eating again and has never taken a diuretic. Ask for a discharge plan including follow-up.",4.01)
cont()
page("Diuretics",G+"     Nephron adapted from Knepper et al. [PMID: 25830425]",s=>{
 fig(s,"nephron",.4,1.84,6.15,4.3,"Nephron and collecting duct")
 body(s,["Spironolactone blocks the effect of aldosterone in the distal nephron.","Furosemide reduces sodium uptake in the thick ascending limb.","Follow weight, BP, creatinine, Na and K."],{x:6.88,y:1.57,w:5.94,h:4.96,size:20,gap:16})
 center(s,"Dietary sodium restriction reduces the amount the kidneys have to excrete.",6.14,19)
},"Point to the thick ascending limb and then to the principal cell. Furosemide inhibits the Na–K–2Cl cotransporter. Spironolactone antagonizes the mineralocorticoid receptor. Aim for enough sodium loss to mobilize ascites without compromising perfusion.")
pair("Day 42","Would you increase her diuretics?",G+"     "+WAT,(s,a)=>{
 tb(s,[["Course","Medication change","Na (mmol/L)"],["Day 2","Started spironolactone","136"],["Day 14","Added furosemide",""],["Day 42","Both doses increased",R("123")]],1.25,10.3,20,undefined,.55)
 center(s,"Persistent leg edema. Serum osmolality 262 and urine osmolality 430 mOsm/kg.",3.56,18)
 if(a){answer(s,"Hold both diuretics and assess her now.",5.07,22);center(s,"Check symptoms, volume status, intake, renal function and infection.",5.99,19)}
},"She has hypotonic hyponatremia and is still concentrating her urine. Ongoing circulatory dysfunction and excessive diuresis can both do that. Edema alone cannot distinguish them. Ask about neurologic symptoms, gastrointestinal losses and recent medication changes. Assess urgently and follow the sodium closely.","She still has edema and her ascites has recurred despite dietary review. Ask what to do with both drugs.",4.27)
pair("Day 70","How would you classify her ascites?",G,(s,a)=>{
 tb(s,[["Course","Treatment","What happened"],["After Day 42","Diuretics held","Na recovered to 135 mmol/L"],["After recovery","Lower doses tried",R("Na fell to 124 mmol/L")],["Day 56","Diuretics stopped","Complete drainage"],["Day 70","Off diuretics","Tense ascites again"]],1.25,11.65,20,undefined,.55)
 if(a){answer(s,"Refractory ascites, diuretic-intractable",4.96,22);center(s,"Hyponatremia prevents effective dosing. Tense ascites returned in 14 days.",5.81,19);center(s,"Arrange repeat drainage, TIPS evaluation and transplant follow-up.",6.35,18)}
},"She had two falls in sodium exceeding 10 mmol/L to below 125. No alternate cause emerged on reassessment. Recurrence was within four weeks of mobilization. She cannot tolerate effective dosing. Serial large-volume paracentesis with albumin as indicated is reasonable during evaluation.","Dietary review and reassessment have not identified another explanation for the recurrent fall in sodium.",4.2)
cont()
page("Refractory ascites",G,s=>{
 tb(s,[["Type","Why treatment failed"],["Diuretic-resistant","Ascites persists despite adequate tolerated treatment"],["Diuretic-intractable","Adverse effects prevent effective dosing"]],1.52,11.77,20,undefined,.72)
 fig(s,"tips",.73,4.02,4.44,2.74,"Portal circulation before and after a transjugular intrahepatic portosystemic shunt")
 body(s,["Before TIPS, assess cardiac and liver function. Check for prior encephalopathy and active infection.","Continue transplant evaluation."],{x:5.56,y:4.02,w:7.18,h:2.72,size:20,gap:12})
},"Before calling someone resistant, check sodium intake, adherence, duration and tolerated doses. In her case a reproducible complication prevented effective dosing. TIPS connects the portal and hepatic veins. It lowers portal pressure and increases venous return. Patient selection matters.")
pair("After TIPS","What happened to urine sodium the next day?","Wong et al. [PMID: 7741365]",(s,a,k)=>{
 fig(s,"tips",.49,1.59,4.55,3.03,"Portal circulation before and after TIPS")
 txt(s,"Seven patients with refractory ascites",5.23,1.23,7.65,.58,20,true)
 txt(s,"Corrected sinusoidal pressure fell immediately from 18.2 to 7.7 mmHg.",5.28,1.92,7.48,.94,19)
 tb(s,[["Urine Na","Before","Day 1","Month 1"],["mmol/day","5.8",ans(k,Y("6.0")),ans(k,Y("15.1"))]],3.13,7.51,19,5.3,.62,[2.32,1.6,1.6,1.99])
 if(a){answer(s,"Very little changed on Day 1.",5.49,22);center(s,"By one month, renin and aldosterone had fallen and sodium excretion had risen.",6.27,18)}
},"This was a metabolic study on a 22 mmol/day sodium diet. The values are group means. Pressure fell immediately. Proximal sodium reabsorption decreased by one month. Do not promise immediate resolution after a technically successful shunt. The study’s pressure measurement is distinct from the earlier catheter example.","These are Wong’s patients. Our patient has not received a shunt. Ask for the first 24-hour urine sodium.",4.69)
pair("Recurrent ascites","What was one-year transplant-free survival in each group?","Bureau et al. [PMID: 27663604]",(s,a)=>{
 txt(s,"62 patients with recurrent ascites at four centers in France",.52,1.35,6.01,1.03,20)
 tb(s,[["Randomized treatment","Patients"],["Covered TIPS","29"],["Repeat LVP + albumin","33"]],2.73,5.88,19,.62,.63)
 if(a){
 graph(s,["Covered TIPS","LVP + albumin"],[93,52],"One-year transplant-free survival",110,25,'0"%"','0"%"',6.72,1.27,6.17,3.62)
 answer(s,"93% with covered TIPS vs 52% with drainage and albumin",5.7,21)
 }
},"This is survival without transplantation at one year in selected patients with recurrent ascites. Discuss whether the patient in front of you resembles those enrolled. The percentages are published estimates. Do not convert them into event counts or apply them to someone with active AKI.","This is a separate randomized trial. Ask for a one-year estimate for each arm.",4.99,21)


sec("Acute kidney injury")
pair("Back to our patient","What’s missing?",G,(s,a)=>{
 body(s,["Day 84. Poor intake and less urine","Ascites on exam. BP 94/58 mmHg","Off diuretics. No TIPS."],{x:.69,y:1.63,w:6.38,h:2.84,size:21,gap:14})
 tb(s,[["Date","Cr (mg/dL)"],["Day 82","0.8"],["Day 84",R("1.6")]],1.63,4.89,22,7.53,.72)
 if(a){
 answer(s,"Assess volume and look for a precipitant.",4.82,22)
 center(s,"Review medications, bleeding and infection. Repeat the diagnostic tap.",5.62,19)
 center(s,"Check urine sediment and exclude obstruction. Replete volume if indicated.",6.24,19)
 }
},"Creatinine doubled in 48 hours. Evaluate immediately. Look for volume loss, infection including SBP, nephrotoxins, urinary obstruction and evidence of intrinsic renal disease. If she needs fluid, choose it for the suspected deficit, assess response and avoid overload. Reassess within 24 hours [PMID: 38527522].","Read the creatinine values and the interval. Ask what you need before assigning a cause.",4)
pair("Day 85","What’s your working diagnosis?",K,(s,a)=>{
 tb(s,[["Reassessment within 24 hours","Findings"],["After appropriate volume repletion",R("Cr 1.7 mg/dL, still oliguric")],["Shock, bleeding or nephrotoxins","None identified"],["Repeat tap and cultures","PMN 74/mm³, cultures negative to date"],["Sediment and renal imaging","Bland sediment, no obstruction"]],1.23,11.67,19,undefined,.55)
 if(a){answer(s,"Hepatorenal syndrome with AKI (HRS-AKI) is likely.",4.93,22);center(s,"Assess for vasoconstrictor therapy now. Adjust albumin to volume status.",5.75,19);center(s,"Continue to look for infection and tubular injury.",6.32,19)}
},"She has cirrhosis with ascites and qualifying AKI, no improvement after adequate clinically indicated resuscitation within 24 hours and no strong alternative primary explanation. There is no mandatory 48-hour albumin challenge. Marked renal vasoconstriction reduces filtration. Inflammation and tubular injury may coexist. On diagnosis promptly initiate vasoconstrictor therapy with albumin if appropriate. Check oxygenation, contraindications and volume status. Withhold albumin if overloaded. Expedite transplant assessment.","Review the response to repletion and each finding. Ask how confident the group is and what could change their assessment.",4.17)
page("The call to transplant hepatology",G+"     "+K,s=>{
 tb(s,[["When","Clinical course"],["First admission","Treated HCV, first ascites, 7 L removed"],["Day 42","Na 123 mmol/L with spironolactone and furosemide"],["Lower doses","Na 124 mmol/L on retrial"],["Days 56–70","Tense ascites 14 days after drainage"],["Days 82–85","Cr 0.8 → 1.6 → 1.7 mg/dL after repletion"]],1.39,11.24,20,undefined,.62)
 center(s,"She’s still oliguric. We’re concerned about HRS-AKI.",5.38,21)
 answer(s,"Can we expedite her transplant evaluation?",6.05,21)
},"I’m calling about a 54-year-old woman with treated hepatitis C and cirrhosis. We referred her after her first tap. Her sodium fell below 125 twice on diuretics and her tense ascites returned within two weeks. Now her creatinine has doubled and she’s still oliguric after repletion. We’re concerned about HRS-AKI. Can we expedite her evaluation? Give the receiving team the treatment and infection workup to date.")
{
 const s=slide(null,{master:"BLANK"})
 art(s)
 txt(s,"Questions?",6.58,2.8,6.32,1.72,46,true)
 end(s,"","If there is time, ask which part of the explanation would change in a patient with cardiac ascites. Return to the paired albumin and fluid protein values.")
}
endMain()
if(LOGICAL!==33)throw Error(LOGICAL)
addSlideNumbers()
console.log(NUMBERED.length,"physical slides")
pres.writeFile({fileName:OUT||path.resolve(__dirname,"../How Ascites Forms.pptx"),compression:true})

