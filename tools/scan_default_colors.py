# -*- coding: utf-8 -*-
"""Scan screenshots for residual default-palette colors.

Default DSH dark theme uses neutral blue-grays and a blue accent (rgb(65,118,230)
family). A skin that is "clean" should have almost none of those pixels.

Usage:
  python scan_default_colors.py shots/p0-*-dark-3.png
Outputs per-image counts + top offenders as hex.
"""
import sys
from collections import Counter
from pathlib import Path

from PIL import Image

# palette families we consider "default DSH" (blue accent + neutral blue-gray)
TARGETS = {
    "default_blue": (65, 118, 230),
    "default_blue_light": (120, 160, 255),
    "default_neutral": (48, 49, 54),  # menu surface gray #303136
    "onboarding_blue": (57, 100, 254),
}


def close(a, b, tol):
    return sum(abs(x - y) for x, y in zip(a, b)) <= tol


def scan(path: Path, tol=24):
    im = Image.open(path).convert("RGB")
    px = im.getdata()
    counts = Counter()
    for rgb in px:
        for name, target in TARGETS.items():
            if close(rgb, target, tol):
                counts[name] += 1
                break
    total = im.width * im.height
    return {k: (v, round(v / total * 100, 3)) for k, v in counts.items()}


def main() -> int:
    files = sys.argv[1:]
    if not files:
        files = [str(p) for p in sorted(Path("shots").glob("p0-*-dark-*.png"))]
    for f in files:
        res = scan(Path(f))
        if res:
            print(f"{Path(f).name}: " + ", ".join(f"{k}={v[0]}px({v[1]}%)" for k, v in res.items()))
        else:
            print(f"{Path(f).name}: clean")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
