# More figures for "EEG in a Nutshell": zooms, before/after pages, the reading-order steps,
# ICU artifact, HE strips and spectra, the 24F seizure, the PRES page and small drawn charts.
# Every tracing is simulated (see eeg_draw.py). usage: python3 eeg_more.py   (after eeg_draw.py)
import numpy as np
import matplotlib.patheffects as pe
from matplotlib.patches import FancyBboxPatch, Rectangle, FancyArrowPatch
from eeg_draw import (Page, plot_page, band, field, gauss, rng, sharp, triphasic, blink, NAMES, E, FS, OUT, GREY, RED,
                      day3_page, day5_page, seizure_page, shrink, plt, os)

TEAL, ORANGE = "#1B7F8E", "#D9730D"
PARA = [("Fp1", "F3"), ("F3", "C3"), ("C3", "P3"), ("P3", "O1"), ("Fp2", "F4"), ("F4", "C4"), ("C4", "P4"), ("P4", "O2")]
WHITE = [pe.withStroke(linewidth=5, foreground="white")]


def save(fig, name):
    fig.savefig(os.path.join(OUT, name), dpi=200, facecolor="white"); print("wrote", name)


def traces(ax, pg, chans, t0, t1, spacing=100, lw=0.8, gap_after=None, labels=True, fs=12, ref=False, col="black", gain=1.0):
    """Draw channels (bipolar pairs, or single names with ref=True) between t0 and t1; returns offsets and the drawn signals."""
    w = (pg.t >= t0) & (pg.t <= t1)
    t = pg.t[w] - t0
    offs, sigs, y = [], [], 0
    for s in range(int(np.ceil(t1 - t0)) + 1):
        ax.axvline(s, color="#C8C8C8", lw=0.6, zorder=0)
    for i, c in enumerate(chans):
        if ref:
            sig = pg.V[NAMES.index(c)][w]; name = f"{c}-A"
        else:
            a, b = c
            sig = pg.V[NAMES.index(a)][w] - pg.V[NAMES.index(b)][w]; name = f"{a}-{b}"
        d = y - sig * gain
        ax.plot(t, d, color=col, lw=lw, solid_joinstyle="round", zorder=2)
        if labels:
            ax.text(-0.015 * (t1 - t0), y, name, ha="right", va="center", fontsize=fs)
        offs.append(y); sigs.append(d)
        y -= spacing
        if gap_after and i + 1 in gap_after:
            y -= spacing * 0.45
    ax.set_xlim(0, t1 - t0); ax.axis("off")
    return t, offs, sigs


def box(ax, x0, x1, y0, y1, col, label=None, lx=None, ly=None, ha="center", fs=15, rs=0.08, aspect=200):
    ax.add_patch(FancyBboxPatch((x0, y0), x1 - x0, y1 - y0, boxstyle=f"round,pad=0,rounding_size={rs}", mutation_aspect=aspect,
                                facecolor=col, alpha=0.11, edgecolor="none", zorder=0.5))
    ax.add_patch(FancyBboxPatch((x0, y0), x1 - x0, y1 - y0, boxstyle=f"round,pad=0,rounding_size={rs}", mutation_aspect=aspect,
                                facecolor="none", edgecolor=col, lw=1.5, alpha=0.9, zorder=3))
    if label:
        ax.text((x0 + x1) / 2 if lx is None else lx, y1 + 30 if ly is None else ly, label, ha=ha, va="bottom", fontsize=fs,
                fontweight="bold", color=col, zorder=5, path_effects=WHITE)


def scalebar(ax, x1, y, uv=100, sec=1, fs=10, gain=1.0):
    ax.plot([x1 - sec, x1], [y, y], color="black", lw=1.2, clip_on=False)
    ax.plot([x1 - sec, x1 - sec], [y, y + uv * gain], color="black", lw=1.2, clip_on=False)
    ax.text(x1 - sec / 2, y - 12, "1 s", ha="center", va="top", fontsize=fs)
    ax.text(x1 - sec - 0.04, y + uv * gain / 2, f"{uv} µV", ha="right", va="center", fontsize=fs)


# ------------------------------------------------------------------ 61M
def day3_zoom():
    """Three seconds of his page in a referential montage: a tick over each discharge, the front-to-back lag,
    and one complex blown up with its three phases."""
    p, ts = day3_page()
    t0, t1 = 2.0, 5.0
    chans = ["Fp1", "F3", "C3", "P3", "O1"]
    fig = plt.figure(figsize=(12, 5.4), dpi=200)
    ax = fig.add_axes([0.07, 0.04, 0.58, 0.8])
    sp, G = 120, 0.55
    t, offs, sigs = traces(ax, p, chans, t0, t1, spacing=sp, lw=1.3, ref=True, fs=13, gain=G)
    ax.set_ylim(offs[-1] - 1.6 * sp, offs[0] + 1.6 * sp)
    inwin = [k for k in ts if t0 - 0.02 < k < t1 - 0.12]
    for k in inwin:
        w = (t > k - t0 - 0.03) & (t < k - t0 + 0.12)
        x = t[w][np.argmin(sigs[0][w])] if w.any() else k - t0
        ax.plot([x], [offs[0] + 0.95 * sp], marker="v", ms=11, color=RED, zorder=5, clip_on=False)
    ax.text(0.0, offs[0] + 1.4 * sp, "Each red mark: one discharge, about 1.7 a second", ha="left", va="center", fontsize=14,
            fontweight="bold", color=RED)
    # lag: time of the big positive (down) phase of one complex in each channel
    k = inwin[3]
    pts = []
    for o, s in zip(offs, sigs):
        w = (t > k - t0 - 0.05) & (t < k - t0 + 0.25)
        i = np.argmax(s[w] - o) if False else np.argmin(s[w] - o)  # drawn down = most negative y
        pts.append((t[w][i], s[w][i]))
    pts = np.array(pts)
    ax.plot(pts[:, 0], pts[:, 1] - 12, color=RED, lw=2.2, ls=(0, (4, 2.5)), zorder=4)
    ax.text(pts[-1, 0] + 0.07, pts[-1, 1] - 30, "Later toward the back", ha="left", va="top", fontsize=14, fontweight="bold",
            color=RED, path_effects=WHITE, zorder=6)
    scalebar(ax, t1 - t0, offs[-1] - 1.45 * sp, gain=G)
    # inset: one complex at F3
    ai = fig.add_axes([0.71, 0.14, 0.27, 0.62])
    def score(k):  # textbook shape: small first phase, biggest second, middling third
        w = (p.t > k - 0.18) & (p.t < k + 0.42); tt = (p.t[w] - k) * 1000; v = -p.V[NAMES.index("F3")][w]
        A = v[(tt > -90) & (tt < 10)].max(); B = -v[(tt > 0) & (tt < 110)].min(); C = v[(tt > 100) & (tt < 330)].max()
        return abs(A / B - 0.3) + abs(C / B - 0.6)
    k2 = min([k for k in ts if 0.3 < k < 9.5], key=score)
    w = (p.t > k2 - 0.18) & (p.t < k2 + 0.42)
    tt = (p.t[w] - k2) * 1000
    v = -p.V[NAMES.index("F3")][w]
    ai.plot(tt, v, color=RED, lw=2.6)
    ai.axhline(0, color="#BFBFBF", lw=0.8, zorder=0)
    ai.set_xlim(tt[0], tt[-1]); ai.axis("off")
    # phases: small negative (up), big positive (down), slower negative (up)
    def ext(a, b, fn):
        m = (tt > a) & (tt < b); i = fn(v[m]); return tt[m][i], v[m][i]
    A = ext(-90, 10, np.argmax); B = ext(0, 110, np.argmin); C = ext(100, 330, np.argmax)
    for (x, y), L, dy in ((A, "A", 18), (B, "B", -18), (C, "C", 18)):
        ai.text(x, y + dy, L, ha="center", va="bottom" if dy > 0 else "top", fontsize=22, fontweight="bold", color="black")
    lo, hi = v.min(), v.max()
    ai.set_ylim(lo - 0.35 * (hi - lo), hi + 0.35 * (hi - lo))
    ai.text(0.5, 1.08, "One complex at F3, enlarged", transform=ai.transAxes, ha="center", va="bottom", fontsize=15,
            fontweight="bold", color=RED)
    save(fig, "eeg-61m-day3-zoom.png"); plt.close(fig)


def two_pages(pa, pb, name, titles, t0=0, t1=10, hl=None):
    """Two 8-channel pages stacked (top, bottom)."""
    fig = plt.figure(figsize=(12, 6.6), dpi=200)
    for k, (pg, ttl) in enumerate(((pa, titles[0]), (pb, titles[1]))):
        ax = fig.add_axes([0.08, 0.51 - 0.5 * k, 0.9, 0.48])
        t, offs, sigs = traces(ax, pg, PARA, t0, t1, spacing=100, lw=0.7, gap_after=[4], fs=11)
        ax.set_ylim(offs[-1] - 1.75 * 100, offs[0] + 1.3 * 100)
        ax.text(0, offs[0] + 1.05 * 100, ttl, ha="left", va="center", fontsize=16, fontweight="bold")
        if hl and hl[k]:
            for (a, b, chs, col, lab) in hl[k]:
                box(ax, a, b, min(offs[i] for i in chs) - 62, max(offs[i] for i in chs) + 62, col, lab, ly=max(offs[i] for i in chs) + 70,
                    aspect=100 * 2.2)
        if k == 1:
            scalebar(ax, t1 - t0, offs[-1] - 1.45 * 100)
    save(fig, name); plt.close(fig)


def lev_trial():
    before, _ = day3_page()
    after = Page(seed=14).background(theta=14, delta=12, beta=2)
    two_pages(before, after, "eeg-61m-lev.png", ("Before", "15 minutes after IV levetiracetam 2 g"), 0, 10)


def day3_vs_day5():
    d3, _ = day3_page()
    two_pages(d3, day5_page(), "eeg-61m-day3v5.png", ("Day 3", "Day 5"), 0, 10)


# ------------------------------------------------------------------ reading order on the normal page
def normal_page(seed=2):
    p = Page(seed=seed)
    p.background(beta=4, theta=3, delta=3)
    a = np.ones(p.n); a[p.t > 5.6] = 0.12
    a = np.convolve(a, np.ones(40) / 40, mode="same")
    env = 0.7 + 0.3 * np.sin(2 * np.pi * p.t / 1.7)  # one waxing and waning envelope for both sides: symmetric
    alpha = band(p.r, p.n, 9.4, 10.6)
    for cx in (-0.32, 0.32):
        g = field((cx, -0.98), 0.36)
        p.V += np.outer(g, 55 * a * env * (0.85 * alpha + 0.15 * band(p.r, p.n, 9.4, 10.6)))
    p.add(5.5, lambda tt: 1 / (1 + np.exp(-tt / 0.05)) * np.exp(-np.clip(tt, 0, None) / 1.2), (0, 1.15), 0.32, -160)
    p.add(8.3, blink, (0, 1.15), 0.32, 130)
    return p


def reading_steps():
    p = normal_page()
    post = [3, 7, 13, 17]
    steps = {
        1: [(0.05, 5.2, [i], TEAL, "1. Background: posterior rhythm, 10 Hz" if i == 3 else None) for i in post],
        2: [(0.05, 5.2, [i], TEAL, "2. Symmetry: left matches right" if i == 3 else None) for i in post],
        3: [(4.3, 7.2, [i], TEAL, "3. Reactivity: it goes away with eyes open" if i == 3 else None) for i in post],
        4: [(7.95, 9.05, [0, 4, 10, 14], ORANGE, "4. State: blinks, awake")],
    }
    for k, hl in steps.items():
        plot_page(p, "eeg-normal-awake.png", hl=hl, hl_name=f"eeg-read{k}.png")
    def note(ax, t, offs, sigs, spacing):
        ax.text(5.0, offs[0] + spacing * 1.3, "5. Anything on top? No slowing, no spikes: a normal page", ha="center", va="center",
                fontsize=15, fontweight="bold", color=TEAL)
    plot_page(p, "eeg-normal-awake.png", strip=True, extra=[note], hl_name="eeg-read5.png")


# ------------------------------------------------------------------ ICU artifact
def percussion(seed=25):
    """Chest physiotherapy: rhythmic 4 Hz from the bed, everywhere at once, uneven across channels, starts and stops."""
    p = Page(seed=seed).background(theta=10, delta=10, beta=3)
    r = p.r
    on = ((p.t > 2.1) & (p.t < 8.0)).astype(float)
    on = np.convolve(on, np.ones(6) / 6, mode="same")
    f = 4.3
    for i, n in enumerate(NAMES):
        amp = r.uniform(7, 22) * (1.3 if E[n][1] < -0.3 else 1.0)
        ph = r.uniform(0, 2 * np.pi)
        s = np.sin(2 * np.pi * f * p.t + ph)
        s = np.sign(s) * np.abs(s) ** 0.6 + 0.25 * np.sin(2 * np.pi * 2 * f * p.t + ph * 0.7)
        p.V[i] += amp * on * s
    plot_page(p, "art-percussion.png", hl=[(2.0, 8.1, "all", ORANGE, "Chest percussion: starts and stops at once, never changes")])


# ------------------------------------------------------------------ ICU terms
def gpd_strip(seed=62):
    p = Page(dur=6, seed=seed).background(theta=10, delta=10, beta=3)
    k = 0.35
    while k < 5.9:
        p.add(k, sharp, (0, 0.4), 0.8, -260, lag=0.04); k += 1 / p.r.uniform(0.95, 1.05)
    fig = plt.figure(figsize=(6, 4.6), dpi=200)
    ax = fig.add_axes([0.16, 0.03, 0.82, 0.9])
    t, offs, sigs = traces(ax, p, PARA, 0, 6, spacing=100, lw=0.8, gap_after=[4], fs=12)
    ax.set_ylim(offs[-1] - 1.0 * 100, offs[0] + 0.9 * 100)
    save(fig, "acns-gpd.png"); plt.close(fig)


def criteria_ruler():
    """Frequency ruler 0-4 Hz with the 1.0 and 2.5 Hz lines, and a 10-second strip with a bracket."""
    fig = plt.figure(figsize=(12, 4.4), dpi=200)
    ax = fig.add_axes([0.04, 0.5, 0.92, 0.44])
    ax.set_xlim(0, 4); ax.set_ylim(-0.25, 1); ax.axis("off")
    for a, b, c, lab in ((0, 1.0, "#D9D9D9", "Below 1 Hz"), (1.0, 2.5, "#F1D0D0", "Ictal-interictal continuum"), (2.5, 4, "#DC8C8C", "Seizure")):
        ax.add_patch(Rectangle((a, 0.25), b - a, 0.45, facecolor=c, edgecolor="white", lw=2))
        ax.text((a + b) / 2, 0.475, lab, ha="center", va="center", fontsize=21, fontweight="bold", color="black")
    for x in np.arange(0, 4.01, 0.5):
        ax.plot([x, x], [0.18, 0.25], color="black", lw=1)
        ax.text(x, 0.12, f"{x:g}", ha="center", va="top", fontsize=17)
    for x in (1.0, 2.5):
        ax.plot([x, x], [0.18, 0.86], color="black", lw=2)
        ax.text(x, 0.9, f"{x:.1f} Hz", ha="center", va="bottom", fontsize=21, fontweight="bold")
    ax.text(2.0, -0.1, "Discharges per second (Hz)", ha="center", va="top", fontsize=17, color=GREY)
    # strip: 12 s with an evolving rhythm from second 1 to 12, bracket over 10 s
    r = rng(81); n = 12 * FS; t = np.arange(n) / FS
    x = 8 * band(r, n, 2, 8) + 3 * band(r, n, 1, 25)
    k = 1.0
    while k < 11.9:
        x += -(120 + 30 * (k - 1) / 11) * sharp(t - k); k += 1 / (2.8 + 0.5 * (k - 1) / 11)
    ax2 = fig.add_axes([0.04, 0.04, 0.92, 0.36])
    for s in range(13):
        ax2.axvline(s, color="#C8C8C8", lw=0.6)
    ax2.plot(t, -x, color="black", lw=0.9)
    ax2.set_xlim(0, 12); ax2.set_ylim(-230, 300); ax2.axis("off")
    ax2.plot([1.0, 1.0, 11.0, 11.0], [200, 250, 250, 200], color="black", lw=1.8)
    ax2.text(6.0, 262, "≥10 seconds", ha="center", va="bottom", fontsize=21, fontweight="bold")
    save(fig, "criteria-ruler.png"); plt.close(fig)


# ------------------------------------------------------------------ HE
def he_strips():
    """Four 4-s strips, one per West Haven grade, shown shuffled: rows are grade 3, 1, 4, 2."""
    r = rng(91); n = 4 * FS; t = np.arange(n) / FS
    g1 = 38 * band(r, n, 7.6, 8.6) + 6 * band(r, n, 3, 6) + 4 * band(r, n, 14, 25)
    g2 = 45 * band(r, n, 4.5, 6.5) + 18 * band(r, n, 1.5, 3.5) + 3 * band(r, n, 14, 25)
    g3 = 30 * band(r, n, 1, 3.5) + 12 * band(r, n, 4, 6)
    k = 0.25
    while k < 3.9:
        g3 += -150 * triphasic(t - k); k += 1 / 1.8
    g4 = 22 * band(r, n, 0.7, 2.2) + 3 * band(r, n, 4, 8)
    order = [g3, g1, g4, g2]
    fig, axs = plt.subplots(4, 1, figsize=(8, 5.6), dpi=200)
    for ax, s in zip(axs, order):
        for sec in range(5):
            ax.axvline(sec, color="#C8C8C8", lw=0.6)
        ax.plot(t, -s, color="black", lw=0.9)
        ax.set_xlim(0, 4); ax.set_ylim(-190, 190); ax.axis("off")
    fig.subplots_adjust(left=0.01, right=0.99, top=0.99, bottom=0.01, hspace=0.06)
    save(fig, "he-strips.png"); plt.close(fig)


def covert_spectra():
    f = np.linspace(1, 20, 400)
    def spec(pk, w, a):
        return 1.2 / f ** 0.9 + a * np.exp(-((f - pk) ** 2) / (2 * w ** 2))
    fig = plt.figure(figsize=(7.2, 5.0), dpi=200)
    ax = fig.add_axes([0.12, 0.14, 0.84, 0.8])
    for pk, col, lab, lx, ha in ((10, TEAL, "Normal:\npeak at 10 Hz", 10.9, "left"), (7, RED, "Covert HE:\npeak at 7 Hz", 6.1, "right")):
        y = spec(pk, 1.1, 1.0)
        ax.fill_between(f, 0, y, color=col, alpha=0.12, lw=0)
        ax.plot(f, y, color=col, lw=2.6)
        ax.text(lx, y[np.argmin(abs(f - pk))] - 0.02, lab, color=col, fontsize=15, fontweight="bold", ha=ha, va="center")
    ax.set_xlim(1, 20); ax.set_ylim(0, 1.45)
    ax.set_xticks([4, 8, 13, 20]); ax.set_yticks([])
    ax.set_xlabel("Hz", fontsize=14); ax.set_ylabel("Power", fontsize=14)
    ax.tick_params(labelsize=13)
    for s in ("top", "right"):
        ax.spines[s].set_visible(False)
    for s in ("left", "bottom"):
        ax.spines[s].set_color("#7F7F7F")
    save(fig, "covert-spectra.png"); plt.close(fig)


# ------------------------------------------------------------------ 24F
def f24_hour6(seed=44):
    """Diffuse slowing on propofol; a right hemisphere seizure that starts small and builds."""
    p = Page(seed=seed).background(theta=10, delta=12, beta=6)
    t = p.t
    start = 2.0
    tt = np.clip(t - start, 0, None)
    freq = np.where(t < start, 0, 5.0 - 1.8 * np.clip(tt / 7.5, 0, 1))
    ph = 2 * np.pi * np.cumsum(freq) / FS
    amp = np.where(t < start, 0, 10 + 85 * np.clip(tt / 4.5, 0, 1))
    wave = np.sin(ph); wave = np.where(wave > 0, wave ** 3, -np.abs(wave) ** 0.6)
    for i, n in enumerate(NAMES):
        x, y = E[n]
        d = np.hypot(x - 0.75, y + 0.35)
        spread = np.exp(-d ** 2 / (2 * (0.3 + 0.35 * np.clip(tt / 6, 0, 1)) ** 2))
        p.V[i] += -amp * spread * wave
    plot_page(p, "eeg-24f-hour6.png", hl=[(1.9, 5.0, [15, 16, 17], RED, "Starts, right side"), (5.1, 9.95, [10, 11, 12, 13, 14, 15, 16, 17], RED, "Builds up and spreads")])


# ------------------------------------------------------------------ PRES
def pres(seed=45):
    """Posterior slowing with occipital sharp waves, both sides, worse on the right."""
    p = Page(seed=seed).background(theta=8, delta=5, beta=4)
    for cx, a in ((-0.32, 30), (0.32, 40)):
        p.V += np.outer(field((cx, -0.95), 0.38), a * band(p.r, p.n, 1, 3.5))
    for k, side in ((1.3, 0.32), (3.6, -0.32), (5.2, 0.32), (7.9, 0.32), (8.8, -0.32)):
        p.add(k, sharp, (side, -0.95), 0.33, -140)
    plot_page(p, "eeg-pres.png", hl=[(0.05, 9.95, [3], RED, "Occipital slowing and sharp waves: all four posterior channels"), (0.05, 9.95, [7], RED), (0.05, 9.95, [13], RED), (0.05, 9.95, [17], RED)])


# ------------------------------------------------------------------ small drawn alpha for the timeline
def alpha_strip():
    r = rng(7); n = 3 * FS; t = np.arange(n) / FS
    a = np.ones(n); a[t > 1.8] = 0.15
    a = np.convolve(a, np.ones(30) / 30, mode="same")
    x = 45 * a * band(r, n, 9.5, 10.5) + 5 * band(r, n, 2, 25)
    fig = plt.figure(figsize=(5, 1.5), dpi=200)
    ax = fig.add_axes([0, 0, 1, 1])
    ax.plot(t, -x, color="#2B2B2B", lw=1.0)
    ax.set_xlim(0, 3); ax.set_ylim(-170, 170); ax.axis("off")
    save(fig, "alpha-strip.png"); plt.close(fig)


def flame_raw():
    p = seizure_page()
    fig = plt.figure(figsize=(6, 5), dpi=200)
    ax = fig.add_axes([0.16, 0.08, 0.82, 0.9])
    t, offs, sigs = traces(ax, p, [("Fp1", "F7"), ("F7", "T7"), ("T7", "P7"), ("P7", "O1")], 0, 10, spacing=170, lw=0.9, fs=14)
    ax.set_ylim(offs[-1] - 1.4 * 170, offs[0] + 0.9 * 170)
    scalebar(ax, 10, offs[-1] - 1.2 * 170, fs=12)
    save(fig, "flame-raw.png"); plt.close(fig)


def icu_crop():
    from PIL import Image
    im = Image.open(os.path.join(OUT, "divider-icu.jpg")).convert("RGB")
    w, h = im.size
    im.crop((int(w * 0.42), int(h * 0.04), int(w * 0.98), int(h * 0.96))).save(os.path.join(OUT, "icu-bed.jpg"), quality=90)
    print("wrote icu-bed.jpg")


def course_61m():
    """His week on one page: drugs, mental status, labs and EEG against days 0 to 5."""
    NAVY, GR, ORG, TEAL = "#1F4E79", "#7F7F7F", "#D9730D", "#1B7F8E"
    fig = plt.figure(figsize=(12, 6.2))
    L, R = 0.2, 0.97
    rows = [("Drugs", 0.74, 0.20), ("Mental status", 0.47, 0.24), ("Labs", 0.23, 0.20), ("EEG", 0.09, 0.09)]
    axs = {}
    for name, y, h in rows:
        ax = fig.add_axes([L, y, R - L, h]); ax.set_xlim(-0.3, 5.3)
        for sp in ax.spines.values(): sp.set_visible(False)
        ax.set_yticks([]); ax.set_xticks([])
        for d in range(6): ax.axvline(d, color="#E4E4E4", lw=1, zorder=0)
        fig.text(0.02, y + h / 2, name, ha="left", va="center", fontsize=17, fontweight="bold", color="#3A3A3A")
        axs[name] = ax
    # day axis at the bottom
    ax = axs["EEG"]; ax.set_xticks(range(6)); ax.set_xticklabels([f"Day {d}" for d in range(6)], fontsize=14)
    ax.tick_params(length=0, pad=8)
    # drugs
    ax = axs["Drugs"]; ax.set_ylim(0, 3.2)
    def bar(x0, x1, y, col, label):
        ax.add_patch(FancyBboxPatch((x0, y - 0.32), x1 - x0, 0.64, boxstyle="square,pad=0", fc=col, ec="none", alpha=0.9))
        ax.text(x0 + 0.08, y, label, ha="left", va="center", fontsize=13, color="white", fontweight="bold")
    bar(0, 3, 2.6, "#B03A2E", "Cefepime 2 g q8h (CrCl about 25)")
    bar(3, 5.2, 2.6, "#7F7F7F", "Meropenem, renal dose")
    bar(3, 5.2, 1.6, "#5B7DB1", "Levetiracetam")
    bar(0, 5.2, 0.6, "#A6A6A6", "Lactulose, rifaximin, albumin")
    # mental status
    ax = axs["Mental status"]; ax.set_ylim(-0.6, 3.3)
    xs = np.array([0, 1, 2, 3, 4, 5]); ys = np.array([2.0, 1.6, 1.0, 0.4, 1.6, 2.8])
    xx = np.linspace(0, 5, 300); yy = np.interp(xx, xs, ys)
    from scipy.ndimage import gaussian_filter1d
    yy = gaussian_filter1d(yy, 12, mode="nearest")
    ax.fill_between(xx, -0.6, yy, color=NAVY, alpha=0.12, lw=0)
    ax.plot(xx, yy, color=NAVY, lw=3)
    for d, txt, dy, ha in [(0, "Confused, asterixis", 0.35, "left"), (3, "Opens eyes to voice, myoclonus", -0.55, "center"), (5, "Awake, follows commands", 0.3, "right")]:
        yv = np.interp(d, xx, yy)
        ax.plot(d, yv, "o", ms=10, mfc="white", mec=NAVY, mew=2.5, zorder=5)
        ax.text(d + (0.06 if ha == "left" else -0.06 if ha == "right" else 0), yv + dy, txt, ha=ha, va="center", fontsize=14, color=NAVY,
                path_effects=[pe.withStroke(linewidth=4, foreground="white")])
    # labs
    ax = axs["Labs"]; ax.set_ylim(0, 3)
    for y, name, vals, unit in [(2.2, "Ammonia", [92, 88, 85], "µmol/L"), (0.8, "Creatinine", [2.9, 3.4, 3.1], "mg/dL")]:
        ax.plot([0, 3, 5], [y] * 3, color="#D0D0D0", lw=2, zorder=1)
        for d, v in zip([0, 3, 5], vals):
            ax.plot(d, y, "o", ms=6, color="#7F7F7F", zorder=2)
            ax.text(d, y + 0.25, f"{v}", ha="center", va="bottom", fontsize=16, fontweight="bold", color="#3A3A3A")
        ax.text(1.5, y + 0.25, f"{name}, {unit}", ha="center", va="bottom", fontsize=13, color="#595959")
    # EEG
    ax = axs["EEG"]; ax.set_ylim(0, 1)
    for d, txt, col in [(3, "GPDs with triphasic morphology", "#C00000"), (5, "Slowing, no GPDs", TEAL)]:
        ax.plot(d, 0.5, "D", ms=11, color=col)
        ax.text(d - 0.1, 0.5, txt, ha="right", va="center", fontsize=14, color=col, fontweight="bold")
    save(fig, "course-61m.png"); plt.close(fig)


def band_ruler():
    """Frequency ruler for the band reveal: each band holds one second of its own rhythm, its name above it."""
    fig = plt.figure(figsize=(12, 2.7))
    ax = fig.add_axes([0.02, 0.2, 0.96, 0.78]); ax.axis("off")
    ax.set_xlim(0, 26); ax.set_ylim(-0.6, 1.75)
    bands = [("Delta", 0.0, 4.0, 2.0, "#E6EDF6"), ("Theta", 4.0, 8.0, 6.0, "#D3E0EF"), ("Alpha", 8.0, 13.0, 10.0, "#BED1E8"), ("Beta", 13.0, 26.0, 20.0, "#A9C2E0")]
    for name, a, b, f, col in bands:
        ax.add_patch(Rectangle((a, 0), b - a, 1.0, fc=col, ec="white", lw=3))
        tt = np.linspace(0, 1, 1200)
        xx = a + 0.25 + tt * (b - a - 0.5)
        ax.plot(xx, 0.5 + 0.3 * np.sin(2 * np.pi * f * tt), color="#1F2A36", lw=1.6)
        ax.text((a + b) / 2, 1.3, name, ha="center", va="center", fontsize=20, fontweight="bold", color="#1F2A36")
    for hz in [0, 4, 8, 13]:
        ax.plot([hz, hz], [-0.03, -0.15], color="#3A3A3A", lw=1.5)
        ax.text(hz, -0.35, f"{hz}", ha="center", va="center", fontsize=16, color="#3A3A3A")
    ax.text(25.9, -0.35, "Hz", ha="right", va="center", fontsize=16, color="#3A3A3A")
    ax.text(26.0, 1.62, "One second of each", ha="right", va="center", fontsize=14, color="#595959", style="italic")
    fig.savefig(os.path.join(OUT, "band-ruler.png"), dpi=200, facecolor="white", bbox_inches="tight", pad_inches=0.05); plt.close(fig)


if __name__ == "__main__":
    day3_zoom(); lev_trial(); day3_vs_day5(); reading_steps(); percussion(); gpd_strip(); criteria_ruler()
    he_strips(); covert_spectra(); f24_hour6(); pres(); alpha_strip(); flame_raw(); icu_crop(); course_61m(); band_ruler()
    shrink()
