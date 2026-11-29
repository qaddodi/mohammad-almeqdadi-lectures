#!/bin/sh
# Visual edition: draws the EEG pages, 3D heads and scalp maps, builds "EEG in a Nutshell (visual edition).pptx" and the PDF the QR code serves.
# usage: sh rebuild.sh   (needs pptxgenjs in node_modules, the pptx skill, soffice, python3 with numpy, matplotlib,
#                         pyvista, mne, nilearn, nibabel, scipy; offscreen VTK needs OSMesa or EGL)
set -e
export NODE_PATH=$PWD/node_modules SKILL=${SKILL:-/mnt/skills/public/pptx}
python3 eeg_draw.py && python3 eeg_more.py && python3 eeg_illus.py >/dev/null
python3 eeg_maps.py && python3 eeg_visual.py
node build.js "../EEG in a Nutshell (visual edition).pptx" - logo.png
python3 fixppr.py "../EEG in a Nutshell (visual edition).pptx"
cd .. && soffice --headless --convert-to pdf "EEG in a Nutshell (visual edition).pptx" >/dev/null && mv "EEG in a Nutshell (visual edition).pdf" EEG-visual-slides.pdf
