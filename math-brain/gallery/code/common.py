"""Shared plotting and record keeping. Figures go to ../figs, run numbers to ../data/NAME.json."""
import json
import os
import sys
import time

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIGS = os.path.join(ROOT, "figs")
DATA = os.path.join(ROOT, "data")
os.makedirs(FIGS, exist_ok=True)
os.makedirs(DATA, exist_ok=True)

plt.rcParams.update({
    "font.size": 12, "axes.titlesize": 13, "text.color": "black", "axes.labelcolor": "black",
    "xtick.color": "black", "ytick.color": "black", "figure.facecolor": "white", "savefig.facecolor": "white",
    "mathtext.fontset": "cm", "font.family": "DejaVu Serif",
})

T0 = time.time()


def save(fig, name, dpi=200):
    path = os.path.join(FIGS, name + ".png")
    fig.savefig(path, dpi=dpi, bbox_inches="tight", pad_inches=0.15)
    plt.close(fig)
    print("saved", path)


def record(name, **numbers):
    numbers["seconds"] = round(time.time() - T0, 1)
    numbers["argv"] = sys.argv[1:]

    def conv(o):
        if isinstance(o, np.generic):
            return o.item()
        if isinstance(o, np.ndarray):
            return o.tolist()
        raise TypeError(type(o))

    with open(os.path.join(DATA, name + ".json"), "w") as fh:
        json.dump(numbers, fh, indent=1, default=conv)
    print(name, json.dumps(numbers, default=conv))


def compile_c(src, exe):
    """Build a C helper next to the data (needs a C compiler on the path as cc)."""
    import subprocess
    src = os.path.join(ROOT, "code", src)
    exe = os.path.join(DATA, exe)
    if not os.path.exists(exe) or os.path.getmtime(exe) < os.path.getmtime(src):
        subprocess.check_call(["cc", "-O3", "-mcpu=native", "-o", exe, src, "-lm"])
    return exe
