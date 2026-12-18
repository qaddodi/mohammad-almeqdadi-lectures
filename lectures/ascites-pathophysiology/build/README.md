# How Ascites Forms

Run from this directory with Node, Python 3 and LibreOffice installed. Install Georgia and Calibri for the closest match to PowerPoint.

```sh
npm install --no-save --package-lock=false pptxgenjs@3.12.0
node build.js "../How Ascites Forms.pptx"
python3 fixppr.py "../How Ascites Forms.pptx"
python3 pack.py "../How Ascites Forms.pptx"
soffice --headless --convert-to pdf --outdir .. "../How Ascites Forms.pptx"
```

The script uses the ALF lecture helpers. The images, widths and theme settings are local. The optional packaging step removes duplicate media while retaining editable charts, tables and notes. Rebuild both files together. Changing the PDF path requires a new QR code.

[PDF encoded on the cover](https://raw.githubusercontent.com/qaddodi/mohammad-almeqdadi-lectures/main/lectures/ascites-pathophysiology/How%20Ascites%20Forms.pdf)

## Figures and sources

See the [lecture plan](../LECTURE_PLAN.md) for the original scans, guideline links and article records. All clinical case values are fictional. The simulator panels show separate examples.

| Files in img | Source |
|---|---|
| cover, logo, liver | ALF and ACLF in the ICU watercolor, Cirrhosis presentation July 2025 logo and Liver Transplantation Basics illustration |
| head, front, aph | Hippocrates, Aphorisms VI.27, printed page 131 |
| letter, canon | Mirzaei and Karimi, Hepatitis Monthly, 2018, first page |
| guys, starling | Starling, Journal of Physiology, 1896, page 312 |
| attire | China et al., NEJM, 2021, title and authors |
| free, wedge | M. Almeqdadi, simulator notes on HVPG, page 2 |
| disse, abdomen, fluid, pores | M. Almeqdadi, simulator notes on ascites, pages 1, 3 and 9 |
| tips | M. Almeqdadi, simulator notes on TIPS, page 1 |
| lobule, gut | Cirrhosis presentation, lobule and portal anatomy |
| arch, nephron, duct, avp | Hyponatremia in Liver Transplantation. Collecting duct from Knepper et al. [PMID: 25830425]. Hyponatremia diagram from Rondon-Berrios and Velez [PMID: 35487602]. |
| qr-slides | Navy QR, error correction H, raw main PDF link |

## Papers shown as data instead of journal scans

These slides use editable comparisons or study data. Full publisher pages were unavailable for the following planned crops.

| Slide | Paper | DOI |
|---|---|---|
| 3 and 12 | Fine, Avicenna and fluid separation, discussed in the notes on 12 | [10.1159/000446858](https://doi.org/10.1159/000446858) |
| 5 | Levy | [10.1152/ajprenal.1977.233.6.F572](https://doi.org/10.1152/ajprenal.1977.233.6.F572) |
| 6 | Schrier et al. | [10.1002/hep.1840080532](https://doi.org/10.1002/hep.1840080532) |
| 10 | Colle et al. | [10.1097/00042737-200103000-00006](https://doi.org/10.1097/00042737-200103000-00006) |
| 14 | Sourianarayanane et al. | [10.1016/j.clinre.2012.10.006](https://doi.org/10.1016/j.clinre.2012.10.006) |
| 19 | Cirera et al. | [10.1016/S0168-8278(00)00013-1](https://doi.org/10.1016/S0168-8278%2800%2900013-1) |
| 23 | Ginès et al. | [10.1016/0016-5085(88)90691-9](https://doi.org/10.1016/0016-5085%2888%2990691-9) |
| 29 | Bureau et al. | [10.1053/j.gastro.2016.09.016](https://doi.org/10.1053/j.gastro.2016.09.016) |

