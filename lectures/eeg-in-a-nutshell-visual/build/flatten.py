# Gemini spot pictures sit on cream paper; on a white slide that paper shows as a box. Divide each picture by its
# paper colour (sampled in the corners) so the paper becomes white and the painting keeps its colours.
# usage: python3 flatten.py   (writes <name>-w.jpg next to each source)
import os
import numpy as np
from PIL import Image

IMG = os.path.join(os.path.dirname(os.path.abspath(__file__)), "img")
FILES = ["caton-1875-bench.jpg", "icu-bed.jpg", "inkwriter-1935.jpg", "rapid-eeg-headband.jpg", "behind-ear-eeg.jpg", "berger-1924-lab.jpg"]

for f in FILES:
    a = np.asarray(Image.open(os.path.join(IMG, f)).convert("RGB")).astype(float)
    h, w = a.shape[:2]; k = max(20, min(h, w) // 25)
    corners = np.concatenate([a[:k, :k].reshape(-1, 3), a[:k, -k:].reshape(-1, 3), a[-k:, :k].reshape(-1, 3), a[-k:, -k:].reshape(-1, 3)])
    paper = np.median(corners, 0)
    out = np.clip(a / paper * 255.0, 0, 255)
    Image.fromarray(out.astype(np.uint8)).save(os.path.join(IMG, f.replace(".jpg", "-w.jpg")), quality=92)
    print(f, "paper", paper.round())
