#!/bin/sh
# Draws the EEG figures, builds "EEG in a Nutshell.pptx" and the PDF the QR code serves.
# usage: sh rebuild.sh   (needs pptxgenjs in node_modules, the pptx skill, soffice, python3 with numpy and matplotlib)
set -e
# usage: sh rebuild.sh [OUTDIR]   (default ..; drafts go to a folder outside the repo until he says "publish")
OUT=$(cd "${1:-..}" && pwd)
export NODE_PATH=$PWD/node_modules SKILL=${SKILL:-/mnt/skills/public/pptx}
python3 eeg_draw.py && python3 eeg_more.py && python3 eeg_illus.py >/dev/null
node build.js "$OUT/EEG in a Nutshell.pptx" - logo.png
python3 fixppr.py "$OUT/EEG in a Nutshell.pptx"
cd "$OUT" && soffice --headless --convert-to pdf "EEG in a Nutshell.pptx" >/dev/null && mv "EEG in a Nutshell.pdf" EEG-slides.pdf
