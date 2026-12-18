# How Ascites Forms

Pathophysiology of ascites in cirrhosis, built for internal medicine residents and GI fellows (45–60 min). Covers medical history from Hippocrates and Avicenna through Starling (1896) and Schrier (1988), portal hypertension and sinusoidal pressure, splanchnic vasodilation and the NO paradox, neurohormonal activation and hyponatremia, hepatic lymph vs thoracic duct drainage, hypoalbuminemia, bacterial translocation and systemic inflammation, and two clinical cases linking mechanism to SAAG, diuretics, large-volume paracentesis, TIPS, albumin, SBP, and HRS-AKI.

## Deliverables

- `How Ascites Forms.pptx` — 46 logical slides (`2/46`–`46/46`, cover unnumbered) plus 3 appendix slides (`A1`–`A3`), ~62 physical slides including 2-step reveals with zero PowerPoint animations.
- `How-Ascites-Forms-slides.pdf` — PDF export linked from the QR code on the cover and closing slides.
- `LECTURE_PLAN.md` — full slide plan, organizing question, case timelines, verified evidence table with PMIDs, and source-access notes.
- `ascites-pathophysiology-background-image-prompts.md` — self-contained prompts for the 7 full-bleed watercolor backgrounds and 5 spot illustrations generated with Google Gemini (Nano Banana).
- `build/` — reproducible build scripts (`build.js`, `apply_theme.js`, `fixppr.py`, `whiten.py`, `figs.py`, `qr.py`, `rebuild.sh`, `carlito-widths.json`, `logo.png`, `img/`).

## Rebuilding

Install Node dependencies once inside `build/`:

```bash
cd lectures/ascites-pathophysiology/build
npm init -y && npm install pptxgenjs@3.12.0 jszip
```

System/Python requirements: `libreoffice-impress`, `poppler-utils`, `zbar-tools`, `fonts-crosextra-carlito`, `python3`, `qrcode[pil]`, `numpy`, `matplotlib`, `pymupdf`.

Rebuild charts, QR code, `.pptx`, and PDF:

```bash
sh rebuild.sh
```
