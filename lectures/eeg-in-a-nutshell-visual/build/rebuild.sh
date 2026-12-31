#!/bin/sh
# Visual edition: draws the EEG pages, 3D heads and scalp maps, builds "EEG in a Nutshell (visual edition).pptx" and the PDF the QR code serves.
# usage: sh rebuild.sh [OUTDIR]   (default ..; drafts go to a folder outside the repo until he says "publish")
#         (needs pptxgenjs in node_modules, the pptx skill, soffice, python3 with numpy, matplotlib,
#                         pyvista, mne, nilearn, nibabel, scipy; offscreen VTK needs OSMesa or EGL)
set -e
OUT=$(cd "${1:-..}" && pwd)
export NODE_PATH=$PWD/node_modules SKILL=${SKILL:-/mnt/skills/public/pptx}
python3 eeg_draw.py && python3 eeg_more.py && python3 eeg_illus.py >/dev/null
python3 eeg_maps.py && python3 eeg_visual.py && python3 eeg_trials.py && python3 flatten.py >/dev/null
node build.js "$OUT/EEG in a Nutshell (visual edition).pptx" - logo.png
python3 fixppr.py "$OUT/EEG in a Nutshell (visual edition).pptx"
# Georgia: LibreOffice substitutes a wider serif unless Georgia (or the metric-compatible Gelasio, aliased to Georgia in
# fontconfig) is installed. Figures go in at full resolution and JPEG quality 95 (lossless would make a 70 MB PDF).
fc-match Georgia | grep -qiE "georgia|gelasio" || echo "warning: no Georgia or Gelasio; the PDF will use a substitute serif"
cd "$OUT" && soffice --headless --convert-to 'pdf:impress_pdf_Export:{"Quality":{"type":"long","value":"95"},"ReduceImageResolution":{"type":"boolean","value":"false"}}' "EEG in a Nutshell (visual edition).pptx" >/dev/null && mv "EEG in a Nutshell (visual edition).pdf" EEG-visual-slides.pdf
