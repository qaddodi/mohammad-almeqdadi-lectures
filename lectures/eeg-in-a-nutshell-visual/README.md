# EEG in a Nutshell: visual edition

A copy of [EEG in a Nutshell](../eeg-in-a-nutshell/) with the same talk and much richer figures. The original deck is unchanged.

- `EEG in a Nutshell (visual edition).pptx` and `EEG-visual-slides.pdf` (the QR code on the cover opens this PDF)
- `LECTURE_PLAN.md`: the plan and sources, copied from the original talk
- `eeg-in-a-nutshell-background-image-prompts.md`: Gemini prompts, with the four new pictures at the end
- `build/`: `sh rebuild.sh` redraws every figure and rebuilds the deck and PDF

## What is new in this edition

- **3D figures.** A real head model and cortex (FreeSurfer fsaverage, through MNE-Python and nilearn) with the 10-20 electrodes in their standard positions, rendered with PyVista: a translucent head with the brain inside, both measured lines of the 10-20 system with every 10% and 20% step, the double banana drawn on the scalp from the left and from the right, patches of 2 and 10 cm² of cortex, and a zoom from one electrode down to the neurons under it.
- **Scalp field maps on the answer slides.** Every answer slide for a page with a location shows the head colored where that finding is largest, computed from the same simulated signal that draws the tracing. Focal findings (left temporal slowing, the F7 spike, the two seizures) are on the 3D head seen from the side; findings seen from above (alpha, vertex wave, blink, muscle, the GPDs) are on the same flat nose-up head as the montage diagram. Diffuse slowing gets a spectrum against a normal page instead. Colors follow the deck: teal normal, orange artifact, red abnormal. Question slides show the plain montage diagram in the same spot, so nothing is given away.
- **EEG pages** look like a reading screen: 200 ms lines, chain labels down the left side, filter settings at the bottom; each finding's name sits next to its own box.
- **New slides:** "Under one electrode", "The 10-20 system" (measured on a head) before "Naming the electrodes", "Where is it? The first part of the name" (the ACNS G, L, BI, UI and Mf heads with short strips showing what "independent" means), and "How a spectrogram is made".
- **New Gemini watercolors:** Caton's bench in 1875 (replaces the redrawn sketch), a 1920s string galvanometer in Jena, a 1930s ink-writer, and a tech measuring a head for electrodes.

- **Landmark trials (added 2026-11-29),** each as a question and an answer with the result charted: Westhall 2016 (EEG prognosis after cardiac arrest), TELSTAR 2022, ESETT 2019, DeLorenzo 1998 and Towne 2000 ("After the shaking stops"), and CERTA 2020 after 2HELPS2B. **Future directions:** responsive neurostimulation (Morrell 2011, Nair 2020), seizure forecasting (Cook 2013, Baud 2018) and EEG-guided anesthesia (ENGAGES 2019). Figures in `build/eeg_trials.py`; the stimulation trace and forecasting panels are schematics.

An independent design review (2026-11-29) was applied: figures stay in the same place between reveal steps, the PDF uses Gelasio (metric-compatible with Georgia) when Georgia isn't installed, and figures are exported at JPEG quality 95.

All EEG tracings are simulated. No patient recordings or copyrighted tracings are used.

## Building

```
cd build
npm install pptxgenjs@3.12.0
pip install numpy scipy matplotlib pyvista mne nilearn nibabel pillow qrcode
sh rebuild.sh
```

Offscreen 3D rendering needs OSMesa or EGL (on Ubuntu: `apt-get install libosmesa6`). For the PDF, install Georgia, or Gelasio with a fontconfig alias from Georgia to Gelasio, or LibreOffice will substitute a wider serif and some lines will wrap.
