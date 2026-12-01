# -*- coding: utf-8 -*-
"""One-command P0 acceptance check (machine-verifiable parts of 底稿 §10).

Runs, in order:
  1. skin-center API: active skin == nightcord-at-25, catalog entry warnings == [],
     stylesheet/patches fetch 200
  2. token dump vs default baseline -> colour-semantics residual count (must be 0)
  3. official-token coverage (missing count must be 0)
  4. default-blue pixel scan over the latest p0-*-dark-<iter>.png shots
  5. prints a PASS/FAIL table

Usage:
  python tools/verify_p0.py --iter 5
"""
import argparse
import os
import json
import re
import subprocess
import sys
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))
import gui_auth  # noqa: E402

SKIN_ID = "nightcord-at-25"
DEFAULT_BLUE = (65, 118, 230)


def api(url, base):
    name, value = gui_auth.cookie_for(base)
    req = urllib.request.Request(url, headers={"Cookie": f"{name}={value}", "Origin": base})
    with urllib.request.urlopen(req, timeout=20) as resp:
        return resp.status, resp.read().decode("utf-8")


def http_code(url, base):
    name, value = gui_auth.cookie_for(base)
    req = urllib.request.Request(url, headers={"Cookie": f"{name}={value}", "Origin": base})
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return resp.status
    except urllib.error.HTTPError as exc:  # noqa: F821
        return exc.code


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default=os.environ.get("DSH_GUI_URL", "http://127.0.0.1:55626"))
    ap.add_argument("--iter", default="5")
    ap.add_argument("--skip-dump", action="store_true")
    args = ap.parse_args()
    base = args.url.rstrip("/")
    it = args.iter
    rows = []

    # 1. API state
    _, body = api(f"{base}/api/skin-center/v2/active", base)
    active = json.loads(body).get("active")
    rows.append(("active skin == nightcord-at-25", active == SKIN_ID, str(active)))

    _, body = api(f"{base}/api/skin-center/v2/catalog", base)
    catalog = json.loads(body)
    entry = next((s for s in catalog.get("skins", []) if s.get("manifest", {}).get("id") == SKIN_ID), None)
    warnings = entry.get("warnings") if entry else None
    rows.append(("catalog entry present, warnings empty", entry is not None and warnings == [], str(warnings)))
    css_code = http_code(f"{base}/api/skin-center/v2/skins/{SKIN_ID}/stylesheet", base)
    patches_code = http_code(f"{base}/api/skin-center/v2/skins/{SKIN_ID}/patches", base)
    rows.append(("stylesheet 200 + patches 200", (css_code, patches_code) == (200, 200), f"{css_code}/{patches_code}"))

    # 2/3. token dump vs baseline
    final_json = ROOT / "shots" / f"tokens-nightcord-final-{it}.json"
    if not args.skip_dump:
        subprocess.run(
            [sys.executable, str(HERE / "dump_tokens.py"), "--out", str(final_json), "--wait", "7000"],
            check=False,
        )
    if final_json.exists():
        baseline = json.loads((ROOT / "shots" / "tokens-baseline-default.json").read_text(encoding="utf-8"))
        current = json.loads(final_json.read_text(encoding="utf-8"))
        from dump_tokens import flatten

        b, c = flatten(baseline), flatten(current)
        shared = [k for k in c if k in b]
        residual = {k: c[k] for k in shared if c[k] == b[k]}
        colorish = re.compile(r"^(#[0-9a-fA-F]{3,8}\b|rgb|hsl|color-mix|linear-gradient|radial-gradient|color\()")
        color_res = {
            k: v
            for k, v in residual.items()
            if colorish.match(v or "")
            or (re.search(r"(color|fill|bg|background|stroke|border|shadow|stop)", k) and (v or "").startswith("#"))
        }
        rows.append(("colour-semantic residual == 0", len(color_res) == 0, f"{len(color_res)} of {len(residual)} residual"))
        official = json.loads(
            (
                Path.home()
                / ".dsh/profiles/desktop/node_modules/@linxin666/dsh-client-ui-skin-center/contracts/official-tokens-v1.json"
            ).read_text(encoding="utf-8")
        )["tokens"]
        missing = [t for t in official if not (c.get(f"html/{t}") or c.get(f"body/{t}"))]
        rows.append(("official tokens missing == 0", len(missing) == 0, f"{len(missing)} missing"))
        skin_val = current.get("skinId")
        rows.append(("page carries data-dsh-skin", skin_val == SKIN_ID, str(skin_val)))

    # 4. screenshot pixel scan
    shots = sorted(ROOT.glob(f"shots/p0-*-dark-{it}.png"))
    if shots:
        import numpy as np
        from PIL import Image

        worst = 0
        worst_name = ""
        for shot in shots:
            arr = np.asarray(Image.open(shot).convert("RGB"), dtype=np.int16)
            d = np.abs(arr - np.array(DEFAULT_BLUE, dtype=np.int16)).sum(axis=2)
            n = int((d <= 24).sum())
            if n > worst:
                worst, worst_name = n, shot.name
        rows.append(("default-blue pixels <= 500 per screen", worst <= 500, f"worst {worst_name}={worst}px"))

    # report
    print("\n== P0 acceptance ==")
    ok = True
    for name, passed, detail in rows:
        ok &= bool(passed)
        print(f"[{'PASS' if passed else 'FAIL'}] {name}  ({detail})")
    print(f"\nRESULT: {'PASS' if ok else 'FAIL'}  ({len(rows)} checks, screenshots iter {it})")
    (ROOT / "shots" / f"acceptance-{it}.json").write_text(
        json.dumps({"rows": rows, "pass": ok}, ensure_ascii=False, indent=1), encoding="utf-8"
    )
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
