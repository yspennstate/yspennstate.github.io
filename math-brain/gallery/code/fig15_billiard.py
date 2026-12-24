"""Fig 15: a five-cycle of outer contact billiards on a cubic table, seen in stereographic projection."""
import os
import subprocess

import numpy as np
from matplotlib.image import imsave

from common import DATA, compile_c, record

FIGS = os.path.join(DATA, "..", "figs")
theta = 2 * np.pi / 5
t = np.tan(theta / 2)
T = np.tan(theta)
b = t / T


def F(p):
    x, y, u, v = np.moveaxis(np.asarray(p), -1, 0)
    return x * x * u - x * u * u - u * y * y + x * v * v - 2 * (x + u) * y * v


def grad(p):
    x, y, u, v = np.moveaxis(np.asarray(p), -1, 0)
    return np.stack([2 * x * u - u * u + v * v - 2 * y * v, -2 * u * y - 2 * (x + u) * v,
                     x * x - 2 * x * u - y * y - 2 * y * v, 2 * x * v - 2 * (x + u) * y], -1)


def rot(a):
    return np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]])


A = np.zeros((4, 4))
A[:2, :2], A[2:, 2:] = rot(theta), rot(-2 * theta)
m = np.array([1., 0, 1, 0])
r = np.array([0., 1, 0, -1 / b])
pm, pp = m - t * r, m + t * r
P = [np.linalg.matrix_power(A, k) for k in range(5)]
Z = np.array([M @ pm for M in P])
q = np.array([M @ m for M in P])
pole = np.array([M @ r for M in P])


def checks():
    rng = np.random.default_rng(0)
    s = rng.standard_normal((1000, 4))
    D_b = b ** -2 + 4 / b - 1
    out = dict(
        A_fifth_power_minus_identity=float(np.abs(np.linalg.matrix_power(A, 5) - np.eye(4)).max()),
        F_invariance=float(np.abs(F(s @ A.T) - F(s)).max()),
        F_at_contact_points=float(np.abs(F(q)).max()),
        F_at_vertices=F(Z).round(10).tolist(), t_squared_D_b=float(t * t * D_b),
        next_vertex_is_image_of_p_plus=float(np.abs(np.roll(Z, -1, 0) - np.array([M @ pp for M in P])).max()),
        tangency=float(np.abs((grad(q) * (np.roll(Z, -1, 0) - Z)).sum(1)).max()))
    # the characteristic direction at q_k: omega(X, .) = dF for omega = dx^dy + b du^dv
    g = grad(q)
    X = np.stack([-g[:, 1], g[:, 0], -g[:, 3] / b, g[:, 2] / b], 1)
    cos = np.abs((X * pole).sum(1)) / np.linalg.norm(X, axis=1) / np.linalg.norm(pole, axis=1)
    out["characteristic_direction_off_the_side"] = float(np.abs(1 - cos).max())
    return out


def unit(a):
    return a / np.linalg.norm(a, axis=-1, keepdims=True)


def arcs(k, count):
    s = np.linspace(0, 1, count)[:, None]
    return unit((1 - s) * Z[k] + s * Z[(k + 1) % 5])


def surface_sample(count, rng):
    p = unit(rng.standard_normal((count, 4)))
    for _ in range(30):
        g = grad(p)
        g -= (g * p).sum(1, keepdims=True) * p
        p = unit(p - (F(p) / np.maximum((g * g).sum(1), 1e-6))[:, None] * g * .7)
    return p[np.abs(F(p)) < 1e-8]


def choose_pole():
    rng = np.random.default_rng(2)
    S = surface_sample(6000, rng)
    curve = np.concatenate([arcs(k, 80) for k in range(5)])
    cand = unit(rng.standard_normal((4000, 4)))
    ds = np.arccos(np.clip(cand @ S.T, -1, 1)).min(1)
    dc = np.arccos(np.clip(cand @ curve.T, -1, 1)).min(1)
    k = int(np.argmax(np.minimum(ds, dc)))
    g = grad(unit(rng.standard_normal((200000, 4))))
    return cand[k], float(min(ds[k], dc[k])), float(np.linalg.norm(g, axis=1).max()), S


def main():
    out = checks()
    N, gap, lip, S = choose_pole()
    basis = np.linalg.svd(N[None, :])[2][1:]

    def stereo(p):
        return (p @ basis.T) / (1 - p @ N)[..., None]

    zs, qs = stereo(unit(Z)), stereo(unit(q))
    curves = [stereo(arcs(k, 420)) for k in range(5)]
    cloud = stereo(S)
    pts = np.concatenate(curves)
    centre = .5 * (pts.min(0) + pts.max(0))
    R = float(np.linalg.norm(cloud, axis=1).max()) * 1.03
    axes = np.linalg.svd(pts - pts.mean(0))[2]
    colours = [(1.0, .36, .30), (1.0, .76, .18), (.45, .92, .35), (.30, .75, 1.0), (.90, .45, 1.0)]
    size = float(np.linalg.norm(pts - centre, axis=1).max())
    balls, group = [], 0
    for k, c in enumerate(curves):
        for chunk in np.array_split(c, 21):
            balls += [(p, .012 * size, colours[k], group) for p in chunk]
            group += 1
    for p in zs:
        balls.append((p, .05 * size, (1.0, 1.0, 1.0), group))
        group += 1
    for k, p in enumerate(qs):
        balls.append((p, .036 * size, colours[k], group))
        group += 1

    exe = compile_c("cubic.c", "cubic")
    W = 2200
    views = []
    for yaw, pitch in ((.35, .35), (1.45, .15)):
        n0, u0, v0 = axes[2], axes[0], axes[1]
        d = np.cos(pitch) * (np.cos(yaw) * n0 + np.sin(yaw) * u0) + np.sin(pitch) * v0
        d = unit(d)
        up = unit(v0 - (v0 @ d) * d)
        fw = -d
        right = np.cross(fw, up)
        dist = max(6 * size, 3.5 * R)
        eye = centre + dist * d
        w = cloud - eye
        half = 1.04 * float(max(np.abs(w @ right / (w @ fw)).max(), np.abs(w @ up / (w @ fw)).max()))
        scene = os.path.join(DATA, "scene.txt")
        with open(scene, "w") as fh:
            fh.write(f"{W} {W}\n")
            for vec in [N, *basis, eye, fw, right, up]:
                fh.write(" ".join(f"{x:.12f}" for x in vec) + "\n")
            fh.write(f"{half} {R} {lip} {len(balls)}\n")
            for p, rad, col, g in balls:
                fh.write(f"{p[0]:.8f} {p[1]:.8f} {p[2]:.8f} {rad:.6f} {col[0]} {col[1]} {col[2]} {g}\n")
        raw = os.path.join(DATA, "view.rgb")
        subprocess.check_call([exe, scene, raw])
        img = np.fromfile(raw, dtype=np.uint8).reshape(W, W, 3).astype(float) / 255
        os.remove(raw)
        os.remove(scene)
        views.append(.25 * (img[0::2, 0::2] + img[1::2, 0::2] + img[0::2, 1::2] + img[1::2, 1::2]))
    gutter = np.ones((W // 2, 24, 3)) * np.array([.035, .045, .095])
    path = os.path.join(FIGS, "fig15_contact_billiard_five_cycle.png")
    imsave(path, np.hstack([views[0], gutter, views[1]]))
    print("saved", os.path.abspath(path))
    record("fig15", theta="2 pi / 5", b=float(b), b_is_sqrt5_minus_2=float(np.sqrt(5) - 2), pole=N.round(6).tolist(),
           angle_from_pole_to_nearest_drawn_object=gap, radius_bound=R, lipschitz_bound=lip, checks=out)


if __name__ == "__main__":
    main()
