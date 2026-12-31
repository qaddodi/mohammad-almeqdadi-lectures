# Draws the illustrative EEG pages and diagrams for "EEG in a Nutshell".
# Every tracing is simulated: scalp potentials are built at each 10-20 electrode from a few
# spatially smooth sources, then shown as a longitudinal bipolar montage, negative up,
# 10 s per page with 1-s lines, the way an EEG reader sees it. No patient data.
# usage: python3 eeg_draw.py            (writes PNGs to img/)
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager
import matplotlib.patheffects as pe
from matplotlib.patches import Circle, Polygon, FancyBboxPatch, Rectangle
import os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "img")
os.makedirs(OUT, exist_ok=True)
for f in font_manager.findSystemFonts():
    if "Carlito" in f:
        font_manager.fontManager.addfont(f)
plt.rcParams["font.family"] = "Carlito"

FS = 256
NAVY = "#1F4E79"; RED = "#C00000"; GREY = "#595959"

E = {  # top view, nose up, unit head radius ~1
    "Fp1": (-0.31, 0.95), "Fp2": (0.31, 0.95), "F7": (-0.81, 0.59), "F3": (-0.42, 0.52), "Fz": (0, 0.5),
    "F4": (0.42, 0.52), "F8": (0.81, 0.59), "T7": (-1.0, 0.0), "C3": (-0.5, 0.0), "Cz": (0, 0), "C4": (0.5, 0.0),
    "T8": (1.0, 0.0), "P7": (-0.81, -0.59), "P3": (-0.42, -0.52), "Pz": (0, -0.5), "P4": (0.42, -0.52),
    "P8": (0.81, -0.59), "O1": (-0.31, -0.95), "O2": (0.31, -0.95),
}
NAMES = list(E)
XY = np.array([E[n] for n in NAMES])
BANANA = [("Fp1", "F7"), ("F7", "T7"), ("T7", "P7"), ("P7", "O1"),
          ("Fp1", "F3"), ("F3", "C3"), ("C3", "P3"), ("P3", "O1"),
          ("Fz", "Cz"), ("Cz", "Pz"),
          ("Fp2", "F4"), ("F4", "C4"), ("C4", "P4"), ("P4", "O2"),
          ("Fp2", "F8"), ("F8", "T8"), ("T8", "P8"), ("P8", "O2")]
GROUPS = [4, 4, 2, 4, 4]  # chains, for the small gaps between them


def rng(seed):
    return np.random.default_rng(seed)


def band(r, n, lo, hi):
    """Band-limited noise, unit RMS."""
    X = np.fft.rfft(r.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / FS)
    X[(f < lo) | (f > hi)] = 0
    x = np.fft.irfft(X, n)
    return x / (x.std() + 1e-12)


def field(center, sigma):
    d2 = ((XY - np.array(center)) ** 2).sum(1)
    return np.exp(-d2 / (2 * sigma ** 2))


class Page:
    def __init__(self, dur=10.0, seed=1):
        self.n = int(dur * FS)
        self.t = np.arange(self.n) / FS
        self.V = np.zeros((len(NAMES), self.n))
        self.r = rng(seed)
        self.ekg = None

    # ---- background
    def background(self, alpha=0.0, theta=0.0, delta=0.0, beta=4.0, alpha_hz=(9.5, 10.5), nsrc=14, mask=None):
        r = self.r
        for _ in range(nsrc):  # broadband smooth sources everywhere
            c = r.uniform(-0.9, 0.9, 2)
            g = field(c, 0.55)
            sig = beta * band(r, self.n, 14, 25) + theta * band(r, self.n, 4, 7.5) + delta * band(r, self.n, 0.8, 3.5)
            self.V += np.outer(g, sig) / np.sqrt(nsrc / 4)
        if alpha:
            for cx in (-0.32, 0.32):
                g = field((cx, -0.95), 0.55)
                env = 0.75 + 0.25 * np.sin(2 * np.pi * self.t / r.uniform(1.5, 2.5) + r.uniform(0, 6))
                self.V += np.outer(g, alpha * env * band(r, self.n, *alpha_hz) * 1.3)
        if mask is not None:
            self.V *= mask[None, :]
        return self

    def add(self, t0, wave, center, sigma, amp, lag=None):
        """wave(tt) in seconds from t0, unit peak; lag: seconds per unit of y (anterior first if positive)."""
        g = field(center, sigma)
        for i in range(len(NAMES)):
            if g[i] < 1e-3:
                continue
            d = 0 if lag is None else lag * (E[NAMES[i]][1] * -1 + 1)  # 0 at front, grows to the back
            tt = self.t - t0 - d
            self.V[i] += amp * g[i] * wave(tt)
        return self

    def add_at(self, name, sig):
        self.V[NAMES.index(name)] += sig
        return self


def gauss(tt, mu, sd):
    return np.exp(-((tt - mu) ** 2) / (2 * sd ** 2))


# surface-negative waveforms (negative values = negative at the electrode; drawn up)
spike = lambda tt: -(gauss(tt, 0.0, 0.012) * 1.0) + 0.25 * gauss(tt, 0.04, 0.02) - 0.45 * gauss(tt, 0.16, 0.06)
# temporal spike for the 10 s page: about 70 ms, then a rounded after-going slow wave of about 250 ms
spike_t = lambda tt: -gauss(tt, 0.0, 0.019) + 0.18 * gauss(tt, 0.05, 0.022) - 0.5 * gauss(tt, 0.2, 0.065)
sharp = lambda tt: -gauss(tt, 0.0, 0.03) + 0.2 * gauss(tt, 0.08, 0.03) - 0.3 * gauss(tt, 0.22, 0.07)
triphasic = lambda tt: -0.35 * gauss(tt, -0.035, 0.018) + 1.0 * gauss(tt, 0.03, 0.03) - 0.55 * gauss(tt, 0.17, 0.065)
vertex = lambda tt: -gauss(tt, 0, 0.05) + 0.35 * gauss(tt, 0.13, 0.05)
blink = lambda tt: gauss(tt, 0, 0.11)  # cornea positive: Fp goes positive


PAGES = {}  # fname -> Page, so eeg_maps.py can draw the scalp field of the same simulated signal
CHAIN_NAMES = ["Left temporal", "Left parasagittal", "Midline", "Right parasagittal", "Right temporal"]


def plot_page(pg, fname, channels=BANANA, w=10.5, h=5.75, ekg=False, gain=1.0, spacing=100, sec_lines=True,
              scalebar=True, labels=True, xlim=None, lw=0.65, mark=None, highlight=None, hl=None, hl_name=None, extra=None, strip=None, label_fs=12.5):
    """hl: [(t0, t1, channel indices or "all", colour, name)]; names go in a strip above the page; writes a second copy, name-hl.png, with those marked."""
    PAGES[fname] = pg
    if fname in WIDE and w == 10.5:
        w = 12.6  # pages with nothing beside them on the slide get the full width
    chans = list(channels)
    rows = len(chans) + (1 if ekg else 0)
    fig = plt.figure(figsize=(w, h), dpi=200)
    chains = labels and channels is BANANA
    lx = ((0.165 if chains else 0.09) * 10.5 / w) if labels else 0.01
    ax = fig.add_axes([lx, 0.06 if scalebar else 0.01, 0.985 - lx if labels else 0.98, 0.93 if scalebar else 0.98])
    # gaps between chains
    offs, y, k, gi = [], 0, 0, 0
    sizes = GROUPS if channels is BANANA else [len(chans)]
    for gsize in sizes:
        for _ in range(gsize):
            offs.append(y); y -= spacing; k += 1
        y -= spacing * 0.45
    if ekg:
        offs.append(y); y -= spacing
    t = pg.t
    sigs = []
    if sec_lines:
        for s in np.arange(0, t[-1] + 1e-6, 0.2):  # EEG paper: faint 200 ms lines, darker each second
            whole = abs(s - round(s)) < 1e-6
            ax.vlines(s, offs[-1] - spacing * (1.0 if ekg else 0.8), offs[0] + spacing * 0.8, color="#C4C4C4" if whole else "#EDEDED", lw=0.7 if whole else 0.45, zorder=0)
    for i, (a, b) in enumerate(chans):
        sig = pg.V[NAMES.index(a)] - (pg.V[NAMES.index(b)] if b else 0)
        col = "black"
        if highlight and i in highlight:
            col = highlight[i]
        sigs.append(offs[i] - sig * gain)
        ax.plot(t, offs[i] - sig * gain, color=col, lw=lw, solid_joinstyle="round")
        if labels:
            ax.text(-0.012, offs[i], f"{a}-{b}" if b else a, transform=ax.get_yaxis_transform(), ha="right", va="center", fontsize=label_fs, color="black")
    if ekg == "blank":
        sigs.append(offs[-1] + 0 * t)
    elif ekg:
        sigs.append(offs[-1] + pg.ekg * gain)
        ax.plot(t, offs[-1] + pg.ekg * gain, color="black", lw=lw)
        if labels:
            ax.text(-0.012, offs[-1], "EKG", transform=ax.get_yaxis_transform(), ha="right", va="center", fontsize=label_fs)
    if mark:
        for m in mark:
            m(ax, offs)
    ax.set_xlim(xlim or (0, t[-1]))
    ax.set_ylim(offs[-1] - spacing * (1.9 if scalebar else 0.9), offs[0] + spacing * (1.75 if (hl or strip) else 0.9))
    ax.axis("off")
    if scalebar:
        x0 = (xlim or (0, t[-1]))[1] - 1.05
        yb = offs[-1] - spacing * 1.75
        bar = 100 / gain if gain != 1 else 100
        ax.plot([x0, x0 + 1], [yb, yb], color="black", lw=1.2, clip_on=False)
        ax.plot([x0, x0], [yb, yb + 100], color="black", lw=1.2, clip_on=False)
        ax.text(x0 + 0.5, yb - spacing * 0.08, "1 s", ha="center", va="top", fontsize=10)
        ax.text(x0 - 0.06, yb + 50, f"{int(round(bar))} µV", ha="right", va="center", fontsize=10)
    if chains:
        k = 0
        for gi, gsize in enumerate(GROUPS):
            top, bot = offs[k] + spacing * 0.35, offs[k + gsize - 1] - spacing * 0.35
            xb = -0.08 * 10.5 / (w * (0.985 - lx))
            ax.plot([xb + 0.006, xb, xb, xb + 0.006], [top, top, bot, bot], transform=ax.get_yaxis_transform(), color="#A6A6A6", lw=0.9, clip_on=False)
            ax.text(xb - 0.008, (top + bot) / 2, CHAIN_NAMES[gi].replace(" ", "\n") if gsize > 2 else CHAIN_NAMES[gi], transform=ax.get_yaxis_transform(),
                    ha="right", va="center", fontsize=11, color="#595959", linespacing=0.95, clip_on=False)
            k += gsize
    if scalebar and labels:
        ax.text(0.0, offs[-1] - spacing * 1.75, ("Longitudinal bipolar   " if channels is BANANA else "") + f"LFF 1 Hz   HFF 70 Hz   Notch off   {int(round(t[-1]))} s page" if t[-1] > 9 else "",
                ha="left", va="center", fontsize=10.5, color="#7F7F7F")
    if not hl_name:
        fig.savefig(os.path.join(OUT, fname), dpi=200, facecolor="white")
    if hl or extra:
        firsts = np.cumsum([0] + list(sizes))[:-1] if hl else []
        mark_findings(ax, t, offs, sigs, hl or [], spacing, lw, firsts)
        for f in extra or []:
            f(ax, t, offs, sigs, spacing)
        fig.savefig(os.path.join(OUT, hl_name or fname.replace(".png", "-hl.png")), dpi=200, facecolor="white")
    plt.close(fig)
    print("wrote", fname, "+ -hl" if hl else "")


WIDE = {"art-ecg-q.png", "art-ecg.png", "art-percussion.png", "eeg-wicket.png", "eeg-burst-suppression.png"}


def mark_findings(ax, t, offs, sigs, hl, spacing, lw, firsts=()):
    """Shade the finding and draw its traces in colour (for the answer slide only)."""
    for t0, t1, chs, col, *lab in hl:
        chs = list(range(len(sigs))) if chs == "all" else list(chs)
        top = max(offs[i] for i in chs) + spacing * 0.62
        bot = min(offs[i] for i in chs) - spacing * 0.62
        if lab and lab[0]:  # the name sits in the gap right above its own chain, next to its box
            lx = lab[1] if len(lab) > 1 and lab[1] is not None else (t0 + t1) / 2
            g = max([f for f in firsts if f <= min(chs)] or [0])
            ly = max(top, offs[g] + spacing * 0.62) if min(chs) < len(offs) else top
            ax.text(lx, ly + spacing * 0.1, lab[0], ha="center", va="bottom", fontsize=15, fontweight="bold", color=col, zorder=6,
                    path_effects=[pe.withStroke(linewidth=4, foreground="white")])
        ax.add_patch(FancyBboxPatch((t0, bot), t1 - t0, top - bot, boxstyle="round,pad=0,rounding_size=0.08",
                                    mutation_aspect=spacing * 2.2, facecolor=col, alpha=0.11, edgecolor="none", zorder=0.5))
        ax.add_patch(FancyBboxPatch((t0, bot), t1 - t0, top - bot, boxstyle="round,pad=0,rounding_size=0.08",
                                    mutation_aspect=spacing * 2.2, facecolor="none", edgecolor=col, lw=1.5, alpha=0.9, zorder=3))
        w = (t >= t0) & (t <= t1)
        for i in chs:
            ax.plot(t[w], sigs[i][w], color=col, lw=lw * 1.7, solid_joinstyle="round", zorder=2)


# ------------------------------------------------------------------ pages
def day3_page(seed=12):
    """GPDs with triphasic morphology, 1.5-2 Hz, frontal maximum, anterior-posterior lag, slow background."""
    p = Page(seed=seed).background(theta=12, delta=14, beta=2)
    r = p.r
    t0 = 0.35; ts = []
    while t0 < 9.9:
        p.add(t0, triphasic, (0, 0.75), 0.95, r.uniform(130, 165), lag=0.06)
        ts.append(t0)
        t0 += 1 / r.uniform(1.6, 1.9)
    return p, ts


def case_day3(seed=12):
    p, ts = day3_page(seed)
    plot_page(p, "eeg-61m-day3.png", hl=[(ts[3] - 0.12, ts[5] + 0.38, "all", "#C00000", "GPDs with triphasic morphology")])
    return p


def day5_page(seed=13):
    return Page(seed=seed).background(theta=16, delta=7, beta=3, alpha=6, alpha_hz=(7.0, 8.0))


def case_day5(seed=13):
    plot_page(day5_page(seed), "eeg-61m-day5.png")


def normal_awake(seed=2):
    p = Page(seed=seed)
    mask = np.ones(p.n)
    p.background(beta=4, theta=3, delta=3)
    # alpha with eyes closed (0 to 5.6 s), blocked after eye opening
    a = np.ones(p.n); a[p.t > 5.6] = 0.12
    a = np.convolve(a, np.ones(40) / 40, mode="same")
    env = 0.7 + 0.3 * np.sin(2 * np.pi * p.t / 1.7)  # one waxing and waning envelope for both sides: symmetric
    alpha = band(p.r, p.n, 9.4, 10.6)
    for cx in (-0.32, 0.32):
        g = field((cx, -0.98), 0.36)
        p.V += np.outer(g, 55 * a * env * (0.85 * alpha + 0.15 * band(p.r, p.n, 9.4, 10.6)))
    # eye opening: eyes come down, the positive cornea moves away from Fp1/Fp2, so Fp goes relatively negative (up); later a blink (down)
    p.add(5.5, lambda tt: 1 / (1 + np.exp(-tt / 0.05)) * np.exp(-np.clip(tt, 0, None) / 1.2), (0, 1.15), 0.32, -160)
    p.add(8.3, blink, (0, 1.15), 0.32, 130)
    plot_page(p, "eeg-normal-awake.png", hl=[(0.05, 5.2, [3], "#1B7F8E", "Posterior alpha, eyes closed"), (0.05, 5.2, [7], "#1B7F8E"), (0.05, 5.2, [13], "#1B7F8E"), (0.05, 5.2, [17], "#1B7F8E"), (5.35, 6.5, [0, 4, 10, 14], "#D9730D", "Eyes open"), (8.15, 8.85, [0, 4, 10, 14], "#D9730D", "Blink")])


def sleep_n2(seed=3):
    p = Page(seed=seed).background(theta=10, delta=8, beta=2)
    p.add(1.3, vertex, (0, 0.0), 0.33, 210)
    p.add(4.6, lambda tt: -gauss(tt, 0, 0.09) * 1.0 + 0.8 * gauss(tt, 0.38, 0.17), (0, 0.1), 0.42, 260)  # K complex
    p.add(5.3, lambda tt: np.sin(2 * np.pi * 13 * tt) * gauss(tt, 0.45, 0.22), (0, 0.0), 0.36, 70)  # spindle after K
    p.add(7.6, lambda tt: np.sin(2 * np.pi * 13.5 * tt) * gauss(tt, 0.5, 0.25), (0, 0.0), 0.36, 75)
    p.add(2.6, lambda tt: np.sin(2 * np.pi * 12.5 * tt) * gauss(tt, 0.4, 0.2), (0, 0.0), 0.36, 60)
    plot_page(p, "eeg-sleep-n2.png", hl=[(1.1, 1.6, [5, 6, 8, 9, 11, 12], "#1B7F8E", "Vertex wave"), (2.55, 3.45, [5, 6, 8, 9, 11, 12], "#1B7F8E", "Spindle"), (4.4, 5.25, [4, 5, 6, 8, 9, 10, 11, 12], "#1B7F8E", "K-complex"), (5.4, 6.25, [5, 6, 8, 9, 11, 12], "#1B7F8E", "Spindle"), (7.6, 8.6, [5, 6, 8, 9, 11, 12], "#1B7F8E", "Spindle")])


def bands_strips():
    r = rng(5)
    fig, axs = plt.subplots(4, 1, figsize=(10, 4.6), dpi=200)
    specs = [(1.5, 2.5, 70), (5.5, 6.5, 45), (9.5, 10.5, 40), (18, 24, 12)]
    order = [2, 0, 3, 1]  # shown shuffled: alpha, delta, beta, theta
    n = 3 * FS
    t = np.arange(n) / FS
    for row, k in enumerate(order):
        lo, hi, amp = specs[k]
        x = amp * band(r, n, lo, hi) + 3 * band(r, n, 1, 30)
        ax = axs[row]
        for s in range(4):
            ax.axvline(s, color="#C8C8C8", lw=0.6)
        ax.plot(t, -x, color="black", lw=0.8)
        ax.set_ylim(-210, 210); ax.set_xlim(0, 3); ax.axis("off")
    fig.subplots_adjust(left=0.01, right=0.99, top=0.99, bottom=0.01, hspace=0.05)
    fig.savefig(os.path.join(OUT, "bands-strips.png"), facecolor="white"); plt.close(fig)
    print("wrote bands-strips.png  (rows: alpha, delta, beta, theta)")


def art_blink(seed=21):
    p = Page(seed=seed).background(alpha=10, beta=5, theta=3, delta=3)
    for t0 in (1.2, 3.9, 4.5, 7.8):
        p.add(t0, blink, (0, 1.15), 0.33, 170)
    plot_page(p, "art-blink.png", hl=[(0.85, 1.6, [0, 4, 10, 14], "#D9730D", "Blink"), (3.55, 4.9, [0, 4, 10, 14], "#D9730D", "Two blinks"), (7.45, 8.2, [0, 4, 10, 14], "#D9730D", "Blink")])


def art_muscle(seed=22):
    p = Page(seed=seed).background(alpha=12, beta=4, theta=3, delta=3)
    env = np.zeros(p.n)
    for c in np.arange(4.3, 9.6, 0.62):  # chewing: rhythmic bursts
        env += gauss(p.t, c, 0.09)
    env += 0.9 * ((p.t > 0.6) & (p.t < 2.4)) * 1.0  # a clench
    env = np.convolve(env, np.ones(10) / 10, mode="same")
    for name, s in (("F7", 1.0), ("T7", 1.0), ("F8", 1.0), ("T8", 0.9), ("Fp1", 0.4), ("Fp2", 0.4), ("P7", 0.35), ("P8", 0.35)):
        p.add_at(name, 32 * s * env * band(p.r, p.n, 30, 90))
    plot_page(p, "art-muscle.png", hl=[(0.45, 2.55, [0, 1, 2, 14, 15, 16], "#D9730D", "Jaw clench"), (3.95, 9.95, [0, 1, 2, 14, 15, 16], "#D9730D", "Chewing")])


def art_ecg(seed=23):
    p = Page(seed=seed).background(alpha=14, beta=4, theta=4, delta=3)
    qrs = lambda tt: -0.25 * gauss(tt, -0.03, 0.008) + 1.0 * gauss(tt, 0, 0.011) - 0.4 * gauss(tt, 0.03, 0.01) + 0.25 * gauss(tt, 0.25, 0.05)
    ek = np.zeros(p.n); beats = np.arange(0.4, 10, 0.86)
    for b in beats:
        ek += qrs(p.t - b)
    p.ekg = -90 * ek
    for i, n in enumerate(NAMES):  # field across the head, left and back more
        x, y = E[n]
        p.V[i] += (-48 * x - 20 * y) * ek
    plot_page(p, "art-ecg-q.png", ekg="blank", h=5.9, strip=True)  # question: the EKG row is kept empty, so nothing moves
    plot_page(p, "art-ecg.png", ekg=True, h=5.9, hl=[(b - 0.07, b + 0.07, "all", "#D9730D", "Every box: a QRS" if k == 0 else "", b + 0.75 if k == 0 else None) for k, b in enumerate(beats)])


def art_60hz_pop(seed=24):
    p = Page(seed=seed).background(alpha=12, beta=4, theta=4, delta=3)
    p.add_at("T8", 26 * np.sin(2 * np.pi * 60 * p.t))
    pop = np.zeros(p.n)
    for t0 in (2.2, 6.9):
        tt = p.t - t0
        pop += np.where(tt >= 0, np.exp(-tt / 0.18), 0) * (1 - np.exp(-np.clip(tt, 0, None) / 0.004))
    p.add_at("P3", -170 * pop)
    plot_page(p, "art-60hz-pop.png", hl=[(0.05, 9.95, [15, 16], "#D9730D", "60 Hz: bad electrode at T8"), (2.1, 2.9, [6, 7], "#C00000", "Pop at P3"), (6.8, 7.6, [6, 7], "#C00000", "Pop at P3")])


def focal_slowing(seed=31):
    p = Page(seed=seed).background(alpha=12, beta=4, theta=4, delta=3)
    g = field((-0.95, 0.15), 0.38)
    p.V += np.outer(g, 42 * band(p.r, p.n, 0.8, 2.8))
    # fast activity lost on the left temporal side
    plot_page(p, "eeg-focal-slowing.png", hl=[(0.05, 9.95, [0, 1, 2], "#C00000", "Polymorphic delta, left temporal")])


def generalized_slowing(seed=32):
    p = Page(seed=seed).background(theta=20, delta=14, beta=2)
    def note(ax, t, offs, sigs, spacing):
        ax.text(5.0, offs[0] + spacing * 1.3, "Theta and delta everywhere, no posterior rhythm", ha="center", va="center",
                fontsize=15, fontweight="bold", color=RED)
    plot_page(p, "eeg-generalized-slowing.png", strip=True, extra=[note])


def spike_left_temporal(seed=33):
    p = Page(seed=seed).background(alpha=11, beta=4, theta=4, delta=3)
    for t0 in (1.7, 5.25, 8.4):
        p.add(t0, spike_t, (-0.86, 0.45), 0.33, 125)
    plot_page(p, "eeg-spike-left-temporal.png", hl=[(t0 - 0.15, t0 + 0.4, [0, 1, 2], "#C00000", "Spike") for t0 in (1.7, 5.25, 8.4)])
    # zoom: left temporal chain only, 2 s around the second spike
    q = Page(dur=2.0, seed=seed + 100).background(alpha=8, beta=3, theta=3, delta=2)
    q.add(1.0, spike_t, (-0.86, 0.45), 0.33, 125)
    plot_page(q, "chain-phase-reversal.png", channels=[("Fp1", "F7"), ("F7", "T7"), ("T7", "P7"), ("P7", "O1")],
              w=8, h=4.4, spacing=170, lw=1.3, hl=[(0.9, 1.25, [0, 1], "#C00000", "Phase reversal at F7")])


def spike_wave_3hz(seed=34):
    p = Page(seed=seed).background(alpha=10, beta=4, theta=4, delta=3)
    r = p.r
    t0 = 2.6
    while t0 < 7.4:
        sw = lambda tt: -0.9 * gauss(tt, 0, 0.014) + 0.35 * gauss(tt, 0.045, 0.025) - 1.0 * gauss(tt, 0.19, 0.06)
        p.add(t0, sw, (0, 0.7), 0.75, 330 * (1 - 0.2 * abs(t0 - 5) / 2.5))
        t0 += 1 / 3.1 + r.uniform(-0.005, 0.01) * (t0 - 2.6)
    plot_page(p, "eeg-3hz-spike-wave.png", hl=[(2.45, 7.6, "all", "#C00000", "3 Hz spike-and-wave")])


def wicket(seed=35):
    p = Page(seed=seed).background(alpha=4, theta=8, delta=5, beta=4)
    for t0, dur, ctr in ((1.0, 1.3, (-0.95, 0.15)), (4.4, 1.1, (0.95, 0.15)), (7.3, 1.4, (-0.95, 0.15))):
        f = 7.5
        def w(tt, dur=dur, f=f):
            inside = (tt >= 0) & (tt <= dur)
            s = np.sin(2 * np.pi * f * tt)
            arc = -np.sign(s) * np.abs(s) ** 0.45  # sharp negative tops, rounded troughs
            arc = np.where(s > 0, -np.abs(s) ** 0.4, 0.55 * np.abs(s) ** 1.4)
            return np.where(inside, arc * np.sin(np.pi * np.clip(tt / dur, 0, 1)), 0)
        p.add(t0, w, ctr, 0.33, 85)
    plot_page(p, "eeg-wicket.png", hl=[(0.9, 2.4, [0, 1, 2], "#1B7F8E", "Wicket spikes"), (4.3, 5.6, [14, 15, 16], "#1B7F8E", "Wicket spikes"), (7.2, 8.8, [0, 1, 2], "#1B7F8E", "Wicket spikes")])


def lpds(seed=41):
    p = Page(seed=seed).background(theta=10, delta=10, beta=3)
    t0 = 0.4
    while t0 < 9.8:
        p.add(t0, sharp, (0.85, 0.1), 0.42, p.r.uniform(100, 125))
        t0 += 1 / p.r.uniform(0.95, 1.15)
    plot_page(p, "eeg-lpds.png")


def seizure(seed=42):
    p = seizure_page(seed)
    plot_page(p, "eeg-seizure.png", hl=[(3.9, 8.0, [1, 2], "#C00000", "Starts, left temporal"),
                                        (8.1, 17.4, [0, 1, 2, 3, 4, 5, 6, 7], "#C00000", "Builds up, slows and spreads"),
                                        (17.5, 19.95, [1, 2, 3], "#C00000", "Stops, then slow", 18.25)])


def evolving_seizure(p, center, onset, end, f0, f1, amp, sigma0=0.22, sigma1=0.42):
    """A focal seizure drawn the way it looks on paper: low rhythmic theta at the onset site that gets bigger,
    sharper and slower (f0 -> f1 Hz), recruits neighbouring electrodes with a small delay, stops, and leaves
    focal delta behind. Each cycle varies in size and timing so neighbouring channels are not copies."""
    r, t = p.r, p.t
    dur = end - onset
    tt = np.clip(t - onset, 0, dur)
    on = (t >= onset) & (t < end)
    frac = tt / dur
    # frequency: steady fall with a small random walk, no perfect sweep
    wobble = 0.12 * band(r, p.n, 0.05, 0.4)                 # small slow wobble around the planned fall, never a drift
    freq = np.where(on, f0 + (f1 - f0) * frac ** 0.85 + wobble, 0)
    p.sz_freq = freq
    ph = 2 * np.pi * np.cumsum(freq) / FS
    k = np.floor(ph / (2 * np.pi)).astype(int)
    cyc_amp = r.uniform(0.6, 1.3, k.max() + 2)[k]
    cyc_w = r.uniform(0.8, 1.2, k.max() + 2)[k]
    env = np.clip(frac / 0.25, 0, 1) ** 1.3 * np.where(frac > 0.92, np.clip((1 - frac) / 0.08, 0, 1), 1)
    env = np.where(on, 0.4 + 0.6 * env, 0) * (0.8 + 0.2 * np.sin(2 * np.pi * t / r.uniform(2.5, 3.5) + r.uniform(0, 6)))
    sharp_mix = np.clip((frac - 0.25) / 0.5, 0, 1)            # rounded theta early, sharp-and-slow late
    phi = np.mod(ph, 2 * np.pi)
    rounded = np.sin(phi)
    spike = np.exp(-((phi - 1.3) / (0.32 * cyc_w)) ** 2) * 1.6 + 0.55 * np.exp(-((phi - 3.7) / 0.9) ** 2)  # spike, then its slow wave
    wave_core = (1 - sharp_mix) * rounded + sharp_mix * spike + 0.25 * np.sin(2 * phi + r.uniform(0, 6))
    cx, cy = center
    for i, n in enumerate(NAMES):
        x, y = E[n]
        d = np.hypot(x - cx, y - cy)
        lag = d * 0.035                                        # seconds: farther electrodes join a little later
        idx = np.clip(np.arange(p.n) - int(lag * FS), 0, p.n - 1)
        sig_w = sigma0 + (sigma1 - sigma0) * np.clip((tt[idx]) / (dur * 0.7), 0, 1)
        spread = np.exp(-d ** 2 / (2 * sig_w ** 2)) * r.uniform(0.85, 1.15)
        if spread.max() < 0.01:
            continue
        p.V[i] += -amp * spread * env[idx] * cyc_amp[idx] * wave_core[idx]
    # after it stops: focal delta at the site, background a little flatter there
    after = np.clip((t - end) / 0.4, 0, 1)
    g = field(center, 0.45)
    p.V += np.outer(g, 38 * band(r, p.n, 0.7, 2.2) * after)
    return p


def seizure_page(seed=42, dur=20.0):
    """70F: left temporal seizure on a 20-second page: 4 s of background, about 13 s of seizure
    (6 Hz down to 3 Hz), then left temporal slowing."""
    p = Page(dur=dur, seed=seed).background(alpha=6, theta=6, delta=5, beta=3)
    return evolving_seizure(p, (-0.92, 0.1), 4.0, 17.4, 6.2, 3.0, 60)


def burst_suppression(seed=43):
    p = Page(seed=seed)
    m = np.full(p.n, 0.05)
    for b0, d in ((0.8, 1.3), (4.2, 1.1), (7.6, 1.5)):
        m += ((p.t > b0) & (p.t < b0 + d)) * 1.0
    m = np.convolve(m, np.ones(20) / 20, mode="same")
    p.background(theta=28, delta=40, beta=14, mask=m)
    plot_page(p, "eeg-burst-suppression.png", hl=[(0.7, 2.2, "all", "#C00000", "Burst"), (4.1, 5.4, "all", "#C00000", "Burst"), (7.5, 9.2, "all", "#C00000", "Burst")])


def strip(ax, sig, t, title=None):
    for s in range(int(t[-1]) + 1):
        ax.axvline(s, color="#C8C8C8", lw=0.6)
    ax.plot(t, -sig, color="black", lw=0.9)
    ax.set_xlim(0, t[-1]); ax.set_ylim(-260, 260); ax.axis("off")


def iic_strips():
    """Three single-channel strips for 'Which one is a seizure?': A GPDs 1 Hz, B GPDs 2 Hz, C evolving 2.5 -> 3.5 Hz."""
    r = rng(51); n = 10 * FS; t = np.arange(n) / FS
    bg = lambda: 10 * band(r, n, 2, 7) + 4 * band(r, n, 1, 25)
    A = bg(); k = 0.4
    while k < 9.8: A += 140 * triphasic(t - k) * -1; k += 1 / r.uniform(0.95, 1.05)
    B = bg(); k = 0.3
    while k < 9.9: B += 140 * triphasic(t - k) * -1; k += 1 / r.uniform(1.9, 2.1)
    C = bg(); k = 0.3; nC = 0
    while k < 9.9:  # sharp waves that speed up and grow, each one a little different in size, width and timing
        f = 2.2 + 1.4 * k / 10
        wd = r.uniform(0.75, 1.35)
        shape = lambda tt, wd=wd: -gauss(tt, 0.0, 0.03 * wd) + 0.2 * gauss(tt, 0.08 * wd, 0.03) - r.uniform(0.15, 0.45) * gauss(tt, 0.2 * wd, 0.07)
        C += (110 + 50 * k / 10) * r.uniform(0.7, 1.25) * shape(t - k); nC += 1
        k += 1 / (f * r.uniform(0.88, 1.12))
    print("strip C:", nC, "discharges in 10 s")
    fig, axs = plt.subplots(3, 1, figsize=(11, 4.6), dpi=200)
    for ax, s in zip(axs, (A, B, C)):
        strip(ax, s, t)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.99, bottom=0.01, hspace=0.08)
    fig.savefig(os.path.join(OUT, "iic-strips.png"), facecolor="white")
    ax = axs[2]
    w = (t >= 0) & (t <= 10)
    ax.plot(t[w], -C[w], color="#C00000", lw=1.5)
    ax.add_patch(FancyBboxPatch((0.03, -250), 9.94, 500, boxstyle="round,pad=0,rounding_size=0.1", mutation_aspect=50,
                                facecolor="#C00000", alpha=0.1, edgecolor="none", zorder=0))
    ax.add_patch(FancyBboxPatch((0.03, -250), 9.94, 500, boxstyle="round,pad=0,rounding_size=0.1", mutation_aspect=50,
                                facecolor="none", edgecolor="#C00000", lw=1.5))
    ax.text(9.9, -240, f"{nC} discharges in 10 s, speeding up", ha="right", va="bottom", fontsize=15, fontweight="bold", color="#C00000", zorder=5,
            path_effects=[pe.withStroke(linewidth=4, foreground="white")])
    fig.savefig(os.path.join(OUT, "iic-strips-hl.png"), facecolor="white"); plt.close(fig)
    print("wrote iic-strips.png")


def acns_examples():
    """2x2: GPDs, LPDs, GRDA, LRDA as 2-channel snippets (one left, one right), names added in the slide."""
    r = rng(61); n = 6 * FS; t = np.arange(n) / FS
    bg = lambda: 8 * band(r, n, 2, 8) + 3 * band(r, n, 1, 25)
    def pd(lat):
        L, R = bg(), bg(); k = 0.3
        while k < 5.9:
            L += -150 * sharp(t - k); R += (-150 if not lat else -15) * sharp(t - k); k += 1 / r.uniform(0.9, 1.1)
        return L, R
    def bipd():
        L, R = bg(), bg(); k = 0.3
        while k < 5.9:
            L += -150 * sharp(t - k); k += 1 / r.uniform(0.9, 1.05)
        k = 0.75
        while k < 5.9:
            R += -120 * sharp(t - k); k += 1 / r.uniform(0.6, 0.7)
        return L, R
    def rda(lat):
        s = band(r, n, 1.6, 2.2) * 75
        return bg() + s, bg() + (s if not lat else 0.08 * s)
    panels = [bipd(), pd(True), rda(False), rda(True)]
    fig, axs = plt.subplots(2, 2, figsize=(12, 5.2), dpi=200)
    for ax, (L, R) in zip(axs.flat, panels):
        for s in range(7):
            ax.axvline(s, color="#C8C8C8", lw=0.6)
        ax.plot(t, 120 - L, color="black", lw=0.9)
        ax.plot(t, -150 - R, color="black", lw=0.9)
        ax.text(-0.05, 120, "Left", fontsize=12, ha="right", va="center")
        ax.text(-0.05, -150, "Right", fontsize=12, ha="right", va="center")
        ax.set_xlim(-0.6, 6); ax.set_ylim(-360, 330); ax.axis("off")
    fig.subplots_adjust(left=0.01, right=0.99, top=0.92, bottom=0.01, wspace=0.08, hspace=0.3)
    fig.savefig(os.path.join(OUT, "acns-examples.png"), facecolor="white"); plt.close(fig)
    print("wrote acns-examples.png (BIPD, LPD / GRDA, LRDA)")


def spectrogram():
    """Four hours of left-hemisphere spectrogram: repeated seizures (flames) that stop after treatment at hour 2.4."""
    r = rng(71)
    cols = np.arange(0, 240, 0.25)  # 15-s columns
    f = np.linspace(0.5, 20, 80)
    base = 1 / (f ** 1.3)
    P = np.zeros((len(f), len(cols)))
    slow = np.convolve(r.standard_normal(len(cols)), np.ones(40) / 40, mode="same")
    for j in range(len(cols)):
        P[:, j] = base * np.exp(0.12 * r.standard_normal(len(f)) + 0.6 * slow[j])
    sz = list(np.arange(8, 150, 13) + r.integers(-3, 3, len(np.arange(8, 150, 13))))
    for s0 in sz:
        for j in np.where((cols >= s0) & (cols < s0 + 2.5))[0]:
            k = (cols[j] - s0) / 2.5
            pk = 7 - 3.5 * k  # frequency slows during the seizure
            P[:, j] += 0.9 * np.exp(-((f - pk) ** 2) / 10) + 0.5 * base
        post = np.where((cols >= s0 + 2.5) & (cols < s0 + 5))[0]
        P[:, post] *= 0.72
    P = np.log10(P)
    from matplotlib.colors import LinearSegmentedColormap
    cm = LinearSegmentedColormap.from_list("qeeg", ["#0B1F4B", "#1F5FA8", "#2CA6C9", "#6CC24A", "#F2D43D", "#E8822A", "#C00000"])
    fig = plt.figure(figsize=(12, 4.6), dpi=200)
    ax = fig.add_axes([0.06, 0.15, 0.85, 0.68])
    im = ax.imshow(P, aspect="auto", origin="lower", extent=[0, 4, f[0], f[-1]], cmap=cm, vmin=np.percentile(P, 3), vmax=np.percentile(P, 99.7), interpolation="bilinear")
    ax.set_xticks(range(5)); ax.set_xticklabels([f"Hour {h}" for h in range(5)], fontsize=13)
    lab = ax.get_xticklabels(); lab[0].set_ha("left"); lab[-1].set_ha("right")
    ax.set_yticks([0, 5, 10, 15, 20]); ax.tick_params(labelsize=12)
    ax.set_ylabel("Hz", fontsize=13)
    for sp in ax.spines.values():
        sp.set_color("#A6A6A6")
    cax = fig.add_axes([0.93, 0.15, 0.015, 0.68])
    cb = fig.colorbar(im, cax=cax, ticks=[])
    cb.outline.set_edgecolor("#A6A6A6")
    cax.text(0.5, 1.03, "More\npower", transform=cax.transAxes, ha="center", va="bottom", fontsize=11, color=GREY)
    cax.text(0.5, -0.03, "Less", transform=cax.transAxes, ha="center", va="top", fontsize=11, color=GREY)
    fig.savefig(os.path.join(OUT, "spectrogram.png"), facecolor="white")
    # answer: bracket each seizure, mark the treatment
    for s0 in sz:
        x0, x1 = s0 / 60, (s0 + 2.5) / 60
        ax.plot([x0, x0, x1, x1], [20.6, 21.3, 21.3, 20.6], color=RED, lw=1.6, clip_on=False)
    ax.text(min(sz) / 60, 22.0, "Seizures", color=RED, fontsize=15, fontweight="bold", ha="left", va="bottom", clip_on=False)
    ax.axvline(2.4, color="black", lw=1.6, ls=(0, (5, 3)))
    ax.text(2.43, 22.0, "Treatment", color="black", fontsize=15, fontweight="bold", ha="left", va="bottom", clip_on=False)
    fig.savefig(os.path.join(OUT, "spectrogram-hl.png"), facecolor="white"); plt.close(fig)
    print("wrote spectrogram.png; seizures start at minutes", [int(x) for x in sz])


# ------------------------------------------------------------------ diagrams
def head_axes(fig):
    ax = fig.add_axes([0.02, 0.02, 0.96, 0.96]); ax.set_aspect("equal"); ax.axis("off")
    ax.add_patch(Circle((0, 0), 1.08, fill=False, lw=2, color="black"))
    ax.add_patch(Polygon([(-0.12, 1.07), (0, 1.22), (0.12, 1.07)], closed=False, fill=False, lw=2, color="black"))
    for sx in (-1, 1):
        ax.add_patch(FancyBboxPatch((sx * 1.08 - (0.09 if sx > 0 else 0.0) - (0.0 if sx > 0 else 0.09), -0.2), 0.09, 0.4,
                                    boxstyle="round,pad=0.02,rounding_size=0.05", fill=False, lw=2, color="black"))
    ax.set_xlim(-1.35, 1.35); ax.set_ylim(-1.25, 1.35)
    return ax


def head_1020():
    fig = plt.figure(figsize=(6, 6), dpi=200)
    ax = head_axes(fig)
    for n, (x, y) in E.items():
        z = n.endswith("z")
        ax.add_patch(Circle((x, y), 0.105, facecolor="#F2F2F2" if not z else "#E3EAF2", edgecolor="black", lw=1.2))
        ax.text(x, y, n, ha="center", va="center", fontsize=13, fontweight="bold")
    ax.text(0, -1.2, "", fontsize=10)
    fig.savefig(os.path.join(OUT, "head-1020.png"), facecolor="white", bbox_inches="tight", pad_inches=0.05); plt.close(fig)
    print("wrote head-1020.png")


def head_banana():
    fig = plt.figure(figsize=(6, 6), dpi=200)
    ax = head_axes(fig)
    cols = {0: NAVY, 1: "#2E7D8C", 2: "#8E7C99", 3: "#2E7D8C", 4: NAVY}
    ci = 0; k = 0
    for gi, g in enumerate(GROUPS):
        for _ in range(g):
            a, b = BANANA[k]; k += 1
            (x1, y1), (x2, y2) = E[a], E[b]
            ax.annotate("", xy=(x2, y2), xytext=(x1, y1), arrowprops=dict(arrowstyle="-|>", color=cols[gi], lw=2.6, shrinkA=13, shrinkB=13, mutation_scale=16))
    for n, (x, y) in E.items():
        ax.add_patch(Circle((x, y), 0.095, facecolor="white", edgecolor="black", lw=1.2))
        ax.text(x, y, n, ha="center", va="center", fontsize=11, fontweight="bold")
    fig.savefig(os.path.join(OUT, "head-banana.png"), facecolor="white", bbox_inches="tight", pad_inches=0.05); plt.close(fig)
    print("wrote head-banana.png")


def dipole():
    """Scalp, skull, CSF and cortex with pyramidal neurons lined up perpendicular to the surface; electrode on top."""
    fig = plt.figure(figsize=(7, 6), dpi=200)
    ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 10); ax.set_ylim(0, 8.6); ax.axis("off")
    layers = [(7.3, 8.0, "#F3E3D3", "Scalp"), (6.4, 7.3, "#EFE6D2", "Skull"), (5.9, 6.4, "#E3EAF2", "CSF"), (1.0, 5.9, "#F4ECEC", "Cortex")]
    for y0, y1, c, lab in layers:
        ax.add_patch(Rectangle((0, y0), 10, y1 - y0, facecolor=c, edgecolor="#A6A6A6", lw=0.8))
        ax.text(9.85, (y0 + y1) / 2, lab, ha="right", va="center", fontsize=15, color=GREY)
    for x in np.arange(1.0, 8.8, 0.85):
        ax.add_patch(Polygon([(x - 0.22, 2.0), (x + 0.22, 2.0), (x, 2.75)], closed=True, facecolor="#B97D7D", edgecolor="#7A4B4B", lw=1))
        ax.plot([x, x], [2.75, 5.75], color="#7A4B4B", lw=1.6)
        for yy in (3.5, 4.3, 5.1):
            ax.plot([x, x - 0.25], [yy, yy + 0.3], color="#7A4B4B", lw=0.9); ax.plot([x, x + 0.25], [yy, yy + 0.3], color="#7A4B4B", lw=0.9)
        ax.plot([x, x], [2.0, 1.3], color="#7A4B4B", lw=1.1)
    # charges: surface negative near apical dendrites, positive deep
    for x in np.arange(1.4, 8.8, 1.7):
        ax.text(x, 5.45, "–", fontsize=26, ha="center", va="center", color=NAVY, fontweight="bold")
        ax.text(x, 1.55, "+", fontsize=22, ha="center", va="center", color=RED, fontweight="bold")
    ax.add_patch(Circle((4.6, 8.18), 0.2, facecolor="#C0C0C0", edgecolor="black", lw=1.2))
    ax.plot([4.6, 4.6], [8.38, 8.6], color="black", lw=1.6)
    fig.savefig(os.path.join(OUT, "dipole.png"), facecolor="white"); plt.close(fig)
    print("wrote dipole.png")


def caton_galvanometer():
    """Caton's 1875 set-up, redrawn: electrodes on exposed cortex, wires to a reflecting galvanometer,
    lamp beam off the mirror onto a scale on the wall, where the spot of light moves."""
    from matplotlib.patches import Ellipse, Rectangle, FancyArrowPatch
    fig = plt.figure(figsize=(7.2, 6), dpi=200)
    ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 12); ax.set_ylim(0, 10); ax.axis("off")
    ink = "#333333"
    # exposed cortex (animal brain from above) with two electrodes
    ax.add_patch(Ellipse((2.2, 2.4), 3.0, 2.0, facecolor="#F2E3DC", edgecolor=ink, lw=1.4))
    for xx in np.linspace(1.1, 3.3, 6):
        ax.plot(xx + 0.15 * np.sin(np.linspace(0, 6, 30)), np.linspace(1.7, 3.1, 30), color="#B08F84", lw=0.8)
    ax.plot([2.2, 2.2], [1.45, 3.35], color="#B08F84", lw=1.0)
    for ex in (1.6, 2.8):
        ax.add_patch(Circle((ex, 2.6), 0.12, facecolor="#C0C0C0", edgecolor=ink, lw=1))
    # wires to the galvanometer
    ax.plot([1.6, 1.6, 5.2, 5.2], [2.72, 4.4, 4.4, 5.0], color=ink, lw=1.1)
    ax.plot([2.8, 2.8, 5.6, 5.6], [2.72, 4.0, 4.0, 5.0], color=ink, lw=1.1)
    # galvanometer: coil drum with mirror hanging inside
    ax.add_patch(Rectangle((4.6, 5.0), 1.6, 1.9, facecolor="#E8E2D2", edgecolor=ink, lw=1.4))
    ax.add_patch(Ellipse((5.4, 5.95), 1.1, 1.3, facecolor="none", edgecolor="#8C6D3F", lw=3))
    ax.plot([5.4, 5.4], [6.9, 7.6], color=ink, lw=0.8)
    ax.add_patch(Rectangle((5.25, 5.75), 0.3, 0.4, facecolor="#BFD7E6", edgecolor=ink, lw=1))
    # lamp
    ax.add_patch(Rectangle((0.6, 7.6), 1.0, 0.8, facecolor="#F5E6A8", edgecolor=ink, lw=1.2))
    ax.plot([5.4, 1.6], [5.95, 8.0], color="#E0B000", lw=1.6)
    # reflected beam to the scale on the wall
    ax.plot([5.4, 9.6], [5.95, 8.3], color="#E0B000", lw=1.6)
    ax.add_patch(Rectangle((9.6, 6.0), 0.35, 3.4, facecolor="#FFFFFF", edgecolor=ink, lw=1.2))
    for yy in np.arange(6.2, 9.3, 0.3):
        ax.plot([9.6, 9.78], [yy, yy], color=ink, lw=0.8)
    ax.add_patch(Circle((9.78, 8.3), 0.13, facecolor="#FFD23F", edgecolor="#B38A00", lw=1))
    ax.add_patch(FancyArrowPatch((10.3, 7.4), (10.3, 9.0), arrowstyle="<->", mutation_scale=14, color=RED, lw=1.4))
    kw = dict(fontsize=13, color="black", family="DejaVu Serif")
    ax.text(2.2, 0.9, "Electrodes on the\nexposed cortex", ha="center", va="top", **kw)
    ax.text(6.4, 4.6, "Galvanometer: the coil\nturns a small mirror", ha="left", va="top", **kw)
    ax.text(1.1, 8.7, "Lamp", ha="center", va="bottom", **kw)
    ax.text(9.8, 5.8, "Scale on the wall:\nthe spot of light moves", ha="center", va="top", **kw)
    fig.savefig(os.path.join(OUT, "caton-setup.png"), facecolor="white"); plt.close(fig)
    print("wrote caton-setup.png")


def shrink():
    """Line drawings: 8-bit palette PNGs, a fraction of the size, same look."""
    from PIL import Image
    for f in os.listdir(OUT):
        if f.endswith(".png") and (f.startswith(("eeg-", "art-", "chain-", "bands-", "iic-", "acns-"))):
            fp = os.path.join(OUT, f)
            im = Image.open(fp).convert("RGB").quantize(colors=64, method=Image.Quantize.MEDIANCUT)
            im.save(fp, optimize=True)


if __name__ == "__main__":
    case_day3(); case_day5(); normal_awake(); sleep_n2(); bands_strips()
    art_blink(); art_muscle(); art_ecg()
    focal_slowing(); generalized_slowing(); spike_left_temporal(); spike_wave_3hz(); wicket()
    lpds(); seizure(); burst_suppression(); iic_strips(); acns_examples(); spectrogram()
    # head-1020, head-banana, dipole and caton-setup come from eeg_illus.py (shaded versions)
    shrink()
