"""Figs 05, 06: self-overlaps of real Ginibre eigenvalues. Fig 07: heavy-tailed spectra."""
import sys
from multiprocessing import Pool

import numpy as np
from matplotlib.colors import LogNorm

from common import plt, record, save


def overlaps(seed, n):
    """Eigenvalues and self-overlaps ||r||^2 ||l||^2 (l* r = 1) of an n x n matrix with N(0,1) entries."""
    G = np.random.default_rng(seed).standard_normal((n, n))
    lam, R = np.linalg.eig(G)
    Li = np.linalg.inv(R)
    O = (np.abs(R) ** 2).sum(0) * (np.abs(Li) ** 2).sum(1)
    res = np.abs(Li @ G @ R - np.diag(lam)).max() / np.abs(G).max()
    return lam, O, res


def bulk_sample(seed):
    n = 500
    lam, O, res = overlaps(seed, n)
    w = lam / np.sqrt(n)
    sel = (w.imag > 0.1) & (np.abs(w) < 0.9)
    return O[sel] / (n * (1 - np.abs(w[sel]) ** 2)), res


def fig05():
    n, seeds = 1200, range(100, 106)
    pts, col, worst = [], [], 0.0
    for s in seeds:
        lam, O, res = overlaps(s, n)
        pts.append(lam / np.sqrt(n))
        col.append(O / n)
        worst = max(worst, res)
    z, c = np.concatenate(pts), np.concatenate(col)
    order = np.argsort(c)
    fig, ax = plt.subplots(figsize=(11, 9.4))
    sc = ax.scatter(z.real[order], z.imag[order], c=c[order], s=5, lw=0, cmap="plasma_r",
                    norm=LogNorm(vmin=np.quantile(c, .01), vmax=np.quantile(c, .995)))
    t = np.linspace(0, 2 * np.pi, 600)
    ax.plot(np.cos(t), np.sin(t), color="black", lw=.8)
    ax.set_aspect("equal")
    ax.set_xlabel(r"Re $\lambda/\sqrt{n}$")
    ax.set_ylabel(r"Im $\lambda/\sqrt{n}$")
    fig.colorbar(sc, ax=ax, shrink=.82, label=r"self-overlap $O/n$")
    save(fig, "fig05_real_ginibre_self_overlaps", dpi=200)
    real = np.abs(z.imag) < 1e-12
    record("fig05", n=n, matrices=len(seeds), eigenvalues=len(z), real_eigenvalues=int(real.sum()),
           median_O_over_n_inner=float(np.median(c[np.abs(z) < .3])),
           median_O_over_n_outer=float(np.median(c[(np.abs(z) > .9)])), worst_relative_residual=float(worst))


def fig06(count):
    with Pool(5) as pool:
        out = pool.map(bulk_sample, range(1000, 1000 + count))
    x = np.concatenate([o[0] for o in out])
    bins = np.logspace(np.log10(.08), np.log10(30), 56)
    hist, _ = np.histogram(x, bins=bins)
    dens = hist / (len(x) * np.diff(bins))
    mid = np.sqrt(bins[1:] * bins[:-1])
    t = np.logspace(np.log10(.08), np.log10(30), 500)

    def cdf(a):                       # law of 1/gamma_2
        return np.exp(-1 / a) * (1 + 1 / a)

    fig, ax = plt.subplots(1, 2, figsize=(13, 5.2))
    for a in ax:
        a.bar(bins[:-1], dens, width=np.diff(bins), align="edge", color="#7fb3d5", edgecolor="#2c5f7c", lw=.5,
              label="real Ginibre, simulated")
        a.plot(t, t ** -3 * np.exp(-1 / t), color="#8b0000", lw=2, label=r"density of $1/\gamma_2$: $t^{-3}e^{-1/t}$")
        a.set_xlabel(r"$t = O/(n(1-|w|^2))$")
    ax[0].set_xlim(0, 3)
    ax[0].set_ylabel("density")
    ax[0].legend(frameon=False)
    ax[1].set_xscale("log")
    ax[1].set_yscale("log")
    ax[1].set_ylim(1e-4, 2)
    ax[1].set_title("the same on logarithmic axes")
    save(fig, "fig06_self_overlap_bulk_law", dpi=190)
    xs = np.sort(x)
    ecdf = np.arange(1, len(xs) + 1) / len(xs)
    record("fig06", n=500, matrices=count, samples=len(x), window="Im w>0.1, |w|<0.9",
           ks_distance=float(np.max(np.abs(ecdf - cdf(xs)))), median=float(np.median(x)),
           limit_median=0.5958, worst_relative_residual=float(max(o[1] for o in out)))


def heavy(args):
    n, alpha, seed = args
    rng = np.random.default_rng(seed)
    X = np.floor(rng.random((n, n)) ** (-1 / alpha)) * rng.choice([-1.0, 1.0], (n, n))
    A = X * n ** (-1 / alpha)
    lam = np.linalg.eigvals(A)
    tr_err = abs(lam.sum() - np.trace(A)) / max(1.0, np.abs(A).max())
    return lam, float(tr_err)


def fig07():
    alphas = [0.8, 1.2, 1.7]
    ns = [500, 1000, 2000, 4000]
    fig, ax = plt.subplots(2, 3, figsize=(17, 10.6), gridspec_kw=dict(height_ratios=[1.6, 1]))
    info = {}
    for j, alpha in enumerate(alphas):
        lams, errs = [], []
        for n in ns:
            lam, e = heavy((n, alpha, 31 + n))
            lams.append(lam)
            errs.append(e)
        lam = lams[-1]
        r = np.abs(lam)
        lim = float(np.quantile(r, .97))
        a = ax[0, j]
        a.scatter(lam.real, lam.imag, c=np.angle(lam), cmap="hsv", s=3.2, lw=0)
        a.set_xlim(-lim, lim)
        a.set_ylim(-lim, lim)
        a.set_aspect("equal")
        a.set_title(rf"$\alpha={alpha}$, $n=4000$")
        b = ax[1, j]
        for n, l, col in zip(ns, lams, ["#d9a441", "#c0504d", "#4f81bd", "#1b1f3b"]):
            rr = np.sort(np.abs(l))
            b.plot(rr, np.arange(1, n + 1) / n, color=col, lw=1.4, label=f"n={n}")
        b.set_xlim(0, float(np.quantile(r, .95)))
        b.set_xlabel(r"$r$")
        b.set_title(r"fraction of eigenvalues with $|\lambda|\leq r$")
        if j == 0:
            b.legend(frameon=False)
        ks = []
        for l0, l1 in zip(lams[:-1], lams[1:]):
            r0, r1 = np.sort(np.abs(l0)), np.sort(np.abs(l1))
            g = np.concatenate([r0, r1])
            ks.append(float(np.max(np.abs(np.searchsorted(r0, g, "right") / len(r0)
                                          - np.searchsorted(r1, g, "right") / len(r1)))))
        info[str(alpha)] = dict(sup_gap_successive_radial_cdfs=ks, median_radius_n4000=float(np.median(r)),
                                max_radius_n4000=float(r.max()), outside_window=int((r > lim).sum()),
                                trace_relative_error=max(errs))
    fig.subplots_adjust(hspace=.25, wspace=.2)
    save(fig, "fig07_heavy_tailed_spectra", dpi=170)
    record("fig07", sizes=ns, entry_law="sign * floor(U^(-1/alpha))", results=info)


if __name__ == "__main__":
    if sys.argv[1] == "5":
        fig05()
    elif sys.argv[1] == "6":
        fig06(int(sys.argv[2]))
    else:
        fig07()
