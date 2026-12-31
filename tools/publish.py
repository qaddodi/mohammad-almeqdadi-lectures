#!/usr/bin/env python3
"""Put a finished draft behind the QR code. Run it only after Mohammad says "publish".

  python3 tools/publish.py DRAFT.pptx DRAFT.pdf lectures/<slug> --as "Title.pptx" --pdf-as slides.pdf --minutes 50

Stops if a picture shows a patient identifier, then runs check_deck.py and stops if anything needs fixing. --accept "reason" records
a problem he has seen and is fine with. The old version stays in the repository history.
Then commit and get it to main (AUTHOR_GUIDE.md step 10).
"""
import argparse, os, shutil, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from check_deck import check, show
from picture_ids import scan

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("pptx"); ap.add_argument("pdf"); ap.add_argument("folder")
ap.add_argument("--as", dest="name", required=True, help="published .pptx name")
ap.add_argument("--pdf-as", required=True, help="published PDF name, the one the QR code opens")
ap.add_argument("--minutes", type=float, required=True)
ap.add_argument("--accept", help="what he accepted, in his words")
a = ap.parse_args()
for name in (a.name, a.pdf_as):
    if not os.path.exists(os.path.join(a.folder, name)):
        print(f"Note: {name} is new in {a.folder}. If the QR code is already printed, the PDF name must not change.")
if not shutil.which("tesseract"):
    sys.exit("Not published. Install tesseract-ocr first, so the pictures can be checked for patient identifiers.")
found, unread = scan(a.pptx)
if found:
    for slides, kinds in found:
        print(f"{', '.join(slides)}: a picture shows a {' and a '.join(kinds)}")
    if not a.accept:
        sys.exit("\nNot published. Black out the label in the picture itself (a crop made in PowerPoint keeps the hidden part "
                 "in the file), or pass --accept with what he said, for example that the patient is invented.")
if unread:
    print(f"Look at these pictures by eye: {', '.join(unread)}")
info, fix, look = check(a.pptx, a.pdf, a.minutes, pubmed=True)
out = list(info)
show("FIX", fix, out)
print("\n".join(out))
if fix and not a.accept:
    sys.exit("\nNot published. Fix these, or pass --accept with what he said about them.")
os.makedirs(a.folder, exist_ok=True)
shutil.copyfile(a.pptx, os.path.join(a.folder, a.name))
shutil.copyfile(a.pdf, os.path.join(a.folder, a.pdf_as))
print(f"\nCopied to {a.folder}." + (f" Accepted: {a.accept}" if a.accept else "") + " Commit it to finish.")
