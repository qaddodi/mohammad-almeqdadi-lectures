# Shaded illustrations for "EEG in a Nutshell": the 10-20 head, the double banana and the
# cortical dipole. Drawn with matplotlib, full colour, gradients clipped to shapes.
# usage: python3 eeg_illus.py   (run after eeg_draw.py; overwrites head-1020.png, head-banana.png, dipole.png)
import os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patheffects as pe
from matplotlib import font_manager
from matplotlib.colors import LinearSegmentedColormap
from matplotlib.patches import Circle, Ellipse, Polygon, PathPatch, FancyArrowPatch, Rectangle
from matplotlib.path import Path

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "img")
for f in font_manager.findSystemFonts():
    if "Carlito" in f:
        font_manager.fontManager.addfont(f)
plt.rcParams["font.family"] = "Carlito"

E = {
    "Fp1": (-0.31, 0.95), "Fp2": (0.31, 0.95), "F7": (-0.81, 0.59), "F3": (-0.42, 0.52), "Fz": (0, 0.5),
    "F4": (0.42, 0.52), "F8": (0.81, 0.59), "T7": (-1.0, 0.0), "C3": (-0.5, 0.0), "Cz": (0, 0), "C4": (0.5, 0.0),
    "T8": (1.0, 0.0), "P7": (-0.81, -0.59), "P3": (-0.42, -0.52), "Pz": (0, -0.5), "P4": (0.42, -0.52),
    "P8": (0.81, -0.59), "O1": (-0.31, -0.95), "O2": (0.31, -0.95),
}
INK = "#4A3426"
SKIN = ["#FCEFE4", "#F3DCC9", "#E6C2A6"]
GOLD = ["#FFF4C2", "#E9C455", "#B8862A", "#7E5A17"]


def grad(ax, clip, extent, fn, colors, z, alpha=1.0, n=500):
    """Fill `clip` (a patch already added) with colours from fn(X, Y) in 0..1."""
    x0, x1, y0, y1 = extent
    X, Y = np.meshgrid(np.linspace(x0, x1, n), np.linspace(y0, y1, n))
    cm = LinearSegmentedColormap.from_list("g", colors)
    im = ax.imshow(np.clip(fn(X, Y), 0, 1), extent=extent, origin="lower", cmap=cm, vmin=0, vmax=1,
                   zorder=z, alpha=alpha, interpolation="bilinear")
    im.set_clip_path(clip)
    return im


def soft_shadow(ax, xy, r, z, dx=0.035, dy=-0.05, steps=14, a=0.018):
    for i in range(steps):
        ax.add_patch(Circle((xy[0] + dx, xy[1] + dy), r * (1.0 + 0.007 * i), facecolor="#3B2A20", edgecolor="none", alpha=a, zorder=z))


# ------------------------------------------------------------------ head
HR = 1.14  # head radius in electrode units


def head_base(fig, measure=False, names=True, rect=(0, 0, 1, 1)):
    ax = fig.add_axes(list(rect)); ax.set_aspect("equal"); ax.axis("off")
    ax.set_xlim(-1.5, 1.5); ax.set_ylim(-1.42, 1.58)
    soft_shadow(ax, (0, 0), HR, 0, dx=0.04, dy=-0.06, steps=18, a=0.02)
    # ears
    for sx in (-1, 1):
        ear = Ellipse((sx * (HR + 0.02), -0.02), 0.26, 0.52, facecolor="none", edgecolor=INK, lw=1.4, zorder=2)
        ax.add_patch(ear)
        grad(ax, ear, (sx * HR - 0.2, sx * HR + 0.2, -0.32, 0.3) if sx > 0 else (-HR - 0.2, -HR + 0.2, -0.32, 0.3),
             lambda X, Y, s=sx: 0.25 + 0.6 * np.abs(X - s * (HR - 0.05)) / 0.2, SKIN, 1.5)
        t = np.linspace(-1.1, 1.1, 60)
        ax.plot(sx * (HR + 0.05) + sx * 0.05 * np.cos(t), 0.17 * np.sin(t) - 0.02, color="#B98E72", lw=1.1, zorder=2.2)
    # nose
    nose = PathPatch(Path([(-0.2, 1.04), (-0.13, 1.18), (-0.04, 1.33), (0, 1.335), (0.04, 1.33), (0.13, 1.18), (0.2, 1.04)],
                          [Path.MOVETO, Path.CURVE3, Path.CURVE3, Path.LINETO, Path.CURVE3, Path.CURVE3, Path.LINETO]),
                     facecolor="none", edgecolor=INK, lw=1.4, zorder=2)
    ax.add_patch(nose)
    grad(ax, nose, (-0.22, 0.22, 1.0, 1.36), lambda X, Y: 0.15 + 0.9 * np.abs(X) / 0.2, SKIN, 1.5)
    # scalp
    head = Circle((0, 0), HR, facecolor="none", edgecolor=INK, lw=1.8, zorder=4)
    ax.add_patch(head)
    grad(ax, head, (-HR, HR, -HR, HR), lambda X, Y: np.hypot(X + 0.28, Y - 0.32) / 1.55, SKIN, 3)
    r = np.random.default_rng(11)
    crown = np.array([0.05, -0.45])
    for _ in range(1400):
        rr = HR * np.sqrt(r.uniform(0.0, 0.97)); th = r.uniform(0, 2 * np.pi)
        p0 = np.array([rr * np.cos(th), rr * np.sin(th)])
        d = p0 - crown; d = d / (np.linalg.norm(d) + 1e-9)
        d = d @ np.array([[np.cos(0.5), -np.sin(0.5)], [np.sin(0.5), np.cos(0.5)]])  # a slight swirl from the crown
        L = r.uniform(0.05, 0.11)
        p1 = p0 + L * d
        if np.hypot(*p1) < HR - 0.02:
            ax.plot([p0[0], p1[0]], [p0[1], p1[1]], color="#8C6A52", lw=0.55, alpha=r.uniform(0.12, 0.28), zorder=3.2, solid_capstyle="round")
    if not names:
        return ax
    ax.text(0, 1.39, "Nasion", ha="center", va="bottom", fontsize=13, color="#6B5444", style="italic")
    ax.text(0, -HR - 0.05, "Inion", ha="center", va="top", fontsize=13, color="#6B5444", style="italic")
    ax.text(-HR - 0.24, -0.38, "Left", ha="center", va="top", fontsize=13, color="#6B5444", style="italic")
    ax.text(HR + 0.24, -0.38, "Right", ha="center", va="top", fontsize=13, color="#6B5444", style="italic")
    if measure:
        lc = "#A07F66"
        ax.add_patch(Circle((0, 0), 1.0, facecolor="none", edgecolor=lc, lw=1.0, ls=(0, (4, 3)), zorder=4.5))
        ax.plot([0, 0], [-HR, HR], color=lc, lw=1.0, ls=(0, (4, 3)), zorder=4.5)
        ax.plot([-HR, HR], [0, 0], color=lc, lw=1.0, ls=(0, (4, 3)), zorder=4.5)
        for y, lab in ((1.07, "10%"), (0.75, "20%"), (0.25, "20%"), (-0.25, "20%"), (-0.75, "20%"), (-1.07, "10%")):
            ax.text(0.045, y, lab, ha="left", va="center", fontsize=10.5, color="#7A5C47", zorder=6,
                    path_effects=[pe.withStroke(linewidth=3, foreground="#F6E4D5")])
    return ax


def electrode(ax, x, y, name, r=0.112, mid=False, fs=12.5):
    soft_shadow(ax, (x, y), r, 6.0, dx=0.012, dy=-0.02, steps=8, a=0.06)
    ring = Circle((x, y), r, facecolor="none", edgecolor=GOLD[3], lw=1.1, zorder=7.2)
    ax.add_patch(ring)
    grad(ax, ring, (x - r, x + r, y - r, y + r), lambda X, Y: 0.15 + 0.85 * np.clip((np.hypot(X - x + 0.4 * r, Y - y - 0.45 * r)) / (1.7 * r), 0, 1), GOLD, 7.0)
    inner = Circle((x, y), r * 0.74, facecolor="#EEF3F8" if mid else "#FFFDF8", edgecolor="#9C7A33", lw=0.8, zorder=7.4)
    ax.add_patch(inner)
    hl = matplotlib.patches.Arc((x, y), 1.72 * r, 1.72 * r, theta1=100, theta2=170, color="white", lw=1.6, alpha=0.85, zorder=7.5)
    ax.add_patch(hl)
    ax.text(x, y - 0.003, name, ha="center", va="center", fontsize=fs, fontweight="bold", color="#2B2B2B", zorder=8)


def wire(ax, x, y, color, seed):
    r = np.random.default_rng(seed)
    end = (np.sign(x) * (0.15 + 0.25 * abs(x)) + r.normal(0, 0.03), -1.48)
    c1 = (x * 1.08, y - 0.35)
    c2 = (end[0] * 1.1, -1.05)
    t = np.linspace(0, 1, 80)[:, None]
    P = (1 - t) ** 3 * np.array([x, y]) + 3 * (1 - t) ** 2 * t * np.array(c1) + 3 * (1 - t) * t ** 2 * np.array(c2) + t ** 3 * np.array(end)
    ax.plot(P[:, 0], P[:, 1], color="#2A2A2A", lw=2.4, alpha=0.35, zorder=5, solid_capstyle="round")
    ax.plot(P[:, 0], P[:, 1], color=color, lw=1.6, zorder=5.1, solid_capstyle="round")


def head_1020():
    fig = plt.figure(figsize=(6, 6), dpi=220)
    ax = head_base(fig, measure=True)
    for n, (x, y) in E.items():
        electrode(ax, x, y, n, mid=n.endswith("z"))
    fig.savefig(os.path.join(OUT, "head-1020.png"), facecolor="white"); plt.close(fig)
    print("wrote head-1020.png")


def head_banana():
    fig = plt.figure(figsize=(6, 6), dpi=220)
    ax = head_base(fig)
    chains = [["Fp1", "F7", "T7", "P7", "O1"], ["Fp1", "F3", "C3", "P3", "O1"], ["Fz", "Cz", "Pz"],
              ["Fp2", "F4", "C4", "P4", "O2"], ["Fp2", "F8", "T8", "P8", "O2"]]
    cols = ["#1F4E79", "#2E7D8C", "#7C6A8E", "#2E7D8C", "#1F4E79"]
    for ch, c in zip(chains, cols):
        for a, b in zip(ch, ch[1:]):
            arr = FancyArrowPatch(E[a], E[b], arrowstyle="-|>", mutation_scale=19, lw=3.2, color=c, shrinkA=17, shrinkB=17,
                                  connectionstyle="arc3,rad=0.0", zorder=6.5,
                                  path_effects=[pe.withStroke(linewidth=6.5, foreground="#FFF8F0")])
            ax.add_patch(arr)
    for n, (x, y) in E.items():
        electrode(ax, x, y, n, r=0.105, mid=n.endswith("z"), fs=11.5)
    fig.savefig(os.path.join(OUT, "head-banana.png"), facecolor="white"); plt.close(fig)
    print("wrote head-banana.png")


# ------------------------------------------------------------------ dipole
def wavy(x, y0, amp, seed):
    r = np.random.default_rng(seed)
    ph = r.uniform(0, 6, 3)
    return y0 + amp * (np.sin(x * 0.9 + ph[0]) + 0.5 * np.sin(x * 2.1 + ph[1]) + 0.25 * np.sin(x * 4.3 + ph[2])) / 1.75


def band_patch(ax, x, top, bot, z):
    verts = list(zip(x, top)) + list(zip(x[::-1], bot[::-1]))
    p = Polygon(verts, closed=True, facecolor="none", edgecolor="none", zorder=z)
    ax.add_patch(p)
    return p


def branch(ax, x, y, ang, length, w, depth, r, col, z, spines=False):
    if depth == 0 or length < 0.05:
        return
    x2, y2 = x + length * np.cos(ang), y + length * np.sin(ang)
    ax.plot([x, x2], [y, y2], color=col, lw=w, solid_capstyle="round", zorder=z)
    if spines:
        for t in np.linspace(0.2, 0.9, 3):
            sx, sy = x + t * (x2 - x), y + t * (y2 - y)
            sa = ang + r.choice([-1, 1]) * np.pi / 2
            ax.plot([sx, sx + 0.035 * np.cos(sa)], [sy, sy + 0.035 * np.sin(sa)], color=col, lw=0.5, zorder=z)
    n = 2
    for k in range(n):
        da = r.uniform(0.25, 0.6) * (1 if k == 0 else -1)
        branch(ax, x2, y2, ang + da, length * r.uniform(0.6, 0.78), max(w * 0.7, 0.4), depth - 1, r, col, z, spines)


def pyramidal(ax, x, soma_y, top_y, r, col, fill, z, hero=False):
    lw0 = 2.6 if hero else 2.0
    # apical dendrite, tapering, with obliques
    ys = np.linspace(soma_y + 0.25, top_y - 0.35, 40)
    xs = x + 0.03 * np.sin(ys * 3 + r.uniform(0, 6))
    for i in range(len(ys) - 1):
        ax.plot(xs[i:i + 2], ys[i:i + 2], color=col, lw=lw0 * (1 - 0.55 * i / len(ys)), solid_capstyle="round", zorder=z)
    for yy in np.linspace(soma_y + 0.8, top_y - 1.0, 3):
        side = r.choice([-1, 1])
        branch(ax, x, yy, np.pi / 2 + side * r.uniform(0.7, 1.0), 0.42, 1.0, 2, r, col, z)
        branch(ax, x, yy + 0.25, np.pi / 2 - side * r.uniform(0.7, 1.0), 0.36, 0.9, 2, r, col, z)
    # tuft in layer I
    for a in (np.pi / 2 + 0.55, np.pi / 2 + 0.15, np.pi / 2 - 0.2, np.pi / 2 - 0.6):
        branch(ax, xs[-1], ys[-1], a, 0.24, 1.0, 3, r, col, z)
    # basal dendrites
    for a in (-0.35, -0.9, -np.pi + 0.35, -np.pi + 0.9, -np.pi / 2 - 0.15):
        branch(ax, x + 0.18 * np.cos(a), soma_y + 0.02 + 0.1 * np.sin(a), a, 0.33, 1.1, 3, r, col, z)
    # axon with myelin
    ax.plot([x, x + 0.02], [soma_y - 0.15, 0.0], color=col, lw=1.0, zorder=z)
    for yy in np.arange(soma_y - 0.9, 0.1, -0.42):
        ax.add_patch(FancyArrowPatch((x + 0.012, yy), (x + 0.016, yy - 0.28), arrowstyle="-", lw=3.6, color="#EDE3D3", zorder=z + 0.1))
    # soma
    sm = Polygon([(x - 0.24, soma_y - 0.16), (x + 0.24, soma_y - 0.16), (x + 0.05, soma_y + 0.32), (x - 0.05, soma_y + 0.32)],
                 closed=True, facecolor="none", edgecolor=col, lw=1.2, zorder=z + 0.3)
    ax.add_patch(sm)
    grad(ax, sm, (x - 0.25, x + 0.25, soma_y - 0.17, soma_y + 0.33), lambda X, Y: np.hypot(X - x + 0.07, Y - soma_y - 0.07) / 0.3, fill, z + 0.2, n=120)
    ax.add_patch(Circle((x - 0.01, soma_y + 0.02), 0.055, facecolor="#6E3B3B" if hero else "#8F6363", edgecolor="none", zorder=z + 0.4))


def dipole():
    fig = plt.figure(figsize=(9.6, 7.0), dpi=200)
    ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 14.4); ax.set_ylim(0, 10.5); ax.axis("off")
    X = np.linspace(0, 11.2, 400)
    b = {  # boundaries, top to bottom
        "hair": np.full_like(X, 10.5), "scalp": wavy(X, 9.25, 0.05, 1), "skull": wavy(X, 8.35, 0.06, 2),
        "dura": wavy(X, 6.95, 0.05, 3), "csf": wavy(X, 6.78, 0.04, 4), "pia": wavy(X, 6.25, 0.05, 5),
        "wm": wavy(X, 1.6, 0.12, 6), "bot": np.zeros_like(X)}
    # scalp
    p = band_patch(ax, X, b["scalp"], b["skull"], 1)
    grad(ax, p, (0, 11.2, 8.2, 9.4), lambda X_, Y: 1 - (Y - 8.25) / 1.05, ["#F7E6D8", "#EFCDB6", "#E3AF95"], 1)
    ax.plot(X, b["scalp"], color="#B98267", lw=1.6, zorder=1.5)
    r = np.random.default_rng(7)
    for hx in np.arange(0.35, 11.0, 0.32):
        if abs(hx - 5.6) < 0.55:
            continue  # parted under the electrode
        fy = 8.6 + r.uniform(-0.1, 0.1)
        ax.add_patch(Ellipse((hx, fy), 0.09, 0.22, facecolor="#C99880", edgecolor="#9A6A55", lw=0.6, zorder=1.6))
        lean = r.uniform(-0.35, 0.35)
        t = np.linspace(0, 1, 30)
        ax.plot(hx + lean * t ** 1.5 + 0.04 * np.sin(t * 5), fy + 0.1 + t * (10.15 - fy + r.uniform(-0.25, 0.1)), color="#4B3526", lw=0.9, alpha=0.85, zorder=1.7)
    # skull: outer table, diploe, inner table
    p = band_patch(ax, X, b["skull"], b["dura"], 1)
    grad(ax, p, (0, 11.2, 6.9, 8.4), lambda X_, Y: 0.5 + 0.35 * np.sin(X_ * 1.3) * 0.2, ["#EFE5CF", "#E6D8B9", "#D9C69F"], 1)
    for yy, h in ((b["skull"] - 0.28, 0.28), (b["dura"], 0.26)):
        q = band_patch(ax, X, yy + h, yy, 1.2)
        q.set_facecolor("#F6F0E1"); q.set_edgecolor("#B8A27A"); q.set_linewidth(0.6)
    for _ in range(170):
        cx, cy = r.uniform(0.1, 11.1), r.uniform(7.3, 7.95)
        ax.add_patch(Ellipse((cx, cy), r.uniform(0.07, 0.2), r.uniform(0.05, 0.13), angle=r.uniform(0, 180),
                             facecolor="#C9A98A", edgecolor="#A88864", lw=0.4, alpha=0.75, zorder=1.3))
    ax.plot(X, b["skull"], color="#9F8A62", lw=1.3, zorder=1.5)
    # dura
    q = band_patch(ax, X, b["dura"], b["csf"], 1.4); q.set_facecolor("#E2CFC0"); q.set_edgecolor("#A68B78"); q.set_linewidth(0.6)
    # CSF with arachnoid trabeculae
    p = band_patch(ax, X, b["csf"], b["pia"], 1)
    grad(ax, p, (0, 11.2, 6.2, 6.8), lambda X_, Y: (Y - 6.2) / 0.6, ["#D6E7F3", "#EAF3FA"], 1)
    for tx in np.arange(0.3, 11.0, 0.45):
        t = np.linspace(0, 1, 20)
        ax.plot(tx + 0.06 * np.sin(t * 6 + tx), 6.3 + t * 0.42, color="#9FB8CC", lw=0.6, zorder=1.2)
    # grey matter, darker toward the surface; layer marks
    p = band_patch(ax, X, b["pia"], b["wm"], 1)
    grad(ax, p, (0, 11.2, 1.4, 6.35), lambda X_, Y: (Y - 1.5) / 4.8, ["#EBDADA", "#E2C9CB", "#D9B9BE"], 1)
    ax.plot(X, b["pia"], color="#B07A86", lw=1.2, zorder=1.5)
    for _ in range(900):
        cx, cy = r.uniform(0.1, 11.1), r.uniform(1.8, 6.1)
        ax.add_patch(Circle((cx, cy), r.uniform(0.012, 0.03), facecolor="#B88A94", edgecolor="none", alpha=0.5, zorder=1.25))
    # white matter
    p = band_patch(ax, X, b["wm"], b["bot"], 1)
    grad(ax, p, (0, 11.2, 0, 1.8), lambda X_, Y: Y / 1.8, ["#F4EFE8", "#F8F4EE"], 1)
    for k in range(9):
        ax.plot(X, wavy(X, 0.15 + 0.15 * k, 0.05, 20 + k), color="#E2D7C8", lw=0.8, zorder=1.2)
    # neurons
    xs = np.arange(0.85, 11.0, 1.35)
    for i, x in enumerate(xs):
        hero = i == 4
        pyramidal(ax, x, 2.55 + r.uniform(-0.12, 0.12), 6.2, np.random.default_rng(30 + i),
                  "#6E3B3B" if hero else "#9C6E6E", ["#E7B3B3", "#C27F7F", "#8F4F4F"] if hero else ["#EBC9C9", "#D2A3A3", "#B07D7D"], 3 if hero else 2.5, hero)
    # current in the hero cell, field lines around it
    hx = xs[4]
    ax.add_patch(FancyArrowPatch((hx + 0.16, 5.4), (hx + 0.16, 3.3), arrowstyle="-|>", mutation_scale=16, lw=2.0, color="#1F4E79", zorder=4))
    for s in (-1, 1):
        for k, wdt in enumerate((0.55, 0.95)):
            t = np.linspace(0.08, 0.92, 60)
            px = hx + s * wdt * np.sin(np.pi * t)
            py = 2.55 + t * (5.85 - 2.55)
            ax.plot(px, py, color="#1F4E79", lw=1.1, ls=(0, (3, 2.5)), alpha=0.7, zorder=3.5)
            j = 42
            ax.add_patch(FancyArrowPatch((px[j - 1], py[j - 1]), (px[j], py[j]), arrowstyle="-|>", mutation_scale=9, lw=0, color="#1F4E79", alpha=0.8, zorder=3.6))
    # sinks and sources along the sheet
    for x in xs:
        ax.text(x + 0.42, 5.85, "–", fontsize=24, ha="center", va="center", color="#1F4E79", fontweight="bold", zorder=5,
                path_effects=[pe.withStroke(linewidth=3, foreground="#F3E6E8")])
        ax.text(x + 0.42, 2.35, "+", fontsize=21, ha="center", va="center", color="#C00000", fontweight="bold", zorder=5,
                path_effects=[pe.withStroke(linewidth=3, foreground="#EEDFE0")])
    # synapses on the hero tuft
    for dx, dy in ((-0.25, 5.95), (0.05, 6.02), (0.28, 5.92)):
        ax.add_patch(Circle((hx + dx, dy), 0.06, facecolor="#2E7D8C", edgecolor="white", lw=0.6, zorder=6))
    # electrode: gel, cup, wire
    ex = 5.6
    sy = np.interp(ex, X, b["scalp"])
    gel = Ellipse((ex, sy + 0.12), 1.0, 0.42, facecolor="#BFD9EA", edgecolor="#8FB3CB", lw=0.8, alpha=0.9, zorder=2)
    ax.add_patch(gel)
    cup = PathPatch(Path([(ex - 0.42, sy + 0.18), (ex - 0.42, sy + 0.62), (ex, sy + 0.66), (ex + 0.42, sy + 0.62), (ex + 0.42, sy + 0.18), (ex - 0.42, sy + 0.18)],
                         [Path.MOVETO, Path.CURVE3, Path.CURVE3, Path.CURVE3, Path.CURVE3, Path.CLOSEPOLY]),
                    facecolor="none", edgecolor="#7E5A17", lw=1.2, zorder=2.6)
    ax.add_patch(cup)
    grad(ax, cup, (ex - 0.43, ex + 0.43, sy + 0.15, sy + 0.7), lambda X_, Y: 0.1 + 0.9 * np.abs(X_ - ex + 0.15) / 0.55, GOLD, 2.5, n=150)
    t = np.linspace(0, 1, 60)
    ax.plot(ex + 0.0 + 1.6 * t ** 2, sy + 0.62 + t * 0.8, color="#2E5E8C", lw=3.0, solid_capstyle="round", zorder=2.7)
    # labels, right column
    lab = dict(fontsize=21, color="#3A3A3A", va="center", ha="left")
    lx = 11.55
    for y, txt in ((9.95, "Hair"), (8.8, "Scalp"), (7.65, "Skull"), (6.88, "Dura"), (6.5, "CSF"), (4.3, "Cortex"), (0.8, "White matter")):
        ax.text(lx, y, txt, **lab)
        ax.plot([11.2, lx - 0.08], [y, y], color="#8C8C8C", lw=0.8)
    ax.text(ex + 1.75, sy + 1.25, "Electrode in gel", fontsize=20, color="#3A3A3A", va="bottom", ha="left")
    ax.text(lx, 3.05, "Pyramidal\nneurons", fontsize=19, color="#6E3B3B", va="center", ha="left", style="italic")
    ax.plot([xs[-1] + 0.3, lx - 0.08], [2.7, 3.05], color="#B08A8A", lw=0.8)
    ax.text(lx, 5.6, "Synaptic input\non the dendrites", fontsize=19, color="#2E7D8C", va="center", ha="left", style="italic")
    ax.plot([hx + 0.36, lx - 0.08], [5.95, 5.6], color="#7FB0B8", lw=0.8, zorder=2)
    fig.savefig(os.path.join(OUT, "dipole.png"), facecolor="white"); plt.close(fig)
    print("wrote dipole.png")


# ------------------------------------------------------------------ Caton 1875
def caton():
    """Caton's set-up, redrawn: electrodes on the smooth (lissencephalic) rabbit cortex, wires to a
    Thomson reflecting galvanometer, a lamp beam off its mirror onto a scale on the wall."""
    fig = plt.figure(figsize=(8, 6.4), dpi=200)
    ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 12.5); ax.set_ylim(0, 10); ax.axis("off")
    # wall and table
    wall = Rectangle((0, 2.2), 12.5, 7.8, facecolor="none", edgecolor="none"); ax.add_patch(wall)
    grad(ax, wall, (0, 12.5, 2.2, 10), lambda X, Y: 0.25 + 0.6 * np.hypot(X - 6.5, Y - 7.5) / 9, ["#FBF5EA", "#F1E6D3", "#E3D3B8"], 0)
    table = Polygon([(0, 0), (12.5, 0), (12.5, 2.3), (0, 2.3)], closed=True, facecolor="none", edgecolor="none"); ax.add_patch(table)
    grad(ax, table, (0, 12.5, 0, 2.3), lambda X, Y: 0.2 + 0.7 * (2.3 - Y) / 2.3 + 0.08 * np.sin(X * 7 + Y * 2), ["#B98A5E", "#9A6B43", "#6F4A2C"], 0.5)
    r = np.random.default_rng(3)
    for k in range(26):
        y0 = r.uniform(0.1, 2.2); t = np.linspace(0, 12.5, 200)
        ax.plot(t, y0 + 0.03 * np.sin(t * r.uniform(0.6, 1.4) + k), color="#5E3D24", lw=0.5, alpha=0.35, zorder=0.6)
    ax.plot([0, 12.5], [2.3, 2.3], color="#5E3D24", lw=1.6, zorder=0.7)
    # wall scale with glowing spot
    sx = 10.2
    sc = Rectangle((sx, 4.6), 0.55, 4.6, facecolor="#FFFDF6", edgecolor="#6B5444", lw=1.3, zorder=2); ax.add_patch(sc)
    for i, yy in enumerate(np.arange(4.8, 9.1, 0.2)):
        ax.plot([sx, sx + (0.3 if i % 5 == 0 else 0.17)], [yy, yy], color="#6B5444", lw=0.9 if i % 5 == 0 else 0.6, zorder=2.1)
    spot = (sx + 0.28, 7.6)
    # beams: lamp -> mirror -> scale, soft glow
    lamp = (1.6, 6.15); mirror = (5.9, 5.55)
    for w, a in ((14, 0.05), (8, 0.08), (4, 0.15), (1.6, 0.9)):
        ax.plot([lamp[0], mirror[0]], [lamp[1], mirror[1]], color="#F2C230", lw=w, alpha=a, solid_capstyle="round", zorder=3)
        ax.plot([mirror[0], spot[0]], [mirror[1], spot[1]], color="#F2C230", lw=w, alpha=a, solid_capstyle="round", zorder=3)
    for rr, a in ((0.55, 0.08), (0.38, 0.15), (0.24, 0.3), (0.13, 0.9)):
        ax.add_patch(Circle(spot, rr, facecolor="#FFD84D", edgecolor="none", alpha=a, zorder=3.2))
    ax.add_patch(FancyArrowPatch((sx + 1.05, 6.6), (sx + 1.05, 8.6), arrowstyle="<|-|>", mutation_scale=15, lw=1.6, color="#C00000", zorder=3))
    # oil lamp
    base = Ellipse((1.6, 2.45), 1.3, 0.35, facecolor="none", edgecolor="#6B4A1E", lw=1.1, zorder=4); ax.add_patch(base)
    grad(ax, base, (0.9, 2.3, 2.25, 2.65), lambda X, Y: np.abs(X - 1.4) / 0.8, GOLD, 3.9, n=120)
    stem = Polygon([(1.45, 2.5), (1.75, 2.5), (1.7, 4.4), (1.5, 4.4)], closed=True, facecolor="none", edgecolor="#6B4A1E", lw=1.1, zorder=4); ax.add_patch(stem)
    grad(ax, stem, (1.4, 1.8, 2.5, 4.4), lambda X, Y: np.abs(X - 1.55) / 0.25, GOLD, 3.9, n=120)
    font = Ellipse((1.6, 4.75), 1.1, 0.8, facecolor="none", edgecolor="#6B4A1E", lw=1.1, zorder=4); ax.add_patch(font)
    grad(ax, font, (1.05, 2.15, 4.35, 5.15), lambda X, Y: np.hypot(X - 1.4, Y - 4.95) / 0.7, GOLD, 3.9, n=120)
    chim = PathPatch(Path([(1.35, 5.1), (1.2, 5.6), (1.38, 6.1), (1.45, 7.0), (1.75, 7.0), (1.82, 6.1), (2.0, 5.6), (1.85, 5.1), (1.35, 5.1)],
                          [Path.MOVETO, Path.CURVE3, Path.CURVE3, Path.LINETO, Path.LINETO, Path.CURVE3, Path.CURVE3, Path.LINETO, Path.CLOSEPOLY]),
                     facecolor="#EAF2F5", edgecolor="#8FA7B3", lw=1.0, alpha=0.75, zorder=4.2)
    ax.add_patch(chim)
    for rr, a in ((0.7, 0.06), (0.45, 0.12), (0.28, 0.25)):
        ax.add_patch(Circle(lamp, rr, facecolor="#FFE08A", edgecolor="none", alpha=a, zorder=4.1))
    ax.add_patch(Ellipse((lamp[0], lamp[1] - 0.05), 0.2, 0.46, facecolor="#FFB52E", edgecolor="none", zorder=4.3))
    ax.add_patch(Ellipse((lamp[0], lamp[1] - 0.1), 0.1, 0.26, facecolor="#FFF3B0", edgecolor="none", zorder=4.4))
    # galvanometer on three feet, brass ring, glass face, coil, hanging mirror
    gx = 5.9
    for fx in (-0.75, 0, 0.75):
        ax.plot([gx + fx * 0.4, gx + fx], [3.8, 2.45], color="#5C4215", lw=2.2, zorder=4)
        ax.add_patch(Ellipse((gx + fx, 2.42), 0.28, 0.1, facecolor="#7E5A17", edgecolor="#4A3410", lw=0.6, zorder=4))
    body = Circle((gx, 5.0), 1.25, facecolor="none", edgecolor="#5C4215", lw=1.4, zorder=5); ax.add_patch(body)
    grad(ax, body, (gx - 1.25, gx + 1.25, 3.75, 6.25), lambda X, Y: 0.1 + 0.9 * np.hypot(X - gx + 0.5, Y - 5.6) / 2.2, GOLD, 4.9)
    face = Circle((gx, 5.0), 0.95, facecolor="none", edgecolor="#7E5A17", lw=1.0, zorder=5.2); ax.add_patch(face)
    grad(ax, face, (gx - 0.95, gx + 0.95, 4.05, 5.95), lambda X, Y: np.hypot(X - gx, Y - 5.0) / 0.95, ["#F5F0E6", "#E6DCCB", "#CDBFA8"], 5.1)
    coil = Ellipse((gx, 5.0), 1.2, 1.45, facecolor="none", edgecolor="#A0522D", lw=7, alpha=0.9, zorder=5.3); ax.add_patch(coil)
    for k in range(7):
        ax.add_patch(Ellipse((gx, 5.0), 1.2 - 0.02 * k, 1.45 - 0.02 * k, facecolor="none", edgecolor="#6E3518", lw=0.4, alpha=0.6, zorder=5.35))
    ax.plot([gx, gx], [6.25, 5.75], color="#4A3410", lw=0.7, zorder=5.4)
    mir = Ellipse(mirror, 0.3, 0.42, facecolor="#D7E7F1", edgecolor="#4A5A66", lw=1.0, zorder=5.5); ax.add_patch(mir)
    ax.add_patch(Ellipse((mirror[0] - 0.05, mirror[1] + 0.08), 0.08, 0.14, facecolor="white", edgecolor="none", zorder=5.6))
    ax.add_patch(matplotlib.patches.Arc((gx, 5.0), 2.2, 2.2, theta1=100, theta2=165, color="white", lw=2.2, alpha=0.6, zorder=5.6))
    for tx in (-0.35, 0.35):
        ax.add_patch(Circle((gx + tx, 3.95), 0.09, facecolor="#C9A227", edgecolor="#4A3410", lw=0.8, zorder=5.6))
    # rabbit brain on a board, smooth cortex, two electrodes
    board = Polygon([(7.2, 2.35), (10.3, 2.35), (9.9, 2.95), (7.6, 2.95)], closed=True, facecolor="#D9BF97", edgecolor="#7A5A38", lw=1.0, zorder=4)
    ax.add_patch(board)
    bx, by = 8.75, 3.25
    for sxn in (-1, 1):
        hemi = Ellipse((bx + sxn * 0.36, by), 0.72, 0.62, facecolor="none", edgecolor="#8A5A5A", lw=1.1, zorder=4.6); ax.add_patch(hemi)
        grad(ax, hemi, (bx + sxn * 0.36 - 0.36, bx + sxn * 0.36 + 0.36, by - 0.31, by + 0.31),
             lambda X, Y, c=bx + sxn * 0.36: np.hypot(X - c + 0.12, Y - by - 0.12) / 0.45, ["#F6D9D6", "#E6B4B0", "#C98C88"], 4.5, n=150)
        ax.add_patch(Ellipse((bx + sxn * 0.2, by + 0.38), 0.18, 0.22, facecolor="#E7B9B4", edgecolor="#8A5A5A", lw=0.9, zorder=4.4))
    for k, (ex, ey) in enumerate(((bx - 0.38, by + 0.05), (bx + 0.35, by - 0.08))):
        ax.add_patch(Circle((ex, ey), 0.07, facecolor="#BFBFBF", edgecolor="#333333", lw=0.8, zorder=4.9))
        t = np.linspace(0, 1, 60)
        cx = [ex, ex - 0.4 - 0.2 * k, gx + 0.6 + 0.1 * k, gx - 0.35 + 0.7 * k]
        cy = [ey, ey + 1.3, 1.0, 3.95]
        P = np.array([(1 - t) ** 3 * cx[0] + 3 * (1 - t) ** 2 * t * cx[1] + 3 * (1 - t) * t ** 2 * cx[2] + t ** 3 * cx[3],
                      (1 - t) ** 3 * cy[0] + 3 * (1 - t) ** 2 * t * cy[1] + 3 * (1 - t) * t ** 2 * cy[2] + t ** 3 * cy[3]])
        ax.plot(P[0], P[1], color="#3A2A1A", lw=1.6, zorder=4.8)
    kw = dict(fontsize=20, color="#2B2B2B")
    ax.text(1.6, 7.35, "Lamp", ha="center", va="bottom", **kw)
    ax.text(gx, 6.5, "Galvanometer:\nthe current turns\na small mirror", ha="center", va="bottom", **kw)
    ax.text(sx + 0.28, 9.35, "Scale on the wall", ha="center", va="bottom", **kw)
    ax.text(sx - 0.15, 6.9, "The spot\nof light\nmoves", ha="right", va="center", fontsize=18, color="#7A5C00", style="italic")
    ax.text(bx, 1.75, "Electrodes on the\nexposed cortex", ha="center", va="top", fontsize=20, color="#FFF6E8")
    fig.savefig(os.path.join(OUT, "caton-setup.png"), facecolor="white"); plt.close(fig)
    print("wrote caton-setup.png")


def head_f7():
    """Small head for the phase-reversal answer: the left temporal chain, F7 lit."""
    fig = plt.figure(figsize=(4.2, 4.2), dpi=220)
    ax = head_base(fig)
    ax.set_xlim(-1.66, 1.66)
    chain = ["Fp1", "F7", "T7", "P7", "O1"]
    for a, b in zip(chain, chain[1:]):
        ax.add_patch(FancyArrowPatch(E[a], E[b], arrowstyle="-|>", mutation_scale=17, lw=3.0, color="#1F4E79", shrinkA=16, shrinkB=16,
                                     zorder=6.5, path_effects=[pe.withStroke(linewidth=6, foreground="#FFF8F0")]))
    x, y = E["F7"]
    for i in range(16):
        ax.add_patch(Circle((x, y), 0.14 + 0.022 * i, facecolor="#C00000", edgecolor="none", alpha=0.045, zorder=6.6))
    for n, (ex, ey) in E.items():
        electrode(ax, ex, ey, n, r=0.105, mid=n.endswith("z"), fs=10.5)
    ax.add_patch(Circle((x, y), 0.125, facecolor="none", edgecolor="#C00000", lw=2.6, zorder=8.5))
    fig.savefig(os.path.join(OUT, "head-f7.png"), facecolor="white"); plt.close(fig)
    print("wrote head-f7.png")


def cortex_patch():
    """Two views of the cortical surface from above, a small and a large patch firing, with what the scalp electrode records over each."""
    fig = plt.figure(figsize=(12, 6.2), dpi=200)
    r = np.random.default_rng(5)
    for k, (rad, area, spike_amp) in enumerate(((0.38, "About 2 cm²", 0.0), (1.05, "About 10 cm²", 1.0))):
        ax = fig.add_axes([0.02 + 0.5 * k, 0.0, 0.46, 1.0]); ax.set_xlim(-2.6, 2.6); ax.set_ylim(-2.75, 3.6); ax.set_aspect("equal"); ax.axis("off")
        # the cortical sheet, seen from above: an oval of folded gyri
        sheet = Ellipse((0, -0.75), 4.8, 2.6, facecolor="none", edgecolor="#9C6E6E", lw=1.4, zorder=3)
        ax.add_patch(sheet)
        grad(ax, sheet, (-2.4, 2.4, -2.05, 0.55), lambda X, Y: 0.15 + 0.7 * np.hypot(X / 2.4, (Y + 0.75) / 1.3), ["#F1DCDC", "#E3C1C3", "#C99A9F"], 1)
        rr = np.random.default_rng(12)
        for j in range(15):  # sulci: wandering darker lines
            x0, y0 = rr.uniform(-2.0, 2.0), rr.uniform(-1.8, 0.3)
            ang = rr.uniform(0, np.pi); L = rr.uniform(0.6, 1.5)
            t = np.linspace(0, 1, 60)
            xs = x0 + L * t * np.cos(ang) + 0.12 * np.sin(t * 9 + j)
            ys = y0 + 0.5 * L * t * np.sin(ang) + 0.08 * np.cos(t * 7 + j)
            line, = ax.plot(xs, ys, color="#A87479", lw=2.2, alpha=0.55, solid_capstyle="round", zorder=2)
            line.set_clip_path(sheet)
            line2, = ax.plot(xs + 0.03, ys - 0.03, color="#F7E8E8", lw=1.0, alpha=0.7, solid_capstyle="round", zorder=2.1)
            line2.set_clip_path(sheet)
        # firing patch: a red glow
        for i in range(22):
            g = Ellipse((0.1, -0.7), 2 * rad * (1 + 0.035 * i), rad * (1 + 0.035 * i), facecolor="#C00000", edgecolor="none", alpha=0.05, zorder=2.5)
            ax.add_patch(g); g.set_clip_path(sheet)
        ax.add_patch(Ellipse((0.1, -0.7), 2 * rad, rad, facecolor="none", edgecolor="#C00000", lw=1.8, ls=(0, (4, 2)), zorder=3.2))
        ax.text(0.1, -2.15, area + " firing together", ha="center", va="top", fontsize=19, fontweight="bold", color="#C00000")
        # scalp and skull layers above, drawn as a thin slab, and the electrode
        slab = Rectangle((-0.9, 0.85), 2.0, 0.42, facecolor="none", edgecolor="#B8A27A", lw=1.0, zorder=3)
        ax.add_patch(slab)
        grad(ax, slab, (-0.9, 1.1, 0.85, 1.27), lambda X, Y: (Y - 0.85) / 0.42, ["#E6D8B9", "#F3DCC9"], 2)
        ax.text(1.2, 1.06, "Skull and scalp", ha="left", va="center", fontsize=14, color="#6B5444", style="italic")
        ax.plot([0.1, 0.1], [0.6, 0.83], color="#9C8C7C", lw=1.0, ls=(0, (2, 2)))
        electrode(ax, 0.1, 1.48, "", r=0.2)
        # the trace the electrode records
        t = np.linspace(0, 2, 600)
        y = 0.04 * np.sin(2 * np.pi * 9 * t + 1) + 0.03 * r.standard_normal(600).cumsum() * 0.05
        y = y - y.mean()
        sp = spike_amp * (0.62 * np.exp(-((t - 1.0) ** 2) / (2 * 0.012 ** 2)) - 0.2 * np.exp(-((t - 1.16) ** 2) / (2 * 0.06 ** 2)))
        ax.plot(-1.9 + 1.9 * t, 2.55 + y + sp, color="black", lw=1.6, zorder=4)
        ax.plot([0.1, 0.1], [1.7, 2.25], color="#2E5E8C", lw=2.2, zorder=3)
        ax.text(0.1, 3.45, "A spike on the scalp" if spike_amp else "Nothing on the scalp", ha="center", va="top", fontsize=19,
                fontweight="bold", color="black")
    fig.savefig(os.path.join(OUT, "cortex-patch.png"), facecolor="white"); plt.close(fig)
    print("wrote cortex-patch.png")


def chain_profile():
    """Why the deflections point at each other: how negative each electrode is, and what each bipolar channel shows."""
    names = ["Fp1", "F7", "T7", "P7", "O1"]
    v = np.array([-35, -100, -40, -8, -2])  # µV at each electrode, maximum at F7
    S = 2.4  # spacing between electrodes
    fig = plt.figure(figsize=(12, 7.4), dpi=200)
    ax = fig.add_axes([0.0, 0.0, 1.0, 1.0]); ax.set_aspect("equal"); ax.axis("off")
    xs = np.arange(5) * S
    xx = np.linspace(0, 4 * S, 400)
    prof = np.interp(xx, xs, -v) / 100 * 2.2
    poly = Polygon(np.c_[np.r_[xx, xx[::-1]], np.r_[0.35 + prof, np.full_like(xx, 0.35)]], closed=True, facecolor="#D2DCE8", edgecolor="#1F4E79", lw=2.2, zorder=3)
    ax.add_patch(poly)
    for x, n, val in zip(xs, names, v):
        electrode(ax, x, 0.0, n, r=0.34, fs=15)
        ax.text(x + (0.2 if n not in ("F7", "Fp1") else 0), 0.75 - val / 100 * 2.2, f"{val} µV", ha="left" if n not in ("F7", "Fp1") else "center", va="bottom",
                fontsize=16, color="#1F4E79", fontweight="bold", path_effects=[pe.withStroke(linewidth=4, foreground="white")], zorder=5)
    ax.text(-0.6, 3.8, "How negative each electrode is (negative drawn up)", ha="left", va="center", fontsize=17, color="#3A3A3A")
    ax.text(-0.6, -1.0, "Each channel is the first electrode minus the second; a positive result is drawn down", ha="left", va="center", fontsize=17, color="#3A3A3A")
    for i in range(4):
        d = v[i] - v[i + 1]
        cx = (i + 0.5) * S
        y0 = -3.1
        h = -d / 100 * 1.6
        col = "#C00000" if i < 2 else "#7F7F7F"
        # the channel itself: a short trace with the spike drawn the way the EEG draws it (positive down)
        tx = np.linspace(cx - 1.0, cx + 1.0, 300)
        sh = np.exp(-((tx - cx) / 0.09) ** 2) - 0.25 * np.exp(-((tx - cx - 0.35) / 0.2) ** 2)
        ax.plot(tx, y0 + h * sh, color=col, lw=3.0, solid_capstyle="round", zorder=4)
        ax.text(cx, -4.75, f"{names[i]}-{names[i + 1]}", ha="center", va="center", fontsize=19, fontweight="bold")
        ax.text(cx, -5.35, f"{v[i]} − ({v[i + 1]}) = {d:+d}", ha="center", va="center", fontsize=17, color="#404040")
    ax.text(1.0 * S, -1.75, "Fp1-F7 down, F7-T7 up: they point at F7", ha="center", va="center", fontsize=18, fontweight="bold", color="#C00000")
    ax.set_xlim(-0.8, 4 * S + 0.8); ax.set_ylim(-5.8, 4.1)
    fig.savefig(os.path.join(OUT, "chain-profile.png"), facecolor="white", bbox_inches="tight", pad_inches=0.1); plt.close(fig)
    print("wrote chain-profile.png")

def flat_map(fname, values, color, label_names=(), caption_front=True):
    """Scalp map seen from above on the same flat head as the montage diagram (nose up, left on the left):
    the field interpolated between the 19 electrodes, color only inside the head, strongest color at the peak."""
    from scipy.interpolate import RBFInterpolator
    names = list(E)
    P = np.array([E[n] for n in names]); v = np.array([values[n] for n in names], float)
    v = v / (v.max() + 1e-12)
    fig = plt.figure(figsize=(6, 6.2), dpi=220)
    ax = head_base(fig, names=False, rect=(0, 0, 1, 0.97))
    X, Y = np.meshgrid(np.linspace(-HR, HR, 500), np.linspace(-HR, HR, 500))
    rbf = RBFInterpolator(P, v, kernel="thin_plate_spline", smoothing=0.002)
    Zraw = np.clip(rbf(np.c_[X.ravel(), Y.ravel()]).reshape(X.shape), 0, 1)
    Z = Zraw * np.clip((1.2 - np.hypot(X, Y)) / 0.12, 0, 1)  # fades out just past the electrode ring
    rgba = np.zeros(X.shape + (4,)); rgba[..., :3] = matplotlib.colors.to_rgb(color); rgba[..., 3] = 0.78 * np.clip(Z, 0, 1) ** 1.2
    head = Circle((0, 0), HR - 0.01, facecolor="none", edgecolor="none", zorder=4.6); ax.add_patch(head)
    im = ax.imshow(rgba, extent=(-HR, HR, -HR, HR), origin="lower", zorder=4.5, interpolation="bilinear"); im.set_clip_path(head)
    cs = ax.contour(X, Y, np.where(np.hypot(X, Y) < 1.1, Zraw, np.nan), levels=[0.35, 0.6, 0.85], colors=[color], linewidths=1.2, alpha=0.55, zorder=4.7)
    for c in cs.collections if hasattr(cs, "collections") else [cs]:
        c.set_clip_path(head)
    for n, (ex, ey) in E.items():
        ax.add_patch(Circle((ex, ey), 0.05, facecolor="#3A2C22", edgecolor="none", zorder=7))
    for n in label_names:
        ex, ey = E[n]
        ax.text(ex, ey + 0.1, n, ha="center", va="bottom", fontsize=19, fontweight="bold", color="#1A1A1A", zorder=8,
                path_effects=[pe.withStroke(linewidth=3, foreground="white")])
    ax.text(0, 1.38, "Front", ha="center", va="bottom", fontsize=14, color="#6B5444", style="italic")
    ax.text(-HR - 0.22, -0.34, "L", ha="center", va="top", fontsize=14, color="#6B5444", style="italic")
    ax.text(HR + 0.22, -0.34, "R", ha="center", va="top", fontsize=14, color="#6B5444", style="italic")
    fig.savefig(os.path.join(OUT, fname), facecolor="white"); plt.close(fig)
    print("wrote", fname)


def acns_where():
    """The five ACNS 'where' terms on flat heads (nose up, as on the montage diagram), each with a short strip
    underneath that shows the timing: G in step on both sides, BI and UI each focus on its own schedule."""
    RED = "#C00000"
    pats = [
        ("G", "Generalized", [("all",)], [("Left", [0.4, 1.4, 2.4, 3.4], 1.0), ("Right", [0.4, 1.4, 2.4, 3.4], 1.0)]),
        ("L", "Lateralized", [("left",)], [("Left", [0.4, 1.4, 2.4, 3.4], 1.0), ("Right", [0.4, 1.4, 2.4, 3.4], 0.25)]),
        ("BI", "Bilateral independent", [(-0.62, 0.1, 0.36), (0.62, -0.15, 0.36)], [("Left", [0.3, 1.5, 2.7], 1.0), ("Right", [0.85, 2.2, 3.5], 1.0)]),
        ("UI", "Unilateral independent", [(-0.55, 0.5, 0.3), (-0.55, -0.5, 0.3)], [("Left front", [0.3, 1.5, 2.7], 1.0), ("Left back", [0.85, 2.2, 3.5], 1.0)]),
        ("Mf", "Multifocal", [(-0.55, 0.5, 0.27), (0.58, 0.42, 0.27), (0.45, -0.58, 0.27)],
         [("Left front", [0.3, 1.9], 1.0), ("Right front", [1.0, 2.9], 1.0), ("Right back", [0.6, 2.4, 3.4], 1.0)]),
    ]
    fig = plt.figure(figsize=(13, 5.0), dpi=200)
    r = np.random.default_rng(4)
    t = np.linspace(0, 4, 1600)
    for k, (code, name, spots, rows) in enumerate(pats):
        x0 = 0.2 * k
        ax = head_base(fig, names=False, rect=(x0 + 0.015, 0.36, 0.17, 0.6))
        head = Circle((0, 0), HR - 0.01, facecolor="none", edgecolor="none", zorder=4.6)
        ax.add_patch(head)
        X, Y = np.meshgrid(np.linspace(-HR, HR, 400), np.linspace(-HR, HR, 400))
        A = np.zeros_like(X)
        for sp in spots:
            if sp[0] == "all":
                A = np.maximum(A, 1.0)
            elif sp[0] == "left":
                A = np.maximum(A, np.clip((-X + 0.05) / 0.12, 0, 1))
            else:
                cx, cy, rr = sp
                A = np.maximum(A, np.clip((rr - np.hypot(X - cx, Y - cy)) / 0.1 + 0.5, 0, 1))
        rgba = np.zeros(X.shape + (4,)); rgba[..., :3] = matplotlib.colors.to_rgb(RED); rgba[..., 3] = 0.62 * A
        im = ax.imshow(rgba, extent=(-HR, HR, -HR, HR), origin="lower", zorder=4.5, interpolation="bilinear")
        im.set_clip_path(head)
        for (ex, ey) in E.values():
            ax.add_patch(Circle((ex, ey), 0.045, facecolor="#5A4636", edgecolor="none", zorder=7))
        ax.text(0, 1.38, "Front", ha="center", va="bottom", fontsize=11, color="#6B5444", style="italic")
        ax.text(-HR - 0.2, -0.32, "L", ha="center", va="top", fontsize=11, color="#6B5444", style="italic")
        ax.text(HR + 0.2, -0.32, "R", ha="center", va="top", fontsize=11, color="#6B5444", style="italic")
        fig.text(x0 + 0.1, 0.33, code, ha="center", va="center", fontsize=24, fontweight="bold")
        fig.text(x0 + 0.1, 0.265, name, ha="center", va="center", fontsize=14, color="#404040")
        sa = fig.add_axes([x0 + 0.055, 0.01, 0.135, 0.21]); sa.axis("off")
        for s0 in range(5):
            sa.axvline(s0, color="#E3E3E3", lw=0.7, zorder=0)
        for j, (lab, times, amp) in enumerate(rows):
            y0 = -j * 1.0
            y = 0.22 * np.convolve(r.standard_normal(len(t)), np.ones(31) / 31, mode="same")
            for tt in times:
                y += amp * (-0.62 * np.exp(-((t - tt) / 0.03) ** 2) + 0.22 * np.exp(-((t - tt - 0.14) / 0.08) ** 2))
            sa.plot(t, y0 - y, color=RED if amp > 0.5 else "#7F7F7F", lw=1.2)
            n = len(rows)
            fig.text(x0 + 0.052, 0.01 + 0.21 * (-j + n - 0.35) / (n + 0.25), lab, ha="right", va="center", fontsize=10, color="#595959")
        sa.set_xlim(0, 4); sa.set_ylim(-len(rows) + 0.35, 0.6)
    fig.savefig(os.path.join(OUT, "where-acns.png"), facecolor="white"); plt.close(fig)
    print("wrote where-acns.png")


if __name__ == "__main__":
    head_1020(); head_banana(); dipole(); caton(); head_f7(); cortex_patch(); chain_profile(); acns_where()
