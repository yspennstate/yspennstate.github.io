"""Fig 14: geodesic spanning trees of the {3,7} triangulation of the hyperbolic plane."""
import numpy as np
from matplotlib.collections import LineCollection
from matplotlib.patches import Circle

from common import plt, record, save

Q = 7
RADIUS = 8


def mob(a, z):
    """Disc isometry taking 0 to a."""
    return (z + a) / (1 + np.conj(a) * z)


def inv(a, z):
    return (z - a) / (1 - np.conj(a) * z)


def build():
    # edge length of {3,7}: cosh(edge/2) = cos(pi/3) / sin(pi/7)
    rho = np.tanh(np.arccosh(np.cos(np.pi / 3) / np.sin(np.pi / Q)))
    rot = np.exp(2j * np.pi / Q)
    pos = [0j]
    toward = [rho + 0j]                      # one known neighbour of each vertex
    dist = [0]
    index = {(0, 0): 0}
    adj = [set()]

    def key(z):
        return (int(round(z.real * 1e6)), int(round(z.imag * 1e6)))

    def lookup(z):
        k = key(z)
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                got = index.get((k[0] + dx, k[1] + dy))
                if got is not None:
                    return got
        return None

    head = 0
    while head < len(pos):
        a = pos[head]
        d0 = inv(a, toward[head])
        for k in range(Q):
            z = mob(a, d0 * rot ** k)
            j = lookup(z)
            if j is None:
                if dist[head] == RADIUS:
                    continue
                j = len(pos)
                index[key(z)] = j
                pos.append(z)
                toward.append(a)
                dist.append(dist[head] + 1)
                adj.append(set())
            adj[head].add(j)
            adj[j].add(head)
        head += 1
    return np.array(pos), np.array(dist), adj


def geodesic(a, b, m=12):
    """Points on the hyperbolic segment from a to b."""
    w = inv(a, b)
    return mob(a, w * np.linspace(0, 1, m))


def main():
    pos, dist, adj = build()
    spheres = np.bincount(dist).tolist()
    assert all(len(adj[v]) == Q for v in range(len(pos)) if dist[v] < RADIUS)
    fig, ax = plt.subplots(1, 2, figsize=(18, 9.2))
    colours = [plt.get_cmap("hsv")(k / Q + .02) for k in range(Q)]
    info = {}
    for panel, seed in enumerate((1, 2)):
        rng = np.random.default_rng(seed)
        parent = np.full(len(pos), -1)
        branch = np.full(len(pos), -1)
        order = np.argsort(dist, kind="stable")
        first = [v for v in order if dist[v] == 1]
        for v in order[1:]:
            up = [u for u in adj[v] if dist[u] == dist[v] - 1]
            parent[v] = up[rng.integers(len(up))]
            branch[v] = first.index(v) if dist[v] == 1 else branch[parent[v]]
        a = ax[panel]
        a.add_patch(Circle((0, 0), 1, fill=False, ec="black", lw=1))
        faint = []
        for v in range(len(pos)):
            for u in adj[v]:
                if u > v and parent[u] != v and parent[v] != u:
                    g = geodesic(pos[v], pos[u], 6)
                    faint.append(np.c_[g.real, g.imag])
        a.add_collection(LineCollection(faint, colors="#c9c9c9", linewidths=.35))
        segs, cols, widths = [], [], []
        for v in range(1, len(pos)):
            g = geodesic(pos[parent[v]], pos[v], 8)
            segs.append(np.c_[g.real, g.imag])
            cols.append(colours[branch[v]])
            widths.append(max(.45, 3.2 * .68 ** (dist[v] - 1)))
        a.add_collection(LineCollection(segs, colors=cols, linewidths=widths, capstyle="round"))
        a.plot(0, 0, "o", color="black", ms=5)
        a.set_xlim(-1.02, 1.02)
        a.set_ylim(-1.02, 1.02)
        a.set_aspect("equal")
        a.axis("off")
        a.set_title(f"random geodesic spanning tree, seed {seed}", fontsize=13)
        sizes = np.bincount(branch[dist == RADIUS], minlength=Q)
        info[str(seed)] = dict(leaves_at_last_level_by_first_step=sizes.tolist())
    fig.subplots_adjust(wspace=.02)
    save(fig, "fig14_geodesic_spanning_trees", dpi=200)
    record("fig14", degree=Q, radius=RADIUS, vertices=len(pos), sphere_sizes=spheres,
           last_ratio=spheres[-1] / spheres[-2], trees=info)


if __name__ == "__main__":
    main()
