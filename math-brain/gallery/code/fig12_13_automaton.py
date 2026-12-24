"""Fig 12: coalescence of states under one random word. Fig 13: law of tau/n over words."""
import os
import subprocess

import numpy as np

from common import DATA, compile_c, plt, record, save


def table(n, r, seed):
    """r distinct uniform targets for every state."""
    rng = np.random.default_rng(seed)
    t = rng.integers(0, n, (r, n))
    while True:
        bad = np.zeros(n, dtype=bool)
        for i in range(r):
            for j in range(i):
                bad |= t[i] == t[j]
        if not bad.any():
            return t.astype(np.int32)
        t[:, bad] = rng.integers(0, n, (r, int(bad.sum())))


def run_word(f, seed, start_rank):
    """Follow every state; return the rank after each step and the block labels from the first time rank <= start_rank."""
    r, n = f.shape
    rng = np.random.default_rng(seed)
    pos = np.arange(n)
    ranks, snaps, t = [n], [], 0
    while ranks[-1] > 1:
        pos = f[rng.integers(r)][pos]
        t += 1
        u = np.unique(pos)
        ranks.append(len(u))
        if len(u) <= start_rank and (not snaps or len(u) < snaps[-1][1]):
            snaps.append((t, len(u), pos.copy()))
    return np.array(ranks), snaps


def draw_tree(ax, snaps, n):
    t0, k0, pos0 = snaps[0]
    leaves, first = np.unique(pos0, return_index=True)        # one representative state per initial block
    size = {int(v): int((pos0 == v).sum()) for v in leaves}
    nodes = {int(rep): dict(size=size[int(pos0[rep])], start=t0, children=[]) for rep in first}
    for t, k, pos in snaps[1:]:
        groups = {}
        for rep in list(nodes):
            groups.setdefault(int(pos[rep]), []).append(rep)
        for members in groups.values():
            if len(members) > 1:
                new = dict(size=sum(nodes[m]["size"] for m in members), start=t,
                           children=[nodes.pop(m) for m in members])
                nodes[members[0]] = new
    (root,) = nodes.values()
    cmap = plt.get_cmap("turbo")
    counter = [0]
    total_leaves = k0

    def place(node, end):
        if node["children"]:
            ys = [place(c, node["start"]) for c in node["children"]]
            y = float(np.mean([v for v, _ in ys]))
            col = float(np.average([c for _, c in ys], weights=[c["size"] for c in node["children"]]))
            ax.plot([node["start"] / n] * 2, [min(v for v, _ in ys), max(v for v, _ in ys)], color="#333333", lw=.9)
        else:
            y = counter[0]
            counter[0] += 1
            col = y / max(total_leaves - 1, 1)
        ax.plot([node["start"] / n, end / n], [y, y], color=cmap(.05 + .9 * col),
                lw=.7 + 9 * np.sqrt(node["size"] / n), solid_capstyle="butt")
        return y, col

    end = snaps[-1][0] * 1.04
    place(root, end)
    ax.set_yticks([])
    ax.set_xlabel("t / n (logarithmic scale)")
    ax.set_xscale("log")
    ax.set_xlim(t0 / n, end / n)


def fig12():
    n, r = 3000, 2
    f = table(n, r, 4)
    ranks, snaps = run_word(f, 9, 40)
    fig = plt.figure(figsize=(17, 8.6))
    gs = fig.add_gridspec(1, 2, width_ratios=[1.6, 1])
    ax = fig.add_subplot(gs[0])
    draw_tree(ax, snaps, n)
    ax.set_title(f"blocks of states with a common image, from the first time at most 40 remain (n = {n})",
                 fontsize=12)
    b = fig.add_subplot(gs[1])
    for s in range(12):
        rk, _ = run_word(f, 100 + s, 1)
        b.step(np.arange(len(rk)) / n, rk, where="post", lw=.8, alpha=.8)
    t = np.linspace(.05, 4, 400)
    b.plot(t, 2 / t, color="black", ls="--", lw=1.6, label=r"$2n/t$")
    b.set_yscale("log")
    b.set_xlim(0, 4)
    b.set_ylim(.8, n)
    b.set_xlabel("t / n")
    b.set_title("size of the image, 12 other words", fontsize=12)
    b.legend(frameon=False)
    save(fig, "fig12_random_automaton_coalescence", dpi=170)
    record("fig12", n=n, letters=r, table_seed=4, word_seed=9, tau=len(ranks) - 1, tau_over_n=(len(ranks) - 1) / n,
           first_time_rank_at_most_40=snaps[0][0], blocks_drawn=snaps[0][1])


def kingman(y, terms=60):
    j = np.arange(2, terms)[:, None]
    a = (-1.0) ** j * (2 * j - 1)
    lam = j * (j - 1) / 2
    e = np.exp(-lam * y[None, :])
    return (a * e).sum(0), (a * lam * e).sum(0)          # tail, density


def fig13():
    n, r, words = 10000, 2, 20000
    exe = compile_c("automaton.c", "automaton")
    runs, keep = {}, None
    for seed in (4, 5, 6, 7, 8, 9):
        path = os.path.join(DATA, f"table_{seed}.bin")
        table(n, r, seed).tofile(path)
        out = os.path.join(DATA, f"tau_{seed}.bin")
        subprocess.check_call([exe, path, str(n), str(r), str(words), str(seed), out])
        tau = np.fromfile(out, dtype=np.int32)
        os.remove(path)
        os.remove(out)
        assert (tau > 0).all(), seed
        x = tau / n
        if keep is None:
            keep = x
        xs = np.sort(x)
        e = np.arange(1, words + 1) / words
        runs[str(seed)] = dict(mean=round(float(x.mean()), 4), variance=round(float(x.var(ddof=1)), 4),
                               ks_distance=round(float(np.max(np.abs(e - (1 - kingman(xs, 400)[0])))), 4))
    y = np.linspace(.08, 9, 700)
    tail, dens = kingman(y, 80)
    fig, ax = plt.subplots(1, 2, figsize=(15, 5.6))
    ax[0].hist(keep, bins=np.linspace(0, 7, 90), density=True, color="#8ecae6", edgecolor="#1d5c7a", lw=.5,
               label=f"one automaton, {words:,} words")
    ax[0].plot(y, dens, color="#9d0208", lw=2, label="Kingman coalescent")
    ax[0].axvline(2, color="black", ls="--", lw=1)
    ax[0].set_xlim(0, 7)
    ax[0].set_xlabel(r"$\tau/n$")
    ax[0].set_ylabel("density")
    ax[0].legend(frameon=False)
    xs = np.sort(keep)
    ax[1].semilogy(xs, 1 - np.arange(words) / words, color="#1d5c7a", lw=1.8, label="simulated")
    ax[1].semilogy(y, tail, color="#9d0208", lw=1.4, ls="--", label=r"$P(Z>y)$")
    ax[1].set_xlim(0, 9)
    ax[1].set_ylim(1e-4, 1.3)
    ax[1].set_xlabel(r"$y$")
    ax[1].set_title("proportion of words with $\\tau/n > y$")
    ax[1].legend(frameon=False)
    save(fig, "fig13_synchronisation_time_law", dpi=190)
    record("fig13", n=n, letters=r, words=words, limit_mean=2, limit_variance=4 * np.pi ** 2 / 3 - 12,
           automata_by_seed=runs, drawn_seed=4)


if __name__ == "__main__":
    fig12()
    fig13()
