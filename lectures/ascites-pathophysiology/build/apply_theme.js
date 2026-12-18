// Self-contained replacement for SKILL/scripts/apply_theme.js.
// Replaces ppt/theme/theme1.xml in a pptxgenjs output file with Mohammad's Office + Georgia theme XML.
const fs = require("fs");
const JSZip = require("jszip");

const DEFAULT_FONT = "Georgia";

function buildThemeXml(theme = {}) {
  const name = theme.name || "Office";
  const head = theme.headFontFace || DEFAULT_FONT;
  const body = theme.bodyFontFace || DEFAULT_FONT;
  const c = {
    dk1: "000000", lt1: "FFFFFF", dk2: "44546A", lt2: "E7E6E6",
    accent1: "4472C4", accent2: "ED7D31", accent3: "A5A5A5", accent4: "FFC000",
    accent5: "5B9BD5", accent6: "70AD47", hlink: "0563C1", folHlink: "954F72",
    ...(theme.colors || {}),
  };
  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="${name}">` +
    `<a:themeElements>` +
    `<a:clrScheme name="${name}">` +
    `<a:dk1><a:srgbClr val="${c.dk1}"/></a:dk1>` +
    `<a:lt1><a:srgbClr val="${c.lt1}"/></a:lt1>` +
    `<a:dk2><a:srgbClr val="${c.dk2}"/></a:dk2>` +
    `<a:lt2><a:srgbClr val="${c.lt2}"/></a:lt2>` +
    `<a:accent1><a:srgbClr val="${c.accent1}"/></a:accent1>` +
    `<a:accent2><a:srgbClr val="${c.accent2}"/></a:accent2>` +
    `<a:accent3><a:srgbClr val="${c.accent3}"/></a:accent3>` +
    `<a:accent4><a:srgbClr val="${c.accent4}"/></a:accent4>` +
    `<a:accent5><a:srgbClr val="${c.accent5}"/></a:accent5>` +
    `<a:accent6><a:srgbClr val="${c.accent6}"/></a:accent6>` +
    `<a:hlink><a:srgbClr val="${c.hlink}"/></a:hlink>` +
    `<a:folHlink><a:srgbClr val="${c.folHlink}"/></a:folHlink>` +
    `</a:clrScheme>` +
    `<a:fontScheme name="${name}">` +
    `<a:majorFont><a:latin typeface="${head}"/><a:ea typeface=""/><a:cs typeface=""/>` +
    `<a:font script="Jpan" typeface="游ゴシック Light"/><a:font script="Hang" typeface="맑은 고딕"/>` +
    `<a:font script="Hans" typeface="等线 Light"/><a:font script="Hant" typeface="新細明體"/>` +
    `<a:font script="Arab" typeface="Times New Roman"/><a:font script="Hebr" typeface="Times New Roman"/>` +
    `<a:font script="Thai" typeface="Angsana New"/><a:font script="Viet" typeface="Times New Roman"/>` +
    `</a:majorFont>` +
    `<a:minorFont><a:latin typeface="${body}"/><a:ea typeface=""/><a:cs typeface=""/>` +
    `<a:font script="Jpan" typeface="游ゴシック"/><a:font script="Hang" typeface="맑은 고딕"/>` +
    `<a:font script="Hans" typeface="等线"/><a:font script="Hant" typeface="新細明體"/>` +
    `<a:font script="Arab" typeface="Arial"/><a:font script="Hebr" typeface="Arial"/>` +
    `<a:font script="Thai" typeface="Cordia New"/><a:font script="Viet" typeface="Arial"/>` +
    `</a:minorFont>` +
    `</a:fontScheme>` +
    `<a:fmtScheme name="${name}">` +
    `<a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill>` +
    `<a:gradFill rotWithShape="1"><a:gsLst><a:gs pos="0"><a:schemeClr val="phClr"><a:lumMod val="110000"/><a:satMod val="105000"/><a:tint val="67000"/></a:schemeClr></a:gs><a:gs pos="50000"><a:schemeClr val="phClr"><a:lumMod val="105000"/><a:satMod val="103000"/><a:tint val="73000"/></a:schemeClr></a:gs><a:gs pos="100000"><a:schemeClr val="phClr"><a:lumMod val="105000"/><a:satMod val="109000"/><a:tint val="81000"/></a:schemeClr></a:gs></a:gsLst><a:lin ang="5400000" scaled="0"/></a:gradFill>` +
    `<a:gradFill rotWithShape="1"><a:gsLst><a:gs pos="0"><a:schemeClr val="phClr"><a:satMod val="103000"/><a:lumMod val="102000"/><a:tint val="94000"/></a:schemeClr></a:gs><a:gs pos="50000"><a:schemeClr val="phClr"><a:satMod val="110000"/><a:lumMod val="100000"/><a:shade val="100000"/></a:schemeClr></a:gs><a:gs pos="100000"><a:schemeClr val="phClr"><a:lumMod val="99000"/><a:satMod val="120000"/><a:shade val="78000"/></a:schemeClr></a:gs></a:gsLst><a:lin ang="5400000" scaled="0"/></a:gradFill></a:fillStyleLst>` +
    `<a:lnStyleLst><a:ln w="6350" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/><a:miter lim="800000"/></a:ln><a:ln w="12700" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/><a:miter lim="800000"/></a:ln><a:ln w="19050" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/><a:miter lim="800000"/></a:ln></a:lnStyleLst>` +
    `<a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst><a:outerShdw blurRad="57150" dist="19050" dir="5400000" algn="ctr" rotWithShape="0"><a:srgbClr val="000000"><a:alpha val="63000"/></a:srgbClr></a:outerShdw></a:effectLst></a:effectStyle></a:effectStyleLst>` +
    `<a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"><a:tint val="95000"/><a:satMod val="170000"/></a:schemeClr></a:solidFill><a:gradFill rotWithShape="1"><a:gsLst><a:gs pos="0"><a:schemeClr val="phClr"><a:tint val="93000"/><a:satMod val="150000"/><a:shade val="98000"/><a:lumMod val="102000"/></a:schemeClr></a:gs><a:gs pos="50000"><a:schemeClr val="phClr"><a:tint val="98000"/><a:satMod val="130000"/><a:shade val="90000"/><a:lumMod val="103000"/></a:schemeClr></a:gs><a:gs pos="100000"><a:schemeClr val="phClr"><a:shade val="63000"/><a:satMod val="120000"/></a:schemeClr></a:gs></a:gsLst><a:lin ang="5400000" scaled="0"/></a:gradFill></a:bgFillStyleLst>` +
    `</a:fmtScheme></a:themeElements><a:objectDefaults/><a:extraClrSchemeLst/>` +
    `<a:extLst><a:ext uri="{05A4C25C-085E-4340-85A3-A5531E510DB2}"><thm15:themeFamily xmlns:thm15="http://schemas.microsoft.com/office/thememl/2012/main" name="Office Theme" id="{62F939B6-93AF-4DB8-9C6B-D6C7DFDC589F}" vid="{4A3C46E8-61CC-4603-A589-7422A47A8E4A}"/></a:ext></a:extLst></a:theme>`
  );
}

async function applyTheme(pptxPath, theme) {
  const buf = fs.readFileSync(pptxPath);
  const zip = await JSZip.loadAsync(buf);
  zip.file("ppt/theme/theme1.xml", buildThemeXml(theme));
  const out = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
  fs.writeFileSync(pptxPath, out);
}

module.exports = { applyTheme };
