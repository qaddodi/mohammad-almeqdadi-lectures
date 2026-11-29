# EEG in a Nutshell: visual edition

A copy of [EEG in a Nutshell](../eeg-in-a-nutshell/) with the same talk and much richer figures. The original deck is unchanged.

- `EEG in a Nutshell (visual edition).pptx` and `EEG-visual-slides.pdf` (the QR code on the cover opens this PDF)
- `LECTURE_PLAN.md`: the plan and sources, copied from the original talk
- `eeg-in-a-nutshell-background-image-prompts.md`: Gemini prompts, with the four new pictures at the end
- `build/`: `sh rebuild.sh` redraws every figure and rebuilds the deck and PDF

## What is new in this edition

- **3D figures.** A real head model and cortex (FreeSurfer fsaverage, through MNE-Python and nilearn) with the 10-20 electrodes in their standard positions, rendered with PyVista: a translucent head with the brain inside, the 10-20 measurements drawn on a head, the double banana drawn on the scalp, patches of 2 and 10 cm² of cortex, and a zoom from one electrode down to the neurons under it.
- **Scalp field maps on the answer slides.** Every answer slide for a page with a location (alpha, vertex wave, blink, muscle, focal and diffuse slowing, the F7 spike, the two seizures, the GPDs) shows the head colored where that finding is largest. The map is computed from the same simulated signal that draws the tracing. Colors follow the deck: teal normal, orange artifact, red abnormal. Question slides show the plain montage diagram in the same spot, so nothing is given away.
- **EEG pages** look like a reading screen: 200 ms lines, chain labels down the left side, filter settings at the bottom.
- **New slides:** "Under one electrode", "The 10-20 system" (measured on a head) before "Naming the electrodes", "Where is it? The first part of the name" (the ACNS G, L, BI, UI and Mf heads), and "How a spectrogram is made".
- **New Gemini watercolors:** Caton's bench in 1875 (replaces the redrawn sketch), a 1920s string galvanometer in Jena, a 1930s ink-writer, and a tech measuring a head for electrodes.

All EEG tracings are simulated. No patient recordings or copyrighted tracings are used.

## Building

```
cd build
npm install pptxgenjs@3.12.0
pip install numpy scipy matplotlib pyvista mne nilearn nibabel pillow qrcode
sh rebuild.sh
```

Offscreen 3D rendering needs OSMesa or EGL (on Ubuntu: `apt-get install libosmesa6`).
