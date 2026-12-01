# -*- coding: utf-8 -*-
"""Minimal ASAR reader: list / read files from an Electron app.asar.

Usage:
  python asar_extract.py <asar> list [substring]
  python asar_extract.py <asar> read <inner/path> [outfile]
"""
import json
import struct
import sys


def load_header(path):
    with open(path, "rb") as f:
        head = f.read(8)
        if len(head) < 8:
            raise SystemExit("not an asar file")
        (pickle_size,) = struct.unpack("<I", head[0:4])
        (hdr_buf_size,) = struct.unpack("<I", head[4:8])
        raw = f.read(hdr_buf_size)
        # raw[0:4] = pickle payload size; raw[4:8] = JSON string length; JSON starts at 8
        (json_len,) = struct.unpack("<I", raw[4:8])
        header = json.loads(raw[8:8 + json_len].decode("utf-8"))
        base = 8 + hdr_buf_size
        return header, base


def walk(node, prefix, out):
    for name, meta in node.get("files", {}).items():
        p = f"{prefix}/{name}" if prefix else name
        if "files" in meta:
            walk(meta, p, out)
        else:
            out.append((p, meta.get("offset"), meta.get("size"), meta.get("unpacked", False)))


def read_meta(header, inner):
    node = header
    for part in inner.split("/"):
        node = node["files"][part]
    return node


def main() -> int:
    asar = sys.argv[1]
    cmd = sys.argv[2]
    header, base = load_header(asar)
    entries = []
    walk(header, "", entries)
    if cmd == "list":
        needle = sys.argv[3] if len(sys.argv) > 3 else ""
        for p, off, size, unpacked in entries:
            if needle.lower() in p.lower():
                print(f"{p}\t{size}\t{off}")
    elif cmd == "read":
        inner = sys.argv[3].replace("\\", "/")
        meta = read_meta(header, inner)
        if meta.get("unpacked"):
            raise SystemExit("unpacked file; read from app.asar.unpacked instead")
        out = sys.argv[4] if len(sys.argv) > 4 else None
        with open(asar, "rb") as f:
            f.seek(base + int(meta["offset"]))
            blob = f.read(int(meta["size"]))
        if out:
            open(out, "wb").write(blob)
            print(f"wrote {out} ({len(blob)} bytes)")
        else:
            sys.stdout.write(blob.decode("utf-8", "replace"))
    else:
        raise SystemExit("unknown cmd")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
