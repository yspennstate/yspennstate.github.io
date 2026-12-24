"""Fig 10: last passage on the planar branching random walk. Fig 11: activated random walk from one point."""
import os
import subprocess
import sys

import numpy as np
from matplotlib.colors import ListedColormap, LogNorm

from common import DATA, compile_c, plt, record, save


def labels(n, rng):
    return [rng.standard_normal((2 ** k, 2 ** k)) for k in range(n)]


def row_weights(lab, n, i):
    w = np.zeros(2 ** n)
    for k in range(n):
        w += np.repeat(lab[k][i >> (n - k)], 2 ** (n - k))
    return w


def last_passage(lab, n, keep=False):
    """Largest weight of a path from (0,0) to (N-1,N-1) raising one coordinate by one at each step."""
    N = 2 ** n
    left = np.zeros((N, N), dtype=bool) if keep else None
    prev = None
    for i in range(N):
        w = row_weights(lab, n, i)
        s = np.cumsum(w)
        cur = s if prev is None else s + np.maximum.accumulate(prev - s + w)
        if keep:
            if prev is None:
                left[0, 1:] = True
            else:
                left[i, 1:] = cur[:-1] > prev[1:]
        prev = cur
    if not keep:
        return float(prev[-1])
    i = j = N - 1
    path = [(i, j)]
    while i or j:
        if left[i, j]:
            j -= 1
        else:
            i -= 1
        path.append((i, j))
    return float(prev[-1]), np.array(path[::-1])


def fig10():
    n = 11
    rng = np.random.default_rng(5)
    lab = labels(n, rng)
    N = 2 ** n
    value, path = last_passage(lab, n, keep=True)
    field = np.stack([row_weights(lab, n, i) for i in range(N)])
    along = float(field[path[:, 0], path[:, 1]].sum())
    ns = list(range(4, 14))
    reps = {m: (200 if m <= 10 else 60 if m <= 12 else 24) for m in ns}
    means, errs = [], []
    for m in ns:
        g = np.random.default_rng([17, m])
        v = np.array([last_passage(labels(m, g), m) for _ in range(reps[m])])
        means.append(v.mean())
        errs.append(v.std(ddof=1) / np.sqrt(len(v)))
    means, errs, x = np.array(means), np.array(errs), np.array(ns, float)
    fig = plt.figure(figsize=(17, 8.4))
    gs = fig.add_gridspec(2, 2, width_ratios=[1.55, 1])
    ax = fig.add_subplot(gs[:, 0])
    im = ax.imshow(field, cmap="magma", origin="lower", interpolation="antialiased")
    ax.plot(path[:, 1], path[:, 0], color="#33ffdd", lw=1.3)
    ax.set_xticks([])
    ax.set_yticks([])
    fig.colorbar(im, ax=ax, shrink=.8, label="weight of a cell")
    for row, (p, lab_) in enumerate(((.75, r"$n^{3/4}$"), (.5, r"$n^{1/2}$"))):
        b = fig.add_subplot(gs[row, 1])
        scale = 2.0 ** x * x ** p
        b.errorbar(x, means / scale, yerr=2 * errs / scale, fmt="o-", color="#5b2a86" if row == 0 else "#b4552d",
                   capsize=3)
        b.set_title(r"mean of $L_n$ divided by $2^n$" + lab_)
        b.set_xlabel("n")
    fig.subplots_adjust(hspace=.36, wspace=.12)
    save(fig, "fig10_last_passage_branching_random_walk", dpi=170)
    record("fig10", picture_n=n, picture_value=value, weight_along_drawn_path=along, path_cells=len(path), n=ns,
           repetitions=[reps[m] for m in ns], mean=means.round(1).tolist(), standard_error=errs.round(1).tolist(),
           ratio_three_quarters=(means / (2 ** x * x ** .75)).round(4).tolist(),
           ratio_one_half=(means / (2 ** x * x ** .5)).round(4).tolist())


def arw_run(m, lam, seed=1):
    exe = compile_c("arw.c", "arw")
    R = int(np.sqrt(m / (np.pi * .4))) + 40
    out = os.path.join(DATA, f"arw_{m}.bin")
    msg = subprocess.check_output([exe, str(m), str(lam), str(R), str(seed), out]).decode().split()
    info = {k: int(v) for k, v in zip(msg[::2], msg[1::2])}
    W = 2 * R + 1
    raw = np.fromfile(out, dtype=np.uint8)
    os.remove(out)
    state = raw[:W * W].reshape(W, W)
    odo = np.frombuffer(raw[W * W:].tobytes(), dtype=np.uint64).reshape(W, W)
    return state, odo, info, R


def fig11(m):
    lam = 1.0
    table = {}
    for k in (m // 16, m // 4, m):
        state, odo, info, R = arw_run(k, lam)
        assert info["sleepers"] == k
        yy, xx = np.mgrid[-R:R + 1, -R:R + 1]
        rad = np.hypot(xx, yy)
        vis = state > 0
        rho = k / info["visited"]
        ball = np.sqrt(k / (np.pi * rho))
        inner = rad <= .8 * ball
        table[str(k)] = dict(visited=info["visited"], density_of_sleepers_on_visited=round(rho, 4),
                             density_in_inner_disc=round(float((state[inner] == 1).mean()), 4),
                             radius_of_ball_with_same_area=round(float(ball), 1),
                             largest_visited_radius=round(float(rad[vis].max()), 1),
                             smallest_unvisited_radius=round(float(rad[~vis].min()), 1), jumps=info["jumps"])
    ext = int(rad[vis].max()) + 6
    cut = slice(R - ext, R + ext + 1)
    fig = plt.figure(figsize=(18, 7.4))
    gs = fig.add_gridspec(1, 3, width_ratios=[1, 1.12, .9])
    a = fig.add_subplot(gs[0])
    a.imshow(state[cut, cut], cmap=ListedColormap(["white", "#12355b", "#f4a261"]), vmin=-.5, vmax=2.5,
             interpolation="antialiased", origin="lower")
    a.set_title(f"{m:,} particles: sleepers (dark), visited and empty (light)", fontsize=12)
    a.axis("off")
    b = fig.add_subplot(gs[1])
    o = odo[cut, cut].astype(float)
    o[o == 0] = np.nan
    im = b.imshow(o, cmap="inferno", norm=LogNorm(), origin="lower", interpolation="antialiased")
    b.set_title("number of jumps made from each site", fontsize=12)
    b.axis("off")
    fig.colorbar(im, ax=b, shrink=.8)
    c = fig.add_subplot(gs[2])
    bins = np.arange(0, ext + 8, 8)
    which = np.digitize(rad.ravel(), bins)
    tot = np.bincount(which, minlength=len(bins) + 1)[1:len(bins)]
    sl = np.bincount(which, weights=(state.ravel() == 1), minlength=len(bins) + 1)[1:len(bins)]
    c.plot(.5 * (bins[1:] + bins[:-1]), sl / tot, color="#12355b")
    c.axvline(table[str(m)]["radius_of_ball_with_same_area"], color="black", ls="--", lw=1)
    c.set_xlabel("distance from the origin")
    c.set_title("fraction of sites holding a sleeper", fontsize=12)
    c.set_ylim(0, 1)
    c.set_box_aspect(1)
    save(fig, "fig11_activated_random_walk_aggregate", dpi=170)
    record("fig11", sleep_rate=lam, m=m, runs=table)


if __name__ == "__main__":
    if sys.argv[1] == "10":
        fig10()
    else:
        fig11(int(sys.argv[2]))
