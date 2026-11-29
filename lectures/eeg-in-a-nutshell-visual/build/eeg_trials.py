"""Figures for the landmark-trial and future-direction slides: responsive stimulation loop and seizure forecasting (schematics)."""
import os
import numpy as np
import matplotlib.pyplot as plt
import matplotlib.patheffects as pe
from eeg_draw import OUT, FS, rng, band, sharp, NAVY, RED, GREY

HALO = [pe.withStroke(linewidth=4, foreground="white")]


def rns_loop():
    """One intracranial channel: background, a seizure starts, the device detects it and stimulates, the rhythm stops."""
    r = rng(71); n = 10 * FS; t = np.arange(n) / FS
    x = 14 * band(r, n, 2, 9) + 5 * band(r, n, 12, 30)
    on, det, s0, s1 = 3.2, 4.1, 4.25, 4.55
    k = on
    while k < s0:
        g = min(1.0, (k - on) / 0.7)
        x += (40 + 110 * g) * sharp(t - k); k += 1 / (7 - 2.5 * g)
    fig, ax = plt.subplots(figsize=(7.2, 3.6), dpi=220)
    for s in range(11):
        ax.axvline(s, color="#C8C8C8", lw=0.6)
    w = t < s0
    ax.plot(t[w], -x[w], color="black", lw=0.9)
    w2 = t > s1
    ax.plot(t[w2], -x[w2], color="black", lw=0.9)
    seg = (t >= on) & (t <= s0)
    ax.plot(t[seg], -x[seg], color=RED, lw=1.3)
    # stimulation: a short pulse train drawn as thin bars
    for i, p in enumerate(np.arange(s0 + 0.015, s1 - 0.01, 0.045)):
        ax.add_patch(plt.Rectangle((p, 0), 0.018, 110, color=NAVY, lw=0))
        ax.add_patch(plt.Rectangle((p + 0.018, -110), 0.018, 110, color=NAVY, lw=0))
    ax.annotate("Seizure starts", (on + 0.12, -75), (0.9, -215), fontsize=15, color=RED, fontweight="bold",
                arrowprops=dict(arrowstyle="-|>", color=RED, lw=1.3), va="center", path_effects=HALO)
    ax.annotate("Device detects it", (det, 150), (4.9, 215), fontsize=15, color="black", fontweight="bold",
                arrowprops=dict(arrowstyle="-|>", color="black", lw=1.3), va="center", path_effects=HALO)
    ax.text((s0 + s1) / 2, -150, "Stimulation", ha="center", va="top", fontsize=15, color=NAVY, fontweight="bold", path_effects=HALO)
    ax.text(9.95, -230, "Back to background", ha="right", va="center", fontsize=15, color=GREY, path_effects=HALO)
    ax.set_xlim(0, 10); ax.set_ylim(-260, 260); ax.axis("off")
    fig.subplots_adjust(left=0.01, right=0.99, top=0.99, bottom=0.01)
    fig.savefig(os.path.join(OUT, "rns-loop.png"), facecolor="white"); plt.close(fig)


def forecast(marks=True, name="forecast.png"):
    """Two schematic panels: discharge rate rising and falling over weeks with seizures on the rising slope (Baud 2018),
    and a week of advisory lights (Cook 2013)."""
    r = rng(72)
    fig, (a, b) = plt.subplots(2, 1, figsize=(7.2, 5.2), dpi=220, gridspec_kw=dict(height_ratios=[1.45, 1]))
    d = np.linspace(0, 70, 1400)
    rate = 1 + 0.55 * np.sin(2 * np.pi * d / 24 - 0.6) + 0.08 * np.sin(2 * np.pi * d * 1.0) + 0.03 * r.standard_normal(d.size)
    a.plot(d, rate, color="black", lw=0.8)
    smooth = 1 + 0.55 * np.sin(2 * np.pi * d / 24 - 0.6)
    a.plot(d, smooth, color=NAVY, lw=2.2)
    ph = (2 * np.pi * d / 24 - 0.6) % (2 * np.pi)
    sz = [2.3 + 24 * c + r.uniform(-2.2, 2.2) for c in range(3) for j in range(int(r.integers(2, 4)))]
    sz = [s for s in sz if 0.5 < s < 69.5]
    for s in sz:
        a.plot([s, s], [1.9, 2.1], color=RED, lw=2.2)
    a.text(6.5, 2.0, "Seizures", color=RED, fontsize=14, fontweight="bold", va="center")
    a.text(35, -0.05, "Discharges per hour, over 10 weeks", ha="center", fontsize=14, color=GREY)
    a.set_xlim(0, 70); a.set_ylim(-0.2, 2.45); a.axis("off")
    a.text(-0.5, 2.3, "A", fontsize=18, fontweight="bold", ha="right", va="center")
    # advisory lights over a week
    hours = np.arange(0, 7 * 24)
    risk = 0.5 + 0.35 * np.sin(2 * np.pi * hours / 24 - 1.2) + 0.25 * np.sin(2 * np.pi * hours / 70) + 0.15 * r.standard_normal(hours.size)
    cols = np.where(risk > 0.85, RED, np.where(risk < 0.35, "#5B8DB8", "#E6E6E6"))
    for h, c in zip(hours, cols):
        b.add_patch(plt.Rectangle((h, 0), 1, 1, color=c, lw=0))
    hi = hours[risk > 0.85]
    picks = list(r.choice(hi, 3, replace=False)) + [hours[(risk >= 0.35) & (risk <= 0.85)][40]]
    if marks:
        for h in picks:
            b.plot(h + 0.5, 1.25, marker="v", color="black", ms=9)
    for dday in range(8):
        b.plot([dday * 24] * 2, [-0.12, 0], color=GREY, lw=1)
    for dday in range(7):
        b.text(dday * 24 + 12, -0.35, f"Day {dday + 1}", ha="center", fontsize=13, color=GREY)
    for i, (c, nm) in enumerate([(RED, "High"), ("#E6E6E6", "Moderate"), ("#5B8DB8", "Low")]):
        b.add_patch(plt.Rectangle((2 + i * 30, 1.62), 5, 0.32, color=c, lw=0))
        b.text(8.5 + i * 30, 1.78, nm, fontsize=13, va="center")
    if marks:
        b.plot(100, 1.78, marker="v", color="black", ms=9); b.text(104, 1.78, "Seizure", fontsize=13, va="center")
    b.set_xlim(0, 168); b.set_ylim(-0.6, 2.1); b.axis("off")
    b.text(-1.8, 1.78, "B", fontsize=18, fontweight="bold", ha="right", va="center")
    fig.subplots_adjust(left=0.04, right=0.99, top=0.99, bottom=0.01, hspace=0.12)
    fig.savefig(os.path.join(OUT, name), facecolor="white"); plt.close(fig)


if __name__ == "__main__":
    rns_loop(); forecast(); forecast(False, "forecast-q.png")
    print("wrote rns-loop.png, forecast.png")
