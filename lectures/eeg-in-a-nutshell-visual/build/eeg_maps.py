# Scalp field maps and 3D anatomy figures for the visual edition.
# Each map is computed from the same simulated page that eeg_draw.py / eeg_more.py draw, so the color on
# the head is where the tracing's signal actually is. Colors follow the deck: teal normal, orange artifact,
# red abnormal. Maps go on answer slides only.
# usage: python3 eeg_maps.py   (after eeg_draw.py and eeg_more.py have been importable; it re-runs their page builders)
import contextlib, io
import numpy as np
import pyvista as pv
import eeg_draw as D
import eeg_more as M
import eeg_3d as G

FS = D.FS
IDX = {n: i for i, n in enumerate(D.NAMES)}


def quiet(fn, *a, **k):
    with contextlib.redirect_stdout(io.StringIO()):
        return fn(*a, **k)


def bandpow(V, lo, hi, t0=0, t1=None):
    n = V.shape[1]
    X = np.fft.rfft(V, axis=1)
    f = np.fft.rfftfreq(n, 1 / FS)
    X[:, (f < lo) | (f > hi)] = 0
    x = np.fft.irfft(X, n, axis=1)
    a, b = int(t0 * FS), int((t1 or n / FS) * FS)
    return np.sqrt((x[:, a:b] ** 2).mean(1))


def at(V, times, sign=-1, w=0.015):
    vals = []
    for t in times:
        a, b = int((t - w) * FS), int((t + w) * FS)
        vals.append(sign * V[:, a:b].mean(1))
    return np.clip(np.mean(vals, 0), 0, None)


def vals(arr, floor=True):
    arr = np.asarray(arr, float)
    if floor:
        arr = arr - np.percentile(arr, 10)
    arr = np.clip(arr, 0, None)
    return {n: float(arr[IDX[n]]) for n in G.NAMES19}


def only(d, keep):
    return {k: (v if k in keep else 0.0) for k, v in d.items()}


def scaled(d, level):
    m = max(d.values())
    return {k: level * v / m for k, v in d.items()}


def build_pages():
    quiet(D.case_day3); quiet(D.normal_awake); quiet(D.sleep_n2); quiet(D.art_blink); quiet(D.art_muscle)
    quiet(D.focal_slowing); quiet(D.generalized_slowing); quiet(D.spike_left_temporal); quiet(D.spike_wave_3hz)
    quiet(D.seizure); quiet(M.f24_hour6); quiet(M.pres)
    return D.PAGES


def maps():
    P = build_pages()
    V = lambda f: P[f].V
    _, ts = D.day3_page(12)
    jobs = [
        # file, values, category, view, labels
        ("map-alpha.png", vals(bandpow(V("eeg-normal-awake.png"), 8.5, 11.5, 0, 5)), "normal", "top", ["O1", "O2", "Pz"]),
        ("map-vertex.png", vals(at(V("eeg-sleep-n2.png"), [1.3], -1)), "normal", "top", ["Cz"]),
        ("map-blink.png", vals(at(V("art-blink.png"), [1.2, 3.9, 4.5, 7.8], +1, 0.05)), "artifact", "top", ["Fp1", "Fp2"]),
        ("map-muscle.png", only(vals(bandpow(V("art-muscle.png"), 30, 90, 0.5, 2.5)), ["F7", "T7", "F8", "T8"]), "artifact", "top", ["F7", "T7", "F8", "T8"]),
        ("map-focal-delta.png", vals(bandpow(V("eeg-focal-slowing.png"), 0.8, 2.8)), "abnormal", "left", ["F7", "T7"]),
        ("map-spike-f7.png", vals(at(V("eeg-spike-left-temporal.png"), [1.7, 5.25, 8.4], -1)), "abnormal", "left", ["F7"]),
        ("map-seizure-left.png", vals(bandpow(V("eeg-seizure.png"), 3, 7, 10, 16)), "abnormal", "left", ["F7", "T7", "P7"]),
        ("map-seizure-right.png", vals(bandpow(V("eeg-24f-hour6.png"), 3, 7, 10, 16)), "abnormal", "right", ["F8", "T8", "P8"]),
        ("map-gpd-frontal.png", vals(at(V("eeg-61m-day3.png"), [t + 0.03 for t in ts], +1, 0.012)), "abnormal", "top", ["Fp1", "Fp2", "Fz"]),
    ]
    import eeg_illus as I
    for f, v, cat, view, labs in jobs:
        if view == "top":  # seen from above: the flat head of the montage diagram, so nothing has to be turned in the mind
            I.flat_map(f, v, "#" + "".join(f"{int(round(c * 255)):02X}" for c in G.CAT[cat]), labs)
        else:
            G.head_map(f, v, cat, view=view, label_names=labs)
    diffuse_spectra(V("eeg-normal-awake.png"), V("eeg-generalized-slowing.png"))


def diffuse_spectra(Vn, Vs):
    """Page B against a normal page: average spectrum over all electrodes. 'Where' isn't the point of diffuse slowing."""
    import matplotlib.pyplot as plt
    from scipy.signal import welch
    fig = plt.figure(figsize=(6.4, 5.6), dpi=200)
    ax = fig.add_axes([0.1, 0.13, 0.86, 0.8])
    for V_, col, lab, x, ha in ((Vn[:, :5 * FS], "#1B7F8E", "Normal page:\npeak at 10 Hz", 11.2, "left"), (Vs, "#C00000", "Page B: theta and\ndelta, no 10 Hz peak", 1.4, "left")):
        f, P = welch(V_, fs=FS, nperseg=2 * FS, axis=1)
        P = P.mean(0)
        k = (f >= 1) & (f <= 20)
        f, P = f[k], np.convolve(P[k], np.ones(3) / 3, mode="same")
        if col == "#1B7F8E":
            ref = P.max()
        P = P / ref
        ax.fill_between(f, 0, P, color=col, alpha=0.12, lw=0)
        ax.plot(f, P, color=col, lw=2.6)
        ax.text(x, 0.75 if col == "#1B7F8E" else P.max() + 0.13, lab, color=col, fontsize=15, fontweight="bold", ha=ha, va="center")
    ax.set_xlim(1, 20); ax.set_ylim(0, None)
    ax.set_xticks([4, 8, 13, 20]); ax.set_yticks([])
    ax.set_xlabel("Hz", fontsize=14); ax.set_ylabel("Power", fontsize=14)
    ax.tick_params(labelsize=13)
    for sp in ("top", "right"):
        ax.spines[sp].set_visible(False)
    for sp in ("left", "bottom"):
        ax.spines[sp].set_color("#7F7F7F")
    fig.savefig(os.path.join(G.OUT, "diffuse-spectra.png"), facecolor="white"); plt.close(fig)
    print("wrote diffuse-spectra.png")


G.VIEWS["front-high"] = ((0, 0.8, 0.8), (0, 0, 1))


# ------------------------------------------------------------------ anatomy
def surface_path(names_or_pts, n=160, lift=1.6):
    """Smooth path over the scalp through electrode positions (or points), snapped to the surface."""
    pts = np.array([G.EL[p][0] if isinstance(p, str) else p for p in names_or_pts], float)
    # Catmull-Rom style by fitting a spline through the points
    from scipy.interpolate import splprep, splev
    k = min(3, len(pts) - 1)
    tck, _ = splprep(pts.T, s=0, k=k)
    u = np.linspace(0, 1, n)
    q = np.array(splev(u, tck)).T
    nrm = G.HEAD.point_data["Normals"]
    for _ in range(3):  # snap to the scalp, then smooth out the mesh's small bumps
        idx = [G.HEAD.find_closest_point(p) for p in q]
        q = G.HEAD.points[idx] + nrm[idx] * lift
        k = 7
        pad = np.r_[np.repeat(q[:1], k, 0), q, np.repeat(q[-1:], k, 0)]
        q = np.array([pad[i:i + 2 * k + 1].mean(0) for i in range(len(q))])
    return q


def tube(pl, path, color, r=1.4, arrow=False):
    line = pv.Spline(path, len(path))
    pl.add_mesh(line.tube(radius=r, n_sides=20), color=color, smooth_shading=True, specular=0.3, ambient=0.2)
    if arrow:
        d = path[-1] - path[-6]; d /= np.linalg.norm(d)
        pl.add_mesh(pv.Cone(center=path[-1] - d * 2, direction=d, height=9, radius=4.2, resolution=40), color=color, smooth_shading=True, ambient=0.2)


def extend(a, b, frac):
    """Point beyond b along a->b by frac of |ab|, snapped to the scalp."""
    p = G.EL[b][0] + (G.EL[b][0] - G.EL[a][0]) * frac
    return G.HEAD.points[G.HEAD.find_closest_point(p)]


def head_1020_side():
    """The two measured lines: nasion to inion (10-20-20-20-20-10) and preauricular point to Cz (10-20-20)."""
    G.setup()
    pl = G.plotter((1900, 1600))
    pl.add_mesh(G.HEAD, color=G.SKIN_HEX, smooth_shading=True, specular=0.05, specular_power=20, ambient=0.24)
    nas = G.EL["NAS"][0]
    ini = extend("Pz", "Oz", 1.0)
    pre = G.EL["A1"][0]
    mid_pts = [nas, "Fpz", "Fz", "Cz", "Pz", "Oz", ini]
    cor_pts = [pre, "T7", "C3", "Cz"]
    tube(pl, surface_path(mid_pts), "#1F4E79", r=1.1)
    tube(pl, surface_path(cor_pts), "#2E7D8C", r=1.1)
    G.add_electrodes(pl, G.NAMES19 + ["Fpz", "Oz"])
    for p in (nas, ini, pre):  # landmarks: small dark dots
        pl.add_mesh(pv.Sphere(radius=3.2, center=p), color="#2B2B2B", smooth_shading=True)
    G.set_view(pl, ((-1, 0.35, 0.45), (0, 0, 1)), zoom=1.05, dist=650)
    pl.render()
    pos = lambda p: G.EL[p][0] if isinstance(p, str) else p
    c2 = G.to_screen(pl, [G.CENTER])[0]
    labs = []

    def seg_labels(pts, pcts, col, name_side):
        """Each percentage centered on its own segment, pushed out from the head; electrode names pushed the other way."""
        P = [pos(p) for p in pts]
        scr = G.to_screen(pl, P)
        for k, pc in enumerate(pcts):
            m3 = surface_path([P[k], P[k + 1]], n=21)[10]
            m2 = G.to_screen(pl, [m3])[0]
            d = scr[k + 1] - scr[k]; nrm = np.array([-d[1], d[0]]) / (np.linalg.norm(d) + 1e-9)
            if nrm @ (m2 - c2) < 0:
                nrm = -nrm
            labs.append((pc, m3, {"size": 19, "color": col, "dx": nrm[0] * 46, "dy": nrm[1] * 46}))
        for k, (p, sp) in enumerate(zip(pts, scr)):
            if isinstance(p, str) and p not in name_side.get("skip", ()):
                d = scr[min(k + 1, len(scr) - 1)] - scr[max(k - 1, 0)]
                nrm = np.array([-d[1], d[0]]) / (np.linalg.norm(d) + 1e-9)
                if nrm @ (sp - c2) > 0:
                    nrm = -nrm
                o = {"dx": 0, "dy": -52} if p == "Cz" else {"dx": nrm[0] * 44, "dy": nrm[1] * 44}  # Cz above the arc, clear of the ear-to-ear line
                labs.append((p, G.EL[p][0], {"size": 20, **o}))

    seg_labels(mid_pts, ["10%", "20%", "20%", "20%", "20%", "10%"], "#1F4E79", {})
    seg_labels(cor_pts, ["10%", "20%", "20%"], "#2E7D8C", {"skip": ("Cz",)})
    labs.append(("Nasion", nas, {"size": 19, "dx": -30, "dy": 52, "ha": "right"}))
    labs.append(("Inion", ini, {"size": 19, "dx": 30, "dy": 40, "ha": "left"}))
    labs.append(("Preauricular point", pre, {"size": 19, "dy": 56}))
    G.save_with_labels(pl, "head-1020-side.png", labs)


def head_1020_top():
    G.setup()
    pl = G.plotter((1600, 1600))
    pl.add_mesh(G.HEAD, color=G.SKIN_HEX, smooth_shading=True, specular=0.25, specular_power=20, ambient=0.17)
    G.add_electrodes(pl, G.NAMES19)
    G.set_view(pl, "top", zoom=1.0, dist=700)
    G.save_with_labels(pl, "head-1020-top.png", radial_labels(pl, G.NAMES19))


CHAINS = [(["Fp1", "F7", "T7", "P7", "O1"], "#1F4E79"), (["Fp1", "F3", "C3", "P3", "O1"], "#2E7D8C"), (["Fz", "Cz", "Pz"], "#8E7C99"),
          (["Fp2", "F4", "C4", "P4", "O2"], "#2E7D8C"), (["Fp2", "F8", "T8", "P8", "O2"], "#1F4E79")]


def radial_labels(pl, names, push=46):
    """Labels pushed outward from the middle of the head on screen, so the outer ring doesn't collide."""
    scr = G.to_screen(pl, [G.EL[n][0] for n in names])
    c = G.to_screen(pl, [G.EL["Cz"][0]])[0]
    labs = []
    for n, p in zip(names, scr):
        d = p - c; r = np.linalg.norm(d)
        if r < 120:
            o = {"dy": -40}
        else:
            u = d / r
            o = {"dx": u[0] * push * 1.15, "dy": u[1] * push - (14 if abs(u[0]) < 0.5 else 0)}
        o["size"] = 20
        labs.append((n, G.EL[n][0], o))
    return labs


def head_banana_3d(fname="head-banana-3d.png"):
    """Both bananas: the head from high on the left and from high on the right, side by side, front toward the outside."""
    import matplotlib.pyplot as plt
    from PIL import Image
    G.setup()
    parts = []
    for side, view in (("left", ((-1, 0.02, 0.5), (0, 0, 1))), ("right", ((1, 0.02, 0.5), (0, 0, 1)))):
        pl = G.plotter((1500, 1400))
        pl.add_mesh(G.HEAD, color=G.SKIN_HEX, smooth_shading=True, specular=0.05, specular_power=20, ambient=0.24)
        for chain, col in CHAINS:
            for a_, b_ in zip(chain[:-1], chain[1:]):
                path = surface_path([a_, b_], n=40, lift=3.2)[5:-6]  # stop short of the cups
                tube(pl, path, col, r=1.5, arrow=True)
        G.add_electrodes(pl, G.NAMES19)
        G.set_view(pl, view, zoom=1.0, dist=700)
        pl.render()
        labs = [(n, G.EL[n][0] + G.EL[n][1] * 3, {"size": 19, "dy": -36}) for n in G.NAMES19 if G.facing(pl, G.EL[n][0], G.EL[n][1], 0.1)]
        f = f"banana-{side}.png"
        G.save_with_labels(pl, f, labs)
        parts.append(Image.open(os.path.join(G.OUT, f)))
    h = max(p.height for p in parts)
    wmax = max(p.width for p in parts)
    fig = plt.figure(figsize=(12, 6 * h / wmax / 0.91), dpi=200)
    for k, (p, cap) in enumerate(zip(parts, ("Left side", "Right side"))):
        ax = fig.add_axes([0.5 * k, 0.09, 0.5, 0.91]); ax.imshow(p); ax.axis("off")
        fig.text(0.25 + 0.5 * k, 0.04, cap, ha="center", va="center", fontsize=17, color="#595959", style="italic")
    fig.savefig(os.path.join(G.OUT, fname), facecolor="white"); plt.close(fig)
    for k in ("left", "right"):
        os.remove(os.path.join(G.OUT, f"banana-{k}.png"))
    G.trim(os.path.join(G.OUT, fname), 20)
    print("wrote", fname)


def hero():
    G.glass_head("glass-head-hero.png", view="front-left", zoom=1.0, label_set=["Fp1", "F7", "F3", "Fz", "C3", "Cz", "T7"])


def glass_left():
    G.glass_head("glass-head-left.png", view="left", zoom=1.0, label_set=["C3"])


def patches():
    r = G.brain_patch("brain-patch-2.png", "C3", areas=(2.0,), cols=("#C00000",))
    r2 = G.brain_patch("brain-patch-10.png", "C3", areas=(10.0,), cols=("#C00000",))
    G.brain_patch("brain-under-c3.png", "C3", areas=(10.0,), cols=("#1B7F8E",))
    print("patch radii (mm, geodesic):", r, r2)




def acns_heads():
    """Five top-view heads for the ACNS 'where' terms (G, L, BI, UI, Mf), composed in one row with their names."""
    import matplotlib.pyplot as plt
    from PIL import Image
    E = D.E
    def blob(cx, cy, s=0.42):
        return {n: float(np.exp(-((E[n][0] - cx) ** 2 + (E[n][1] - cy) ** 2) / (2 * s ** 2))) for n in G.NAMES19}
    def add(*ds):
        return {n: max(d[n] for d in ds) for n in G.NAMES19}
    pats = [("G", "Generalized", {n: 1.0 for n in G.NAMES19}),
            ("L", "Lateralized", {n: float(np.clip(0.05 - E[n][0] * 1.6, 0, 1)) for n in G.NAMES19}),
            ("BI", "Bilateral independent", add(blob(-0.5, 0.15, 0.3), blob(0.5, -0.3, 0.3))),
            ("UI", "Unilateral independent", add(blob(-0.45, 0.5, 0.26), blob(-0.45, -0.5, 0.26))),
            ("Mf", "Multifocal", add(blob(-0.45, 0.5, 0.24), blob(0.45, 0.45, 0.24), blob(0.45, -0.5, 0.24), blob(-0.3, -0.55, 0.24)))]
    files = []
    for code, _, v in pats:
        f = f"acns-where-{code.lower()}.png"
        G.head_map(f, v, "abnormal", view="top", label_names=[], iso=(0.5,), zoom=1.05)
        files.append(f)
    fig = plt.figure(figsize=(13, 3.6), dpi=200)
    for k, ((code, name, _), f) in enumerate(zip(pats, files)):
        ax = fig.add_axes([0.005 + k * 0.2, 0.2, 0.19, 0.72]); ax.imshow(Image.open(os.path.join(G.OUT, f))); ax.axis("off")
        fig.text(0.1 + k * 0.2, 0.11, code, ha="center", va="center", fontsize=24, fontweight="bold")
        if k == 0:
            fig.text(0.1, 0.985, "Front", ha="center", va="top", fontsize=13, color="#7F7F7F", style="italic")
        fig.text(0.1 + k * 0.2, 0.02, name, ha="center", va="center", fontsize=15, color="#404040")
    fig.savefig(os.path.join(G.OUT, "acns-where.png"), facecolor="white"); plt.close(fig)
    for f in files:
        os.remove(os.path.join(G.OUT, f))
    print("wrote acns-where.png")


import os
if __name__ == "__main__":
    G.setup()
    maps()
    head_1020_side(); head_banana_3d(); hero(); glass_left(); patches()
    D.shrink()  # the page builders above rewrote the EEG pages at full color depth
