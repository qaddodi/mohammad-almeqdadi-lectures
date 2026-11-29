# Composite figures for the visual edition: the 3D cortex patches with what the scalp records over each,
# and the band strips colored by band for the answer slide. Run after eeg_maps.py.
import os
import numpy as np
from PIL import Image
from eeg_draw import plt, OUT, band, rng, FS

BAND_COL = {"Alpha": "#2E6DB4", "Delta": "#7FA7D8", "Theta": "#4F86C6", "Beta": "#1F3F73"}


def cortex_patch_3d():
    fig = plt.figure(figsize=(12, 6.4), dpi=200)
    r = np.random.default_rng(5)
    for k, (f, area, amp) in enumerate((("brain-patch-2.png", "About 2 cm²", 0.0), ("brain-patch-10.png", "About 10 cm²", 1.0))):
        im = Image.open(os.path.join(OUT, f))
        ax = fig.add_axes([0.01 + 0.5 * k, 0.08, 0.48, 0.62]); ax.imshow(im); ax.axis("off")
        fig.text(0.25 + 0.5 * k, 0.04, area + " of cortex firing together", ha="center", va="center", fontsize=19, fontweight="bold", color="#C00000")
        ta = fig.add_axes([0.06 + 0.5 * k, 0.74, 0.38, 0.17]); ta.axis("off")
        t = np.linspace(0, 2, 800)
        y = 0.05 * np.sin(2 * np.pi * 9 * t + 1) + 0.02 * np.cumsum(r.standard_normal(800)) * 0.06
        y -= y.mean()
        sp = amp * (0.75 * np.exp(-((t - 1.0) ** 2) / (2 * 0.013 ** 2)) - 0.25 * np.exp(-((t - 1.17) ** 2) / (2 * 0.06 ** 2)))
        for s in np.arange(0, 2.01, 0.2):
            ta.axvline(s, color="#C4C4C4" if abs(s - round(s)) < 1e-6 else "#EDEDED", lw=0.8)
        ta.plot(t, y + sp, color="#C00000" if amp else "black", lw=1.8)
        ta.set_xlim(0, 2); ta.set_ylim(-0.45, 0.85)
        fig.text(0.25 + 0.5 * k, 0.955, "A spike on the scalp" if amp else "Nothing on the scalp", ha="center", va="center", fontsize=19, fontweight="bold")
    fig.savefig(os.path.join(OUT, "cortex-patch-3d.png"), facecolor="white"); plt.close(fig)
    print("wrote cortex-patch-3d.png")


def bands_colored():
    """Same strips as bands-strips.png (same seed and order), each drawn in its band's color."""
    r = rng(5)
    fig, axs = plt.subplots(4, 1, figsize=(10, 4.6), dpi=200)
    specs = [(1.5, 2.5, 70), (5.5, 6.5, 45), (9.5, 10.5, 40), (18, 24, 12)]
    names = ["Delta", "Theta", "Alpha", "Beta"]
    order = [2, 0, 3, 1]
    n = 3 * FS
    t = np.arange(n) / FS
    for row, k in enumerate(order):
        lo, hi, amp = specs[k]
        x = amp * band(r, n, lo, hi) + 3 * band(r, n, 1, 30)
        ax = axs[row]
        for s in range(4):
            ax.axvline(s, color="#C8C8C8", lw=0.6)
        ax.plot(t, -x, color=BAND_COL[names[k]], lw=1.2)
        ax.set_ylim(-210, 210); ax.set_xlim(0, 3); ax.axis("off")
    fig.subplots_adjust(left=0.01, right=0.99, top=0.99, bottom=0.01, hspace=0.05)
    fig.savefig(os.path.join(OUT, "bands-strips-hl.png"), facecolor="white"); plt.close(fig)
    print("wrote bands-strips-hl.png")


def spectrogram_howto():
    """How a spectrogram is made: a stretch of EEG, its spectrum, the spectrum turned into one colored column, columns side by side."""
    from matplotlib.colors import LinearSegmentedColormap
    from matplotlib.patches import FancyArrowPatch
    cm = LinearSegmentedColormap.from_list("qeeg", ["#0B1F4B", "#1F5FA8", "#2CA6C9", "#6CC24A", "#F2D43D", "#E8822A", "#C00000"])
    r = rng(91)
    n = 15 * FS
    t = np.arange(n) / FS
    x = 30 * band(r, n, 1, 4) + 22 * band(r, n, 4, 8) + 14 * band(r, n, 8.5, 11) + 6 * band(r, n, 1, 30) + 3 * band(r, n, 12, 25)
    fig = plt.figure(figsize=(13, 4.4), dpi=200)
    # 1: raw
    a1 = fig.add_axes([0.01, 0.3, 0.25, 0.5]); a1.axis("off")
    for s in range(16):
        a1.axvline(s, color="#D9D9D9", lw=0.5)
    a1.plot(t, -x, color="black", lw=0.8); a1.set_xlim(0, 4)
    # 2: spectrum
    f = np.fft.rfftfreq(4 * FS, 1 / FS)
    P = np.zeros_like(f)
    for k in range(0, n - 4 * FS, 2 * FS):
        P += np.abs(np.fft.rfft(x[k:k + 4 * FS] * np.hanning(4 * FS))) ** 2
    keep = (f >= 0.5) & (f <= 20)
    f, P = f[keep], np.convolve(P[keep], np.ones(5) / 5, mode="same")
    P = P / P.max()
    a2 = fig.add_axes([0.33, 0.3, 0.2, 0.5])
    a2.fill_between(f, P, color="#9DB4CA"); a2.plot(f, P, color="#1F4E79", lw=1.6)
    a2.set_xlim(0, 20); a2.set_ylim(0, 1.08); a2.set_yticks([]); a2.set_xticks([0, 5, 10, 15, 20]); a2.tick_params(labelsize=11)
    a2.set_xlabel("Hz", fontsize=12)
    for sp in ("top", "right", "left"):
        a2.spines[sp].set_visible(False)
    # 3: one column
    a3 = fig.add_axes([0.6, 0.15, 0.025, 0.7])
    fig.text(0.615, 0.06, "Color = power", ha="center", va="center", fontsize=12, color="#595959", style="italic")
    a3.imshow(np.log10(P + 0.02)[:, None], aspect="auto", origin="lower", cmap=cm, extent=[0, 1, 0.5, 20]); a3.set_xticks([])
    a3.set_yticks([0, 5, 10, 15, 20]); a3.tick_params(labelsize=11, labelleft=False, labelright=True, left=False, right=True); a3.yaxis.set_label_position("right"); a3.set_ylabel("Hz", fontsize=12)
    # 4: many columns
    cols = []
    for j in range(120):
        drift = 1 + 0.25 * np.sin(j / 9)
        cols.append(np.log10(P * drift * np.exp(0.15 * r.standard_normal(len(P))) + 0.02))
    a4 = fig.add_axes([0.71, 0.15, 0.28, 0.7])
    a4.imshow(np.array(cols).T, aspect="auto", origin="lower", cmap=cm, extent=[0, 1, 0.5, 20]); a4.set_xticks([]); a4.set_yticks([])
    a3.add_patch(plt.Rectangle((0, 0.5), 1, 19.5, fill=False, ec="white", lw=1.5))
    caps = [(0.135, "A few seconds of EEG"), (0.43, "How much of each frequency"), (0.615, "One column"), (0.85, "Column after column: hours")]
    for xx, c in caps:
        fig.text(xx, 0.95, c, ha="center", va="top", fontsize=15, fontweight="bold")
    for x0, x1 in ((0.265, 0.325), (0.54, 0.592), (0.674, 0.706)):
        fig.add_artist(FancyArrowPatch((x0, 0.52), (x1, 0.52), transform=fig.transFigure, arrowstyle="-|>", mutation_scale=22, color="#595959", lw=2))
    fig.savefig(os.path.join(OUT, "spectrogram-howto.png"), facecolor="white"); plt.close(fig)
    print("wrote spectrogram-howto.png")


if __name__ == "__main__":
    cortex_patch_3d(); bands_colored(); spectrogram_howto()
