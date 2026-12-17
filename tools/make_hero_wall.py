from pathlib import Path

import numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[1] / "assets"


def extend_wall(src_path: Path, out_path: Path, target_h: int, band: int = 80, ink=(43, 28, 72)):
    im = Image.open(src_path).convert("RGB")
    a = np.array(im, dtype=np.float32)
    h, w, _ = a.shape
    out = np.zeros((target_h, w, 3), dtype=np.float32)
    out[:h] = a
    band_arr = a[max(0, h - band) : h]
    last = a[h - 1]
    ink_arr = np.array(ink, dtype=np.float32)
    rng = np.random.default_rng(42)
    last_dev = last - last.mean(axis=0, keepdims=True)

    for y in range(h, target_h):
        i = y - h
        t = i / max(1, target_h - h)
        src = band_arr[int(i * 0.22) % len(band_arr)]
        if i < 24:
            k = i / 24.0
            row = last * (1 - k) + src * k
        else:
            row = src.copy()
        struct = 1.0 - min(1.0, t * 0.85)
        row = row + last_dev * (0.35 * struct)
        to_ink = min(1.0, t * 0.92)
        row = row * (1 - to_ink * 0.78) + ink_arr * (to_ink * 0.78)
        if i % 8 == 1:
            xs = np.arange(1, w, 8)
            row[xs] = row[xs] * 0.72 + ink_arr * 0.18
        row += rng.normal(0, 0.35, size=row.shape).astype(np.float32)
        out[y] = np.clip(row, 0, 255)

    # Pixel-perfect join: first extended row matches hero bottom.
    out[h] = last
    Image.fromarray(out.astype(np.uint8), "RGB").save(out_path, "WEBP", quality=90, method=6)
    print("wrote", out_path.name, Image.open(out_path).size)

    means = out[h - 2 : h + 3].mean(axis=(1, 2))
    print("  seam means around join:", [round(float(x), 2) for x in means])


extend_wall(root / "hero-bg.webp", root / "hero-wall.webp", 2400)
extend_wall(root / "hero-bg-mobile.webp", root / "hero-wall-mobile.webp", 2000, band=100)
