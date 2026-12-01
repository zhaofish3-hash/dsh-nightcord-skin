# -*- coding: utf-8 -*-
"""Scan screenshots for saturated non-purple UI colors (stray brand colors).

Palette hue window is ~250-330 deg (purple/magenta). Shiki syntax colors and DSH
brand colors (blue/orange/green) appear as islands outside that band. Reports
count, hue bucket and bounding box per image so the design owner can decide
fix vs P1.

Usage:
  python scan_offpalette.py [shots/...png]
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HUE_LO, HUE_HI = 250, 335  # inclusive purple window, degrees
SAT_MIN, VAL_MIN = 0.45, 0.25


def rgb_to_hsv(arr: np.ndarray):
    """arr: HxWx3 float 0..1 -> (hue deg, sat, val)"""
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    mx = arr.max(axis=-1)
    mn = arr.min(axis=-1)
    diff = mx - mn
    sat = np.where(mx > 0, diff / np.maximum(mx, 1e-9), 0.0)
    hue = np.zeros_like(mx)
    mask = diff > 1e-9
    # where max is r
    m = mask & (mx == r)
    hue[m] = ((g[m] - b[m]) / np.maximum(diff[m], 1e-9)) % 6
    m = mask & (mx == g)
    hue[m] = (b[m] - r[m]) / np.maximum(diff[m], 1e-9) + 2
    m = mask & (mx == b)
    hue[m] = (r[m] - g[m]) / np.maximum(diff[m], 1e-9) + 4
    return hue * 60.0, sat, mx


def scan(path: Path):
    im = Image.open(path).convert("RGB")
    arr = np.asarray(im, dtype=np.float32) / 255.0
    hue, sat, val = rgb_to_hsv(arr)
    mask = (sat >= SAT_MIN) & (val >= VAL_MIN) & ((hue < HUE_LO) | (hue > HUE_HI))
    ys, xs = np.nonzero(mask)
    if len(ys) == 0:
        return []
    hues = hue[ys, xs]
    out = []
    for lo in range(0, 360, 30):
        sel = (hues >= lo) & (hues < lo + 30)
        if not sel.any():
            continue
        out.append(
            {
                "hue": lo,
                "n": int(sel.sum()),
                "x0": int(xs[sel].min()),
                "y0": int(ys[sel].min()),
                "x1": int(xs[sel].max()),
                "y1": int(ys[sel].max()),
            }
        )
    return sorted(out, key=lambda d: -d["n"])


def main() -> int:
    files = sys.argv[1:] or [str(p) for p in sorted(Path("shots").glob("p0-*-dark-[0-9]*.png"))]
    for f in files:
        res = scan(Path(f))
        if not res:
            print(f"{Path(f).name}: no off-palette saturated pixels")
            continue
        parts = [
            f"hue~{b['hue']} n={b['n']} bbox=({b['x0']},{b['y0']})-({b['x1']},{b['y1']})" for b in res[:6]
        ]
        print(f"{Path(f).name}: " + " | ".join(parts))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
