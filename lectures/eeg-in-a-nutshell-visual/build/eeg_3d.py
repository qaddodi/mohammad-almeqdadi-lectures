# 3D figures for the visual edition of "EEG in a Nutshell".
# Head: MNE's fsaverage scalp surface. Brain: FreeSurfer fsaverage5 pial surface (bundled with nilearn).
# Electrodes: MNE's standard 10-20 positions on fsaverage. Rendered offscreen with PyVista (VTK),
# labels added with matplotlib so they use the deck's fonts. Field maps are computed from the same
# simulated potentials that draw the EEG pages, so the colors on the head match the tracing.
# usage: python3 eeg_3d.py     (needs pyvista, mne, nilearn, nibabel, scipy, matplotlib; OSMesa or EGL for offscreen)
import os
import numpy as np
import pyvista as pv
import mne
import nibabel as nib
import nilearn
from scipy.interpolate import RBFInterpolator
from scipy.sparse.csgraph import dijkstra
from scipy.sparse import coo_matrix
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager
from PIL import Image
import matplotlib.patheffects as pe

pv.OFF_SCREEN = True
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "img")
os.makedirs(OUT, exist_ok=True)
for f in font_manager.findSystemFonts():
    if "Carlito" in f:
        font_manager.fontManager.addfont(f)
plt.rcParams["font.family"] = "Carlito"

SKIN = np.array([0.93, 0.82, 0.74])
SKIN_HEX = "#EDD1BD"
CAT = {  # the deck's color rule: teal normal, orange artifact, red abnormal
    "normal": np.array([0x1B, 0x7F, 0x8E]) / 255,
    "artifact": np.array([0xD9, 0x73, 0x0D]) / 255,
    "abnormal": np.array([0xC0, 0x00, 0x00]) / 255,
}
NAMES19 = ["Fp1", "Fp2", "F7", "F3", "Fz", "F4", "F8", "T7", "C3", "Cz", "C4", "T8",
           "P7", "P3", "Pz", "P4", "P8", "O1", "O2"]

# ------------------------------------------------------------------ geometry
_D_MNE = os.path.join(os.path.dirname(mne.__file__), "data", "fsaverage")
_D_FS5 = os.path.join(os.path.dirname(nilearn.__file__), "datasets", "data", "fsaverage5")


def _poly(v, f):
    return pv.PolyData(np.asarray(v, float), np.hstack([np.full((len(f), 1), 3), f]).ravel())


def load_head():
    s = mne.read_bem_surfaces(os.path.join(_D_MNE, "fsaverage-head.fif"), verbose=False)[0]
    m = _poly(s["rr"] * 1000, s["tris"])
    m = m.subdivide(2, "loop").smooth_taubin(n_iter=40, pass_band=0.08)
    return m.compute_normals(auto_orient_normals=True, split_vertices=False)


def load_brain(sub=1):
    parts = []
    for h in ("left", "right"):
        v = nib.load(os.path.join(_D_FS5, f"pial_{h}.gii.gz")).darrays
        sulc = nib.load(os.path.join(_D_FS5, f"sulc_{h}.gii.gz")).darrays[0].data
        m = _poly(v[0].data, v[1].data)
        m.point_data["sulc"] = sulc
        if sub:
            m = m.subdivide(sub, "loop")
        m = m.compute_normals(auto_orient_normals=False, split_vertices=False)
        m.point_data["hemi"] = np.full(m.n_points, 0 if h == "left" else 1)
        parts.append(m)
    return parts


def electrodes(head):
    p = os.path.join(os.path.dirname(mne.__file__), "channels", "data", "montages", "fsaverage_1020.tsv")
    pos = {}
    for line in open(p).read().strip().splitlines()[1:]:
        n, x, y, z = line.split("\t")
        pos[n] = np.array([float(x), float(y), float(z)]) * 1000  # already on the fsaverage scalp (MRI coordinates)
    # old names -> new
    out = {}
    for n in NAMES19 + ["A1", "A2", "Fpz", "Oz", "LPA", "RPA", "NAS"]:
        key = {"A1": "LPA", "A2": "RPA"}.get(n, n)
        if key in pos:
            out[n] = pos[key]
    # snap onto the scalp, keep the surface normal
    idx = head.find_closest_point
    nrm = head.point_data["Normals"]
    snapped = {}
    for n, r in out.items():
        i = idx(r)
        snapped[n] = (head.points[i], nrm[i])
    return snapped


HEAD = None; BRAIN = None; EL = None; CENTER = None


def setup():
    global HEAD, BRAIN, EL, CENTER
    if HEAD is None:
        HEAD = load_head()
        BRAIN = load_brain()
        EL = electrodes(HEAD)
        CENTER = 0.5 * (EL["T7"][0] + EL["T8"][0])
        CENTER[1] = 0.5 * (EL["Fpz"][0][1] + EL["Oz"][0][1])
    return HEAD, BRAIN, EL


def layout2d(pts):
    """Azimuthal projection about Cz: T7/T8/Fpz/Oz land near radius 1, like the flat head diagrams."""
    setup()
    up = EL["Cz"][0] - CENTER; up /= np.linalg.norm(up)
    fwd = EL["Fpz"][0] - CENTER; fwd -= up * (fwd @ up); fwd /= np.linalg.norm(fwd)
    right = np.cross(fwd, up)
    d = np.asarray(pts) - CENTER
    d /= np.linalg.norm(d, axis=1, keepdims=True)
    th = np.degrees(np.arccos(np.clip(d @ up, -1, 1)))
    x, y = d @ right, d @ fwd
    ph = np.arctan2(x, y)
    # radius 1 at the mean angle of the T7/T8/Fpz/Oz ring
    ring = np.mean([np.degrees(np.arccos(np.clip(((EL[n][0] - CENTER) / np.linalg.norm(EL[n][0] - CENTER)) @ up, -1, 1)))
                    for n in ("T7", "T8", "Fpz", "Oz")])
    r = th / ring
    return np.c_[r * np.sin(ph), r * np.cos(ph)]


# ------------------------------------------------------------------ rendering helpers
VIEWS = {  # direction from the head center to the camera, and the screen-up vector (RAS)
    "top": ((0, -0.05, 1), (0, 1, 0)),
    "left": ((-1, 0.05, 0.12), (0, 0, 1)),
    "right": ((1, 0.05, 0.12), (0, 0, 1)),
    "back": ((0, -1, 0.35), (0, 0, 1)),
    "front": ((0, 1, 0.2), (0, 0, 1)),
    "front-left": ((-0.75, 0.62, 0.42), (0, 0, 1)),
    "back-left": ((-0.7, -0.6, 0.45), (0, 0, 1)),
    "back-right": ((0.7, -0.6, 0.45), (0, 0, 1)),
    "front-right": ((0.75, 0.62, 0.42), (0, 0, 1)),
    "left-high": ((-0.85, 0.15, 0.6), (0, 0, 1)),
    "right-high": ((0.85, 0.15, 0.6), (0, 0, 1)),
}


def plotter(size=(1600, 1400), flat=False):
    pl = pv.Plotter(off_screen=True, window_size=size, lighting="none")
    pl.set_background("white")
    if flat:  # even light from the viewer: no side of the head looks darker than another (maps seen from above)
        for pos, inten in (((0, 0, 1), 0.72), ((-0.5, 0.5, 1), 0.2), ((0.5, -0.5, 1), 0.2)):
            pl.add_light(pv.Light(position=pos, focal_point=(0, 0, 0), intensity=inten, light_type="camera light"))
        return pl
    # soft three-point light that moves with the camera: warm key from upper left, cool fill from the right, rim from behind
    for pos, col, inten in (((-1.0, 1.1, 1.2), (1.0, 0.97, 0.92), 0.75), ((1.2, 0.2, 0.8), (0.9, 0.93, 1.0), 0.4),
                            ((0.0, 0.8, -1.0), (1, 1, 1), 0.3), ((0, 0, 1), (1, 1, 1), 0.22), ((0, -1.0, 0.9), (1, 1, 1), 0.22)):
        L = pv.Light(position=pos, focal_point=(0, 0, 0), color=col, intensity=inten, light_type="camera light")
        pl.add_light(L)
    return pl


def set_view(pl, view, dist=620, zoom=1.0, center=None):
    d, up = VIEWS[view] if isinstance(view, str) else view
    d = np.array(d, float); d /= np.linalg.norm(d)
    c = CENTER.copy() if center is None else np.asarray(center, float)
    c = c + np.array([0, 0, 8.0])
    pl.camera.position = tuple(c + d * dist)
    pl.camera.focal_point = tuple(c)
    pl.camera.up = up
    pl.camera.view_angle = 30
    pl.camera.zoom(zoom)


def to_screen(pl, pts):
    pl.render()
    ren = pl.renderer
    h = pl.window_size[1]
    out = []
    for p in pts:
        ren.SetWorldPoint(*p, 1.0); ren.WorldToDisplay()
        x, y, _ = ren.GetDisplayPoint()
        out.append((x, h - y))
    return np.array(out)


def facing(pl, p, n, thresh=0.12):
    cam = np.array(pl.camera.position)
    v = cam - p; v /= np.linalg.norm(v)
    return float(v @ n) > thresh


def electrode_meshes(names, r=5.2, lift=1.2):
    cups = []
    for n in names:
        p, nr = EL[n]
        c = pv.Cylinder(center=p + nr * lift, direction=nr, radius=r, height=2.6, resolution=48)
        cups.append(c)
    return cups


def add_electrodes(pl, names, color="#C9A33E", r=5.2):
    for c in electrode_meshes(names, r=r):
        pl.add_mesh(c, color=color, smooth_shading=True, specular=0.35, specular_power=8, ambient=0.18, diffuse=0.85)
    # a darker gel ring under each cup
    for n in names:
        p, nr = EL[n]
        ring = pv.Disc(center=p + nr * 0.25, normal=nr, inner=r * 0.95, outer=r * 1.25, c_res=48)
        pl.add_mesh(ring, color="#9DB9C9", opacity=0.85, ambient=0.3)


def save_with_labels(pl, fname, labels=(), crop=True, pad=30, extra=None, fs=30):
    """labels: [(text, world_point, dict(dx, dy, color, weight, size, ha))]; drawn with matplotlib over the render."""
    pl.render()
    img = pl.screenshot(return_img=True)
    scr = to_screen(pl, [l[1] for l in labels]) if labels else []
    extra_s = extra(pl) if extra else None
    pl.close()
    H, Wd = img.shape[:2]
    fig = plt.figure(figsize=(Wd / 200, H / 200), dpi=200)
    ax = fig.add_axes([0, 0, 1, 1]); ax.imshow(img); ax.set_xlim(0, Wd); ax.set_ylim(H, 0); ax.axis("off")
    for (text, _, o), (x, y) in zip(labels, scr):
        o = o or {}
        ax.text(x + o.get("dx", 0), y + o.get("dy", 0), text, ha=o.get("ha", "center"), va=o.get("va", "center"),
                fontsize=o.get("size", fs) * 1.5, color=o.get("color", "#1A1A1A"), fontweight=o.get("weight", "bold"),
                zorder=5, path_effects=[pe.withStroke(linewidth=3.5, foreground="white")])
    if extra_s is not None:
        extra_s(ax)
    path = os.path.join(OUT, fname)
    fig.savefig(path, dpi=200, facecolor="white"); plt.close(fig)
    if crop:
        trim(path, pad)
    print("wrote", fname)


def trim(path, pad=30):
    im = Image.open(path).convert("RGB")
    a = np.asarray(im).astype(int)
    mask = (np.abs(a - 255).sum(2) > 18)
    ys, xs = np.where(mask)
    if len(xs):
        x0, x1 = max(0, xs.min() - pad), min(im.width, xs.max() + pad)
        y0, y1 = max(0, ys.min() - pad), min(im.height, ys.max() + pad)
        im = im.crop((x0, y0, x1, y1))
    im.save(path, optimize=True)


# ------------------------------------------------------------------ scalp maps
def scalp_values(el_values, sharp=1.0):
    """Interpolate values at the 19 electrodes over every scalp vertex (thin-plate spline on the flat layout)."""
    setup()
    names = list(el_values)
    P = layout2d([EL[n][0] for n in names])
    rbf = RBFInterpolator(P, np.array([el_values[n] for n in names]), kernel="thin_plate_spline", smoothing=0.002)
    Q = layout2d(HEAD.points)
    v = rbf(Q)
    r = np.hypot(Q[:, 0], Q[:, 1])
    fade = np.clip((1.26 - r) / 0.2, 0, 1)  # fades out just past the electrode ring, so no map paints the face or neck
    return v, fade


def colorize(t, fade, cat):
    """t in 0..1 -> skin blended toward the category color, with fade."""
    col = CAT[cat]
    t = np.clip(t, 0, 1) * fade
    # two-step ramp: pale wash first, then the full color, so the peak reads clearly
    mid = SKIN * 0.45 + col * 0.55
    rgb = np.where(t[:, None] < 0.5, SKIN + (mid - SKIN) * (t[:, None] / 0.5), mid + (col - mid) * ((t[:, None] - 0.5) / 0.5))
    return (np.clip(rgb, 0, 1) * 255).astype(np.uint8)


def head_map(fname, el_values, cat, view="top", label_names=(), peak_label=None, size=(1500, 1400), zoom=1.15,
             iso=(0.35, 0.6, 0.85), gamma=1.0, show_all=True, orient=None):
    """Scalp map colored by the category color where the values are largest (values >= 0, 1 = peak)."""
    setup()
    v, fade = scalp_values(el_values)
    vmax = max(el_values.values())
    t = np.clip(v / vmax, 0, 1) ** gamma
    if vmax < 0.99 and vmax > 0:  # values already scaled: keep their level
        t = t * vmax
    head = HEAD.copy()
    head.point_data["rgb"] = colorize(t, fade, cat)
    head.point_data["t"] = t * fade
    flat = view == "top"
    pl = plotter(size, flat=flat)
    pl.add_mesh(head, scalars="rgb", rgb=True, smooth_shading=True, specular=0.04, specular_power=10,
                ambient=0.32 if flat else 0.3, diffuse=0.75 if flat else 0.8)
    try:
        lines = head.contour(isosurfaces=list(iso), scalars="t")
        if lines.n_points:
            pl.add_mesh(lines.translate(tuple(0 * np.ones(3)), inplace=False), color=tuple(CAT[cat] * 0.55), line_width=2.2, opacity=0.6)
    except Exception:
        pass
    names = NAMES19 if show_all else list(label_names)
    for n in names:
        p, nr = EL[n]
        pl.add_mesh(pv.Sphere(radius=2.3, center=p + nr * 1.5), color="#2B2B2B", smooth_shading=True, specular=0.4)
    set_view(pl, view, zoom=zoom)
    labs = []
    for n in label_names:
        p, nr = EL[n]
        labs.append((n, p + nr * 4, {"dy": -26, "size": 22, "color": "#1A1A1A"}))
    pl.render()
    labs = [l for l in labs if facing(pl, EL[l[0]][0], EL[l[0]][1])]
    labs += orientation(pl, view if orient is None else orient)
    save_with_labels(pl, fname, labs)


def orientation(pl, view):
    """Small grey 'Front', 'L' and 'R' cues around a top view (nose up, patient's left on the viewer's left)."""
    if view != "top":
        return []
    g = {"size": 17, "color": "#7F7F7F", "weight": "normal"}
    nas, a1, a2 = EL["NAS"][0], EL["A1"][0], EL["A2"][0]
    return [("Front", nas, {**g, "dy": -46}), ("L", a1, {**g, "dx": -46}), ("R", a2, {**g, "dx": 46})]


def glass_head(fname, view="front-left", labels=True, brain=True, size=(1800, 1500), zoom=1.1, label_set=None, wires=False):
    setup()
    pl = plotter(size)
    if brain:
        for m in BRAIN:
            s = m.point_data["sulc"]
            t = np.clip((s - np.percentile(s, 5)) / (np.percentile(s, 95) - np.percentile(s, 5)), 0, 1)
            gyrus = np.array([0.95, 0.83, 0.79]); sulcus = np.array([0.55, 0.36, 0.36])
            rgb = (gyrus[None] * (1 - t[:, None]) + sulcus[None] * t[:, None])
            m.point_data["rgb"] = (rgb * 255).astype(np.uint8)
            pl.add_mesh(m, scalars="rgb", rgb=True, smooth_shading=True, specular=0.25, specular_power=18, ambient=0.2)
    pl.add_mesh(HEAD, color=SKIN_HEX, opacity=0.55 if brain else 1.0, smooth_shading=True, specular=0.1, specular_power=20,
                ambient=0.2)
    if brain:
        pl.add_silhouette(HEAD, color="#8A7466", line_width=2.5)
    add_electrodes(pl, NAMES19)
    set_view(pl, view, zoom=zoom)
    labs = []
    if labels:
        for n in (label_set or NAMES19):
            p, nr = EL[n]
            labs.append((n, p + nr * 9, {"size": 20}))
        pl.render()
        labs = [l for l in labs if facing(pl, EL[l[0]][0], EL[l[0]][1], 0.2)]
    save_with_labels(pl, fname, labs)


def brain_patch(fname, center_name="C3", areas=(2.0, 10.0), cols=("#E07B39", "#C00000"), view="left-high", size=(1700, 1400), zoom=1.45, single=None):
    """Left hemisphere with a patch of cortex of each area (cm²) grown around the vertex under an electrode."""
    setup()
    m = BRAIN[0].copy()
    # graph of the mesh for geodesic growth
    f = m.faces.reshape(-1, 4)[:, 1:]
    e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]])
    w = np.linalg.norm(m.points[e[:, 0]] - m.points[e[:, 1]], axis=1)
    G = coo_matrix((np.r_[w, w], (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(m.n_points,) * 2).tocsr()
    p, nr = EL[center_name]
    # the vertex on the outer surface under the electrode
    d = np.linalg.norm(m.points - p, axis=1)
    src = int(np.argmin(d))
    dist = dijkstra(G, indices=src)
    tri_area = m.compute_cell_sizes(length=False, volume=False).cell_data["Area"] / 100.0  # mm² -> cm²
    tri_d = dist[f].max(1)
    order = np.argsort(tri_d)
    cum = np.cumsum(tri_area[order])
    s = m.point_data["sulc"]
    t = np.clip((s - np.percentile(s, 5)) / (np.percentile(s, 95) - np.percentile(s, 5)), 0, 1)
    gyrus = np.array([0.93, 0.80, 0.76]); sulcus = np.array([0.66, 0.47, 0.45])
    base = gyrus[None] * (1 - t[:, None]) + sulcus[None] * t[:, None]
    radii = []
    for a in sorted(areas, reverse=True):
        k = np.searchsorted(cum, a)
        radii.append(tri_d[order[k]])
    rgb = base.copy()
    for a, rad, c in zip(sorted(areas, reverse=True), radii, sorted(zip(areas, cols), reverse=True)):
        col = np.array(matplotlib.colors.to_rgb(c[1]))
        inside = dist <= rad
        shade = 0.55 + 0.45 * (1 - t[inside])
        rgb[inside] = col[None] * shade[:, None] + base[inside] * 0.15
    m.point_data["rgb"] = (np.clip(rgb, 0, 1) * 255).astype(np.uint8)
    pl = plotter(size)
    pl.add_mesh(m, scalars="rgb", rgb=True, smooth_shading=True, specular=0.25, specular_power=18, ambient=0.2)
    set_view(pl, view, zoom=zoom, center=m.center)
    save_with_labels(pl, fname, [])
    return radii


if __name__ == "__main__":
    setup()
    glass_head("test-glass.png")
