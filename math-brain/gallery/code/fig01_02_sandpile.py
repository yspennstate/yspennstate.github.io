"""Fig 01: sandpile identities of the 2c and 2c+1 squares. Fig 02: aggregates on a background of holes."""
import os
import subprocess
import sys

import numpy as np
from matplotlib.colors import BoundaryNorm, ListedColormap
from matplotlib.patches import Patch

from common import DATA, compile_c, plt, record, save

exe = compile_c("sandpile.c", "sandpile")
HEIGHTS = ["#1b1f3b", "#3f7cac", "#f2a541", "#f6f1d1"]


def identity(N):
    out = os.path.join(DATA, f"identity_{N}.bin")
    if not os.path.exists(out):
        subprocess.check_call([exe, "identity", str(N), out])
    a = np.fromfile(out, dtype=np.int64)
    return a[:N * N].reshape(N, N), a[N * N:].reshape(N, N)


def fig01(c):
    e0, u0 = identity(2 * c)
    e1, u1 = identity(2 * c + 1)
    # Theorem 1.1: u_{2c+1}(i,j) = u_{2c}(pi i, pi j)
    idx = np.r_[np.arange(c), c - 1, np.arange(c, 2 * c)]
    mism = int(np.count_nonzero(u1 != u0[np.ix_(idx, idx)]))
    A = u0[:c, c - 2] - u0[:c, c - 1]
    cmap = ListedColormap(HEIGHTS)
    norm = BoundaryNorm([-.5, .5, 1.5, 2.5, 3.5], 4)
    fig, ax = plt.subplots(1, 3, figsize=(18, 6.4))
    for a, e, t in ((ax[0], e0, f"identity, side {2*c}"), (ax[1], e1, f"identity, side {2*c+1}")):
        a.imshow(e, cmap=cmap, norm=norm, interpolation="nearest")
        a.set_title(t)
        a.axis("off")
    w = 14
    ax[2].imshow(e1[c - w:c + w + 1, c - w:c + w + 1], cmap=cmap, norm=norm, interpolation="nearest")
    ax[2].set_title(f"centre of side {2*c+1}: the inserted cross")
    ax[2].set_xticks(np.arange(-.5, 2 * w + 1), [])
    ax[2].set_yticks(np.arange(-.5, 2 * w + 1), [])
    ax[2].grid(color="white", lw=.4)
    ax[2].tick_params(length=0)
    fig.legend(handles=[Patch(facecolor=HEIGHTS[k], edgecolor="black", label=f"height {k}") for k in range(4)],
               loc="lower center", bbox_to_anchor=(.5, .08), ncol=4, frameon=False)
    save(fig, "fig01_sandpile_identity_even_odd", dpi=170)
    record("fig01", c=c, sides=[2 * c, 2 * c + 1], potential_mismatches=mism, A_values=np.unique(A).tolist(),
           centre_height=int(e1[c, c]), min_potential=int(u0.min()))


def holes(chips, H, R):
    out = os.path.join(DATA, f"holes_{chips}_{H}.bin")
    if not os.path.exists(out):
        subprocess.check_call([exe, "holes", str(chips), str(H), str(R), out])
    a = np.fromfile(out, dtype=np.int64)
    n = R + 1
    return a[:n * n].reshape(n, n), a[n * n:].reshape(n, n)


def unfold(q):
    top = np.hstack([q[:, :0:-1], q])
    return np.vstack([top[:0:-1], top])


def fig02(chips_list):
    Hs = [-1, 0, 1, 2]
    fig, ax = plt.subplots(2, 2, figsize=(14, 14.6))
    info = {}
    R = 1100
    for a, H, chips in zip(ax.flat, Hs, chips_list):
        h, odo = holes(chips, H, R)
        fired = odo > 0
        ext = int(max(np.flatnonzero(fired.any(0)).max(), np.flatnonzero(fired.any(1)).max()))
        full = unfold(h[:ext + 8, :ext + 8]).astype(float)
        f = unfold(fired[:ext + 8, :ext + 8])
        # sites outside the firing set stay white; inside, the height above the hole floor 0..3
        full[~f] = np.nan
        cmap = ListedColormap(HEIGHTS)
        cmap.set_bad("white")
        lo = min(0, -H)
        shown = np.clip(full, 0, 3)
        a.imshow(shown, cmap=cmap, vmin=-.5, vmax=3.5, interpolation="antialiased")
        a.set_title(f"H = {H},  {chips:,} chips".replace(",  ", ", "))
        a.axis("off")
        ix, iy = np.nonzero(fired)
        info[f"H={H}"] = dict(chips=chips, fired_sites=int(f.sum()), axis_radius=int(np.flatnonzero(fired[0]).max()),
                              diagonal_radius=float(np.sqrt(2) * np.flatnonzero(np.diag(fired)).max()),
                              max_radius=float(np.sqrt(ix.astype(float) ** 2 + iy ** 2).max()),
                              negative_heights_inside=int(np.count_nonzero(h[fired] < lo)))
    fig.legend(handles=[Patch(facecolor=HEIGHTS[k], edgecolor="black",
                              label=f"height {k} above the filled hole")
                        for k in range(4)], loc="lower center", bbox_to_anchor=(.5, .075), ncol=4, frameon=False)
    fig.subplots_adjust(wspace=.04, hspace=.08)
    save(fig, "fig02_sandpile_on_holes", dpi=170)
    record("fig02", **info)


if __name__ == "__main__":
    which = sys.argv[1]
    if which == "1":
        fig01(int(sys.argv[2]))
    else:
        fig02([int(x) for x in sys.argv[2:6]])
