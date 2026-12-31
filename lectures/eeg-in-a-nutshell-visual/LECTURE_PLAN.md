# EEG in a nutshell: planning outline

Status (2026-11-29): visual edition built from the original plan, same content plus four new slides; see README.md. The original deck is in lectures/eeg-in-a-nutshell.
Published 2026-12-31: neurology review and independent review applied (20-second seizure pages, IIC >1.0 Hz, levetiracetam 40 mg/kg, HE slide without West Haven grades, ESETT exclusions, two spoilers removed).

## Brief

| Item | Status |
|---|---|
| Topic | EEG from basics to advanced reading, told the way a neurologist reads it, with the hepatology parts (HE, triphasic waves, ALF, covert HE, post-LT), the history of the machine, and where it's heading with AI |
| Standpoint | Neurologist reading the EEG. Liver comes in through the patients and a history thread, not as the main subject |
| Audience | **Assumed:** IM residents and GI/hepatology fellows, some neurology and ICU learners. To confirm |
| Length | **Assumed:** 60 minutes, about 55 numbered slides |
| Date and venue | Unknown |
| Format | Case plus review: one patient opens the talk, the EEG is shown before anyone knows how to read it, the room learns to read it, then we come back to him. A second patient (ALF) carries the ICU part |
| Decisions the talk should change | Read an EEG report and the page behind it in a fixed order; know when an "abnormal" EEG means seizure and when it doesn't; don't call every triphasic pattern HE; think of cefepime in a cirrhotic with AKI; who needs continuous EEG and for how long; what AI EEG tools can and can't do today |

## The patients

Invented teaching values. No real patient data.

**61M with cirrhosis.** Alcohol-associated cirrhosis, MELD-Na 27. Admitted 3 days ago with SBP (recent hospitalization, so started on cefepime 2 g q8h and vancomycin) and AKI.

| Time | What happens |
|---|---|
| Day 0 | Confused but oriented to person, place. Cr 2.9 (baseline 1.1), Na 129, T bili 4.8, INR 2.1, ammonia 92. Ascitic PMN 1,100. Lactulose, albumin |
| Day 3 | Worse: opens eyes to voice, doesn't follow commands, multifocal myoclonus, 5 BMs a day on lactulose. Cr 3.4. Cefepime dose not adjusted. Neurology: "Get an EEG" |
| Day 3, EEG | Generalized periodic discharges with triphasic morphology, 1.5 to 2 Hz, frontal predominance, slow background |
| Day 3, plan | Cefepime stopped (switched to meropenem, renally dosed). Neurology does a levetiracetam/lorazepam trial on EEG (discussed as the debate) |
| Day 5 | Awake, follows commands. Repeat EEG: diffuse theta slowing, no periodic discharges |

**24F with acetaminophen ALF.** Acetaminophen ALF, grade 3 HE on day 2, intubated for airway. Ammonia 180, on CRRT. Question: does she need EEG monitoring, and does she need an antiseizure drug?

## Sections (60 minutes)

| # | Section | Slides | Min |
|---|---|---:|---:|
| 0 | Cover, objectives | 2 | 1 |
| 1 | 61M with cirrhosis, day 3: his EEG, before we know how to read it | 4 | 4 |
| 2 | History: Caton 1875 to Berger 1924 to digital; the liver thread (Adams and Foley 1949-50, Bickford and Butt 1955, Sherlock 1957) | 8 | 7 |
| 3 | Basics: where the signal comes from, 10-20 system, montages, frequencies, normal awake and asleep, artifacts | 12 | 13 |
| 4 | Advanced reading: a reading order, slowing, epileptiform vs benign variants, ICU terminology (ACNS 2021), seizure criteria, cEEG yield, Salzburg | 12 | 13 |
| 5 | Back to our patient, then the liver: triphasic waves, cefepime, HE grading, covert HE, 24F with ALF and seizures, post-LT tacrolimus | 10 | 12 |
| 6 | Where it's heading: quantitative EEG, rapid-response EEG, SCORE-AI, SPaRCNet, wearable and subscalp EEG, BCIs | 6 | 8 |
| 7 | What I'd do, questions | 2 | 2 |

## Beat by beat

### 1. 61M with cirrhosis

| Beat | First on screen | Prompt | Reveal | Figure | Source |
|---|---|---|---|---|---|
| 1.1 | Section page: "61M with cirrhosis, day 3" | | | Gemini watercolor, ward bed | |
| 1.2 | Day 0 labs and meds | What's on your list? | single | Lab table, red for abnormal; meds list includes cefepime 2 g q8h without saying anything about it | |
| 1.3 | Day 3 exam | What's your next step? | Neurology asks for an EEG | Table day 0 vs day 3 | |
| 1.4 | His EEG page | What do you see? | Not answered here. We come back in section 5 | Drawn 18-channel bipolar page | |

### 2. History

| Year | Content | Source |
|---|---|---|
| 1875 | Caton: electrical currents from the exposed cortex of rabbits and monkeys, galvanometer | Caton R. BMJ 1875;2:278 (PMC, free) |
| 1924/1929 | Berger, Jena: first human EEG 6 July 1924, published 1929; alpha and beta named; the telepathy motive | Berger H. Arch Psychiatr Nervenkr 1929;87:527-570. Original figure: Wikimedia Commons, public domain (to fetch) |
| 1934 | Adrian and Matthews confirm the "Berger rhythm" in Cambridge; until then few believed him | Brain 1934;57:355-385 (to verify) |
| 1935 | Gibbs, Davis, Lennox: 3 per second spike-and-wave in petit mal | Arch Neurol Psychiatry 1935;34:1133-1148 |
| 1949-1950 | Adams and Foley, Boston City Hospital: asterixis described; Foley, Watson, Adams: slow high-voltage waves in hepatic coma | Trans Am Neurol Assoc 1949;74:217 (to verify) and 1950;51:161-165 |
| 1955 | Bickford and Butt, Mayo: "triphasic waves" in hepatic coma | J Clin Invest 1955;34:790-799, PMID 14381508 (PMC, free) |
| 1957 | Parsons-Smith, Summerskill, Dawson, Sherlock: EEG grades in liver disease | Lancet 1957;273:867-871, doi 10.1016/s0140-6736(57)90005-3 |
| 1958 | Jasper: the 10-20 electrode system | Electroencephalogr Clin Neurophysiol 1958;10:371-375 (to verify) |
| 1990s to now | Paper and ink pens to digital EEG, video EEG, ICU cEEG | |

### 3. Basics

| Beat | Content | Figure |
|---|---|---|
| 3.1 | What the scalp sees: summed postsynaptic potentials of pyramidal neurons; a spike needs about 6 to 10 cm2 of synchronous cortex to show on the scalp | Drawn pyramidal cell and dipole; Tao 2005 Epilepsia (to verify) |
| 3.2 | 10-20 system: odd left, even right, z midline | Drawn head map |
| 3.3 | Montages: bipolar "double banana" vs referential | Drawn chains |
| 3.4 | Phase reversal: where is the focus? (question, then answer) | Drawn 4-channel chain |
| 3.5 | Frequencies: delta, theta, alpha, beta. Name the band (question, then answer) | Drawn single-channel strips |
| 3.6 | Normal awake: posterior dominant rhythm 8.5 to 13 Hz, blocks with eye opening | Drawn page |
| 3.7 | Drowsy and asleep: vertex waves, spindles, K-complexes | Drawn page |
| 3.8 to 3.11 | Artifacts: "What is this?" eye blink, muscle, ECG, 60 Hz/electrode pop, chewing | Drawn pages |

### 4. Advanced reading

| Beat | Content | Source |
|---|---|---|
| 4.1 | A reading order: background frequency, symmetry, reactivity, state changes, then anything superimposed | Neurology practice |
| 4.2 | Focal vs generalized slowing: structural vs encephalopathy | Drawn pages |
| 4.3 | Spike or not? Benign variants that get overcalled (wicket spikes, small sharp spikes, POSTS) | Drawn; Benbadis (to verify) |
| 4.4 | 3 Hz generalized spike-and-wave | Drawn; ties back to Gibbs 1935 |
| 4.5 | ICU terminology: main term 1 (G, L, BI, UI, Mf), main term 2 (PD, RDA, SW), modifiers, plus | Hirsch 2021 PMID 33475321 |
| 4.6 | Electrographic seizure: epileptiform discharges >2.5 Hz for ≥10 s, or evolution for ≥10 s. Electrographic status: ≥10 min continuous or ≥20% of any 60 min | Hirsch 2021 |
| 4.7 | Ictal-interictal continuum: question slide with three tracings, which is a seizure? | Drawn; Hirsch 2021 |
| 4.8 | Burst suppression: drug, anoxia, or both | Drawn |
| 4.9 | Reactivity and prognosis after cardiac arrest (one slide) | To pick source |
| 4.10 | cEEG: 19% of ICU patients monitored had seizures, 92% only nonconvulsive; first seizure within 24 h in 88%, comatose patients often later | Claassen 2004 PMID 15159460 |
| 4.11 | Salzburg criteria for NCSE and the benzodiazepine trial | Leitinger 2016 PMID 27571157 (to confirm) |
| 4.12 | 2HELPS2B: who needs more than an hour | Struck 2017 (to verify) |

### 5. Back to our patient, then the liver

| Beat | Content | Source |
|---|---|---|
| 5.1 | His EEG again, with the answer: GPDs with triphasic morphology, 1.5 to 2 Hz | |
| 5.2 | What can do this? HE, uremia, sepsis, cefepime, lithium, baclofen, serotonin syndrome, NCSE | Faigle, Sutter, Kaplan 2013 PMID 24084183; Kaplan and Sutter 2015 |
| 5.3 | Cefepime neurotoxicity: 135 cases; triphasic waves 40%, NCSE 25%; 48% overdosed for renal function, 26% toxic at the right dose; 89% improved | Payne Crit Care 2017;21:276 (PMID 29137682, to confirm) |
| 5.4 | What would you do? Stop cefepime; the benzo trial and why it's tricky in HE | Hirsch 2021; Salzburg |
| 5.5 | Day 5 | |
| 5.6 | HE grading, West Haven vs the 1957 EEG grades | Vilstrup 2014 AASLD/EASL PMID 25042402; Parsons-Smith 1957 |
| 5.7 | Covert HE: spectral EEG (mean dominant frequency, theta power) as one of the accepted tests; BIS for grading | Amodio 2008 J Hepatol 49:346 (to verify); Dahaba Gut 2008 (to verify) |
| 5.8 | 24F with acetaminophen ALF: subclinical seizures on EEG and the phenytoin trials | Ellis 2000 Hepatology 32:536 (to verify PMID); Bhatia 2004 J Hepatol 41:89 |
| 5.9 | Post-LT day 10 on tacrolimus, first seizure. What's on the MRI? (PRES) | Bartynski 2008 (to verify) |
| 5.10 | EEG and brain death after the 2023 guideline | Greer Neurology 2023;101:1112 (EEG status to verify) |

### 6. Where it's heading

| Beat | Content | Source |
|---|---|---|
| 6.1 | Quantitative EEG trends in the ICU (spectrogram) | Drawn |
| 6.2 | Rapid-response EEG in 5 minutes, with automated seizure burden | Vespa DECIDE Crit Care Med 2020;48:1249 (PMID 32618687, to confirm) |
| 6.3 | SCORE-AI: 30,493 EEGs to train, accuracy 88.3%, similar to experts | Tveit JAMA Neurol 2023 PMID 37338864 |
| 6.4 | SPaRCNet: ICU patterns at expert level | Jing Neurology 2023 PMID 36878708 |
| 6.5 | Wearable and subscalp EEG, seizure forecasting | To pick source |
| 6.6 | Berger wanted to read thoughts. Speech BCIs (intracortical, not scalp) | Willett Nature 2023; Metzger Nature 2023 (to verify) |

### 7. Close

What I'd do for both patients, then Questions with QR.

## Figures

- EEG pages: drawn for this talk in Python, 18-channel longitudinal bipolar, 10-second pages with 1-second lines and a scale bar, labeled "Illustrative tracing drawn for this talk". No copyrighted EEG images needed.
- Triphasic wave figure from the NEURO deck (slide 18) only if its source can be found.
- Paper screenshots: Caton 1875 BMJ, Berger 1929 figure, Bickford and Butt 1955 JCI, the SCORE-AI and SPaRCNet title blocks. PubMed and journals are blocked from the cloud; I'll fetch through the browser on his Mac when it's open, or ask him for the PDFs.
- Gemini watercolors: cover (1930s ink-writer EEG), section pages, a few spot objects.

## Still unknown / to verify

- Date, venue, audience and length.
- Every "to verify" item above, before it goes on a slide.
