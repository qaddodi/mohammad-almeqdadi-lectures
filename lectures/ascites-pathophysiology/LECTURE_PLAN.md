# Lecture Plan — How Ascites Forms

Status: **Final** (all 46+3 slides built, all 13 custom physiology/pathway figures styled via Google Gemini Nano Banana and verified character-by-character, audited, and pushed to `main`).

## Brief & Assumptions

- **Title:** How Ascites Forms (subtitle on cover: Pathophysiology in Cirrhosis)
- **Presenter:** Mohammad Almeqdadi, MD — Transplant Hepatologist and Gastroenterologist; Assistant Professor of Medicine and Surgery; X: `@mfalmeqdadi`; Tufts University School of Medicine logo.
- **Audience & pacing (notes only, never printed on slides):** Internal medicine residents and GI fellows, 45–60 min.
- **Organizing question:** Why does a patient with cirrhosis hold onto salt and water and fill the abdomen when total plasma volume is already high?
- **Format:** Case-framed physiology talk with two longitudinal patients, primary history excerpts, native charts, custom diagrams, and 2-step reveal slides (zero PowerPoint animations).
- **Length:** 46 logical slides (`2/46`–`46/46`, cover unnumbered) plus 3 appendix slides (`A1`–`A3`), ~62 physical slides.

## Learning Objectives (neutral, no spoilers)

1. Trace how historical models of ascites moved from antiquity and Avicenna to Starling forces and arterial vasodilation.
2. Explain how sinusoidal pressure, splanchnic vasodilation, and lymph flow drive peritoneal fluid accumulation.
3. Describe the neurohormonal and inflammatory pathways linking ascites to hyponatremia, SBP, and HRS-AKI.
4. Interpret ascitic fluid studies to distinguish portal hypertension from other causes of ascites.
5. Match sodium restriction, diuretics, paracentesis, albumin, and TIPS to the step each targets.

## Cases (no bed numbers, no time-of-day words)

### Case 1: `58M, 6 weeks of abdominal swelling`
- **Day 1 clinic:** Alcohol-related cirrhosis, first episode of ascites, no fever or GI bleed. Labs: total bilirubin 2.4 mg/dL, INR 1.5, albumin 2.7 g/dL, Na 131 mEq/L, Cr 0.9 mg/dL, platelets 88 K/µL, spot urine Na 8 mEq/L.
- **Diagnostic paracentesis:** Serum albumin 2.7, ascitic albumin 0.9 g/dL (SAAG 1.8 g/dL), ascitic total protein 1.1 g/dL, WBC 240/µL, 30% PMN (PMN 72/µL).
- **Follow-up:** Started on furosemide 40 mg alone; K⁺ drops to 3.2 mEq/L without adequate weight loss. Switches to Na ≤2 g/d plus spironolactone 100 mg / furosemide 40 mg.

### Case 2: `62F, tense ascites every 2 weeks`
- **Month 6 clinic:** MASH cirrhosis, recurrent tense ascites on spironolactone 200 mg / furosemide 80 mg (higher doses led to Cr 1.6 mg/dL and Na 124 mEq/L). BP 92/58 mmHg on carvedilol 12.5 mg daily. Spot urine Na 12 mEq/L. Labs: Alb 2.5 g/dL, Na 126 mEq/L, Cr 1.2 mg/dL, Bili 2.1 mg/dL, INR 1.5, Plt 64 K/µL, MELD 3.0 = 16. Undergoes 7 L LVP + albumin. Reassess carvedilol; call transplant hepatology; consider TIPS.
- **Week 3 after clinic:** Fever, diffuse abdominal pain, Cr 2.4 mg/dL, Na 122 mEq/L, Bili 3.8 mg/dL, BP 86/52 mmHg, ascitic PMN 680/µL → SBP + Stage 2/3 AKI. Start ceftriaxone + IV albumin (1.5 g/kg Day 1, 1 g/kg Day 3); hold diuretics and carvedilol; evaluate for HRS-AKI if Cr fails to improve after 48 h.

## Slide Plan (46 logical slides + 3 appendix slides)

| # | Section | Title / Beat | Steps | Visual |
|---|---|---|---|---|
| 1 | Cover | How Ascites Forms | 1 | `cover-ascites.jpg`, `logo.png`, `qr-slides.png` |
| 2 | Intro | Objectives | 1 | `hypotension-cirrhosis.jpg` |
| 3 | Case 1 | 58M, 6 weeks of abdominal swelling | 1 | `divider-bed7.jpg` |
| 4 | Case 1 | 58M: clinic presentation and labs | 2 | Labs table + `ascites-bed.jpg` |
| 5 | History | How we got here | 1 | `divider-history.jpg` |
| 6 | History | Antiquity: wineskins and early paracentesis | 1 | `spot-wineskin.png` |
| 7 | History | Avicenna on ascites (1025 CE) | 1 | `avicenna-excerpt-clean.jpg` |
| 8 | History | Starling forces (1896) | 1 | `starling1896-title.png` + `fig-starling.png` |
| 9 | History | Underfill vs overflow | 2 | Comparison table (reveal breaks) |
| 10 | History | Peripheral arterial vasodilation (Schrier 1988) | 2 | `fig-schrier-1988.png` |
| 11 | History | Key shifts in how we modeled ascites | 1 | Native `timeline()` (400 BCE–2015) |
| 12 | Hemodynamics | Portal pressure and vasodilation | 1 | `divider-hemodynamics.jpg` |
| 13 | Hemodynamics | Two components of intrahepatic resistance | 1 | `fig-sinusoid.png` |
| 14 | Hemodynamics | Measuring sinusoidal pressure: HVPG | 1 | `fig-hvpg.png` + threshold table |
| 15 | Hemodynamics | Does every portal hypertension cause ascites? | 2 | Pre-/sinusoidal/post-sinusoidal table |
| 16 | Hemodynamics | Ascites as the most common first decompensation | 1 | Native `bars()` (Ripoll 2007) |
| 17 | Hemodynamics | Splanchnic vasodilation and the NO paradox | 1 | `fig-no-paradox.png` |
| 18 | Hemodynamics | Hyperdynamic circulation and effective hypovolemia | 1 | `fig-hemodynamics.png` |
| 19 | Hemodynamics | What do the baroreceptors activate? | 2 | SNS/RAAS/AVP table + `kidney.png` |
| 20 | Hemodynamics | From sodium retention to hyponatremia | 1 | `splanchnic.png` |
| 21 | Hemodynamics | Hyponatremia in decompensated cirrhosis | 1 | Native `bars()` (CAPPS 2006) |
| 22 | Case 1 | 58M: Na 131 and new ascites | 2 | Case table + question |
| 23 | Mechanisms | Lymph, albumin, and inflammation | 1 | `divider-inflammation.jpg` |
| 24 | Mechanisms | Hepatic lymph formation vs drainage capacity | 1 | `fig-lymph-balance.png` |
| 25 | Mechanisms | Cirrhotic low-protein vs cardiac high-protein ascites | 2 | `fig-capillarization-q.png` → `fig-capillarization.png` |
| 26 | Mechanisms | Does low albumin cause cirrhotic ascites? | 2 | Oncotic table + `spot-albumin-bottle.png` |
| 27 | Mechanisms | ATTIRE: targeted albumin in hospitalized cirrhosis | 2 | `attire-title.png` / `attire-concl.png` (no border) |
| 28 | Mechanisms | Bacterial translocation and systemic inflammation | 1 | `fig-inflammation.png` |
| 29 | Mechanisms | Full pathway | 1 | `fig-master-pathway.png` |
| 30 | Bedside | From mechanism to the bedside | 1 | `divider-bedside.jpg` |
| 31 | Case 1 | Back to 58M: diagnostic paracentesis | 2 | Fluid table + `paracentesis.png` |
| 32 | Bedside | Why SAAG replaced transudate vs exudate | 2 | `vbars()` (Runyon 1992: 96.7% vs 55.6%) |
| 33 | Bedside | Using SAAG and total protein together | 2 | 4-row table |
| 34 | Case 1 | 58M: why did furosemide alone fail? | 2 | `spot-salt-shaker.png` + `spot-diuretic-pills.png` |
| 35 | Bedside | Spironolactone vs furosemide alone | 2 | `vbars()` (Pérez-Ayuso 1983: 95% vs 52%) |
| 36 | Case 2 | 62F, tense ascites every 2 weeks | 1 | `divider-case2.jpg` |
| 37 | Case 2 | 62F: clinic labs and management | 2 | Labs table + next steps |
| 38 | Bedside | 7-liter tap and circulatory dysfunction (PPCD) | 2 | `paracentesis.png` + `vbars()` (Ginès 1988) |
| 39 | Bedside | Why TIPS works for recurrent ascites | 2 | `spot-tips-stent.png` + `vbars()` (Bureau 2017) |
| 40 | Bedside | When does albumin improve outcomes? | 1 | 4-trial table + `spot-albumin-bottle.png` |
| 41 | Case 2 | 62F, Week 3: fever, pain, and rising creatinine | 2 | Labs table + `kidney.png` |
| 42 | Bedside | Hepatorenal syndrome (HRS-AKI) | 1 | `fig-hrs-vasoconstriction.png` + ADQI-ICA 2024 |
| 43 | Bedside | CONFIRM: terlipressin in HRS-AKI | 2 | `confirm-title.png` / `confirm-concl.png` (no border) |
| 44 | Synthesis | What each treatment targets | 1 | `fig-treatment-map.png` (same grid as S29) |
| 45 | Synthesis | Back to both patients | 1 | Summary table + 4 plain bullets |
| 46 | Closing | Questions? | 1 | `closing-ascites.jpg` + `qr-slides.png` |
| A1 | Appendix | Diuretic dosing and monitoring | 1 | Dosing table |
| A2 | Appendix | Sources (1): history and pathophysiology | 1 | Reference table with PMIDs |
| A3 | Appendix | Sources (2): guidelines and clinical trials | 1 | Reference table with PMIDs |

## Verified Evidence Table (all PMIDs checked via NCBI PubMed)

| Study / Guideline | Citation | PMID | Key data used |
|---|---|---|---|
| Wong & Blendis 2021 | *Clin Liver Dis (Hoboken)* 2021;18(Suppl 1):14–27 | 34745581 | Hippocrates Aphorisms VII:55 & VI:27, *askós*, Erasistratus, 1668 engraving |
| Mirzaei & Karimi 2018 | *Hepat Mon* 2018;18(8):e74361 | DOI 10.5812/hepatmon.74361 | Avicenna *Canon*, *estesghā-ye zeqqi*, liver requirement |
| Shahkarami et al. 2013 | *Iran J Public Health* 2013;42(7):785–786 | 24455495 | Avicenna classification of dropsy |
| Ghaffari et al. 2022 | *J Med Life* 2022;15(2):168–173 | 35419109 | Percussion separating ascites vs tympany before Auenbrugger |
| Avicenna excerpt (user) | X post `@mfalmeqdadi` (Aug 27, 2021) | — | Arabic *Canon* excerpt (`فصل في الاستسقا`) |
| Starling 1896 | *J Physiol* 1896;19(4):312–326 | 16992325 | Osmotic vs hydrostatic exchange; measured oncotic pressure 30–41 mmHg |
| Lieberman & Reynolds 1967 | *J Clin Invest* 1967;46(8):1297–1308 | 16695918 | Plasma volume expansion in cirrhosis |
| Lieberman, Ito, Reynolds 1969 | *J Clin Invest* 1969;48(6):975–981 | 5771197 | Expanded plasma volume supporting overflow hypothesis |
| Schrier et al. 1988 | *Hepatology* 1988;8(5):1151–1157 | 2971015 | Peripheral arterial vasodilation hypothesis |
| Bernardi et al. 2015 | *J Hepatol* 2015;63(5):1272–1284 | 26192220 | Systemic inflammation hypothesis |
| AASLD 2021 (Biggins) | *Hepatology* 2021;74(2):1014–1048 | 33942342 | Ascites, SBP, and HRS guidance |
| EASL 2018 | *J Hepatol* 2018;69(2):406–460 | 29653741 | Decompensated cirrhosis CPG |
| AASLD 2024 PHTN (Kaplan) | *Hepatology* 2024;79(5):1180–1211 | 37870298 | Portal hypertension / HVPG thresholds |
| Baveno VII (de Franchis) | *J Hepatol* 2022;76(4):959–974 | 35120736 | CSPH and NSBB guidance |
| Bosch et al. 2009 | *Nat Rev Gastroenterol Hepatol* 2009;6(10):573–582 | 19724251 | Intrahepatic resistance, NO paradox |
| Ripoll et al. 2007 | *Gastroenterology* 2007;133(2):481–488 | 17681169 | n=213; ascites 46 (21.6%), HE 17 (8.0%), VH 6 (2.8%, abstract rounds 3%) |
| Casado et al. 1998 | *Gastroenterology* 1998;114(6):1296–1303 | 9609767 | n=122 post-TIPS; ascites PPG always >12 mmHg (19/19 measured) |
| Angeli et al. CAPPS 2006 | *Hepatology* 2006;44(6):1535–1542 | 17133458 | n=997; Na ≤135 49.4%, ≤130 21.6%, ≤125 5.7%, ≤120 1.2% |
| Dumont & Mulholland 1960 | *N Engl J Med* 1960;263:471–474 | 13818600 | Thoracic duct lymph flow in cirrhosis |
| Dumont & Mulholland 1962 | *Ann Surg* 1962;156(4):668–675 | 17859709 | Thoracic duct distention and ascites |
| Levitt & Levitt 2012 / 2016 | *BMC Gastroenterol* 2012;12:26 / *Int J Gen Med* 2016;9:229–255 | 22453061 / 27486341 | Plasma albumin kinetics and oncotic limits |
| Wiest et al. 2014 | *J Hepatol* 2014;60(1):197–209 | 23993913 | Pathological bacterial translocation |
| Albillos et al. 2022 | *Nat Rev Gastroenterol Hepatol* 2022;19(2):112–134 | 34703031 | Gut-liver axis and systemic inflammation |
| Runyon et al. 1992 | *Ann Intern Med* 1992;117(3):215–220 | 1616215 | n=901; SAAG 96.7% vs total protein 55.6% |
| Pérez-Ayuso et al. 1983 | *Gastroenterology* 1983;84(5 Pt 1):961–968 | 6339312 | n=40; spironolactone 95% (18/19) vs furosemide 52% (11/21), p<0.01 |
| Ginès et al. 1988 | *Gastroenterology* 1988;94(6):1493–1502 | 3360270 | n=105; LVP+albumin 2% (1/52) vs LVP alone 21% (11/53), p<0.01 |
| Sort et al. 1999 | *N Engl J Med* 1999;341(6):403–409 | 10432325 | Renal impairment 10% vs 33% (p=0.002); 3-mo death 22% vs 41% (p=0.03) |
| Caraceni et al. ANSWER 2018 | *Lancet* 2018;391(10138):2417–2429 | 29861076 | n=431; 18-mo survival 77% vs 66%, p=0.028, HR 0.62 |
| Solà et al. MACHT 2018 | *J Hepatol* 2018;69(6):1250–1259 | 30138685 | n=196; null (complications p=0.402, 1-yr mortality p=0.527) |
| China et al. ATTIRE 2021 | *N Engl J Med* 2021;384(9):808–817 | 33657293 | n=777 (UK); 29.7% vs 30.2%, p=0.87 |
| Bureau et al. 2017 | *Gastroenterology* 2017;152(1):157–163 | 27663604 | n=62 (France); 1-yr TFS 93% vs 52%, p=0.003 |
| Villanueva et al. PREDESCI 2019 | *Lancet* 2019;393(10181):1597–1608 | 30910320 | n=201; ascites HR 0.44 (0.20–0.97), p=0.0297 |
| Nadim et al. ADQI-ICA 2024 | *J Hepatol* 2024;81(1):163–183 | 38527522 | Updated HRS-AKI criteria |
| Wong et al. CONFIRM 2021 | *N Engl J Med* 2021;384(9):818–828 | 33657294 | n=300; reversal 32% vs 17% (p=0.006); resp failure 14% vs 5% |

## Source-Access Notes

- **Avicenna excerpt:** Retrieved from Mohammad Almeqdadi's X post (`https://x.com/mfalmeqdadi/status/1431093704522141696`, Aug 27, 2021) and trimmed to remove printed vertical frame lines (`avicenna-excerpt-clean.jpg`).
- **Starling 1896:** Retrieved from Wikimedia Commons public-domain scan of *The Journal of Physiology* 1896;19(4):312–326 (`starling1896-title.png`).
- **Sort 1999:** Retrieved from public CU Anschutz NEJM PDF copy (`sort1999-title.png`, `sort1999-concl.png` available in `build/img/`).
- **ATTIRE & CONFIRM:** Reused clean borderless crops from `lectures/acute-liver-failure-aclf-in-icu/build/img/`.
- **Not retrieved (paywalled or bot-gated PMC pages):** Job van Meekereen 1668 engraving (Wong & Blendis 2021 Fig 3), Dumont & Mulholland 1962 *Ann Surg* PDF, Schrier 1988 *Hepatology* PDF, and Epstein 1970 angiogram (Wong & Blendis 2021 Fig 9). Replaced with original textbook-style watercolor (`spot-wineskin.png`) and redrawn schematic diagrams (`fig-schrier-1988.png`, `fig-lymph-balance.png`, `fig-hrs-vasoconstriction.png`). No anti-bot checks were bypassed.
- **No Tufts colleagues** (Pomposelli or Gordon) are authors on ATTIRE, CONFIRM, AASLD 2021, AASLD 2024 PHTN, or ADQI-ICA 2024.
- **Lieberman 1970** *Ann NY Acad Sci* had no returned PubMed PMID and is omitted in favor of Lieberman 1967 (`16695918`) and 1969 (`5771197`).
