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
        ("map-alpha.png", vals(bandpow(V("eeg-normal-awake.png"), 8.5, 11.5, 0, 5)), "normal", "back", ["O1", "O2", "Pz"]),
        ("map-vertex.png", vals(at(V("eeg-sleep-n2.png"), [1.3], -1)), "normal", "top", ["Cz"]),
        ("map-blink.png", vals(at(V("art-blink.png"), [1.2, 3.9, 4.5, 7.8], +1, 0.05)), "artifact", "front", ["Fp1", "Fp2"]),
        ("map-muscle.png", vals(bandpow(V("art-muscle.png"), 30, 90, 0.5, 2.5)), "artifact", "front", ["F7", "F8"]),
        ("map-focal-delta.png", vals(bandpow(V("eeg-focal-slowing.png"), 0.8, 2.8)), "abnormal", "left", ["F7", "T7"]),
        ("map-diffuse-slow.png", scaled(vals(bandpow(V("eeg-generalized-slowing.png"), 1, 7), floor=False), 0.6), "abnormal", "top", []),
        ("map-spike-f7.png", vals(at(V("eeg-spike-left-temporal.png"), [1.7, 5.25, 8.4], -1)), "abnormal", "left", ["F7"]),
        ("map-spike-wave.png", vals(bandpow(V("eeg-3hz-spike-wave.png"), 2.5, 3.8, 2.6, 7.4)), "abnormal", "front-high", ["Fz"]),
        ("map-seizure-left.png", vals(bandpow(V("eeg-seizure.png"), 2.5, 7.5, 4, 9.5)), "abnormal", "left", ["T7"]),
        ("map-seizure-right.png", vals(bandpow(V("eeg-24f-hour6.png"), 2.5, 7.5, 5, 9.9)), "abnormal", "right", ["T8"]),
        ("map-pres.png", vals(bandpow(V("eeg-pres.png"), 1, 7)), "abnormal", "back", ["O1", "O2"]),
        ("map-gpd-frontal.png", vals(at(V("eeg-61m-day3.png"), [t + 0.03 for t in ts], +1, 0.012)), "abnormal", "front-high", ["Fz"]),
    ]
    for f, v, cat, view, labs in jobs:
        G.head_map(f, v, cat, view=view, label_names=labs)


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
    G.setup()
    pl = G.plotter((1800, 1500))
    pl.add_mesh(G.HEAD, color=G.SKIN_HEX, smooth_shading=True, specular=0.25, specular_power=20, ambient=0.17)
    nas, ini = G.EL["NAS"][0], None
    # inion: past Oz by the same step as Pz->Oz
    ini = extend("Pz", "Oz", 1.0)
    mid = [nas, "Fpz", "Fz", "Cz", "Pz", "Oz", ini]
    tube(pl, surface_path(mid), "#1F4E79", r=1.1)
    cor = [G.EL["A1"][0], "T7", "C3", "Cz"]
    tube(pl, surface_path(cor), "#2E7D8C", r=1.1)
    G.add_electrodes(pl, G.NAMES19 + ["Fpz", "Oz"])
    G.set_view(pl, ((-1, 0.08, 0.5), (0, 0, 1)), zoom=1.1, dist=650)
    labs = [(n, G.EL[n][0] + G.EL[n][1] * 3, {"size": 20, "dy": -36, **({"dx": 34} if n == "Fp1" else {})}) for n in G.NAMES19 + ["Fpz", "Oz"]]
    pl.render()
    labs = [l for l in labs if G.facing(pl, G.EL[l[0]][0], G.EL[l[0]][1], 0.25)]
    # percentages along the midline: 10, 20, 20, 20, 20, 10
    mids = {"10%": (nas, G.EL["Fpz"][0]), "20%": (G.EL["Fz"][0], G.EL["Cz"][0]), "20% ": (G.EL["Cz"][0], G.EL["Pz"][0]),
            "10% ": (G.EL["Oz"][0], ini)}
    for k, (a, b) in mids.items():
        p = (a + b) / 2
        i = G.HEAD.find_closest_point(p)
        labs.append((k.strip(), G.HEAD.points[i] + G.HEAD.point_data["Normals"][i] * 4, {"size": 19, "color": "#1F4E79", **{"10%": {"dx": -120, "dy": 30}, "10% ": {"dx": 60, "dy": 58}}.get(k, {"dy": -34})}))
    labs.append(("Nasion", nas + np.array([0, 18, -4]), {"size": 17, "color": "#595959", "weight": "normal", "dy": 95, "dx": -10}))
    labs.append(("Inion", ini + np.array([0, -20, -6]), {"size": 17, "color": "#595959", "weight": "normal"}))
    labs.append(("Ear", G.EL["A1"][0] + np.array([-5, 0, -16]), {"size": 17, "color": "#595959", "weight": "normal"}))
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


def head_banana_3d(view=((-0.75, 0.12, 0.8), (0, 0, 1)), fname="head-banana-3d.png"):
    G.setup()
    pl = G.plotter((1600, 1600))
    pl.add_mesh(G.HEAD, color=G.SKIN_HEX, smooth_shading=True, specular=0.25, specular_power=20, ambient=0.17)
    for chain, col in CHAINS:
        for a, b in zip(chain[:-1], chain[1:]):
            path = surface_path([a, b], n=40, lift=3.2)
            path = path[5:-6]  # stop short of the cups
            tube(pl, path, col, r=1.5, arrow=True)
    G.add_electrodes(pl, G.NAMES19)
    G.set_view(pl, view, zoom=1.0, dist=700)
    pl.render()
    labs = [(n, G.EL[n][0] + G.EL[n][1] * 3, {"size": 19, "dy": -36}) for n in G.NAMES19 if G.facing(pl, G.EL[n][0], G.EL[n][1], 0.2)]
    G.save_with_labels(pl, fname, labs)


def hero():
    G.glass_head("glass-head-hero.png", view="front-left", zoom=1.0, label_set=["Fp1", "F7", "F3", "Fz", "C3", "Cz", "T7", "P7"])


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
    head_1020_side(); head_banana_3d(); hero(); glass_left(); patches(); acns_heads()
    D.shrink()  # the page builders above rewrote the EEG pages at full color depth
