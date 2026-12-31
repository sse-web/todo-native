#!/usr/bin/env python3
"""
Builds differential update patches and the SSE Stores schema-1 manifest for SSE To-Do:

  <out>/sse-todo-v<new>-<edition>-from-<old>.patch   small binary patch from each recent release
  <out>/sse-todo-update-<edition>.json               manifest read by SSE Stores & the app

Every patch is verified before publishing: the new APK is rebuilt from the old APK + patch
using bsdiff40.apply(), and its SHA-256 must match the real new APK. Any patch that fails
verification or is >= 90% of the full APK size is dropped automatically (the full APK is
always listed in the manifest as fallback).
"""
import argparse
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(__file__))
import bsdiff40  # noqa: E402


def vkey(v: str):
    return tuple(int(x) for x in re.findall(r"\d+", v))


def find_previous(prev_dir: str, prefix: str, edition: str, new_version: str):
    found = {}
    if not os.path.isdir(prev_dir):
        return []
    pat = re.compile(
        r"^" + re.escape(prefix) + r"-v(\d+(?:\.\d+)*)-" + re.escape(edition) + r"\.apk$",
        re.I,
    )
    for root, _, files in os.walk(prev_dir):
        for name in files:
            m = pat.match(name)
            if m and vkey(m.group(1)) < vkey(new_version):
                found[m.group(1)] = os.path.join(root, name)
    return [(v, found[v]) for v in sorted(found, key=vkey, reverse=True)]


def previous_code(path: str):
    """Read versionCode of an older release from the manifest published beside its APK."""
    folder = os.path.dirname(path)
    for name in os.listdir(folder):
        if name.lower().endswith(".json") and "update" in name.lower():
            try:
                with open(os.path.join(folder, name), "r", encoding="utf-8") as f:
                    return int(json.load(f).get("versionCode"))
            except Exception:
                pass
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--app", default="sse-todo")
    ap.add_argument("--prefix", default="sse-todo")
    ap.add_argument("--edition", default="full")
    ap.add_argument("--apk", required=True)
    ap.add_argument("--version", required=True)
    ap.add_argument("--code", type=int, required=True)
    ap.add_argument("--prev", required=True, help="folder holding older sse-todo-v*-<edition>.apk files")
    ap.add_argument("--out", required=True)
    ap.add_argument("--notes-file")
    ap.add_argument("--max-patches", type=int, default=3)
    ap.add_argument(
        "--max-ratio",
        type=float,
        default=0.9,
        help="keep a patch only if it is smaller than this share of the full APK",
    )
    ap.add_argument(
        "--bsdiff",
        default=os.environ.get("BSDIFF", "bsdiff"),
        help="command that makes a patch: <cmd> old new patch",
    )
    a = ap.parse_args()

    os.makedirs(a.out, exist_ok=True)
    with open(a.apk, "rb") as f:
        new_bytes = f.read()
    apk_name = os.path.basename(a.apk)
    apk_sha = bsdiff40.sha256(new_bytes)

    notes = ""
    if a.notes_file and os.path.exists(a.notes_file):
        with open(a.notes_file, "r", encoding="utf-8") as f:
            notes = f.read().strip()[:4000]
    if not notes:
        notes = f"SSE To-Do v{a.version} release."

    patches = []
    for old_version, old_path in find_previous(a.prev, a.prefix, a.edition, a.version)[: a.max_patches]:
        patch_name = f"{a.prefix}-v{a.version}-{a.edition}-from-{old_version}.patch"
        patch_path = os.path.join(a.out, patch_name)
        try:
            subprocess.run(
                a.bsdiff.split() + [old_path, a.apk, patch_path],
                check=True,
                capture_output=True,
            )
            with open(old_path, "rb") as f:
                old_bytes = f.read()
            with open(patch_path, "rb") as f:
                patch_bytes = f.read()

            rebuilt = bsdiff40.apply(old_bytes, patch_bytes, expected_size=len(new_bytes))
            if bsdiff40.sha256(rebuilt) != apk_sha:
                raise bsdiff40.PatchError("rebuilt file does not match the new APK")

            if len(patch_bytes) >= a.max_ratio * len(new_bytes):
                print(
                    f"skip   {patch_name}: {len(patch_bytes):,} bytes is not much smaller "
                    f"than the full {len(new_bytes):,}"
                )
                os.remove(patch_path)
                continue

            patches.append({
                "fromVersion": old_version,
                "fromVersionCode": previous_code(old_path),
                "fromSha256": bsdiff40.sha256(old_bytes),
                "name": patch_name,
                "size": len(patch_bytes),
                "sha256": bsdiff40.sha256(patch_bytes),
                "algo": "bsdiff-bz2",
            })
            print(
                f"patch  {patch_name}: {len(patch_bytes):,} bytes "
                f"({100 * len(patch_bytes) / len(new_bytes):.1f}% of the full APK), verified"
            )
        except Exception as e:
            print(f"drop   {patch_name}: {e}")
            if os.path.exists(patch_path):
                os.remove(patch_path)

    manifest = {
        "schema": 1,
        "app": a.app,
        "edition": a.edition,
        "version": a.version,
        "versionCode": a.code,
        "apk": {
            "name": apk_name,
            "size": len(new_bytes),
            "sha256": apk_sha,
        },
        "patches": patches,
        "notes": notes,
    }
    out = os.path.join(a.out, f"{a.prefix}-update-{a.edition}.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
        f.write("\n")
    print(f"wrote  {os.path.basename(out)} with {len(patches)} patch(es)")


if __name__ == "__main__":
    main()
