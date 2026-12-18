# How Ascites Forms — Background and Spot Image Prompts

> Credit: generated with Google Gemini (Nano Banana) for Mohammad Almeqdadi's lecture "How Ascites Forms".

## 1. Visual concept

Clinical editorial watercolor over fine gray-sepia ink on warm ivory textured cold-press paper, matching the plates in an older surgical or anatomical atlas. The cover moves from a dark indigo wash behind a nodular cirrhotic liver into a quiet ivory writing zone. Section dividers alternate muted historical, hemodynamic, lymphatic, bedside, and paracentesis objects on one side with an open quiet zone for centered Georgia titles on the opposite side (zero rectangles or panels behind text). The closing slide returns to a smooth healthy liver on a warm ochre and cream wash without dark indigo. Five spot illustrations sit directly on pure solid white slides with generous trimmed white margins.

## 2. Recurring patient continuity sheet

No identifiable patient portraits or faces are generated for this lecture. Patient scenes reuse existing deck photography/illustrations (`divider-bed7.jpg`, `ascites-bed.jpg`, `hypotension-cirrhosis.jpg`), and newly generated assets depict anatomical structures, historical instruments, vials, tablets, and stents only. Case labels never use bed numbers.

## 3. Palette

| Use | Color |
|---|---|
| Paper (backgrounds) | Warm ivory `#F4EEE2` |
| Spot background | Pure solid white `#FFFFFF` |
| Shadow and ink wash | Muted slate `#5E6B78` / `#9DB4CA` |
| Main subject | Ochre `#B98A4A` / `#C08A3E`, terracotta / dusty rose `#B97D7D` |
| Vessels and secondary structures | Teal `#2E7D8C`, sage `#8FA08A` / `#6F9A72` |
| Highlights | Cream `#EFE6D2` |
| Dark variant (cover and hemodynamics only) | Localized dark indigo `#2E3550` / `#1F4E79` |

## 4. Master style block

Clinical editorial watercolor over fine gray ink on warm ivory textured cold-press paper (`#F4EEE2`), thin confident anatomical-atlas ink linework, loose transparent washes with visible paper grain and soft blooms at the edges, muted slate (`#5E6B78`), ochre (`#B98A4A`), dusty rose (`#B97D7D`), sage (`#8FA08A`), and cream (`#EFE6D2`). Calm, restrained medical textbook tone.

## 5. Master negative prompt

No text, no labels, no letters, no numbers, no signatures, no watermarks, no borders, no frames, no inset panels, no vignette edge, no torn paper edge, no hard vertical seam, no cartoon style, no neon, no glow, no purple or cyan gradients, no photographic stock clutter, no gore. For 16:9 backgrounds: no square crop, no white background, no centered composition, no white margins. For 1:1 spot illustrations: pure solid `#FFFFFF` background edge-to-edge, no cream rectangle, no borders, no drop-shadow box.

## 6. Asset table

| Filename | Slides | Scene type | Text side | Reuse |
|---|---|---|---|---|
| `cover-ascites.jpg` | S1 | Full-bleed 16:9 background | Right 55% | Cover only |
| `divider-history.jpg` | S5 | Full-bleed 16:9 background | Left 55% | History section divider |
| `divider-hemodynamics.jpg` | S12 | Full-bleed 16:9 background | Left 55% | Portal/vasodilation section divider (`v2` used) |
| `divider-inflammation.jpg` | S23 | Full-bleed 16:9 background | Left 55% | Lymph/albumin/inflammation divider |
| `divider-bedside.jpg` | S30 | Full-bleed 16:9 background | Left 55% | Bedside bridge divider |
| `divider-case2.jpg` | S36 | Full-bleed 16:9 background | Left 55% | Case 2 divider |
| `closing-ascites.jpg` | S46 | Full-bleed 16:9 background | Left 55% | Closing Questions slide |
| `spot-wineskin.png` | S6 | 1:1 spot illustration | Left/bullets | Antiquity slide |
| `spot-salt-shaker.png` | S34 | 1:1 spot illustration | Left/bullets | Furosemide monotherapy slide |
| `spot-diuretic-pills.png` | S34 | 1:1 spot illustration | Left/bullets | Furosemide monotherapy slide |
| `spot-tips-stent.png` | S39 | 1:1 spot illustration | Left of chart | TIPS slide |
| `spot-albumin-bottle.png` | S26, S40 | 1:1 spot illustration | Side column | Albumin slides |

---

## Asset Entries

### 1. `cover-ascites.jpg`
- **Slides:** S1
- **Image mode:** text-free background
- **Scene summary:** Nodular cirrhotic liver over a localized dark indigo wash and subtle pale golden ascitic fluid pooling beneath it on warm ivory paper.
- **Educational purpose:** Establishes the subject visually while keeping the right side clean for title, credentials, logo, and QR code.
- **Composition and quiet-zone direction:** Subject occupies the left 40% of the 16:9 frame; title and cover elements sit over the quiet ivory right 55%.
- **Continuity details:** Uses localized dark indigo `#2E3550` paired against the closing slide's smooth normal liver in warm ochre.
- **Clinical accuracy checks:** Cirrhotic liver shows fine macronodular/micronodular surface contour with recognizable right and left lobes and falciform ligament, no tumor mass.
- **Suggested alt text:** Watercolor illustration of a nodular cirrhotic liver with pale golden fluid beneath it on warm ivory paper.
- **Prompt:** Wide 16:9 landscape image, 1920 x 1080. Full-bleed, paper texture and wash extend to all four edges, no white margin, no border. Place the focal subject in the left 40 percent of the frame: a clinically accurate nodular cirrhotic liver rendered in ochre and dusty rose over a localized dark indigo (#2E3550) watercolor wash fading gently outward, with a soft translucent golden-amber fluid wash pooling beneath its inferior border. Leave the right 55 percent as an open quiet zone of warm ivory (#F4EEE2) cold-press paper with only faint wash so title text sits legibly over empty paper. Clinical editorial watercolor over fine gray ink on warm ivory textured cold-press paper, thin confident atlas linework, loose transparent washes, calm restrained tone. No text, no labels, no letters, no numbers, no signatures, no borders, no frames, no vignette, no hard vertical seam, no square crop, no white background, no centered composition, no white margins.

### 2. `divider-history.jpg`
- **Slides:** S5
- **Image mode:** text-free background
- **Scene summary:** Antique metal trocar/cannula resting beside a closed blank leather-bound folio.
- **Educational purpose:** Introduces the medical history section (antiquity, Avicenna, Starling, Schrier).
- **Composition and quiet-zone direction:** Objects placed in the right 40%; section title goes over the left 55%.
- **Continuity details:** Matches warm ivory cold-press paper `#F4EEE2` and sepia-slate ink washes.
- **Clinical accuracy checks:** Plausible antique brass/steel cannula shaft with tapered trocar tip; leather folio cover completely blank.
- **Suggested alt text:** Watercolor illustration of an antique trocar and cannula next to a blank closed leather book.
- **Prompt:** Wide 16:9 landscape image, 1920 x 1080. Full-bleed, paper texture and wash extend to all four edges, no white margin, no border. Place the focal subject in the right 40 percent of the frame: an antique cylindrical metal paracentesis trocar and cannula resting beside a closed leather-bound folio with a completely blank cover. Leave the left 55 percent as an open quiet zone of warm ivory (#F4EEE2) cold-press paper with only faint wash. Clinical editorial watercolor over fine gray ink, muted slate (#5E6B78), ochre (#B98A4A), and cream (#EFE6D2), visible paper grain, soft edge blooms. No text, no titles on the book cover, no labels, no letters, no numbers, no borders, no frames, no hard vertical seam, no square crop, no white background, no centered composition, no white margins.

### 3. `divider-hemodynamics.jpg`
- **Slides:** S12 (`divider_hemodynamics_v2` approved; v1 discarded for disconnected colon stumps)
- **Image mode:** text-free background
- **Scene summary:** Abdominal aorta giving rise to the superior mesenteric artery fanning gracefully toward a continuous smooth arc of small bowel.
- **Educational purpose:** Opens the portal hypertension and splanchnic vasodilation chapter.
- **Composition and quiet-zone direction:** Vascular fan and bowel loop occupy the right 40%; section title sits over the left 55%.
- **Continuity details:** Uses localized dark indigo/slate wash behind the vascular tree to signal hemodynamic chapter.
- **Clinical accuracy checks:** Continuous smooth small-bowel arc with no disconnected colon stumps; plausible SMA branching arcade.
- **Suggested alt text:** Watercolor illustration of the abdominal aorta, superior mesenteric artery branches, and a continuous small-bowel loop.
- **Prompt:** Wide 16:9 landscape image, 1920 x 1080. Full-bleed, paper texture and wash extend to all four edges, no white margin, no border. Place the focal subject in the right 40 percent of the frame: clean anatomical plate of the abdominal aorta giving off the superior mesenteric artery with branching mesenteric arcades supplying a single continuous smooth small-bowel loop, no colon stumps, resting on a localized muted dark indigo and slate (#2E3550, #5E6B78) watercolor wash fading softly into paper. Leave the left 55 percent as empty warm ivory (#F4EEE2) cold-press paper. Clinical editorial watercolor over fine gray ink, ochre and dusty rose bowel tint, delicate transparent washes. No text, no labels, no arrows, no letters, no numbers, no borders, no frames, no hard vertical seam, no square crop, no white background, no centered composition, no white margins.

### 4. `divider-inflammation.jpg`
- **Slides:** S23
- **Image mode:** text-free background
- **Scene summary:** Intestinal mucosal villi containing sage-green central lacteals draining downward to a small mesenteric lymph node.
- **Educational purpose:** Introduces hepatic lymph, albumin limits, and bacterial translocation.
- **Composition and quiet-zone direction:** Villi and lymph node sit in the right 40%; title sits over the left 55%.
- **Continuity details:** Warm ivory paper, sage `#8FA08A` for lymphatic lacteals, dusty rose mucosa.
- **Clinical accuracy checks:** Finger-like villi with single central lacteal channels merging into a bean-shaped mesenteric lymph node.
- **Suggested alt text:** Watercolor illustration of intestinal villi with sage-green lacteals draining to a mesenteric lymph node.
- **Prompt:** Wide 16:9 landscape image, 1920 x 1080. Full-bleed, paper texture and wash extend to all four edges, no white margin, no border. Place the focal subject in the right 40 percent of the frame: delicate cross-section of intestinal mucosal villi in dusty rose (#B97D7D) and ochre containing sage-green (#8FA08A) central lacteal channels converging softly into a small bean-shaped mesenteric lymph node below. Leave the left 55 percent as empty warm ivory (#F4EEE2) cold-press paper. Clinical editorial watercolor over fine gray ink, loose blooms, calm atlas aesthetic. No text, no bacteria cartoons, no labels, no letters, no numbers, no borders, no frames, no hard vertical seam, no square crop, no white background, no centered composition, no white margins.

### 5. `divider-bedside.jpg`
- **Slides:** S30
- **Image mode:** text-free background
- **Scene summary:** Blank clear glass IV bottle, two straw-colored peritoneal fluid tubes, and a blank amber pill bottle arranged softly.
- **Educational purpose:** Opens the clinical translation section (SAAG, diuretics, albumin).
- **Composition and quiet-zone direction:** Grouped on the right 40%; title sits over the left 55%.
- **Continuity details:** Warm ivory paper, pale ochre fluid matching ascitic straw tint across slides.
- **Clinical accuracy checks:** Completely blank glass bottle, tubes, and amber vial; plausible stoppers and fluid meniscus.
- **Suggested alt text:** Watercolor illustration of a blank glass IV bottle, two straw-colored fluid tubes, and a blank amber pill bottle.
- **Prompt:** Wide 16:9 landscape image, 1920 x 1080. Full-bleed, paper texture and wash extend to all four edges, no white margin, no border. Place the focal subject in the right 40 percent of the frame: a clean still-life arrangement of a blank clear glass intravenous bottle, two glass specimen tubes filled with pale straw-colored fluid, and a blank amber pill bottle with plain cap. Leave the left 55 percent as empty warm ivory (#F4EEE2) cold-press paper. Clinical editorial watercolor over fine gray ink, muted slate, ochre, and cream washes. No text, no labels, no fake handwriting, no letters, no numbers, no borders, no frames, no hard vertical seam, no square crop, no white background, no centered composition, no white margins.

### 6. `divider-case2.jpg`
- **Slides:** S36
- **Image mode:** text-free background
- **Scene summary:** Vacuum glass paracentesis drainage bottle containing pale straw fluid with coiled clear tubing resting on a pale linen drape.
- **Educational purpose:** Opens the recurrent tense ascites longitudinal case (`62F, tense ascites every 2 weeks`).
- **Composition and quiet-zone direction:** Bottle and tubing sit in the right 40%; title sits over the left 55%.
- **Continuity details:** Matches pale ochre-straw fluid color of `divider-bedside.jpg`.
- **Clinical accuracy checks:** Plausible glass bottle neck with rubber stopper, coiled clear tubing, zero volume markings or labels.
- **Suggested alt text:** Watercolor illustration of a vacuum glass drainage bottle with pale straw fluid and coiled tubing on a drape.
- **Prompt:** Wide 16:9 landscape image, 1920 x 1080. Full-bleed, paper texture and wash extend to all four edges, no white margin, no border. Place the focal subject in the right 40 percent of the frame: a glass vacuum drainage bottle containing pale straw-colored fluid with coiled translucent plastic tubing resting quietly on a soft pale slate-cream surgical drape. Leave the left 55 percent as empty warm ivory (#F4EEE2) cold-press paper. Clinical editorial watercolor over fine gray ink, muted slate (#5E6B78), pale ochre (#B98A4A), and cream (#EFE6D2). No text, no graduation lines, no numbers, no labels, no borders, no frames, no hard vertical seam, no square crop, no white background, no centered composition, no white margins.

### 7. `closing-ascites.jpg`
- **Slides:** S46
- **Image mode:** text-free background
- **Scene summary:** Smooth, healthy-appearing liver on a warm ochre and cream wash with no indigo.
- **Educational purpose:** Provides visual bookend to the nodular cirrhotic liver on the cover for the closing `Questions?` slide.
- **Composition and quiet-zone direction:** Liver sits in the right 40%; `Questions?` and QR code sit over the left 55%.
- **Continuity details:** Warm ivory paper, intentionally no dark indigo wash.
- **Clinical accuracy checks:** Smooth capsule, sharp inferior margin, proportional right and left lobes, normal color tone.
- **Suggested alt text:** Watercolor illustration of a smooth normal liver over a warm ochre and cream wash.
- **Prompt:** Wide 16:9 landscape image, 1920 x 1080. Full-bleed, paper texture and wash extend to all four edges, no white margin, no border. Place the focal subject in the right 40 percent of the frame: a smooth healthy normal liver with crisp inferior margin over a soft warm ochre and cream (#B98A4A, #EFE6D2) watercolor wash with NO dark indigo or blue shadow. Leave the left 55 percent as empty warm ivory (#F4EEE2) cold-press paper for closing text and QR code. Clinical editorial watercolor over fine gray ink, calm luminous tone. No text, no labels, no letters, no numbers, no borders, no frames, no hard vertical seam, no square crop, no white background, no centered composition, no white margins.

### 8. `spot-wineskin.png`
- **Slides:** S6
- **Image mode:** text-free spot illustration
- **Scene summary:** Classical Greek leather wineskin (*askós*) beside an antique bronze surgical cannula.
- **Educational purpose:** Illustrates the origin of the term *ascites* (*askós*, wineskin) and ancient paracentesis.
- **Composition and quiet-zone direction:** Centered 1:1 on pure white `#FFFFFF`; outer blank white trimmed with 4% safe padding.
- **Continuity details:** Sepia ink and warm ochre leather wash matching history divider.
- **Clinical accuracy checks:** Stitched leather flask silhouette, slender tapered cannula tube with collar.
- **Suggested alt text:** Watercolor illustration of an antique leather wineskin beside a slim bronze cannula.
- **Prompt:** Minimalist medical textbook watercolor spot illustration of an ancient classical Greek leather wineskin flask (askos) lying gently rounded beside a slim antique bronze surgical cannula tube with a tapered tip, centered with generous pure solid white #FFFFFF empty margin on all sides. Fine dark sepia ink contour lines with delicate transparent watercolor washes in warm ochre-brown (#B98A4A), muted slate (#5E6B78), and soft aged bronze tint. Pure flat #FFFFFF white background seamlessly to all four edges, zero borders, zero frames, zero text, zero labels, zero letters, zero numbers, zero decorative scrolls.

### 9. `spot-salt-shaker.png`
- **Slides:** S34
- **Image mode:** text-free spot illustration
- **Scene summary:** Classic glass salt shaker with stainless perforated cap and a small pinch of coarse white salt crystals.
- **Educational purpose:** Anchors sodium restriction (≤2 g/d) beside diuretic discussion.
- **Composition and quiet-zone direction:** Centered 1:1 on pure white `#FFFFFF`, trimmed with 4% pad.
- **Continuity details:** Muted slate/navy/ochre washes consistent with deck palette.
- **Clinical accuracy checks:** Recognizable faceted glass shaker, perforated metal cap.
- **Suggested alt text:** Watercolor illustration of a glass salt shaker and small pile of salt crystals.
- **Prompt:** Minimalist medical textbook watercolor spot illustration of a single classic glass salt shaker with a brushed stainless steel perforated cap, tilted slightly with a small pinch of coarse white salt crystals on the surface below it, centered with generous pure solid white #FFFFFF empty margin on all sides. Muted watercolor washes in slate blue-grey (#9DB4CA), deep navy shadow (#1F4E79), and soft warm ochre tint (#C08A3E) with fine dark ink contours like a classic British medical textbook illustration. Pure flat #FFFFFF white background seamlessly to all four edges, zero borders, zero frames, zero text, zero labels, zero letters, zero numbers, zero drop shadow rectangle.

### 10. `spot-diuretic-pills.png`
- **Slides:** S34
- **Image mode:** text-free spot illustration
- **Scene summary:** Two distinct round uncoated tablets (ochre scored, teal-blue smooth) beside a partial blank blister corner.
- **Educational purpose:** Represents combination diuretic therapy (spironolactone + furosemide) without branding or text.
- **Composition and quiet-zone direction:** Centered 1:1 on pure white `#FFFFFF`, trimmed with 4% pad.
- **Continuity details:** Ochre `#C08A3E` and teal `#2E7D8C` matching chart palette.
- **Clinical accuracy checks:** No imprinted numbers, letters, or manufacturer logos on either tablet.
- **Suggested alt text:** Watercolor illustration of two uncoated round tablets beside an empty blister section.
- **Prompt:** Minimalist medical textbook watercolor spot illustration of two distinct uncoated round pharmaceutical tablets and a clean small pill blister corner next to them: one pale ochre-yellow scored round tablet and one muted teal-blue round tablet, resting gently on a flat plane with soft contact shadow, centered with generous pure solid white #FFFFFF empty margin on all sides. Fine dark ink line art with delicate transparent watercolor washes in muted ochre (#C08A3E), dusty slate (#9DB4CA), and soft teal (#2E7D8C). Pure flat #FFFFFF white background seamlessly to all four edges, zero borders, zero frames, zero text, zero imprints, zero letters, zero numbers on the pills.

### 11. `spot-tips-stent.png`
- **Slides:** S39
- **Image mode:** text-free spot illustration
- **Scene summary:** Cross-sectional stylized liver containing a braided metallic mesh shunt bridging a hepatic vein branch to a portal vein branch.
- **Educational purpose:** Visually accompanies the TIPS survival chart (Bureau 2017) showing sinusoidal decompression.
- **Composition and quiet-zone direction:** Centered 1:1 on pure white `#FFFFFF`, trimmed with 4% pad.
- **Continuity details:** Terracotta-ochre parenchyma, slate-navy venous branches matching `fig-hvpg.png`.
- **Clinical accuracy checks:** Stent connects hepatic vein/IVC above to portal vein branch below without exiting liver capsule.
- **Suggested alt text:** Watercolor illustration of a TIPS braided mesh stent connecting the portal vein to the hepatic vein inside the liver.
- **Prompt:** Minimalist medical textbook watercolor spot illustration of a cross-sectional stylized liver lobe silhouette in warm terracotta-ochre watercolor wash containing a delicate braided metallic silver-navy mesh tubular stent bridging a larger blue-slate hepatic vein branch at top to a deep navy-indigo portal vein branch below, centered with generous pure solid white #FFFFFF empty margin on all sides. Clean anatomical textbook line work with transparent watercolor shading in #1F4E79, #9DB4CA, #C08A3E, and soft warm grey. Pure flat #FFFFFF white background seamlessly to all four edges, zero borders, zero frames, zero text, zero arrows, zero labels, zero letters, zero numbers.

### 12. `spot-albumin-bottle.png`
- **Slides:** S26, S40
- **Image mode:** text-free spot illustration
- **Scene summary:** Small clear glass IV infusion vial containing pale golden-amber fluid with crimped slate-navy cap and blank glass.
- **Educational purpose:** Anchors hypoalbuminemia and clinical trial discussions (ATTIRE, ANSWER, MACHT, Sort 1999).
- **Composition and quiet-zone direction:** Centered 1:1 on pure white `#FFFFFF`, trimmed with 4% pad.
- **Continuity details:** Golden-amber hue echoes pale ascitic/serum tones; completely blank glass (zero markings).
- **Clinical accuracy checks:** Crimped aluminum cap, rubber stopper, clear meniscus, no text or label lines.
- **Suggested alt text:** Watercolor illustration of a blank clear glass albumin infusion vial with amber liquid.
- **Prompt:** Minimalist medical textbook watercolor spot illustration of a single small clear glass intravenous infusion vial filled with translucent pale golden-amber liquid, fitted with a muted navy-slate crimped aluminum cap and rubber stopper, standing upright with delicate light reflections, centered with generous pure solid white #FFFFFF empty margin on all sides. Completely BLANK smooth glass bottle with NO label. Fine ink line work and transparent watercolor washes in pale ochre (#C08A3E), slate blue (#9DB4CA), and deep navy (#1F4E79). Pure flat #FFFFFF white background seamlessly to all four edges, zero borders, zero frames, zero text, zero letters, zero numbers.

---

## Copy-Paste Batch Block

```
Generate the following images:

1. cover-ascites.jpg
Wide 16:9 landscape image, 1920 x 1080. Full-bleed, paper texture and wash extend to all four edges, no white margin, no border. Place the focal subject in the left 40 percent of the frame: a clinically accurate nodular cirrhotic liver rendered in ochre and dusty rose over a localized dark indigo (#2E3550) watercolor wash fading gently outward, with a soft translucent golden-amber fluid wash pooling beneath its inferior border. Leave the right 55 percent as an open quiet zone of warm ivory (#F4EEE2) cold-press paper with only faint wash so title text sits legibly over empty paper. Clinical editorial watercolor over fine gray ink on warm ivory textured cold-press paper, thin confident atlas linework, loose transparent washes, calm restrained tone. No text, no labels, no letters, no numbers, no signatures, no borders, no frames, no vignette, no hard vertical seam, no square crop, no white background, no centered composition, no white margins.

2. divider-history.jpg
Wide 16:9 landscape image, 1920 x 1080. Full-bleed, paper texture and wash extend to all four edges, no white margin, no border. Place the focal subject in the right 40 percent of the frame: an antique cylindrical metal paracentesis trocar and cannula resting beside a closed leather-bound folio with a completely blank cover. Leave the left 55 percent as an open quiet zone of warm ivory (#F4EEE2) cold-press paper with only faint wash. Clinical editorial watercolor over fine gray ink, muted slate (#5E6B78), ochre (#B98A4A), and cream (#EFE6D2), visible paper grain, soft edge blooms. No text, no titles on the book cover, no labels, no letters, no numbers, no borders, no frames, no hard vertical seam, no square crop, no white background, no centered composition, no white margins.

3. divider-hemodynamics.jpg
Wide 16:9 landscape image, 1920 x 1080. Full-bleed, paper texture and wash extend to all four edges, no white margin, no border. Place the focal subject in the right 40 percent of the frame: clean anatomical plate of the abdominal aorta giving off the superior mesenteric artery with branching mesenteric arcades supplying a single continuous smooth small-bowel loop, no colon stumps, resting on a localized muted dark indigo and slate (#2E3550, #5E6B78) watercolor wash fading softly into paper. Leave the left 55 percent as empty warm ivory (#F4EEE2) cold-press paper. Clinical editorial watercolor over fine gray ink, ochre and dusty rose bowel tint, delicate transparent washes. No text, no labels, no arrows, no letters, no numbers, no borders, no frames, no hard vertical seam, no square crop, no white background, no centered composition, no white margins.

4. divider-inflammation.jpg
Wide 16:9 landscape image, 1920 x 1080. Full-bleed, paper texture and wash extend to all four edges, no white margin, no border. Place the focal subject in the right 40 percent of the frame: delicate cross-section of intestinal mucosal villi in dusty rose (#B97D7D) and ochre containing sage-green (#8FA08A) central lacteal channels converging softly into a small bean-shaped mesenteric lymph node below. Leave the left 55 percent as empty warm ivory (#F4EEE2) cold-press paper. Clinical editorial watercolor over fine gray ink, loose blooms, calm atlas aesthetic. No text, no bacteria cartoons, no labels, no letters, no numbers, no borders, no frames, no hard vertical seam, no square crop, no white background, no centered composition, no white margins.

5. divider-bedside.jpg
Wide 16:9 landscape image, 1920 x 1080. Full-bleed, paper texture and wash extend to all four edges, no white margin, no border. Place the focal subject in the right 40 percent of the frame: a clean still-life arrangement of a blank clear glass intravenous bottle, two glass specimen tubes filled with pale straw-colored fluid, and a blank amber pill bottle with plain cap. Leave the left 55 percent as empty warm ivory (#F4EEE2) cold-press paper. Clinical editorial watercolor over fine gray ink, muted slate, ochre, and cream washes. No text, no labels, no fake handwriting, no letters, no numbers, no borders, no frames, no hard vertical seam, no square crop, no white background, no centered composition, no white margins.

6. divider-case2.jpg
Wide 16:9 landscape image, 1920 x 1080. Full-bleed, paper texture and wash extend to all four edges, no white margin, no border. Place the focal subject in the right 40 percent of the frame: a glass vacuum drainage bottle containing pale straw-colored fluid with coiled translucent plastic tubing resting quietly on a soft pale slate-cream surgical drape. Leave the left 55 percent as empty warm ivory (#F4EEE2) cold-press paper. Clinical editorial watercolor over fine gray ink, muted slate (#5E6B78), pale ochre (#B98A4A), and cream (#EFE6D2). No text, no graduation lines, no numbers, no labels, no borders, no frames, no hard vertical seam, no square crop, no white background, no centered composition, no white margins.

7. closing-ascites.jpg
Wide 16:9 landscape image, 1920 x 1080. Full-bleed, paper texture and wash extend to all four edges, no white margin, no border. Place the focal subject in the right 40 percent of the frame: a smooth healthy normal liver with crisp inferior margin over a soft warm ochre and cream (#B98A4A, #EFE6D2) watercolor wash with NO dark indigo or blue shadow. Leave the left 55 percent as empty warm ivory (#F4EEE2) cold-press paper for closing text and QR code. Clinical editorial watercolor over fine gray ink, calm luminous tone. No text, no labels, no letters, no numbers, no borders, no frames, no hard vertical seam, no square crop, no white background, no centered composition, no white margins.

8. spot-wineskin.png
Minimalist medical textbook watercolor spot illustration of an ancient classical Greek leather wineskin flask (askos) lying gently rounded beside a slim antique bronze surgical cannula tube with a tapered tip, centered with generous pure solid white #FFFFFF empty margin on all sides. Fine dark sepia ink contour lines with delicate transparent watercolor washes in warm ochre-brown (#B98A4A), muted slate (#5E6B78), and soft aged bronze tint. Pure flat #FFFFFF white background seamlessly to all four edges, zero borders, zero frames, zero text, zero labels, zero letters, zero numbers, zero decorative scrolls.

9. spot-salt-shaker.png
Minimalist medical textbook watercolor spot illustration of a single classic glass salt shaker with a brushed stainless steel perforated cap, tilted slightly with a small pinch of coarse white salt crystals on the surface below it, centered with generous pure solid white #FFFFFF empty margin on all sides. Muted watercolor washes in slate blue-grey (#9DB4CA), deep navy shadow (#1F4E79), and soft warm ochre tint (#C08A3E) with fine dark ink contours like a classic British medical textbook illustration. Pure flat #FFFFFF white background seamlessly to all four edges, zero borders, zero frames, zero text, zero labels, zero letters, zero numbers, zero drop shadow rectangle.

10. spot-diuretic-pills.png
Minimalist medical textbook watercolor spot illustration of two distinct uncoated round pharmaceutical tablets and a clean small pill blister corner next to them: one pale ochre-yellow scored round tablet and one muted teal-blue round tablet, resting gently on a flat plane with soft contact shadow, centered with generous pure solid white #FFFFFF empty margin on all sides. Fine dark ink line art with delicate transparent watercolor washes in muted ochre (#C08A3E), dusty slate (#9DB4CA), and soft teal (#2E7D8C). Pure flat #FFFFFF white background seamlessly to all four edges, zero borders, zero frames, zero text, zero imprints, zero letters, zero numbers on the pills.

11. spot-tips-stent.png
Minimalist medical textbook watercolor spot illustration of a cross-sectional stylized liver lobe silhouette in warm terracotta-ochre watercolor wash containing a delicate braided metallic silver-navy mesh tubular stent bridging a larger blue-slate hepatic vein branch at top to a deep navy-indigo portal vein branch below, centered with generous pure solid white #FFFFFF empty margin on all sides. Clean anatomical textbook line work with transparent watercolor shading in #1F4E79, #9DB4CA, #C08A3E, and soft warm grey. Pure flat #FFFFFF white background seamlessly to all four edges, zero borders, zero frames, zero text, zero arrows, zero labels, zero letters, zero numbers.

12. spot-albumin-bottle.png
Minimalist medical textbook watercolor spot illustration of a single small clear glass intravenous infusion vial filled with translucent pale golden-amber liquid, fitted with a muted navy-slate crimped aluminum cap and rubber stopper, standing upright with delicate light reflections, centered with generous pure solid white #FFFFFF empty margin on all sides. Completely BLANK smooth glass bottle with NO label. Fine ink line work and transparent watercolor washes in pale ochre (#C08A3E), slate blue (#9DB4CA), and deep navy (#1F4E79). Pure flat #FFFFFF white background seamlessly to all four edges, zero borders, zero frames, zero text, zero letters, zero numbers.

Make sure to generate all of the images above, one image per prompt.
```


---

## Styled Physiology & Pathway Figures (13 assets — `fig-*.png`)

Style reference: clinical editorial watercolor over fine gray-sepia ink on pure flat `#FFFFFF` white background (matching `kidney.png`, `paracentesis.png`, and `fig-sinusoid.png`). All 13 are `content-bearing infographic` assets that must be verified character-by-character after generation.

- **Already generated and approved:** `fig-sinusoid.png` (S13).
- **Remaining 12 to generate:** `fig-starling.png`, `fig-schrier-1988.png`, `fig-hvpg.png`, `fig-no-paradox.png`, `fig-hemodynamics.png`, `fig-lymph-balance.png`, `fig-capillarization.png`, `fig-capillarization-q.png`, `fig-inflammation.png`, `fig-hrs-vasoconstriction.png`, `fig-master-pathway.png`, `fig-treatment-map.png`.

### Copy-Paste Batch Block (12 Remaining Figures)

```
Generate the following images:

1. fig-starling.png
Wide 16:9 landscape medical textbook illustration on a pure flat solid #FFFFFF white background seamlessly to all four edges (zero cream box, zero outer border, zero frame). Hand-drawn clinical editorial watercolor over fine gray-sepia ink, muted textbook palette (#1F4E79 navy, #9DB4CA slate, #2E7D8C teal, #C08A3E ochre, #B97D7D dusty rose, #C00000 crimson only for Pc and sinusoid). Include EVERY WORD, SYMBOL, and NUMBER verbatim with crisp clean dark typography:
Top centered navy equation: "Jv = Kf [ (Pc − Pi) − σ (πc − πi) ]"
Subtitle line below in dark grey: "Jv: net filtration   Kf: permeability   Pc / Pi: hydrostatic   πc / πi: oncotic   σ: reflection coefficient (0 to 1)"
Left main anatomical cross-section: hand-painted horizontal blood capillary (soft pale blue-rose plasma wash, fine ink endothelial wall) labeled "Capillary lumen (plasma, albumin)" resting above an organic pale ochre interstitial tissue layer labeled "Interstitium (tissue fluid)". Across the capillary wall draw four hand-drawn arrows:
- Left crimson arrow pointing DOWN out of capillary, labeled above in crimson: "Pc pushes out"
- Second ochre arrow pointing UP into capillary, labeled below in grey: "Pi (small)"
- Third teal arrow pointing UP into capillary, labeled above in teal: "πc pulls in"
- Fourth slate arrow pointing DOWN out of capillary, labeled below in grey: "πi pulls out"
Right side: two soft hand-painted watercolor wash callout plates with fine ink outlines:
- Top pale teal wash: "Peripheral capillary" / "Tight wall: σ ≈ 0.9" / "Albumin holds fluid inside"
- Bottom pale crimson-rose wash: "Normal hepatic sinusoid" / "Open fenestrae: σ ≈ 0" / "Hydrostatic Pc dominates"
Pure flat #FFFFFF white background, zero spelling errors, zero extra labels, no borders or frames.

2. fig-schrier-1988.png
Wide 16:9 landscape medical textbook flowchart on a pure flat solid #FFFFFF white background seamlessly to all four edges (no cream box, no outer border). Hand-drawn clinical editorial watercolor over fine gray-sepia ink, soft hand-painted watercolor wash panels with thin ink outlines and subtle small anatomical vignette sketches (nodular liver, dilated mesenteric artery, kidney). Muted palette (#1F4E79 navy, #9DB4CA slate, #2E7D8C teal, #6F9A72 sage, #C08A3E ochre, #C00000 crimson). Preserve EVERY WORD, SYMBOL, and ARROW verbatim with crisp legible dark typography:
Top centered navy heading: "Total plasma volume is HIGH, yet arterial baroreceptors sense UNDERFILL"
Top row (4 panels connected left-to-right by clean hand-drawn arrows):
- Panel 1 (pale slate-navy wash): "Cirrhosis + Portal HTN"
- Panel 2 (pale ochre wash): "Splanchnic arterial vasodilation (↑ NO, PGI₂)"
- Panel 3 (pale crimson-rose wash, crimson border, bold text): "↓ Effective arterial blood volume (arterial underfill)"
- Panel 4 (pale slate-navy wash): "Baroreceptor activation: SNS, RAAS, AVP"
From Panel 4, a clean hand-drawn ink line drops down and branches to 3 bottom watercolor wash panels:
- Bottom left (pale teal wash): "Renal Na⁺ & H₂O retention" / "→ Expanded plasma volume" / "→ Ascites"
- Bottom center (pale sage wash): "Non-osmotic AVP" / "→ Free-water retention" / "→ Hyponatremia"
- Bottom right (pale crimson-rose wash): "Renal vasoconstriction" / "→ ↓ RBF, ↓ GFR" / "→ HRS-AKI"
Pure flat #FFFFFF white background, zero typos, zero extra text, no outer frame.

3. fig-hvpg.png
Wide 16:9 landscape medical textbook anatomical schematic on a pure flat solid #FFFFFF white background seamlessly to all four edges (no cream box, no outer border). Hand-drawn clinical editorial watercolor over fine gray-sepia ink, muted palette (#1F4E79 navy, #9DB4CA slate, #2E7D8C teal, #6F9A72 sage, #C08A3E ochre, #C00000 crimson). Left 65% anatomical plate: vertical slate-blue inferior vena cava labeled vertically "IVC" branching horizontally into a hepatic vein labeled "Hepatic vein" entering a warm ochre-terracotta liver sinusoid block labeled "Hepatic sinusoid", fed from the right by a teal-blue portal vein labeled "Portal vein" with an inward teal flow arrow. Draw a thin dark transjugular catheter descending down the IVC into the hepatic vein with a navy dot proximally and an inflated crimson occlusion balloon distally. Exact labels below vessels with short upward arrows:
- Below navy dot: "Balloon deflated" / "→ FHVP" / "(≈ IVC pressure)"
- Below crimson balloon: "Balloon inflated" / "→ WHVP" / "(static column)"
Right 35%:
- Top pale navy watercolor wash box: "HVPG = WHVP − FHVP"
- Below it, three horizontal hand-painted watercolor bars of increasing length with labels to their right:
  - Short sage-green bar: "1–5 mmHg  Normal"
  - Medium ochre bar: "6–9  Mild PHTN"
  - Longest crimson bar: "≥10 / ≥12" (bold crimson)
Pure flat #FFFFFF white background, zero typos, zero extra text, no outer frame.

4. fig-no-paradox.png
Wide 16:9 landscape side-by-side medical textbook diagram on a pure flat solid #FFFFFF white background seamlessly to all four edges (no cream box, no outer border). Hand-drawn clinical editorial watercolor over fine gray-sepia ink, muted palette (#1F4E79, #9DB4CA, #2E7D8C, #C00000). Two balanced soft watercolor plates separated by a small center hand-inked badge reading "Same molecule, opposite effect":
Left plate (pale rose-crimson tint, crimson heading): "Inside the cirrhotic liver" (with tiny subtle constricted liver sketch)
- Top box: "Endothelial dysfunction" / "↓ eNOS activity · ↑ ADMA · ↓ BH₄"
- Downward crimson arrow
- Middle pale crimson box (crimson bold text): "↓ NO bioavailability" / "+ ↑ ET-1, ↑ TXA₂, ↑ angiotensin II"
- Downward crimson arrow
- Bottom muted crimson wash bar (white bold text): "Sinusoidal vasoconstriction → ↑ resistance"
Right plate (pale teal tint, teal heading): "Splanchnic arterial bed" (with tiny subtle dilated mesenteric artery sketch)
- Top box: "↑ Shear stress · VEGF · gut PAMPs" / "TNF-α, IL-6, endotoxemia"
- Downward teal arrow
- Middle pale teal box (teal bold text): "↑ eNOS and ↑ iNOS → ↑↑ NO" / "+ ↑ PGI₂, CO, glucagon, endocannabinoids"
- Downward teal arrow
- Bottom muted teal wash bar (white bold text): "Arterial vasodilation → ↑ portal inflow"
Pure flat #FFFFFF white background, zero typos, zero extra text, no outer frame.

5. fig-hemodynamics.png
Wide 16:9 landscape medical textbook physiology diagram on a pure flat solid #FFFFFF white background seamlessly to all four edges (no cream box, no outer border). Hand-drawn clinical editorial watercolor over fine gray-sepia ink, muted palette (#1F4E79 navy, #2E7D8C teal, #C00000 crimson, #595959 grey).
Top half: 3 hand-painted watercolor panels connected left-to-right by ink arrows (with small subtle anatomical sketches of heart, artery, and dilated splanchnic vessels):
- Left (pale navy wash): "Heart (hyperdynamic)" / "↑ HR · ↑ CO (early)" / "↓ reserve later" / "(cirrhotic cardiomyopathy)"
- Center (pale crimson-rose wash, crimson border): "Systemic arteries" / "↓ SVR · ↓ MAP" / "Baroreceptors unload" / "(carotid, aortic, JGA)"
- Right (pale teal wash): "Splanchnic venous bed" / "Markedly dilated" / "Pools blood volume" / "→ ↑ portal inflow"
Bottom half: a clean horizontal dashed baseline labeled on the left "Normal 1.0×" with 6 vertical hand-painted watercolor bars going UP or DOWN from the baseline, each with a directional arrow and label below:
- "Total blood volume": navy bar UP with "↑" above
- "Splanchnic flow": teal bar UP (tallest) with "↑" above
- "Cardiac output": navy bar UP with "↑" above
- "SVR": crimson bar DOWN with "↓" below
- "MAP": crimson bar DOWN (shorter) with "↓" below
- "Effective arterial volume": crimson bar DOWN with "↓" below
Pure flat #FFFFFF white background, zero overlaps, zero typos, zero extra text.

6. fig-lymph-balance.png
Wide 16:9 landscape medical textbook graph and schematic on a pure flat solid #FFFFFF white background seamlessly to all four edges (no cream box, no outer border). Hand-drawn clinical editorial watercolor over fine gray-sepia ink, muted palette (#1F4E79 navy, #6F9A72 sage, #C08A3E ochre, #C00000 crimson).
Top centered italic caption in grey: "Illustrative curve from Dumont & Mulholland (1960, 1962) thoracic duct measurements"
Left 65%: clean hand-inked X and Y axes:
- Y-axis (0, 3, 6, 9, 12): "Thoracic duct flow (mL/min, schematic)"
- X-axis (2.5, 5.0, 7.5, 10.0, 12.5, 15.0, 17.5, 20.0): "Sinusoidal pressure / HVPG (mmHg, schematic)"
- Smooth thick navy sigmoid curve rising from ~1 at x=2.5 to ~12 at x=20, labeled in legend "Hepatic lymph formation"
- Horizontal dashed crimson line across y=6.2 labeled in legend "Thoracic duct drainage ceiling"
- Soft pale crimson watercolor wash shading ONLY the region above y=6.2 and below the navy curve, labeled in legend "Spillover → ascites"
- Dotted ochre vertical line at x=12 labeled "HVPG ~12 mmHg"
- Sage-green dot on the curve near x=4, y=1.1 labeled "Normal (~1 mL/min)"
Right 35%: three stacked soft watercolor wash callout panels with fine ink outlines:
- Top (pale sage): "1. Normal liver" / "Lymph ≈ 1 mL/min" / "Easily cleared via thoracic duct"
- Middle (pale navy): "2. Cirrhosis" / "Flow rises 3–12×" / "Thoracic duct dilates up to its limit"
- Bottom (pale crimson, crimson text): "3. Beyond ceiling" / "Fluid weeps across Glisson's capsule into peritoneal cavity"
Pure flat #FFFFFF white background, zero typos, zero extra text.

7. fig-capillarization.png
Wide 16:9 landscape side-by-side medical histology comparison on a pure flat solid #FFFFFF white background seamlessly to all four edges (no cream box, no outer border). Hand-drawn clinical editorial watercolor over fine gray-sepia ink matching the hepatocyte/sinusoid textbook plate style. Two equal side-by-side panels with thin rounded ink outlines:
Left panel (navy heading): "Cirrhosis"
- Top pale blue sinusoidal lumen: "Sinusoid (blood + albumin)"
- Immediately beneath lumen: continuous solid crimson defenestrated endothelial lining over a thick hand-drawn woven ochre-brown collagen fiber barrier labeled "Capillarized · collagen barrier"
- Single small pale slate downward arrow pointing to bottom navy bold text: "Low-protein fluid enters peritoneum" / "Ascitic total protein typically <2.5 g/dL"
Right panel (teal heading): "Heart failure / Budd-Chiari"
- Top pale teal sinusoidal lumen: "Sinusoid (high pressure + albumin)"
- Immediately beneath lumen: fenestrated teal endothelial cells with wide open pores and NO collagen barrier, labeled "Open fenestrae · no collagen barrier"
- Three parallel teal downward arrows passing through the open pores to bottom teal bold text: "Protein-rich plasma escapes sinusoid" / "Ascitic total protein typically ≥2.5 g/dL"
Pure flat #FFFFFF white background, zero typos, zero extra text.

8. fig-capillarization-q.png
Wide 16:9 landscape side-by-side medical quiz diagram on a pure flat solid #FFFFFF white background seamlessly to all four edges, matching the EXACT layout, panel sizes, watercolor style, and top-half positions of fig-capillarization.png, with ZERO SPOILERS:
Left panel (navy heading): "Cirrhosis"
- Top pale blue sinusoidal lumen: "Sinusoid (blood + albumin)"
- Lower half of panel is completely blank white paper containing ONLY a single large soft slate-blue question mark "?" centered in the empty space (NO collagen barrier, NO endothelium details, NO arrows, NO protein numbers).
Right panel (teal heading): "Heart failure / Budd-Chiari"
- Top pale teal sinusoidal lumen: "Sinusoid (high pressure + albumin)"
- Lower half of panel is completely blank white paper containing ONLY a single large soft slate-blue question mark "?" centered in the empty space (NO open fenestrae, NO arrows, NO protein numbers).
Pure flat #FFFFFF white background, zero hints or spoilers, zero extra text.

9. fig-inflammation.png
Wide 16:9 landscape medical textbook pathway diagram on a pure flat solid #FFFFFF white background seamlessly to all four edges (no cream box, no outer border). Hand-drawn clinical editorial watercolor over fine gray-sepia ink, muted palette (#1F4E79 navy, #2E7D8C teal, #6F9A72 sage, #C08A3E ochre, #C00000 crimson). Add subtle small watercolor anatomical vignettes (intestinal villi, mesenteric lymph node, blood vessel, kidney). Preserve EVERY WORD, SYMBOL, and ARROW verbatim:
Top centered navy heading: "Even without infection, cirrhosis drives chronic systemic inflammation (Bernardi 2015)"
Top row (3 watercolor wash panels connected left-to-right by hand-drawn ink arrows):
- Left (pale ochre wash): "Gut changes in cirrhosis" / "• Portal HTN & edema" / "• Slow motility / dysbiosis" / "• ↑ barrier permeability"
- Center (pale crimson-rose wash): "Bacterial translocation" / "• Viable gut bacteria" / "• PAMPs: LPS, bacterial DNA" / "→ mesenteric lymph nodes"
- Right (pale navy wash): "Systemic inflammation" / "• TNF-α, IL-6, IL-1β, CRP" / "• Neutrophil/monocyte activation" / "• Oxidative stress (ROS)"
From the right panel, a clean hand-drawn ink line drops down and branches to 3 bottom watercolor wash panels:
- Bottom left (pale teal wash): "Vascular hit" / "↑ iNOS → ↑↑ NO" / "Worse vasodilation, lower effective volume"
- Bottom center (pale crimson-rose wash): "Cardiac & renal hit" / "Myocardial depression" / "Microvascular injury" / "→ HRS-AKI / ACLF"
- Bottom right (pale sage wash): "Peritoneal / immune hit" / "Low opsonic activity in fluid" / "Immune exhaustion (CAID)" / "→ SBP & infection"
Pure flat #FFFFFF white background, zero typos, zero extra text.

10. fig-hrs-vasoconstriction.png
4:3 medical textbook anatomical comparison on a pure flat solid #FFFFFF white background seamlessly to all four edges (no cream box, no outer border). Hand-drawn clinical editorial watercolor over fine gray-sepia ink matching a classic nephron/glomerulus plate, muted palette (#1F4E79 navy, #2E7D8C teal, #6F9A72 sage, #C00000 crimson). Preserve EVERY WORD and SYMBOL verbatim:
Top centered crimson heading: "Functional renal vasoconstriction (HRS)"
Top plate (soft sage-green ink outline):
- Heading in sage: "Normal nephron perfusion"
- Hand-painted anatomical glomerulus capillary tuft in center labeled "Glomerulus / normal GFR", fed from the left by a wide open teal afferent arteriole with a rightward flow arrow ("Open afferent") and drained on the right by an open teal efferent arteriole with a rightward flow arrow ("Open efferent").
Bottom plate (soft crimson ink outline, faint rose wash):
- Heading in crimson: "HRS-AKI (SNS · RAAS · AVP)"
- Hand-painted intact glomerulus in center labeled in crimson "Normal histology / ↓↓ GFR", fed from the left by a severely narrowed, pinched crimson afferent arteriole ("Intense afferent vasoconstriction") and drained on the right by a narrowed crimson efferent arteriole ("Efferent constriction").
- Bottom italic grey line inside lower plate: "Reversible with vasoconstrictor + albumin or LT"
Pure flat #FFFFFF white background, zero typos, zero extra text.

11. fig-master-pathway.png
Wide 16:9 landscape six-step medical textbook flowchart on a pure flat solid #FFFFFF white background seamlessly to all four edges (no cream box, no outer border). Hand-drawn clinical editorial watercolor over fine gray-sepia ink, muted palette (#1F4E79 navy, #2E7D8C teal, #C08A3E ochre, #C00000 crimson). Leave clean breathing room directly above the top row and directly below the bottom row. Preserve EVERY WORD, NUMBER, and ARROW verbatim:
Top centered navy heading: "Full pathway from portal hypertension to ascites and organ dysfunction"
Top row (3 equal watercolor wash panels connected left-to-right by arrows):
- Box 1 (pale navy): "1. Cirrhosis · ↑ resistance" / "Fibrosis + ↓ intrahepatic NO" / "HVPG > 12 mmHg"
- Box 2 (pale ochre): "2. Splanchnic vasodilation" / "↑ NO, PGI₂ + gut translocation" / "(PAMPs, TNF-α, IL-6)"
- Box 3 (pale crimson): "3. ↓ Effective arterial volume" / "Blood pools in splanchnic bed" / "↓ MAP · ↑ CO"
Clean Z-shaped hand-drawn grey ink connector arrow runs from the bottom of Box 3 down, left across the middle, and down into the top of Box 4.
Bottom row (3 equal watercolor wash panels connected left-to-right by arrows):
- Box 4 (pale navy): "4. SNS · RAAS · AVP" / "Baroreceptor activation" / "+ non-osmotic AVP release"
- Box 5 (pale teal): "5. Kidney response" / "Na⁺ & H₂O retention" / "Renal vasoconstriction"
- Box 6 (pale crimson): "6. Lymph > drainage" / "Spillover → ascites" / "Hypo-Na · SBP · HRS"
Bottom centered italic grey note: "Definitive cure for refractory ascites / HRS: liver transplantation"
Pure flat #FFFFFF white background, zero typos, zero extra text.

12. fig-treatment-map.png
Wide 16:9 landscape six-step medical textbook flowchart on a pure flat solid #FFFFFF white background seamlessly to all four edges, matching the EXACT 6 watercolor step boxes, colors, positions, and connecting arrows of fig-master-pathway.png, adding compact hand-painted solid watercolor treatment pills directly above Boxes 1–3 and directly below Boxes 4–6 (white bold text inside each pill, zero overlap with heading or boxes). Preserve EVERY WORD, NUMBER, and SYMBOL verbatim:
Top centered navy heading: "Same pathway with each treatment placed at the step it targets"
Treatment pills directly ABOVE top row:
- Above Box 1: two side-by-side pills — navy pill "TIPS (↓ PPG)" and teal pill "NSBB (carvedilol)"
- Above Box 2: two side-by-side pills — sage pill "SBP Abx (gut)" and ochre pill "Terlipressin / NE"
- Above Box 3: one wide navy pill "Albumin (volume + inflammation)"
Top row boxes (identical to fig-master-pathway.png):
- Box 1: "1. Cirrhosis · ↑ resistance" / "Fibrosis + ↓ intrahepatic NO" / "HVPG > 12 mmHg"
- Box 2: "2. Splanchnic vasodilation" / "↑ NO, PGI₂ + gut translocation" / "(PAMPs, TNF-α, IL-6)"
- Box 3: "3. ↓ Effective arterial volume" / "Blood pools in splanchnic bed" / "↓ MAP · ↑ CO"
Z-shaped grey ink connector from Box 3 to Box 4.
Bottom row boxes (identical to fig-master-pathway.png):
- Box 4: "4. SNS · RAAS · AVP" / "Baroreceptor activation" / "+ non-osmotic AVP release"
- Box 5: "5. Kidney response" / "Na⁺ & H₂O retention" / "Renal vasoconstriction"
- Box 6: "6. Lymph > drainage" / "Spillover → ascites" / "Hypo-Na · SBP · HRS"
Treatment pills directly BELOW bottom row:
- Below Box 4: wide slate-grey pill "Avoid ACEi / ARB (drop MAP)"
- Below Box 5: wide teal pill "Na ≤2 g/d · Spiro + furosemide"
- Below Box 6: wide crimson pill "LVP (+ albumin if >5 L) · LT"
Pure flat #FFFFFF white background, zero typos, zero overlaps, zero extra text.

Make sure to generate all of the images above, one image per prompt.
```
