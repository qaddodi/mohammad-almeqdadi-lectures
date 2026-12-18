# Generates clean vector-rasterized matplotlib diagrams for "How Ascites Forms" (200 DPI, Carlito, muted palette).
import os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch, Rectangle, Circle, Polygon, Wedge
from matplotlib.path import Path
import matplotlib.patches as mpatches

plt.rcParams["font.family"] = "sans-serif"
plt.rcParams["font.sans-serif"] = ["Carlito", "DejaVu Sans"]
plt.rcParams["axes.unicode_minus"] = False

OUT = os.path.join(os.path.dirname(__file__), "blueprints")
os.makedirs(OUT, exist_ok=True)

NAVY  = "#1F4E79"
SLATE = "#9DB4CA"
PALE  = "#EEF3F8"
TEAL  = "#2E7D8C"
PALE_T = "#EBF4F6"
SAGE  = "#6F9A72"
PALE_S = "#EFF5F0"
OCHRE = "#C08A3E"
PALE_O = "#FBF3E6"
MAUVE = "#8E7C99"
RED   = "#C00000"
PALE_R = "#FCEEEE"
GREY  = "#595959"
LIGHT = "#F2F2F2"
DARK  = "#1A1A1A"

def new_fig(w, h):
    fig = plt.figure(figsize=(w, h), dpi=200, facecolor="white")
    ax = fig.add_axes([0, 0, 1, 1], facecolor="white")
    ax.set_xlim(0, w)
    ax.set_ylim(0, h)
    ax.axis("off")
    return fig, ax

def rbox(ax, x, y, w, h, text, fc="white", ec=NAVY, lw=1.6, fs=12.5, tc=DARK, bold=False, pad=0.06, rad=0.12):
    p = FancyBboxPatch((x, y), w, h, boxstyle=f"round,pad={pad},rounding_size={rad}",
                       facecolor=fc, edgecolor=ec, linewidth=lw, zorder=3)
    ax.add_patch(p)
    ax.text(x + w/2, y + h/2, text, ha="center", va="center", fontsize=fs,
            color=tc, fontweight="bold" if bold else "normal", linespacing=1.22, zorder=4)

def arr(ax, x1, y1, x2, y2, color=GREY, lw=1.8, rad=0.0, ms=13, ls="-", zorder=2):
    a = FancyArrowPatch((x1, y1), (x2, y2),
                        connectionstyle=f"arc3,rad={rad}",
                        arrowstyle=f"-|>,head_length={ms*0.55},head_width={ms*0.32}",
                        color=color, linewidth=lw, linestyle=ls, zorder=zorder, mutation_scale=1.0)
    ax.add_patch(a)

def save(fig, name):
    path = os.path.join(OUT, name)
    fig.savefig(path, dpi=200, facecolor="white")
    plt.close(fig)
    print("saved", name)


# 1. fig-starling.png — Capillary forces + modern reflection coefficient
def make_starling():
    fig, ax = new_fig(10.6, 3.85)
    # Equation banner
    ax.text(5.3, 3.42, "Jv  =  Kf  [ (Pc − Pi)  −  σ (πc − πi) ]",
            ha="center", va="center", fontsize=22, fontweight="bold", color=NAVY)
    ax.text(5.3, 2.98, "Jv: net filtration    Kf: permeability    Pc / Pi: hydrostatic    πc / πi: oncotic    σ: reflection coefficient (0 to 1)",
            ha="center", va="center", fontsize=11, color=GREY)

    # Capillary lumen
    cap = Rectangle((0.6, 1.38), 5.6, 0.92, facecolor=PALE, edgecolor=NAVY, lw=2.0, zorder=2)
    ax.add_patch(cap)
    ax.text(3.4, 1.84, "Capillary lumen  (plasma, albumin)", ha="center", va="center", fontsize=12.5, fontweight="bold", color=NAVY, zorder=4)
    # Interstitium below
    inter = Rectangle((0.6, 0.35), 5.6, 0.85, facecolor=PALE_O, edgecolor=OCHRE, lw=1.2, ls="--", zorder=1)
    ax.add_patch(inter)
    ax.text(3.4, 0.72, "Interstitium  (tissue fluid)", ha="center", va="center", fontsize=12, color=DARK, zorder=4)

    # Forces arrows across wall
    # Hydrostatic Pc push out (red-ish or navy)
    arr(ax, 1.75, 1.52, 1.75, 1.00, color=RED, lw=2.6, ms=14, zorder=5)
    ax.text(1.75, 2.50, "Pc  pushes out", ha="center", va="center", fontsize=11.5, fontweight="bold", color=RED)
    # Pi push in (small)
    arr(ax, 2.95, 1.02, 2.95, 1.50, color=OCHRE, lw=1.6, ms=11, zorder=5)
    ax.text(2.95, 0.14, "Pi  (small)", ha="center", va="center", fontsize=10.5, color=GREY)
    # Oncotic pi_c pull in
    arr(ax, 4.35, 1.00, 4.35, 1.52, color=TEAL, lw=2.6, ms=14, zorder=5)
    ax.text(4.35, 2.50, "πc  pulls in", ha="center", va="center", fontsize=11.5, fontweight="bold", color=TEAL)
    # pi_i pull out
    arr(ax, 5.45, 1.50, 5.45, 1.02, color=SLATE, lw=1.8, ms=11, zorder=5)
    ax.text(5.45, 0.14, "πi  pulls out", ha="center", va="center", fontsize=10.5, color=GREY)

    # Contrast box on right: Peripheral vs Hepatic sinusoid
    rbox(ax, 6.75, 1.55, 3.45, 1.0,
         "Peripheral capillary\nTight wall:  σ ≈ 0.9\nAlbumin holds fluid inside",
         fc=PALE_T, ec=TEAL, lw=1.4, fs=11.5, rad=0.10)
    rbox(ax, 6.75, 0.35, 3.45, 1.0,
         "Normal hepatic sinusoid\nOpen fenestrae:  σ ≈ 0\nHydrostatic Pc dominates",
         fc=PALE_R, ec=RED, lw=1.4, fs=11.5, rad=0.10)
    save(fig, "fig-starling.png")


# 2. fig-schrier-1988.png — Peripheral arterial vasodilation hypothesis
def make_schrier():
    fig, ax = new_fig(10.8, 3.85)
    boxes = [
        (0.35, 2.15, 2.1, 1.1, "Cirrhosis\n+\nPortal HTN", PALE, NAVY),
        (2.95, 2.15, 2.25, 1.1, "Splanchnic arterial\nvasodilation\n(↑ NO, PGI₂)", PALE_O, OCHRE),
        (5.70, 2.15, 2.2, 1.1, "↓ Effective arterial\nblood volume\n(arterial underfill)", PALE_R, RED),
        (8.40, 2.15, 2.05, 1.1, "Baroreceptor\nactivation:\nSNS, RAAS, AVP", PALE, NAVY),
    ]
    for x, y, w, h, t, fc, ec in boxes:
        rbox(ax, x, y, w, h, t, fc=fc, ec=ec, lw=1.8, fs=12, bold=(ec == RED))
    arr(ax, 2.52, 2.70, 2.88, 2.70, color=NAVY, lw=2.0)
    arr(ax, 5.27, 2.70, 5.63, 2.70, color=OCHRE, lw=2.0)
    arr(ax, 7.97, 2.70, 8.33, 2.70, color=RED, lw=2.0)

    # Bottom row consequences
    rbox(ax, 1.20, 0.48, 2.65, 1.05, "Renal Na⁺ & H₂O retention\n→ Expanded plasma volume\n→ Ascites", fc=PALE_T, ec=TEAL, lw=1.6, fs=11.5)
    rbox(ax, 4.30, 0.48, 2.55, 1.05, "Non-osmotic AVP\n→ Free-water retention\n→ Hyponatremia", fc=PALE_S, ec=SAGE, lw=1.6, fs=11.5)
    rbox(ax, 7.30, 0.48, 2.65, 1.05, "Renal vasoconstriction\n→ ↓ RBF, ↓ GFR\n→ HRS-AKI", fc=PALE_R, ec=RED, lw=1.6, fs=11.5)

    # Branching connector down from Baroreceptor box
    ax.plot([9.42, 9.42, 2.52], [2.08, 1.82, 1.82], color=GREY, lw=1.6, zorder=1)
    arr(ax, 2.52, 1.82, 2.52, 1.59, color=TEAL, lw=1.8)
    arr(ax, 5.57, 1.82, 5.57, 1.59, color=SAGE, lw=1.8)
    arr(ax, 8.62, 1.82, 8.62, 1.59, color=RED, lw=1.8)

    # Feedback arrow back from Expanded plasma volume to Splanchnic/Ascites note
    ax.text(5.4, 3.55, "Total plasma volume is HIGH, yet arterial baroreceptors sense UNDERFILL",
            ha="center", va="center", fontsize=13, fontweight="bold", color=NAVY)
    save(fig, "fig-schrier-1988.png")


# 3. fig-sinusoid.png — Normal vs Cirrhotic sinusoid (fixed vs dynamic resistance)
def make_sinusoid():
    fig, ax = new_fig(11.0, 4.55)
    # Left panel: Normal sinusoid
    ax.text(2.75, 4.20, "Normal hepatic sinusoid", ha="center", va="center", fontsize=15.5, fontweight="bold", color=NAVY)
    ax.add_patch(FancyBboxPatch((0.35, 0.45), 4.8, 3.45, boxstyle="round,pad=0.05,rounding_size=0.14",
                                facecolor="#FAFCFE", edgecolor=SLATE, lw=1.2))
    # Hepatocytes top & bottom
    for i in range(4):
        ax.add_patch(Rectangle((0.6 + i*1.08, 3.05), 0.98, 0.62, facecolor=PALE_O, edgecolor=OCHRE, lw=1.0))
        ax.add_patch(Rectangle((0.6 + i*1.08, 0.68), 0.98, 0.62, facecolor=PALE_O, edgecolor=OCHRE, lw=1.0))
    ax.text(2.75, 3.36, "Hepatocytes", ha="center", va="center", fontsize=11, color=DARK)
    # Space of Disse (clean open)
    ax.text(2.75, 2.75, "Open space of Disse  (quiescent stellate cell)", ha="center", va="center", fontsize=10.2, color=GREY)
    # Fenestrated endothelium top/bottom
    for i in range(6):
        ax.plot([0.65 + i*0.72, 1.15 + i*0.72], [2.48, 2.48], color=TEAL, lw=3.2)
        ax.plot([0.65 + i*0.72, 1.15 + i*0.72], [1.72, 1.72], color=TEAL, lw=3.2)
    ax.text(2.75, 2.10, "Open fenestrae  ·  Low resistance  ·  ↑ eNOS / NO", ha="center", va="center", fontsize=11, fontweight="bold", color=TEAL)
    arr(ax, 0.65, 1.92, 4.85, 1.92, color=NAVY, lw=1.4, ls="--", ms=10)
    # Quiescent stellate cell star
    ax.add_patch(Circle((1.35, 1.48), 0.13, facecolor=SAGE, edgecolor=DARK, lw=0.8, zorder=4))
    ax.text(2.95, 1.48, "Normal stellate cell (fat-storing)", ha="center", va="center", fontsize=10.0, color=SAGE)

    # Right panel: Cirrhotic sinusoid
    ax.text(8.25, 4.20, "Cirrhotic sinusoid  (↑ resistance)", ha="center", va="center", fontsize=15.5, fontweight="bold", color=RED)
    ax.add_patch(FancyBboxPatch((5.85, 0.45), 4.8, 3.45, boxstyle="round,pad=0.05,rounding_size=0.14",
                                facecolor="#FFF9F9", edgecolor="#DFB2B2", lw=1.2))
    for i in range(4):
        ax.add_patch(Rectangle((6.1 + i*1.08, 3.12), 0.98, 0.56, facecolor=PALE_O, edgecolor=OCHRE, lw=1.0))
        ax.add_patch(Rectangle((6.1 + i*1.08, 0.68), 0.98, 0.56, facecolor=PALE_O, edgecolor=OCHRE, lw=1.0))
    # Thick collagen bands in Space of Disse
    ax.add_patch(Rectangle((6.1, 2.58), 4.22, 0.36, facecolor="#E8CFC0", edgecolor=OCHRE, lw=0.9, hatch="///"))
    ax.add_patch(Rectangle((6.1, 1.38), 4.22, 0.34, facecolor="#E8CFC0", edgecolor=OCHRE, lw=0.9, hatch="///"))
    ax.text(8.25, 2.76, "Collagen / fibrosis in space of Disse", ha="center", va="center", fontsize=9.8, fontweight="bold", color="#6B3D1A",
            bbox=dict(boxstyle="round,pad=0.12", fc="#FFF5EE", ec="none", alpha=0.92))
    # Continuous defenestrated endothelium (solid red-brown wall)
    ax.plot([6.1, 10.32], [2.46, 2.46], color=RED, lw=3.8)
    ax.plot([6.1, 10.32], [1.80, 1.80], color=RED, lw=3.8)
    ax.text(8.25, 2.13, "Narrowed lumen  ·  Lost fenestrae", ha="center", va="center", fontsize=11, fontweight="bold", color=RED)

    # Bottom two-part resistance summary bar
    rbox(ax, 5.95, 0.01, 2.25, 0.36, "Fixed: fibrosis, nodules", fc=PALE_O, ec=OCHRE, lw=1.2, fs=10.2, bold=True, pad=0.04, rad=0.08)
    rbox(ax, 8.35, 0.01, 2.25, 0.36, "Dynamic: ↓ NO, ↑ ET-1", fc=PALE_R, ec=RED, lw=1.2, fs=10.2, bold=True, pad=0.04, rad=0.08)
    ax.text(2.75, 0.19, "Normal HVPG:  1–5 mmHg", ha="center", va="center", fontsize=11.5, fontweight="bold", color=NAVY)
    save(fig, "fig-sinusoid.png")


# 4. fig-hvpg.png — HVPG measurement schematic + traces
def make_hvpg():
    fig, ax = new_fig(10.8, 3.35)
    # Left: IVC -> Hepatic Vein -> Balloon -> Sinusoids -> Portal Vein
    # IVC
    ax.add_patch(Rectangle((0.55, 0.35), 0.72, 2.65, facecolor=PALE, edgecolor=NAVY, lw=1.8))
    ax.text(0.91, 1.65, "IVC", ha="center", va="center", fontsize=11.5, fontweight="bold", color=NAVY, rotation=90)
    # Hepatic vein branch horizontal
    ax.add_patch(Rectangle((1.27, 1.45), 3.35, 0.72, facecolor=PALE, edgecolor=NAVY, lw=1.8))
    ax.text(2.15, 2.40, "Hepatic vein", ha="center", va="center", fontsize=11, color=NAVY, fontweight="bold")
    # Liver sinusoid block
    ax.add_patch(FancyBboxPatch((4.62, 0.70), 1.45, 2.15, boxstyle="round,pad=0.04,rounding_size=0.14",
                                facecolor=PALE_O, edgecolor=OCHRE, lw=1.6))
    ax.text(5.35, 1.80, "Hepatic\nsinusoid", ha="center", va="center", fontsize=11.5, fontweight="bold", color="#6B3D1A")
    # Portal vein inflow
    ax.add_patch(Rectangle((6.07, 1.45), 1.15, 0.72, facecolor=PALE_T, edgecolor=TEAL, lw=1.8))
    ax.text(6.64, 2.42, "Portal\nvein", ha="center", va="center", fontsize=10.5, color=TEAL, fontweight="bold")
    arr(ax, 7.05, 1.81, 6.20, 1.81, color=TEAL, lw=2.0, ms=12)

    # Catheter from IVC entering hepatic vein
    ax.plot([0.91, 0.91, 3.85], [2.95, 1.81, 1.81], color=DARK, lw=2.2, zorder=4)
    # Inflated occlusion balloon
    bal = mpatches.Ellipse((3.55, 1.81), 0.56, 0.68, facecolor=RED, edgecolor=DARK, lw=1.2, alpha=0.82, zorder=5)
    ax.add_patch(bal)
    ax.text(3.55, 0.95, "Balloon inflated\n→ WHVP\n(static column)", ha="center", va="center", fontsize=10.5, color=RED, fontweight="bold")
    arr(ax, 3.55, 1.32, 3.55, 1.46, color=RED, lw=1.4, ms=10)
    # Deflated reading point = FHVP
    ax.add_patch(Circle((2.15, 1.81), 0.08, facecolor=NAVY, zorder=6))
    ax.text(2.15, 0.95, "Balloon deflated\n→ FHVP\n(≈ IVC pressure)", ha="center", va="center", fontsize=10.5, color=NAVY, fontweight="bold")
    arr(ax, 2.15, 1.32, 2.15, 1.70, color=NAVY, lw=1.4, ms=10)

    # Right panel: Equation + pressure bar visual
    rbox(ax, 7.65, 2.15, 2.85, 0.82, "HVPG  =  WHVP − FHVP", fc=PALE, ec=NAVY, lw=2.0, fs=14.5, bold=True)
    # Mini pressure strip
    ax.add_patch(Rectangle((7.75, 1.32), 0.70, 0.42, facecolor=SAGE, edgecolor="none"))
    ax.text(8.58, 1.53, "1–5 mmHg   Normal", va="center", fontsize=11, color=DARK)
    ax.add_patch(Rectangle((7.75, 0.84), 1.25, 0.42, facecolor=OCHRE, edgecolor="none"))
    ax.text(9.12, 1.05, "6–9   Mild PHTN", va="center", fontsize=11, color=DARK)
    ax.add_patch(Rectangle((7.75, 0.36), 1.85, 0.42, facecolor=RED, edgecolor="none"))
    ax.text(9.70, 0.57, "≥10 / ≥12", va="center", fontsize=11, fontweight="bold", color=RED)
    save(fig, "fig-hvpg.png")


# 5. fig-no-paradox.png — The NO paradox (intrahepatic deficiency vs splanchnic excess)
def make_no_paradox():
    fig, ax = new_fig(10.8, 4.45)
    # Left box: Intrahepatic
    ax.add_patch(FancyBboxPatch((0.35, 0.40), 4.75, 3.65, boxstyle="round,pad=0.05,rounding_size=0.14",
                                facecolor="#FFF8F8", edgecolor=RED, lw=1.8))
    ax.text(2.72, 3.68, "Inside the cirrhotic liver", ha="center", va="center", fontsize=15.5, fontweight="bold", color=RED)
    rbox(ax, 0.75, 2.58, 3.95, 0.78, "Endothelial dysfunction\n↓ eNOS activity  ·  ↑ ADMA  ·  ↓ BH₄", fc="white", ec=SLATE, lw=1.2, fs=11.5)
    arr(ax, 2.72, 2.52, 2.72, 2.18, color=RED, lw=2.2)
    rbox(ax, 0.75, 1.48, 3.95, 0.65, "↓ NO bioavailability\n+ ↑ ET-1, ↑ TXA₂, ↑ angiotensin II", fc=PALE_R, ec=RED, lw=1.6, fs=12, bold=True, tc=RED)
    arr(ax, 2.72, 1.42, 2.72, 1.12, color=RED, lw=2.2)
    rbox(ax, 0.75, 0.56, 3.95, 0.52, "Sinusoidal vasoconstriction → ↑ resistance", fc=RED, ec=RED, lw=1.0, fs=11.5, bold=True, tc="white")

    # Right box: Splanchnic arterial bed
    ax.add_patch(FancyBboxPatch((5.70, 0.40), 4.75, 3.65, boxstyle="round,pad=0.05,rounding_size=0.14",
                                facecolor="#F4F9FA", edgecolor=TEAL, lw=1.8))
    ax.text(8.07, 3.68, "Splanchnic arterial bed", ha="center", va="center", fontsize=15.5, fontweight="bold", color=TEAL)
    rbox(ax, 6.10, 2.58, 3.95, 0.78, "↑ Shear stress · VEGF · gut PAMPs\nTNF-α, IL-6, endotoxemia", fc="white", ec=SLATE, lw=1.2, fs=11.5)
    arr(ax, 8.07, 2.52, 8.07, 2.18, color=TEAL, lw=2.2)
    rbox(ax, 6.10, 1.48, 3.95, 0.65, "↑ eNOS and ↑ iNOS  →  ↑↑ NO\n+ ↑ PGI₂, CO, glucagon, endocannabinoids", fc=PALE_T, ec=TEAL, lw=1.6, fs=11.5, bold=True, tc=TEAL)
    arr(ax, 8.07, 1.42, 8.07, 1.12, color=TEAL, lw=2.2)
    rbox(ax, 6.10, 0.56, 3.95, 0.52, "Arterial vasodilation → ↑ portal inflow", fc=TEAL, ec=TEAL, lw=1.0, fs=11.5, bold=True, tc="white")

    # Center "VS" bridge
    ax.text(5.40, 2.10, "Same\nmolecule,\nopposite\neffect", ha="center", va="center", fontsize=9.8, fontweight="bold", color=GREY,
            bbox=dict(boxstyle="round,pad=0.16", fc="white", ec=SLATE, lw=1.0))
    save(fig, "fig-no-paradox.png")


# 6. fig-hemodynamics.png — Hyperdynamic circulation & effective hypovolemia
def make_hemodynamics():
    fig, ax = new_fig(10.8, 4.35)
    # 3 connected compartments: Heart -> Arterial tree (small baroreceptors) -> Dilated Splanchnic Pool
    rbox(ax, 0.55, 2.40, 2.65, 1.30,
         "Heart  (hyperdynamic)\n↑ HR · ↑ CO (early)\n↓ reserve later\n(cirrhotic cardiomyopathy)",
         fc=PALE, ec=NAVY, lw=1.8, fs=11.5)
    rbox(ax, 4.05, 2.40, 2.75, 1.30,
         "Systemic arteries\n↓ SVR  ·  ↓ MAP\nBaroreceptors unload\n(carotid, aortic, JGA)",
         fc=PALE_R, ec=RED, lw=2.0, fs=11.5, tc=DARK)
    rbox(ax, 7.60, 2.40, 2.65, 1.30,
         "Splanchnic venous bed\nMarkedly dilated\nPools blood volume\n→ ↑ portal inflow",
         fc=PALE_T, ec=TEAL, lw=1.8, fs=11.5)

    arr(ax, 3.27, 3.05, 3.98, 3.05, color=NAVY, lw=2.2)
    arr(ax, 6.87, 3.05, 7.53, 3.05, color=RED, lw=2.2)

    # Bottom schematic comparison bars (Normal vs Cirrhosis) — relative schematic
    cats = ["Total blood\nvolume", "Splanchnic\nflow", "Cardiac\noutput", "SVR", "MAP", "Effective arterial\nvolume"]
    cirr_rel = [1.45, 1.62, 1.50, 0.50, 0.72, 0.50]
    base_y = 1.15
    x0 = 1.05
    step = 1.56
    ax.plot([0.92, 10.45], [base_y, base_y], color=GREY, lw=1.1, ls="--", zorder=1)
    ax.text(0.86, base_y, "Normal\n1.0×", fontsize=9.8, color=GREY, ha="right", va="center")
    for i, (c, v) in enumerate(zip(cats, cirr_rel)):
        cx = x0 + i * step + 0.72
        delta = (v - 1.0) * 0.90
        col = RED if i in (3, 4, 5) else (TEAL if i == 1 else NAVY)
        if delta >= 0:
            ax.add_patch(Rectangle((cx - 0.30, base_y), 0.60, delta, facecolor=col, edgecolor="none", zorder=3))
            ax.text(cx, base_y + delta + 0.16, "↑", ha="center", va="center", fontsize=17, fontweight="bold", color=col)
        else:
            ax.add_patch(Rectangle((cx - 0.30, base_y + delta), 0.60, -delta, facecolor=col, edgecolor="none", zorder=3))
            ax.text(cx, base_y + delta - 0.14, "↓", ha="center", va="center", fontsize=17, fontweight="bold", color=col)
        ax.text(cx, 0.22, c, ha="center", va="center", fontsize=10.2, color=DARK)
    save(fig, "fig-hemodynamics.png")


# 7. fig-lymph-balance.png — Hepatic lymph formation vs thoracic duct drainage ceiling
def make_lymph_balance():
    fig, ax_outer = new_fig(10.6, 4.35)
    ax = fig.add_axes([0.11, 0.18, 0.58, 0.70])
    x = np.linspace(2, 22, 200)
    # Schematic smooth rise of hepatic lymph flow (normal ~1 mL/min at HVPG 3-5, rises 3-12x in cirrhosis)
    prod = 0.9 + 11.5 / (1 + np.exp(-(x - 12.2) / 2.4))
    cap = np.full_like(x, 6.2)

    ax.plot(x, prod, color=NAVY, lw=3.0, label="Hepatic lymph formation")
    ax.plot(x, cap, color=RED, lw=2.2, ls="--", label="Thoracic duct drainage ceiling")
    ax.fill_between(x, cap, prod, where=(prod > cap), color=RED, alpha=0.14, label="Spillover → ascites")
    ax.axvline(12, color=OCHRE, lw=1.6, ls=":")
    ax.text(12.25, 1.35, "HVPG ~12\nmmHg", fontsize=9.8, color="#8A5E18", fontweight="bold")
    ax.scatter([4], [1.15], color=SAGE, s=55, zorder=5)
    ax.text(4.4, 2.05, "Normal\n(~1 mL/min)", fontsize=9.5, color=SAGE, fontweight="bold")

    ax.set_xlim(2, 22)
    ax.set_ylim(0, 13.5)
    ax.set_xlabel("Sinusoidal pressure / HVPG (mmHg, schematic)", fontsize=11.5, color=DARK, labelpad=6)
    ax.set_ylabel("Thoracic duct flow (mL/min, schematic)", fontsize=11.5, color=DARK, labelpad=6)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.spines["left"].set_color(GREY)
    ax.spines["bottom"].set_color(GREY)
    ax.tick_params(colors=GREY, labelsize=10)
    ax.set_yticks([0, 3, 6, 9, 12])
    ax.legend(loc="upper left", frameon=False, fontsize=10.2)

    # Right summary callouts
    rbox(ax_outer, 7.55, 2.75, 2.75, 1.00, "1. Normal liver\nLymph ≈ 1 mL/min\nEasily cleared via\nthoracic duct", fc=PALE_S, ec=SAGE, lw=1.5, fs=11)
    rbox(ax_outer, 7.55, 1.50, 2.75, 1.00, "2. Cirrhosis\nFlow rises 3–12×\nThoracic duct dilates\nup to its limit", fc=PALE, ec=NAVY, lw=1.5, fs=11)
    rbox(ax_outer, 7.55, 0.25, 2.75, 1.00, "3. Beyond ceiling\nFluid weeps across\nGlisson's capsule into\nperitoneal cavity", fc=PALE_R, ec=RED, lw=1.5, fs=11, tc=RED)
    ax_outer.text(4.0, 4.10, "Illustrative curve from Dumont & Mulholland (1960, 1962) thoracic duct measurements",
                  ha="center", va="center", fontsize=10.2, style="italic", color=GREY)
    save(fig, "fig-lymph-balance.png")


# 8. fig-capillarization-q.png and fig-capillarization.png — Cirrhotic vs cardiac protein
def make_capillarization(reveal=True):
    fig, ax = new_fig(10.8, 3.25)
    # Left panel: Cirrhosis
    ax.add_patch(FancyBboxPatch((0.35, 0.30), 4.75, 2.65, boxstyle="round,pad=0.04,rounding_size=0.12",
                                facecolor="#FAFCFE", edgecolor=NAVY, lw=1.6))
    ax.text(2.72, 2.63, "Cirrhosis", ha="center", va="center", fontsize=14.5, fontweight="bold", color=NAVY)
    ax.add_patch(Rectangle((0.65, 1.78), 4.15, 0.56, facecolor=PALE, edgecolor=NAVY, lw=1.0))
    ax.text(2.72, 2.06, "Sinusoid  (blood + albumin)", ha="center", va="center", fontsize=10.8, color=NAVY)
    if reveal:
        # Collagen + closed fenestrae
        ax.plot([0.65, 4.80], [1.74, 1.74], color=RED, lw=3.8)
        ax.add_patch(Rectangle((0.65, 1.38), 4.15, 0.33, facecolor="#E8CFC0", edgecolor=OCHRE, lw=0.8, hatch="///"))
        ax.text(2.72, 1.54, "Capillarized · collagen barrier", ha="center", va="center", fontsize=9.8, fontweight="bold", color="#6B3D1A",
                bbox=dict(boxstyle="round,pad=0.1", fc="#FFF5EE", ec="none", alpha=0.92))
        arr(ax, 2.72, 1.35, 2.72, 0.92, color=SLATE, lw=2.0, ms=12)
        ax.text(2.72, 0.63, "Low-protein fluid enters peritoneum\nAscitic total protein typically <2.5 g/dL", ha="center", va="center", fontsize=10.8, fontweight="bold", color=NAVY)
    else:
        ax.text(2.72, 1.12, "?", ha="center", va="center", fontsize=44, fontweight="bold", color=SLATE)

    # Right panel: Heart failure / Budd-Chiari
    ax.add_patch(FancyBboxPatch((5.70, 0.30), 4.75, 2.65, boxstyle="round,pad=0.04,rounding_size=0.12",
                                facecolor="#F6FAF9", edgecolor=TEAL, lw=1.6))
    ax.text(8.07, 2.63, "Heart failure / Budd-Chiari", ha="center", va="center", fontsize=14.5, fontweight="bold", color=TEAL)
    ax.add_patch(Rectangle((6.00, 1.78), 4.15, 0.56, facecolor=PALE_T, edgecolor=TEAL, lw=1.0))
    ax.text(8.07, 2.06, "Sinusoid  (high pressure + albumin)", ha="center", va="center", fontsize=10.8, color=TEAL)
    if reveal:
        for i in range(6):
            ax.plot([6.05 + i*0.70, 6.48 + i*0.70], [1.74, 1.74], color=TEAL, lw=3.2)
        ax.text(8.07, 1.48, "Open fenestrae  ·  no collagen barrier", ha="center", va="center", fontsize=10.2, fontweight="bold", color=TEAL)
        for ax_x in [6.9, 8.07, 9.25]:
            arr(ax, ax_x, 1.35, ax_x, 0.92, color=TEAL, lw=2.0, ms=12)
        ax.text(8.07, 0.63, "Protein-rich plasma escapes sinusoid\nAscitic total protein typically ≥2.5 g/dL", ha="center", va="center", fontsize=10.8, fontweight="bold", color=TEAL)
    else:
        ax.text(8.07, 1.12, "?", ha="center", va="center", fontsize=44, fontweight="bold", color=SLATE)
    save(fig, "fig-capillarization.png" if reveal else "fig-capillarization-q.png")


# 9. fig-inflammation.png — Gut-liver axis & systemic inflammation (Bernardi 2015)
def make_inflammation():
    fig, ax = new_fig(10.8, 4.40)
    # Row 1: Gut -> Translocation -> Systemic inflammation
    rbox(ax, 0.40, 2.65, 2.85, 1.25,
         "Gut changes in cirrhosis\n• Portal HTN & edema\n• Slow motility / dysbiosis\n• ↑ barrier permeability",
         fc=PALE_O, ec=OCHRE, lw=1.7, fs=11.5)
    rbox(ax, 3.95, 2.65, 2.85, 1.25,
         "Bacterial translocation\n• Viable gut bacteria\n• PAMPs: LPS, bacterial DNA\n→ mesenteric lymph nodes",
         fc=PALE_R, ec=RED, lw=1.7, fs=11.5)
    rbox(ax, 7.50, 2.65, 2.90, 1.25,
         "Systemic inflammation\n• TNF-α, IL-6, IL-1β, CRP\n• Neutrophil/monocyte activation\n• Oxidative stress (ROS)",
         fc=PALE, ec=NAVY, lw=1.8, fs=11.5)
    arr(ax, 3.32, 3.28, 3.88, 3.28, color=OCHRE, lw=2.2)
    arr(ax, 6.87, 3.28, 7.43, 3.28, color=RED, lw=2.2)

    # Row 2: 3 downstream organ hits
    rbox(ax, 0.40, 0.50, 3.10, 1.20,
         "Vascular hit\n↑ iNOS → ↑↑ NO\nWorse vasodilation,\nlower effective volume",
         fc=PALE_T, ec=TEAL, lw=1.6, fs=11.5)
    rbox(ax, 3.85, 0.50, 3.10, 1.20,
         "Cardiac & renal hit\nMyocardial depression\nMicrovascular injury\n→ HRS-AKI / ACLF",
         fc=PALE_R, ec=RED, lw=1.6, fs=11.5)
    rbox(ax, 7.30, 0.50, 3.10, 1.20,
         "Peritoneal / immune hit\nLow opsonic activity in fluid\nImmune exhaustion (CAID)\n→ SBP & infection",
         fc=PALE_S, ec=SAGE, lw=1.6, fs=11.5)

    # Connector line down
    ax.plot([8.95, 8.95, 1.95], [2.58, 2.15, 2.15], color=GREY, lw=1.6, zorder=1)
    arr(ax, 1.95, 2.15, 1.95, 1.77, color=TEAL, lw=1.8)
    arr(ax, 5.40, 2.15, 5.40, 1.77, color=RED, lw=1.8)
    arr(ax, 8.85, 2.15, 8.85, 1.77, color=SAGE, lw=1.8)

    ax.text(5.4, 4.18, "Even without infection, cirrhosis drives chronic systemic inflammation  (Bernardi 2015)",
            ha="center", va="center", fontsize=12.5, fontweight="bold", color=NAVY)
    save(fig, "fig-inflammation.png")


# 10. fig-hrs-vasoconstriction.png — Functional renal vasoconstriction in HRS-AKI
def make_hrs():
    fig, ax = new_fig(5.5, 4.55)
    ax.text(2.75, 4.25, "Functional renal vasoconstriction (HRS)", ha="center", va="center", fontsize=13.5, fontweight="bold", color=RED)
    # Normal glomerulus top
    ax.add_patch(FancyBboxPatch((0.25, 2.35), 5.0, 1.60, boxstyle="round,pad=0.04,rounding_size=0.12",
                                facecolor="#FAFCFE", edgecolor=SAGE, lw=1.4))
    ax.text(2.75, 3.70, "Normal nephron perfusion", ha="center", va="center", fontsize=11.5, fontweight="bold", color=SAGE)
    # Wide afferent vessel
    ax.add_patch(Rectangle((0.60, 2.95), 1.45, 0.34, facecolor=PALE_T, edgecolor=TEAL, lw=1.4))
    ax.add_patch(Circle((2.75, 3.12), 0.50, facecolor=PALE, edgecolor=NAVY, lw=1.6))
    ax.text(2.75, 3.12, "Glomerulus\nnormal GFR", ha="center", va="center", fontsize=9.8, fontweight="bold", color=NAVY)
    ax.add_patch(Rectangle((3.45, 2.98), 1.40, 0.28, facecolor=PALE_T, edgecolor=TEAL, lw=1.4))
    arr(ax, 0.72, 3.12, 1.85, 3.12, color=TEAL, lw=2.0, ms=11)
    arr(ax, 3.58, 3.12, 4.72, 3.12, color=TEAL, lw=2.0, ms=11)
    ax.text(1.32, 2.66, "Open afferent", ha="center", fontsize=9.6, color=TEAL)
    ax.text(4.15, 2.66, "Open efferent", ha="center", fontsize=9.6, color=TEAL)

    # HRS glomerulus bottom
    ax.add_patch(FancyBboxPatch((0.25, 0.30), 5.0, 1.80, boxstyle="round,pad=0.04,rounding_size=0.12",
                                facecolor="#FFF8F8", edgecolor=RED, lw=1.6))
    ax.text(2.75, 1.84, "HRS-AKI  (SNS · RAAS · AVP)", ha="center", va="center", fontsize=11.5, fontweight="bold", color=RED)
    # Pinched afferent vessel
    ax.add_patch(Rectangle((0.60, 1.15), 1.45, 0.13, facecolor=PALE_R, edgecolor=RED, lw=1.4))
    ax.add_patch(Circle((2.75, 1.21), 0.48, facecolor=PALE, edgecolor=NAVY, lw=1.6))
    ax.text(2.75, 1.21, "Normal\nhistology\n↓↓ GFR", ha="center", va="center", fontsize=9.5, fontweight="bold", color=RED)
    ax.add_patch(Rectangle((3.45, 1.16), 1.40, 0.11, facecolor=PALE_R, edgecolor=RED, lw=1.4))
    ax.text(1.32, 0.80, "Intense afferent\nvasoconstriction", ha="center", va="center", fontsize=9.3, fontweight="bold", color=RED)
    ax.text(4.15, 0.80, "Efferent\nconstriction", ha="center", va="center", fontsize=9.3, color=RED)
    ax.text(2.75, 0.45, "Reversible with vasoconstrictor + albumin or LT", ha="center", va="center", fontsize=9.6, style="italic", color=GREY)
    save(fig, "fig-hrs-vasoconstriction.png")


# 11 & 12. fig-master-pathway.png (S29) & fig-treatment-map.png (S44) — IDENTICAL coordinates!
def make_pathway(show_tx=False):
    fig, ax = new_fig(11.6, 5.45)

    # Row 1: 1 -> 2 -> 3
    rbox(ax, 0.35, 3.05, 3.05, 1.15,
         "1. Cirrhosis  ·  ↑ resistance\nFibrosis + ↓ intrahepatic NO\nHVPG > 12 mmHg",
         fc=PALE, ec=NAVY, lw=1.8, fs=11.3)
    rbox(ax, 4.25, 3.05, 3.15, 1.15,
         "2. Splanchnic vasodilation\n↑ NO, PGI₂  +  gut translocation\n(PAMPs, TNF-α, IL-6)",
         fc=PALE_O, ec=OCHRE, lw=1.8, fs=11.3)
    rbox(ax, 8.20, 3.05, 3.05, 1.15,
         "3. ↓ Effective arterial volume\nBlood pools in splanchnic bed\n↓ MAP  ·  ↑ CO",
         fc=PALE_R, ec=RED, lw=1.8, fs=11.3)
    arr(ax, 3.47, 3.62, 4.18, 3.62, color=NAVY, lw=2.2)
    arr(ax, 7.47, 3.62, 8.13, 3.62, color=OCHRE, lw=2.2)

    # Row 2: 4 -> 5 -> 6
    rbox(ax, 0.35, 0.90, 3.05, 1.15,
         "4. SNS  ·  RAAS  ·  AVP\nBaroreceptor activation\n+ non-osmotic AVP release",
         fc=PALE, ec=NAVY, lw=1.8, fs=11.3)
    rbox(ax, 4.25, 0.90, 3.15, 1.15,
         "5. Kidney response\nNa⁺ & H₂O retention\nRenal vasoconstriction",
         fc=PALE_T, ec=TEAL, lw=1.8, fs=11.3)
    rbox(ax, 8.20, 0.90, 3.05, 1.15,
         "6. Lymph > drainage\nSpillover → ascites\nHypo-Na · SBP · HRS",
         fc=PALE_R, ec=RED, lw=1.8, fs=11.3)

    # Z-connector from 3 down-left to 4
    ax.plot([9.72, 9.72, 1.87], [2.98, 2.52, 2.52], color=GREY, lw=1.8, zorder=1)
    arr(ax, 1.87, 2.52, 1.87, 2.12, color=NAVY, lw=2.0)
    arr(ax, 3.47, 1.48, 4.18, 1.48, color=NAVY, lw=2.2)
    arr(ax, 7.47, 1.48, 8.13, 1.48, color=TEAL, lw=2.2)

    if not show_tx:
        ax.text(5.80, 5.05, "Full pathway from portal hypertension to ascites and organ dysfunction",
                ha="center", va="center", fontsize=13.5, fontweight="bold", color=NAVY)
        ax.text(5.80, 0.36, "Definitive cure for refractory ascites / HRS:  liver transplantation",
                ha="center", va="center", fontsize=11.5, style="italic", color=GREY)
    else:
        ax.text(5.80, 5.05, "Same pathway with each treatment placed at the step it targets",
                ha="center", va="center", fontsize=13.5, fontweight="bold", color=NAVY)
        def pill(x, y, w, text, col=TEAL):
            rbox(ax, x, y, w, 0.42, text, fc=col, ec=col, lw=0.8, fs=9.7, tc="white", bold=True, pad=0.03, rad=0.08)
        pill(0.35, 4.30, 1.42, "TIPS (↓ PPG)", NAVY)
        pill(1.88, 4.30, 1.52, "NSBB (carvedilol)", TEAL)
        pill(4.25, 4.30, 1.45, "SBP Abx (gut)", SAGE)
        pill(5.80, 4.30, 1.60, "Terlipressin / NE", OCHRE)
        pill(8.20, 4.30, 3.05, "Albumin (volume + inflammation)", NAVY)

        pill(0.35, 0.32, 3.05, "Avoid ACEi / ARB (drop MAP)", GREY)
        pill(4.25, 0.32, 3.15, "Na ≤2 g/d · Spiro + furosemide", TEAL)
        pill(8.20, 0.32, 3.05, "LVP (+ albumin if >5 L) · LT", RED)

    save(fig, "fig-treatment-map.png" if show_tx else "fig-master-pathway.png")


if __name__ == "__main__":
    make_starling()
    make_schrier()
    make_sinusoid()
    make_hvpg()
    make_no_paradox()
    make_hemodynamics()
    make_lymph_balance()
    make_capillarization(reveal=False)
    make_capillarization(reveal=True)
    make_inflammation()
    make_hrs()
    make_pathway(show_tx=False)
    make_pathway(show_tx=True)
    print("All figures generated.")
