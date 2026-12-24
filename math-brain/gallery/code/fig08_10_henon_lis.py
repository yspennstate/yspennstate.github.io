"""Fig 08: Henon attractor. Fig 09: longest weakly increasing subsequence of a random walk."""
import sys
from bisect import bisect_right
from multiprocessing import Pool

import numpy as np
from matplotlib.colors import LogNorm
from matplotlib.patches import Polygon, Rectangle

from common import plt, record, save

a, b = 1.4, 0.3
S = np.array([(-931 / 500, 49 / 25), (231 / 125, 931 / 1500), (1743 / 1000, -49 / 75), (-371 / 250, -7 / 3)])


def F(x, y):
    return a + b * y - x * x, x


def henon_points(walkers, steps, seed):
    rng = np.random.default_rng(seed)
    x = rng.uniform(-.1, .1, walkers) + .6
    y = rng.uniform(-.1, .1, walkers) + .6
    for _ in range(100):
        x, y = F(x, y)
    for _ in range(steps):
        x, y = F(x, y)
        yield x, y


def fig08():
    walkers, steps = 20000, 6000
    boxes = [(-2.0, 2.0, -2.45, 2.1, 1400, 1592), None]
    # zoom at the fixed point of F in the attractor
    p = (-(1 - b) + np.sqrt((1 - b) ** 2 + 4 * a)) / 2
    hw, hh = .09, .09
    boxes[1] = (p - hw, p + hw, p - hh, p + hh, 1400, 1400)
    H = [np.zeros((q[5], q[4])) for q in boxes]
    W = [np.zeros_like(h) for h in H]
    # tangent vectors for the finite-time expansion (last 12 steps, carried continuously)
    vx, vy = np.ones(walkers), np.zeros(walkers)
    hist = np.zeros((12, walkers))
    prev = None
    total, count = 0.0, 0
    for k, (x, y) in enumerate(henon_points(walkers, steps, 3)):
        if prev is not None:
            px = prev
            nvx = -2 * px * vx + b * vy
            nvy = vx
            nrm = np.hypot(nvx, nvy)
            vx, vy = nvx / nrm, nvy / nrm
            lg = np.log(nrm)
            hist[k % 12] = lg
            if k > 50:
                total += lg.sum()
                count += walkers
        prev = x.copy()
        if k < 50:
            continue
        g = hist.mean(0)
        for q, h, w in zip(boxes, H, W):
            x0, x1, y0, y1, nx, ny = q
            i = np.floor((x - x0) / (x1 - x0) * nx).astype(int)
            j = np.floor((y - y0) / (y1 - y0) * ny).astype(int)
            m = (i >= 0) & (i < nx) & (j >= 0) & (j < ny)
            flat = j[m] * nx + i[m]
            h += np.bincount(flat, minlength=nx * ny).reshape(ny, nx)
            w += np.bincount(flat, weights=g[m], minlength=nx * ny).reshape(ny, nx)
    lam = total / count
    fig, ax = plt.subplots(1, 2, figsize=(16, 8.3))
    cmap = plt.get_cmap("turbo")
    for axis, q, h, w in zip(ax, boxes, H, W):
        x0, x1, y0, y1, nx, ny = q
        mean = np.divide(w, h, out=np.zeros_like(w), where=h > 0)
        hit = h > 0
        if nx == 1400 and ny == 1592:            # thicken the thin curve for the overview
            from scipy import ndimage
            big = ndimage.maximum_filter(np.where(hit, mean, -1e9), 5)
            mean, hit = big, big > -1e8
        else:
            from scipy import ndimage
            big = ndimage.maximum_filter(np.where(hit, mean, -1e9), 3)
            mean, hit = big, big > -1e8
        img = np.empty((*h.shape, 4))
        img[:] = (.043, .047, .10, 1.0)
        img[hit] = cmap(np.clip((mean[hit] - .15) / .5, 0, 1))
        axis.imshow(img, origin="lower", extent=[x0, x1, y0, y1], aspect="auto", interpolation="antialiased")
        axis.set_xlabel("x")
        axis.set_ylabel("y")
    ax[0].add_patch(Polygon(S, fill=False, ec="white", lw=1.2))
    t = np.linspace(0, 1, 400)[:, None]
    edge = np.vstack([S[i] + t * (S[(i + 1) % 4] - S[i]) for i in range(4)])
    fx, fy = F(edge[:, 0], edge[:, 1])
    ax[0].plot(fx, fy, color="#b9bfd0", lw=1.0, ls="--")
    q = boxes[1]
    ax[0].add_patch(Rectangle((q[0], q[2]), q[1] - q[0], q[3] - q[2], fill=False, ec="white", lw=1))
    ax[0].set_title("attractor, the quadrilateral S and F(S) (dashed)")
    ax[1].set_title("the square marked on the left, around the fixed point")
    sm = plt.cm.ScalarMappable(cmap=cmap, norm=plt.Normalize(.15, .65))
    fig.colorbar(sm, ax=ax, shrink=.85, label="mean log expansion over the last 12 steps")
    save(fig, "fig08_henon_attractor", dpi=170)
    record("fig08", walkers=walkers, steps=steps, lyapunov_estimate=float(lam), fixed_point=float(p),
           log_expansion_at_fixed_point=float(np.log(abs(-p - np.sqrt(p * p + b)))), theorem_bound=0.66)


def lis_length(values):
    tails = []
    for v in values:
        i = bisect_right(tails, v)
        if i == len(tails):
            tails.append(v)
        else:
            tails[i] = v
    return len(tails)


def lis_indices(values):
    tails, idx, back = [], [], [-1] * len(values)
    for k, v in enumerate(values):
        i = bisect_right(tails, v)
        back[k] = idx[i - 1] if i else -1
        if i == len(tails):
            tails.append(v)
            idx.append(k)
        else:
            tails[i] = v
            idx[i] = k
    out, k = [], idx[-1]
    while k >= 0:
        out.append(k)
        k = back[k]
    return out[::-1]


def one_ratio(args):
    n, kind, seed = args
    rng = np.random.default_rng([seed, n, kind])
    steps = rng.standard_normal(n) if kind == 0 else rng.integers(0, 2, n) * 2 - 1
    return lis_length(np.cumsum(steps).tolist())


def fig09():
    n = 200000
    rng = np.random.default_rng(11)
    S_ = np.cumsum(rng.standard_normal(n))
    path = S_.tolist()
    ind = lis_indices(path)
    assert np.all(np.diff(S_[ind]) >= 0)
    sizes = [2 ** k for k in range(10, 20)]
    reps = 200
    res = {}
    with Pool(6) as pool:
        for kind, name in ((0, "Gaussian steps"), (1, "steps +1 or -1")):
            res[name] = [np.array(pool.map(one_ratio, [(m, kind, s) for s in range(reps)])) for m in sizes]
    fig = plt.figure(figsize=(16, 9.6))
    gs = fig.add_gridspec(2, 2, height_ratios=[1.35, 1])
    ax = fig.add_subplot(gs[0, :])
    ax.plot(np.arange(1, n + 1), S_, color="#9aa5b1", lw=.6, label="the walk")
    ax.plot(np.array(ind) + 1, S_[ind], ".", ms=3.4, color="#b22222",
            label=f"one longest weakly increasing subsequence, {len(ind)} of {n:,} positions")
    ax.legend(frameon=False, loc="best")
    ax.set_xlabel("time")
    ax.set_xlim(0, n)
    b1, b2 = fig.add_subplot(gs[1, 0]), fig.add_subplot(gs[1, 1])
    out = {}
    for name, col in zip(res, ["#1f4e79", "#c55a11"]):
        mean = np.array([r.mean() for r in res[name]])
        mx = np.array([r.max() for r in res[name]])
        b1.loglog(sizes, mean, "o-", color=col, label=name + ", mean")
        b2.semilogx(sizes, mean / np.sqrt(sizes), "o-", color=col, label=name + ", mean")
        b2.semilogx(sizes, mx / np.sqrt(sizes), "v:", color=col, label=name + ", largest of 200")
        out[name] = dict(mean=mean.round(2).tolist(), mean_over_sqrt_n=(mean / np.sqrt(sizes)).round(4).tolist(),
                         max_over_sqrt_n=(mx / np.sqrt(sizes)).round(4).tolist(),
                         fitted_exponent=float(np.polyfit(np.log(sizes), np.log(mean), 1)[0]))
    b1.loglog(sizes, np.sqrt(sizes), color="black", ls="--", lw=1, label=r"$\sqrt{n}$")
    b1.set_xlabel("n")
    b1.set_ylabel("length")
    b1.legend(frameon=False)
    b2.set_xlabel("n")
    b2.set_ylabel(r"length $/\sqrt{n}$")
    b2.legend(frameon=False, fontsize=10)
    fig.subplots_adjust(hspace=.27)
    save(fig, "fig09_increasing_subsequence_random_walk", dpi=170)
    record("fig09", path_n=n, path_lis=len(ind), sizes=sizes, repetitions=reps, results=out)


if __name__ == "__main__":
    {"8": fig08, "9": fig09}[sys.argv[1]]()
