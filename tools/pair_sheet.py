#!/usr/bin/env python3
"""Make the phone sheet: each question slide on top, its answer underneath.

  python3 tools/pair_sheet.py DECK.pptx DECK.pdf OUT.pdf

One page per question set. Slides belong to one set when they share an X/Y number.
"""
import os, subprocess, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw, ImageFont
from pptx import Presentation
from check_deck import pages

deck, pdf, out = sys.argv[1:4]
rows, sets = pages(Presentation(deck))
W, PAD, HEAD = 1000, 24, 54
try:
    font = ImageFont.truetype("DejaVuSans.ttf", 24)
except OSError:
    font = ImageFont.load_default()
with tempfile.TemporaryDirectory() as d:
    subprocess.run(["pdftoppm", "-scale-to-x", str(W), "-scale-to-y", "-1", "-jpeg", pdf, d + "/p"], check=True)
    img = {int(f.split("-")[-1][:-4]): os.path.join(d, f) for f in os.listdir(d)}
    if len(img) != len(rows):
        sys.exit(f"The PDF has {len(img)} pages and the deck has {len(rows)}. Render the PDF again first.")
    sheets = []
    for n, ps in sets:
        if n is None or len(ps) < 2:
            continue
        ims = [Image.open(img[p]).convert("RGB") for p in ps]
        h = ims[0].height
        sheet = Image.new("RGB", (W + 2 * PAD, HEAD + len(ims) * (h + PAD)), "#D9D9D9")
        ImageDraw.Draw(sheet).text((PAD, 14), f"Slide {n}, PDF pages {ps[0]} to {ps[-1]}", fill="black", font=font)
        for k, im in enumerate(ims):
            sheet.paste(im, (PAD, HEAD + k * (h + PAD)))
        sheets.append(sheet)
if not sheets:
    sys.exit("No question sets found: no two slides in a row share an X/Y number.")
sheets[0].save(out, save_all=True, append_images=sheets[1:], resolution=110, quality=80)
print(f"{len(sheets)} question sets, {out}")
