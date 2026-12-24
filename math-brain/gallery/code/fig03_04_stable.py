"""Figs 03, 04: stable allocation of area to Poisson centres with appetite alpha (torus, pixel approximation)."""
import os
import subprocess

import numpy as np
from scipy import ndimage

from common import DATA, compile_c, plt, record, save

exe = compile_c("stable.c", "stable")
SEED, L, M = 7, 32, 1920


def centres():
    rng = np.random.default_rng(SEED)
    n = rng.poisson(L * L)
    pts = rng.random((n, 2)) * L
    path = os.path.join(DATA, "centres.txt")
    np.savetxt(path, pts, fmt="%.9f")
    return pts, path


def allocate(alpha, path):
    quota = int(round(alpha * (M / L) ** 2))
    out = os.path.join(DATA, f"stable_{int(alpha*100)}.bin")
    msg = subprocess.check_output([exe, path, str(M), str(L), str(quota), out]).decode().split()
    lab = np.fromfile(out, dtype=np.int32).reshape(M, M)
    return lab, dict(zip(msg[::2], msg[1::2])), quota


def clusters(mask):
    """8-connected components on the torus; returns the label image with wrapped labels merged."""
    lab, k = ndimage.label(mask, structure=np.ones((3, 3)))
    parent = np.arange(k + 1)

    def find(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]
            a = parent[a]
        return a

    for a, b in ((lab[0], lab[-1]), (lab[:, 0], lab[:, -1])):
        for s in (-1, 0, 1):
            bb = np.roll(b, s)
            for i, j in set(zip(a[(a > 0) & (bb > 0)].tolist(), bb[(a > 0) & (bb > 0)].tolist())):
                ri, rj = find(i), find(j)
                if ri != rj:
                    parent[ri] = rj
    roots = np.array([find(a) for a in range(k + 1)])
    return roots[lab]


def main():
    pts, path = centres()
    n = len(pts)
    rng = np.random.default_rng(1)
    base = plt.get_cmap("turbo")(np.linspace(.04, .96, n))[:, :3]
    rng.shuffle(base)
    ext = [0, L, 0, L]

    lab, msg, quota = allocate(0.9, path)
    img = np.ones((M, M, 3))
    img[lab >= 0] = base[lab[lab >= 0]]
    edge = (lab != np.roll(lab, 1, 0)) | (lab != np.roll(lab, 1, 1))
    img[edge] *= 0.25
    fig, ax = plt.subplots(figsize=(10, 10))
    ax.imshow(np.transpose(img, (1, 0, 2)), origin="lower", extent=ext, interpolation="antialiased")
    ax.plot(pts[:, 0], pts[:, 1], ".", ms=3, color="black")
    ax.set_xticks([])
    ax.set_yticks([])
    save(fig, "fig03_stable_allocation_territories", dpi=210)
    record("fig03", alpha=0.9, L=L, pixels=M, centres=n, quota_pixels=quota, sated=int(msg["sated"]),
           claimed_fraction=float((lab >= 0).mean()))

    fig, ax = plt.subplots(1, 3, figsize=(18, 6.3))
    info = {}
    for a, alpha in zip(ax, (0.5, 0.7, 0.9)):
        lab, msg, quota = allocate(alpha, path)
        cl = clusters(lab >= 0)
        sizes = np.bincount(cl.ravel())
        sizes[0] = 0
        order = np.argsort(sizes)[::-1]
        order = order[sizes[order] > 0]
        cols = np.ones((len(sizes), 3))
        pal = plt.get_cmap("tab20")(np.arange(20))[:, :3]
        for r, c in enumerate(order):
            cols[c] = np.array([.08, .20, .42]) if r == 0 else pal[2 + (r % 18)]
        img = cols[cl]
        a.imshow(np.transpose(img, (1, 0, 2)), origin="lower", extent=ext, interpolation="antialiased")
        a.set_title(rf"appetite $\alpha={alpha}$")
        a.set_xticks([])
        a.set_yticks([])
        info[str(alpha)] = dict(claimed_fraction=float((lab >= 0).mean()), sated=int(msg["sated"]),
                                clusters=int(len(order)),
                                largest_cluster_share_of_claimed=float(sizes[order[0]] / sizes.sum()))
    fig.subplots_adjust(wspace=.04)
    save(fig, "fig04_stable_allocation_claimed_clusters", dpi=190)
    record("fig04", L=L, pixels=M, centres=n, panels=info)


if __name__ == "__main__":
    main()
