# Author guide

> Credit: by Mohammad Almeqdadi, licensed CC BY 4.0. If you reuse or adapt this, see [NOTICE.md](NOTICE.md) for how to credit it.

Step by step: how to build a new lecture, or change an existing one, so it comes out in Mohammad's style.

Read these first:

- [MY_STYLE.md](MY_STYLE.md): what the lectures look and sound like, and every rule he has set. This guide doesn't repeat them, and MY_STYLE.md wins if the two ever disagree.
- [HUMANIZER.md](HUMANIZER.md): the read-through for wording and look (step 9).
- [REVIEW_CHECKLIST.md](REVIEW_CHECKLIST.md): what the independent reviewer checks (step 10).
- [IMAGE_GENERATION_SPEC.md](IMAGE_GENERATION_SPEC.md): Gemini cover, section-page and spot images.
- The worked example: [lectures/acute-liver-failure-aclf-in-icu](lectures/acute-liver-failure-aclf-in-icu/), especially [build/build.js](lectures/acute-liver-failure-aclf-in-icu/build/build.js).

## Where things live

| What | Where |
|---|---|
| Old decks, by topic | `lectures/<topic>/` |
| One new lecture | `lectures/<lecture-slug>/` |
| Plan and evidence | `lectures/<lecture-slug>/LECTURE_PLAN.md` |
| Build script and figures | `lectures/<lecture-slug>/build/` (`build.js`, `fixppr.py`, `img/`) |
| Gemini prompts | `lectures/<lecture-slug>/<lecture-slug>-background-image-prompts.md` |
| Drafts | `/mnt/project-files/<lecture-slug>/draft/`, never in the repo |
| Published files | `lectures/<lecture-slug>/<Title>.pptx` and the PDF the QR code opens. They change only when he says "publish" |
| Checks | `tools/` (`check_deck.py`, `pair_sheet.py`, `publish.py`, `setup_fonts.sh`) |
| His local folder (PDFs, images, older decks) | `/Users/qaddodi/Downloads/Lectures` on his Mac |

The plan, the build script and the figures can go to `main` as you work, so nothing sits on a branch for long. The published .pptx and PDF are different: anyone who scans the QR code gets them, so they stay as they are until he says "publish" (step 12). `main` is the default branch. Once the work is on `main`, delete the working branch and any other leftover branch whose commits are already in `main`. If a branch has commits that aren't in `main`, ask him before deleting it.

## Part 1: a new lecture

### 1. Settle the brief

This is the one place to stop and wait for him. Ask all five in one message, each with your best guess filled in, so he can answer "yes" from his phone:

1. Who is in the room?
2. How many minutes will you speak, without the questions at the end?
3. What date, and is there a template the meeting requires?
4. Is this your specialty or someone else's? If it's someone else's, which colleague could look at it for 20 minutes?
5. What has to be in, and what should stay out?

While you wait, read his decks and collect papers. Don't build slides until the minutes and the audience are settled. If he answers "go", your guesses are the brief: write them in the plan and say them back in one line.

The minutes set the size of the talk (see "Length" in MY_STYLE.md):

| Speaking time | Numbered slides |
|---:|---:|
| 20 min | 22 |
| 30 min | 33 |
| 45 min | 50 |
| 50 min | 55 |

A question and its answer are one numbered slide.

After this, keep going to a finished draft without asking again, unless a choice changes what the talk is about. Never put the audience on a slide.

### 2. Read his closest decks

Pick the one or two old decks nearest the topic and the format (table in MY_STYLE.md). Note how they open, how cases move, and how they end. While you're in there, list every figure you could reuse: his decks are the first place to get pictures. To pull images out of a deck:

```
unzip -o -j "lectures/<topic>/<deck>.pptx" 'ppt/media/*' -d /tmp/media
```

### 3. Write the plan

Write `LECTURE_PLAN.md` in the lecture folder before any slide. It holds:

- the brief as he settled it, with the slide count that fits the minutes
- the slides to skip if time runs short, in order
- the case or cases, with a timeline in hours and days
- the teaching beats, one row each:

| Field | What goes in it |
|---|---|
| Purpose | What the learner should decide or understand |
| Title | Plain subject or natural question, with no answer in it |
| Before the reveal | Exactly what is on screen first |
| Prompt | The question, or none |
| Reveal | What the next slide adds |
| Clinical consequence | What changes in testing, treatment or the call to transplant hepatology |
| Figure | The specific table, image, chart or paper figure |
| Evidence | Verified source with PMID, or a marked to-check item |

- the evidence list, one row for each number that will be on a slide:

| Slide | Number as shown | Source and PMID | Where in the paper | Checked against |
|---|---|---|---|---|
| 12 | the number, with its units | first author, year, PMID | table, figure or page | full paper |

The last column takes only those three values: **full paper**, **abstract only**, **not checked**. If a number isn't from the full paper, say so in the speaker notes too.

**Looking things up.** PubMed works from the cloud through its data service, not its web page: `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=<PMID>&rettype=abstract&retmode=text`. No more than three requests a second. Free full text is at `https://pmc.ncbi.nlm.nih.gov`. For a paper behind a paywall, ask him for the PDF, all of them in one list.

Go on to the deck without showing him the plan, unless the scope is unclear.

### 4. Set up the build

Copy the newest build folder (the visual EEG talk, which has the current table sizing) and strip the content, keeping the helpers at the top of `build.js` (everything up to the cover):

```
mkdir -p lectures/<lecture-slug>/build/img
cp lectures/eeg-in-a-nutshell-visual/build/{build.js,fixppr.py} lectures/<lecture-slug>/build/
```

Then change `pres.title`, the cover text and the image names. The Tufts logo is `ppt/media/image2.png` inside `lectures/cirrhosis/Cirrhosis presentation July 2025.pptx`.

### 5. Write the slides with the helpers

| Helper | Use |
|---|---|
| `sec(title)` | Start a PowerPoint section |
| `slide(title)` | White content slide with a centered Georgia title |
| `body(s, items, box)` | Bullets. Items take `b`, `i`, `hl` (yellow), `red`, `lvl` (sub-bullet), `nb` (no bullet), `runs` for mixed formatting |
| `table(s, rows, o)` | Lab or comparison table, Calibri, grey borders. Cells take `red`, `b`, `hl`, `grey` |
| `q(s, text, y, {hl})` | Big centered question or answer line. `hl: true` for the yellow reveal |
| `src(s, text)` | Grey italic source line with PMID |
| `pic(s, file, x, y, maxW, maxH, alt)` | Image from `img/`, fitted at its own aspect ratio, no border |
| `paper(title, top, bottom, source, alt)` | Two-step paper slide: title block with "What do you think they found?", then the figure or conclusion |
| `bars(s, data, o)` | Native bar chart in the palette in MY_STYLE.md, values on the bars |
| `box`, `arrow` | Simple drawn diagrams |
| `divider(title, sub, img)` | Plain white section page |
| `bgDivider(title, sub, file, alt, side)` | Section page on a full-bleed watercolor, title on the plain side |

**Reveals.** Write the slide once as a function of `step`, and hide the answer on step 1:

```js
twoStep((step) => {
  const s = slide("Same patient, but wide awake");
  table(s, [["Grade", "Score"], ["Brain", ans(step, "2")]], { ... });   // ans() blanks the cell on step 1
  if (step === 2) q(s, "This is acute liver failure", 4.9, { hl: true });
  s.addNotes("What to ask, what answer to wait for, and the source.");
  return s;
});
```

- `twoStep(fn)` builds step 1 and step 2 and gives them one slide number.
- `ans(step, v)` returns an empty string on step 1.
- For three or more steps, call the function yourself and put `cont()` before each continuing step: `caseA(1); cont(); caseA(2); cont(); caseA(3);`. `cont()` is what keeps the X/Y number the same.
- Don't move anything between steps. Only the answer appears.

**Every slide** gets speaker notes (what to ask, the trap, the source) and a figure. If a slide has only bullets, find the picture before moving on.

### 6. Get the figures

In this order (details in MY_STYLE.md):

1. His own decks.
2. Paper PDFs: crop the title block and the key figure or conclusion to PNG with `pdftoppm -r 200 -png` and a crop, no border. If a journal site is blocked, ask him to drop the PDFs in `~/Downloads/Lectures` or upload them, and give him a numbered list: paper, DOI, PMID, which slide.
3. His clinical images. Crop timestamps and anything identifying.
4. Native charts with `bars()` from checked numbers.
5. Gemini images. Write the prompts file per the spec. Then either he generates them from one copy-paste block, or you do it with his key after he has said yes to the number and the cost. The rules are in MY_STYLE.md under "Gemini pictures".

Put every file in `build/img/` with a kebab-case name.

### 7. Make the cover

Follow the cover rules in MY_STYLE.md. For the QR code:

- Point it at the raw PDF so scanning downloads the file: `https://raw.githubusercontent.com/qaddodi/mohammad-almeqdadi-lectures/main/lectures/<lecture-slug>/<file>.pdf`. The repo is public, so this works without sign-in.
- Use error correction H. Draw it as round dots in navy #1A1F31 with rounded finder squares, on a transparent PNG, about 2000 px. No icon in the middle.
- Decode the rendered cover slide (not just the PNG) to confirm it opens the PDF.
- Save it as `img/qr-slides.png`, and add "Slides (PDF)" under it.

### 8. Build and render

```
cd lectures/<lecture-slug>/build
npm install pptxgenjs@3.12.0
NODE_PATH=$PWD/node_modules SKILL=<path to the pptx skill> node build.js out.pptx - logo.png
python3 fixppr.py out.pptx
soffice --headless --convert-to pdf out.pptx
pdftoppm -r 60 -png out.pdf page
```

`build.js` takes the output file, an unused second argument (the cover now comes from `img/`), and the logo. `SKILL` points at the folder holding `scripts/apply_theme.js` (for example `/mnt/skills/public/pptx`). `fixppr.py` removes extra paragraph properties pptxgenjs writes, which otherwise break bullets in multi-run lines. Look at every page image: overflow, text over a picture, a cover that isn't readable, mismatched steps in a reveal.

Run `bash tools/setup_fonts.sh` once before the first render. The cloud doesn't have Georgia, and the substitute LibreOffice picks is wider, so lines break in the wrong places. The script installs Gelasio, a free font with the same letter widths. The deck itself still says Georgia. If he sends a PDF exported from PowerPoint, use that one.

Save the .pptx and PDF in `/mnt/project-files/<lecture-slug>/draft/`, not in the lecture's repo folder.

### 9. Check it yourself

Run the automatic check, with the minutes from the brief:

```
python3 tools/check_deck.py draft.pptx --pdf draft.pdf --minutes 50 --pubmed --out check-report.md
```

Clear everything under FIX. Look at each page listed under LOOK and decide. A FIX line stays only if Mohammad has seen it and is fine with it. The script can't judge spoilers or medicine, so also go through the deck four times, one question each time:

1. **Spoilers.** For every question slide, does anything earlier (titles, section pages, objectives, images, labels, chart lines, paper titles, notes read aloud) give away the answer? The ALF review found 13 of these, so expect some.
2. **Voice and look.** The pass in [HUMANIZER.md](HUMANIZER.md), slides and speaker notes.
3. **Figures.** Does each picture have a job, and is it large enough to read from the back of the room?
4. **Facts and timeline.** Every number matches its source, the case timeline still holds after any reordering, and grades and scores match the data on the slides.

### 10. Independent review, before he sees it

A different thread, one that didn't build the deck, reviews it with [REVIEW_CHECKLIST.md](REVIEW_CHECKLIST.md). Ask the coordinator to start one and give it the draft, the PDF, the plan and the check report. The reviewer lists problems and changes nothing. Fix them, run the check again, and write one line for each item you decided not to change.

### 11. Hand over the draft

Send him one message with the PDF, the .pptx, and:

- the check report, in one line ("Nothing left to fix, 51 minutes for a 50-minute slot")
- the question sheet for his phone, each question with its answer under it: `python3 tools/pair_sheet.py draft.pptx draft.pdf questions-and-answers.pdf`
- every number that isn't from the full paper, with its slide
- anything the reviewer raised that you left alone, and why
- what only he can supply (an ECG, a PDF), all in one list

If the talk is outside hepatology, add a short message he can send to a colleague in that specialty: the PDF, the five to eight slides to look at, and the exact questions. Twenty minutes of their time, at least a week before the talk.

### 12. Publish

Only when he says "publish". Until then the QR code keeps serving the last published version.

```
python3 tools/publish.py draft.pptx draft.pdf lectures/<lecture-slug> --as "<Title>.pptx" --pdf-as <name in the QR code>.pdf --minutes 50
```

It runs the check once more and refuses if something needs fixing. Then update the status line in `LECTURE_PLAN.md`, commit, and get it to `main`. Scan the QR code on the rendered cover and confirm the new PDF opens. The PDF name never changes once a QR code has been shown.

### 13. The evening before

- He runs through it once out loud with a timer. If it's long, skip slides in the order the plan lists.
- He opens the real .pptx in PowerPoint once, on the computer he'll use if possible. The cloud can't do this, and it is the only way to catch a font or repair problem.
- Publish the final version by 6 pm Boston time. After that the deck is frozen: only errors get fixed (a wrong number, a broken slide, a name) unless he says otherwise. Other ideas go on a list for the next version.

### 14. Two minutes after the talk

The next day, ask him three things and save the answers in project memory, in the lecture's note:

1. How long did it run, and where did you run out of time or speed up?
2. Which slides did you skip or wish you hadn't shown?
3. What did they ask, and which question got no answers from the room?

Keep the answers out of the public repo. Use them before the talk is given again, and use the real running time to correct the pace in MY_STYLE.md, the table in step 1 and `PACE` in `tools/check_deck.py`.

## Part 2: changing an existing lecture

### Decks that have a `build/` folder

Change `build.js`, never the .pptx by hand, or the next rebuild will undo it. Then rebuild into the draft folder and check it as in steps 8 and 9. Compare the old and new PDF page by page, so you know that only the pages you meant to change did. A few small fixes don't need an independent review; new slides or new numbers do. The published files change at step 12.

### His older hand-made decks

- Work on a copy, and keep his master slides, fonts and layouts. Use python-pptx or PowerPoint, not a rebuild.
- His files carry the date or version in the name ("Cirrhosis presentation July 2025"). Save the update as a new dated file and keep the old one.
- Bring it up to the current rules as you go: reveals as separate slides with no animations, no spoilers, X/Y numbers, figures on text-only slides. Ask him first if that would mean restructuring most of the deck.
- Recheck any old threshold, drug or allocation rule against current sources before keeping it.

### Handling his comments

- He pins comments on a slide or PDF page. Fix that slide, then look for the same problem in the rest of the deck. After "I'd never write like this" on one line, every other slogan-like line went too.
- If he gives a direction, do it and say what you changed. If he has to choose (two of his decks teach different things, a case detail changes a grade), give him a short choice with a recommendation.
- If a new rule comes out of a comment, follow "When he sets a new rule" at the top of MY_STYLE.md: write it there, and search every other deck for the same problem.

## Prompt to start a new lecture

> Build a lecture on [topic] for [audience]. I'll speak for [minutes] minutes on [date]. It has to include [must-haves]. Follow AUTHOR_GUIDE.md and MY_STYLE.md in qaddodi/mohammad-almeqdadi-lectures from step 1. Fill in anything I left out with your best guess and ask me once. Then go all the way to a checked and independently reviewed draft before you show me. Don't publish until I say so.
