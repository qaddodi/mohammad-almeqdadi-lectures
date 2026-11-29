# EEG in a Nutshell: background image prompts

## Visual concept

The history of the EEG on paper: the cover is a 1940s ink-writing EEG machine with fan-fold paper. Section pages are the places and objects of an EEG: a ward bed (the 61M with cirrhosis), old EEG paper (history), cup electrodes (basics), a reading desk (abnormal patterns), an ICU bed with an EEG head wrap (the 24F with ALF) and a modern headband (the future). Two square spot illustrations sit beside text in the AI section.

No patient appears except the ICU patient, shown from the foot of the bed with no facial detail. No image shows a readable EEG, so none can give away an answer; the EEG pages on the slides are drawn by build/eeg_draw.py.

## Palette

Same as the ALF, CHB and TIC decks: warm ivory #F4EEE2, muted slate #5E6B78, ochre #B98A4A, dusty rose #B97D7D, sage #8FA08A, cream #EFE6D2. Dark indigo #2E3550 only as a small local wash behind the cover machine.

## Master style block

Clinical editorial watercolor over fine gray ink linework on warm ivory textured cold-press paper, with soft watercolor blooms and visible paper grain, in muted slate, ochre, dusty rose, sage and cream. Thin, confident ink lines like a plate in an older medical atlas. One focal subject, large calm negative space.

## Master negative prompt

No text, letters, numbers, labels, logos, brand names, watermarks or signatures. No readable EEG or ECG tracings, no waveforms, no monitor digits. No faces in detail, no blood. No neon, glow, 3D render look, glossy shading, photorealism or stock-photo look. No square crop, no white background, no centered composition, no margins.

## Asset table

| Filename | Slides | Mode | Subject | Text side |
|---|---|---|---|---|
| cover-eeg.png | Cover | Full-bleed | left 40% | title over the right 55% |
| divider-ward.png | 61M with cirrhosis section page; Back to our patient | Full-bleed | left 45% | title over the right 55% |
| divider-history.png | A little history section page | Full-bleed | right 45% | title over the left 55% |
| divider-electrodes.png | Reading the page section page | Full-bleed | left 45% | title over the right 55% |
| divider-reading-room.png | Reading it like a neurologist section page | Full-bleed | right 45% | title over the left 55% |
| divider-icu.png | 24F, day 2 section page | Full-bleed | right 45% | title over the left 55% |
| divider-future.png | Where it's heading section page | Full-bleed | left 45% | title over the right 55% |
| rapid-eeg-headband.png | EEG in 5 minutes | Spot, fades to white | centered object | text beside it on the slide |
| behind-ear-eeg.png | Out of the hospital, and into the cortex | Spot, fades to white | centered object | text beside it on the slide |

## Clinical accuracy checks

- EEG cup electrodes are small (about 1 cm) metal cups with a hole in the middle, each on its own thin wire.
- The ICU EEG head wrap is white gauze or a net over the scalp with wires collected into one cable; no visible scalp wounds.
- The 1940s machine is an ink-writing multichannel recorder with pen arms on paper, not a CRT screen.
- No readable tracings or numbers anywhere: a waveform in a picture could be mistaken for a teaching example.

## Copy-paste block for Gemini

```
Generate the following images:

1. cover-eeg.png
Wide 16:9 landscape image, 1920 x 1080, full-bleed: the paper texture and washes extend to all four edges, no white margin, no border or frame. Place the subject in the left 40% of the frame. Clinical editorial watercolor over fine gray ink linework on warm ivory textured cold-press paper, with soft watercolor blooms and visible paper grain, in muted slate, ochre, dusty rose, sage and cream. Thin, confident ink lines like a plate in an older medical atlas. The subject: a 1940s ink-writing electroencephalograph on a wooden cart: a row of eight slim pen arms resting on a wide strip of fan-folded paper that spills over the front edge in loose folds, a panel of round black knobs and toggle switches above, and a bundle of thin cloth-covered electrode wires coiled on top. The paper is blank or carries only faint, unreadable wavy ink lines. A soft localized wash of dark indigo and slate sits behind the machine only and fades out completely before the middle of the image. The right 55% of the image is calm, even ivory paper with at most a very pale cream wash, no shapes, no lines, no detail, so a dark title can be placed there. No text, letters, numbers, labels, logos, brand names, watermarks or signatures. No readable EEG or ECG tracings, no waveforms, no monitor digits. No faces in detail, no blood. No neon, glow, 3D render look, glossy shading, photorealism or stock-photo look. No square crop, no white background, no centered composition, no margins.

2. divider-ward.png
Wide 16:9 landscape image, 1920 x 1080, full-bleed: the paper texture and washes extend to all four edges, no white margin, no border or frame. Place the subject in the left 45% of the frame. Clinical editorial watercolor over fine gray ink linework on warm ivory textured cold-press paper, with soft watercolor blooms and visible paper grain, in muted slate, ochre, dusty rose, sage and cream. Thin, confident ink lines like a plate in an older medical atlas. The subject: a hospital ward bed by a tall window with soft daylight, the sheets slightly rumpled and empty, an IV pole with one bag beside it, a small paper medicine cup and a plastic water cup on the bedside table. No people. The right 55% of the image is calm, even ivory paper with at most a very pale cream wash, no shapes, no lines, no detail, so a dark title can be placed there. No text, letters, numbers, labels, logos, brand names, watermarks or signatures. No readable EEG or ECG tracings, no waveforms, no monitor digits. No faces in detail, no blood. No neon, glow, 3D render look, glossy shading, photorealism or stock-photo look. No square crop, no white background, no centered composition, no margins.

3. divider-history.png
Wide 16:9 landscape image, 1920 x 1080, full-bleed: the paper texture and washes extend to all four edges, no white margin, no border or frame. Place the subject in the right 45% of the frame. Clinical editorial watercolor over fine gray ink linework on warm ivory textured cold-press paper, with soft watercolor blooms and visible paper grain, in muted slate, ochre, dusty rose, sage and cream. Thin, confident ink lines like a plate in an older medical atlas. The subject: a stack of old fan-folded EEG paper on a wooden desk, a few folds opened, next to a brass ink well, three old pen nibs and a pair of round metal cup electrodes with frayed cloth-covered wires. The paper shows only faint unreadable ink squiggles, no grid numbers. The left 55% of the image is calm, even ivory paper with at most a very pale cream wash, no shapes, no lines, no detail, so a dark title can be placed there. No text, letters, numbers, labels, logos, brand names, watermarks or signatures. No readable EEG or ECG tracings, no waveforms, no monitor digits. No faces in detail, no blood. No neon, glow, 3D render look, glossy shading, photorealism or stock-photo look. No square crop, no white background, no centered composition, no margins.

4. divider-electrodes.png
Wide 16:9 landscape image, 1920 x 1080, full-bleed: the paper texture and washes extend to all four edges, no white margin, no border or frame. Place the subject in the left 45% of the frame. Clinical editorial watercolor over fine gray ink linework on warm ivory textured cold-press paper, with soft watercolor blooms and visible paper grain, in muted slate, ochre, dusty rose, sage and cream. Thin, confident ink lines like a plate in an older medical atlas. The subject: a steel tray holding a neat row of small gold-colored EEG cup electrodes, their thin colored wires (muted red, blue, green, white) coiled loosely together, a small jar of conductive paste with its lid off and a tape measure rolled beside it. The right 55% of the image is calm, even ivory paper with at most a very pale cream wash, no shapes, no lines, no detail, so a dark title can be placed there. No text, letters, numbers, labels, logos, brand names, watermarks or signatures. No readable EEG or ECG tracings, no waveforms, no monitor digits. No faces in detail, no blood. No neon, glow, 3D render look, glossy shading, photorealism or stock-photo look. No square crop, no white background, no centered composition, no margins.

5. divider-reading-room.png
Wide 16:9 landscape image, 1920 x 1080, full-bleed: the paper texture and washes extend to all four edges, no white margin, no border or frame. Place the subject in the right 45% of the frame. Clinical editorial watercolor over fine gray ink linework on warm ivory textured cold-press paper, with soft watercolor blooms and visible paper grain, in muted slate, ochre, dusty rose, sage and cream. Thin, confident ink lines like a plate in an older medical atlas. The subject: an EEG reading desk: two wide computer monitors with dark, blank screens, a keyboard, a mouse, a coffee mug and a closed notebook with a pen, a desk lamp casting warm light. Nothing on the screens. The left 55% of the image is calm, even ivory paper with at most a very pale cream wash, no shapes, no lines, no detail, so a dark title can be placed there. No text, letters, numbers, labels, logos, brand names, watermarks or signatures. No readable EEG or ECG tracings, no waveforms, no monitor digits. No faces in detail, no blood. No neon, glow, 3D render look, glossy shading, photorealism or stock-photo look. No square crop, no white background, no centered composition, no margins.

6. divider-icu.png
Wide 16:9 landscape image, 1920 x 1080, full-bleed: the paper texture and washes extend to all four edges, no white margin, no border or frame. Place the subject in the right 45% of the frame. Clinical editorial watercolor over fine gray ink linework on warm ivory textured cold-press paper, with soft watercolor blooms and visible paper grain, in muted slate, ochre, dusty rose, sage and cream. Thin, confident ink lines like a plate in an older medical atlas. The subject: an ICU bed seen from the foot, with a patient lying still under a white blanket, the head wrapped in white gauze with many thin colored EEG electrode wires gathered into a single cable that runs to a small gray box on the bed rail; a ventilator hose curves to the mouth, a dark bedside monitor with no readable numbers. The face is turned away or shown only as a soft outline, no detail. The left 55% of the image is calm, even ivory paper with at most a very pale cream wash, no shapes, no lines, no detail, so a dark title can be placed there. No text, letters, numbers, labels, logos, brand names, watermarks or signatures. No readable EEG or ECG tracings, no waveforms, no monitor digits. No faces in detail, no blood. No neon, glow, 3D render look, glossy shading, photorealism or stock-photo look. No square crop, no white background, no centered composition, no margins.

7. divider-future.png
Wide 16:9 landscape image, 1920 x 1080, full-bleed: the paper texture and washes extend to all four edges, no white margin, no border or frame. Place the subject in the left 45% of the frame. Clinical editorial watercolor over fine gray ink linework on warm ivory textured cold-press paper, with soft watercolor blooms and visible paper grain, in muted slate, ochre, dusty rose, sage and cream. Thin, confident ink lines like a plate in an older medical atlas. The subject: a slim flexible EEG headband with small round sensor pads lying on a folded pale blue hospital blanket, next to a closed tablet computer with a dark screen. Clean, modern, calm. The right 55% of the image is calm, even ivory paper with at most a very pale cream wash, no shapes, no lines, no detail, so a dark title can be placed there. No text, letters, numbers, labels, logos, brand names, watermarks or signatures. No readable EEG or ECG tracings, no waveforms, no monitor digits. No faces in detail, no blood. No neon, glow, 3D render look, glossy shading, photorealism or stock-photo look. No square crop, no white background, no centered composition, no margins.

8. rapid-eeg-headband.png
Square image, 1600 x 1600. A single object on plain paper; the background fades to pure white at all four edges, so it sits on a white slide without a visible rectangle. Clinical editorial watercolor over fine gray ink linework on warm ivory textured cold-press paper, with soft watercolor blooms and visible paper grain, in muted slate, ochre, dusty rose, sage and cream. Thin, confident ink lines like a plate in an older medical atlas. The object: a single disposable EEG headband shaped like a soft elastic band with ten small round sensor pads and a short cable ending in a small rectangular recorder box, lying flat. No screen, no brand. Draw the object large, filling most of the frame. No text, letters, numbers, labels, logos, brand names, watermarks or signatures. No readable EEG or ECG tracings, no waveforms, no monitor digits. No faces in detail, no blood. No neon, glow, 3D render look, glossy shading, photorealism or stock-photo look.

9. behind-ear-eeg.png
Square image, 1600 x 1600. A single object on plain paper; the background fades to pure white at all four edges, so it sits on a white slide without a visible rectangle. Clinical editorial watercolor over fine gray ink linework on warm ivory textured cold-press paper, with soft watercolor blooms and visible paper grain, in muted slate, ochre, dusty rose, sage and cream. Thin, confident ink lines like a plate in an older medical atlas. The object: a small, discreet behind-the-ear medical recorder, about the size of a hearing aid, with a thin flexible lead running from it, shown resting on a folded cloth. No screen, no brand. Draw the object large, filling most of the frame. No text, letters, numbers, labels, logos, brand names, watermarks or signatures. No readable EEG or ECG tracings, no waveforms, no monitor digits. No faces in detail, no blood. No neon, glow, 3D render look, glossy shading, photorealism or stock-photo look.

Make sure to generate all of the images above, one image per prompt.
```
