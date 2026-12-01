# -*- coding: utf-8 -*-
"""Forge a valid DSH browser-session cookie for the local Web GUI.

How it works (from source, 0.2.2-rc.5, @deepseek-ai/dsh-client-connection):
  - server keeps a 32-byte signing secret at ~/.dsh/.credentials.yaml
    -> records["client-connection/browser-session"].payload.secret (base64url)
  - cookie name = "dsh-auth-" + base64url(sha256(authority))
  - cookie value = "v1." + base64url(JSON{version,authority,issuedAt,expiresAt})
                   + "." + base64url(HMAC-SHA256(secret, body))
  - authority for plain HTTP is the Host header (e.g. "127.0.0.1:55626")

The secret never leaves this machine and is never written into the repo;
we only publish the derived cookie to the playwright context in memory.

CLI:
  python gui_auth.py [base_url]        # prints cookie name + value (for debugging)
"""
import base64
import hashlib
import hmac
import json
import os
import re
import sys
import time
from pathlib import Path

DSH_HOME = Path(os.environ.get("DSH_HOME") or (Path.home() / ".dsh"))
CREDENTIALS = DSH_HOME / ".credentials.yaml"
RECORD_KEY = "client-connection/browser-session"


def b64url(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).decode("ascii").rstrip("=")


def load_secret() -> bytes:
    text = CREDENTIALS.read_text(encoding="utf-8")
    # tiny targeted parse: find the record block, then its secret line
    m = re.search(
        r"^\s{2}" + re.escape(RECORD_KEY) + r":\s*$((?:\n\s{4}.*)*)",
        text,
        re.MULTILINE,
    )
    if not m:
        raise SystemExit(f"{CREDENTIALS}: record {RECORD_KEY!r} not found")
    block = m.group(1)
    sec = re.search(r"secret:\s*([A-Za-z0-9_\-]+)", block)
    if not sec:
        raise SystemExit("secret field not found in browser-session record")
    value = sec.group(1)
    pad = "=" * ((4 - len(value) % 4) % 4)
    raw = base64.urlsafe_b64decode(value + pad)
    if len(raw) != 32:
        raise SystemExit(f"unexpected secret length {len(raw)}")
    return raw


def cookie_for(base_url: str, max_age_days: int = 30):
    host = re.sub(r"^https?://", "", base_url.rstrip("/"))
    authority = host  # plain http -> authority is bare host:port
    name = "dsh-auth-" + b64url(hashlib.sha256(authority.encode("utf-8")).digest())
    now_ms = int(time.time() * 1000)
    payload = {
        "version": 1,
        "authority": authority,
        "issuedAt": now_ms,
        "expiresAt": now_ms + max_age_days * 86400 * 1000,
    }
    body = b64url(json.dumps(payload, separators=(",", ":")).encode("utf-8"))
    sig = b64url(hmac.new(load_secret(), body.encode("utf-8"), hashlib.sha256).digest())
    value = f"v1.{body}.{sig}"
    return name, value


def add_auth_cookie(context, base_url: str):
    """Attach the forged session cookie to a playwright browser context."""
    name, value = cookie_for(base_url)
    host = re.sub(r"^https?://", "", base_url.rstrip("/")).split(":")[0]
    context.add_cookies(
        [{"name": name, "value": value, "domain": host, "path": "/", "httpOnly": True, "sameSite": "Strict"}]
    )
    return name


if __name__ == "__main__":
    url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:55626"
    n, v = cookie_for(url)
    print(f"cookie: {n}")
    print(f"value:  {v}")
