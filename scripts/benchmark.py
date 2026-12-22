#!/usr/bin/env python3
"""Benchmark compress-jxl.sh on a deterministic corpus of PNG/JPEG images.

The corpus is generated once (cached under /tmp/opencode/compress-jxl-bench-corpus)
and copied to a fresh temporary directory for every timed run, because
compress-jxl.sh deletes/overwrites the files it processes.
"""
import argparse
import json
import os
import re
import shutil
import statistics
import subprocess
import sys
import tempfile
import time

import numpy as np
from PIL import Image, PngImagePlugin

SCRIPT = os.path.join(os.path.expanduser("~"), ".local", "bin", "compress-jxl.sh")
CORPUS_DIR = "/tmp/opencode/compress-jxl-bench-corpus"
CORPUS_VERSION = 4

# name, width, height, mode, format, seed
# Every file must have a unique stem: compress-jxl.sh maps foo.png/foo.jpg to foo.jxl.
SPECS = [
    ("512_rgb_png.png", 512, 512, "RGB", "PNG", 1),
    ("512_rgb_jpg.jpg", 512, 512, "RGB", "JPEG", 2),
    ("1280x720_rgb_png.png", 1280, 720, "RGB", "PNG", 3),
    ("1280x720_rgb_jpg.jpg", 1280, 720, "RGB", "JPEG", 4),
    ("1280x720_alpha_png.png", 1280, 720, "RGBA", "PNG", 5),
    ("1920x1080_rgb_png.png", 1920, 1080, "RGB", "PNG", 6),
    ("1920x1080_rgb_jpg.jpg", 1920, 1080, "RGB", "JPEG", 7),
    ("1920x1080_alpha_png.png", 1920, 1080, "RGBA", "PNG", 8),
    ("1920x1080_rgb_b_jpg.jpg", 1920, 1080, "RGB", "JPEG", 9),
    ("2560x1440_rgb_jpg.jpg", 2560, 1440, "RGB", "JPEG", 10),
    ("3840x2160_rgb_png.png", 3840, 2160, "RGB", "PNG", 11),
    ("3840x2160_rgb_jpg.jpg", 3840, 2160, "RGB", "JPEG", 12),
]

# Many smaller tiles exercise batch overhead, per-file Python metadata scanning,
# and parallel scheduling across more files than CPU cores.
for _i in range(24):
    _fmt = "PNG" if _i % 3 != 1 else "JPEG"
    _ext = "png" if _fmt == "PNG" else "jpg"
    _mode = "RGBA" if (_fmt == "PNG" and _i % 5 == 0) else "RGB"
    _w = 768 if _i % 4 == 2 else 1024
    SPECS.append((f"tile_{_i:02d}_{_w}_{_ext}.{_ext}", _w, _w, _mode, _fmt, 100 + _i))

# 10x sustained workload: 9 additional replicas of the same synthetic pattern
# with unique stems and different seeds, keeping the original 36 entries above.
_base_specs = list(SPECS)
for _rep in range(1, 10):
    for _name, _w, _h, _mode, _fmt, _seed in _base_specs:
        SPECS.append((f"r{_rep}_{_name}", _w, _h, _mode, _fmt, _seed + _rep * 1000))


def make_image(w, h, mode, seed):
    rng = np.random.default_rng(seed)
    x = np.linspace(0, 1, w, dtype=np.float32)[None, :]
    y = np.linspace(0, 1, h, dtype=np.float32)[:, None]
    r = (0.5 + 0.5 * np.sin((x * 7 + y * 3 + seed) * np.pi)) * 255
    g = (0.5 + 0.5 * np.sin((x * 4 - y * 6 + seed * 0.7) * np.pi)) * 255
    b = (0.5 + 0.5 * np.cos((x * 5 + y * 5 + seed * 1.3) * np.pi)) * 255
    # Add fine detail and mild noise so the files behave like real photos.
    noise = rng.normal(0, 9, (h, w, 3)).astype(np.float32)
    rgb = np.stack([r, g, b], axis=-1) + noise
    rgb += np.sin(x * 160 * np.pi)[..., None] * 10
    arr = np.clip(rgb, 0, 255).astype(np.uint8)
    if mode == "RGBA":
        alpha = np.clip(200 + 55 * np.sin(x * 9 * np.pi) * np.cos(y * 5 * np.pi), 0, 255)
        alpha = np.broadcast_to(alpha, (h, w)).astype(np.uint8)
        arr = np.dstack([arr, alpha])
    return Image.fromarray(arr, mode)


def generate_corpus(path, force=False):
    stems = [os.path.splitext(s[0])[0] for s in SPECS]
    assert len(stems) == len(set(stems)), "corpus file stems must be unique"
    manifest = os.path.join(path, "manifest.json")
    if not force and os.path.isfile(manifest):
        try:
            with open(manifest) as f:
                meta = json.load(f)
            if meta.get("version") == CORPUS_VERSION and all(
                os.path.isfile(os.path.join(path, s[0])) for s in SPECS
            ):
                return
        except Exception:
            pass
    if os.path.isdir(path):
        shutil.rmtree(path)
    os.makedirs(path, exist_ok=True)
    print(f"Generating benchmark corpus in {path} ...", file=sys.stderr)
    for name, w, h, mode, fmt, seed in SPECS:
        img = make_image(w, h, mode, seed)
        out = os.path.join(path, name)
        if fmt == "PNG":
            info = PngImagePlugin.PngInfo()
            prompt = ("masterpiece, detailed landscape, seed=%d, " % seed) * 80
            info.add_text("parameters", prompt)
            if seed in (6, 8, 11):
                info.add_text("workflow", json.dumps({"nodes": [{"id": i, "seed": seed} for i in range(200)]}))
            img.save(out, "PNG", pnginfo=info, compress_level=6)
        else:
            exif = Image.Exif()
            exif[0x010E] = "benchmark image seed %d" % seed
            img.save(out, "JPEG", quality=92, subsampling=2, exif=exif)
    with open(manifest, "w") as f:
        json.dump({"version": CORPUS_VERSION, "specs": SPECS}, f, indent=2)


def tree_stats(root):
    before = after = 0
    converted = 0
    for dirpath, _, files in os.walk(root):
        for fn in files:
            p = os.path.join(dirpath, fn)
            ext = os.path.splitext(fn)[1].lower()
            sz = os.path.getsize(p)
            if ext in (".png", ".jpg", ".jpeg"):
                before += sz
            elif ext == ".jxl":
                after += sz
                converted += 1
    return before, after, converted


def run_once(corpus_dir, q, e, threads, keep=False):
    tmp = tempfile.mkdtemp(prefix="jxl-bench-", dir="/tmp/opencode")
    try:
        work = os.path.join(tmp, "images")
        shutil.copytree(corpus_dir, work)
        os.remove(os.path.join(work, "manifest.json"))
        before, _, _ = tree_stats(work)
        env = dict(os.environ, LC_ALL="C")
        cmd = [SCRIPT, "-q", str(q), "-e", str(e), "-t", str(threads), work]
        t0 = time.perf_counter()
        proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                              text=True, env=env)
        elapsed = time.perf_counter() - t0
        if proc.returncode != 0:
            sys.stderr.write(proc.stdout)
            raise RuntimeError(f"compress-jxl.sh failed with exit code {proc.returncode}")
        _, after, converted = tree_stats(work)
        m = re.search(r"Converted (\d+)/(\d+) files", proc.stdout)
        if m:
            converted = int(m.group(1))
        if converted == 0:
            sys.stderr.write(proc.stdout)
            raise RuntimeError("No files were converted; benchmark corpus is not compressible")
        files = []
        for fn in sorted(os.listdir(work)):
            if fn.endswith(".jxl"):
                files.append((fn[:-4], os.path.getsize(os.path.join(work, fn))))
        return elapsed, converted, before, after, files
    finally:
        if not keep:
            shutil.rmtree(tmp, ignore_errors=True)


def main():
    ap = argparse.ArgumentParser(
        description="Benchmark compress-jxl.sh end-to-end on a fixed corpus.",
        formatter_class=argparse.ArgumentDefaultsHelpFormatter,
    )
    ap.add_argument("-r", "--repeats", type=int, default=3)
    ap.add_argument("-q", "--quality", type=int, default=85)
    ap.add_argument("-e", "--effort", type=int, default=3)
    ap.add_argument("-t", "--threads", type=int, default=os.cpu_count())
    ap.add_argument("--corpus-dir", default=CORPUS_DIR)
    ap.add_argument("--regenerate", action="store_true")
    ap.add_argument("--json", action="store_true", help="emit machine-readable summary")
    args = ap.parse_args()

    generate_corpus(args.corpus_dir, args.regenerate)

    times = []
    last = None
    for i in range(args.repeats):
        elapsed, converted, before, after, files = run_once(
            args.corpus_dir, args.quality, args.effort, args.threads)
        times.append(elapsed)
        last = (converted, before, after, files)
        print(f"run {i + 1}/{args.repeats}: {elapsed:.3f}s  "
              f"(converted={converted}, in={before / 1e6:.1f}MB, "
              f"out={after / 1e6:.1f}MB)", file=sys.stderr)
        # Give the scheduler a brief moment to settle between runs.
        if i + 1 < args.repeats:
            time.sleep(0.5)

    converted, before, after, files = last
    med = statistics.median(times)
    summary = {
        "script": SCRIPT,
        "quality": args.quality,
        "effort": args.effort,
        "threads": args.threads,
        "repeats": args.repeats,
        "times_s": times,
        "median_s": med,
        "min_s": min(times),
        "max_s": max(times),
        "files": len(SPECS),
        "converted": converted,
        "input_bytes": before,
        "output_bytes": after,
        "input_MB_per_s": before / 1e6 / med,
        "ms_per_file": med * 1000 / len(SPECS),
    }
    if args.json:
        print(json.dumps(summary, indent=2))
        return
    print()
    print(f"compress-jxl.sh benchmark: q={args.quality} e={args.effort} threads={args.threads}")
    print(f"Corpus: {len(SPECS)} files, {before / 1e6:.1f} MB input, "
          f"{after / 1e6:.1f} MB output, converted {converted}/{len(SPECS)}")
    print("Per-file output (from last run):")
    for stem, size in files:
        print(f"  {stem:<24} {size / 1024:9.1f} KB")
    print()
    print("Times: " + ", ".join(f"{t:.3f}s" for t in times))
    print(f"Median: {med:.3f}s   Min: {min(times):.3f}s   Max: {max(times):.3f}s")
    print(f"Throughput: {before / 1e6 / med:.1f} MB/s input, "
          f"{med * 1000 / len(SPECS):.1f} ms/file")


if __name__ == "__main__":
    main()
