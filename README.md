# Mohammad Almeqdadi lectures

Slide decks used as a reference for building future lectures in the same style.
Decks are grouped by topic under `lectures/`.

## License and credit

Copyright © Mohammad Almeqdadi. The guides, decks and build scripts in this repository are licensed under [CC BY 4.0](LICENSE): use and adapt them freely, including commercially, as long as you credit him and link here. Suggested line:

> Lecture style and materials by Mohammad Almeqdadi, https://github.com/qaddodi/mohammad-almeqdadi-lectures, licensed under CC BY 4.0.

Figures and screenshots taken from papers, guidelines and other people's slides are not covered by this license. They belong to their authors. See [NOTICE.md](NOTICE.md) for the full terms, and [CITATION.cff](CITATION.cff) for a citation.

## Guides

- [MY_STYLE.md](MY_STYLE.md): what the lectures look and sound like, and every rule Mohammad has set. The only rulebook
- [AUTHOR_GUIDE.md](AUTHOR_GUIDE.md): how to build a new lecture or change an existing one
- [HUMANIZER.md](HUMANIZER.md): the read-through that keeps the words and slides sounding and looking like his
- [REVIEW_CHECKLIST.md](REVIEW_CHECKLIST.md): what an independent reviewer checks before he sees a draft
- [IMAGE_GENERATION_SPEC.md](IMAGE_GENERATION_SPEC.md): Gemini images for covers and section pages
- [tools](tools): the automatic deck check, the question-and-answer sheet, and the publish step

## Talks built to the guides

Each folder has the deck, a PDF, a LECTURE_PLAN.md and the build scripts.

- [lectures/acute-liver-failure-aclf-in-icu](lectures/acute-liver-failure-aclf-in-icu): ALF and ACLF in the ICU, for pulmonary and critical care fellows. A long version (69 numbered slides) and a short version (58) built from the same build.js
- [lectures/chronic-hepatitis-b](lectures/chronic-hepatitis-b): Chronic hepatitis B, 30-minute core talk and 60-minute extended version from one build.js
- [lectures/ehr-tools-tlm-2026](lectures/ehr-tools-tlm-2026): Epically Efficient EHR Tools, AASLD TLM 2026 (Epic mock-ups, invented data)
- [lectures/liver-transplant-grand-rounds-mmc-2026](lectures/liver-transplant-grand-rounds-mmc-2026): Liver Transplantation: When to Refer and What's New, Maine Medical Center grand rounds 11/2026 (public copy, Tufts program numbers left out)
- [lectures/tachycardia-induced-cardiomyopathy](lectures/tachycardia-induced-cardiomyopathy): Tachycardia-induced cardiomyopathy, a cardiology talk around three patients (flutter 2:1, PVCs, rate-controlled AF). 60-minute version (61 numbered slides) and 30-minute cut (45) from one build.js; ECG, echo and Coleman 1971 boxes still to fill
- [lectures/eeg-in-a-nutshell](lectures/eeg-in-a-nutshell): EEG in a Nutshell, from Berger to AI reads, read the way a neurologist reads it, with the liver parts (triphasic waves, cefepime, HE grading, ALF). 67 numbered slides; every EEG page is a simulated tracing drawn by build/eeg_draw.py
- [lectures/eeg-in-a-nutshell-visual](lectures/eeg-in-a-nutshell-visual): the visual edition of the EEG talk, with 3D heads, scalp maps, landmark trials and future directions. 79 numbered slides
- [lectures/ascites-pathophysiology](lectures/ascites-pathophysiology): How Ascites Forms, pathophysiology of ascites in cirrhosis around two longitudinal patients (new-onset ascites and recurrent tense ascites progressing to SBP/AKI). 46 numbered slides plus 3 appendix slides (68 physical slides with 2-step reveals), Avicenna *Canon* and Starling 1896 primary excerpts, ATTIRE and CONFIRM paper slides, and Gemini watercolor illustrations across all backgrounds, spot figures, and physiology diagrams

## Older decks

- [lectures/acute-liver-injury](lectures/acute-liver-injury): Acute Liver Injury (V2 and the 2020 version)
- [lectures/cirrhosis](lectures/cirrhosis): Cirrhosis, January 2024 and July 2025
- [lectures/gi](lectures/gi): GI board review, acute pancreatitis, chronic small bowel diarrhea, mesenteric ischemia
- [lectures/hepatology-other](lectures/hepatology-other): liver biopsy techniques, neurologic complications of liver and GI diseases
- [lectures/hepatopulmonary-and-portopulmonary](lectures/hepatopulmonary-and-portopulmonary): hepatopulmonary and portopulmonary syndromes (2025 and the earlier deck)
- [lectures/liver-anatomy-and-portal-hypertension](lectures/liver-anatomy-and-portal-hypertension): liver anatomy and portal hypertension (two versions)
- [lectures/liver-transplant](lectures/liver-transplant): Liver Transplant Basics (Nov 2025), AKI and liver transplant, hyponatremia in liver transplant, post-transplant infections (Lahey)

Not included: `NAFLD_NASH_20191105_final.pptx` (about 101 MB, too close to GitHub's 100 MB file limit). Add it with Git LFS or a compressed copy.
