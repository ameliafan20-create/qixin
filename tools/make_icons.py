"""生成栖心的 PWA 图标（苹果触摸图标、manifest 图标与 favicon）。

运行：python tools/make_icons.py
依赖：Pillow、numpy（本仓库的 bundled Python 已包含）。
"""
from __future__ import annotations

import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
S = 1536


def make_leaf(draw: ImageDraw.ImageDraw, base, tip, width, color, curve=0.0, vein=None):
    bx, by = base
    tx, ty = tip
    dx, dy = tx - bx, ty - by
    length = math.hypot(dx, dy)
    ux, uy = dx / length, dy / length
    nx, ny = -uy, ux
    top, bottom = [], []
    for i in range(41):
        t = i / 40
        half = width * (math.sin(math.pi * t) ** 0.82)
        bend = curve * math.sin(math.pi * t)
        cx = bx + ux * length * t + nx * bend
        cy = by + uy * length * t + ny * bend
        top.append((cx + nx * half, cy + ny * half))
        bottom.append((cx - nx * half, cy - ny * half))
    draw.polygon(top + bottom[::-1], fill=color)
    if vein:
        pts = []
        for i in range(33):
            t = i / 32
            cx = bx + ux * length * t + nx * curve * math.sin(math.pi * t)
            cy = by + uy * length * t + ny * curve * math.sin(math.pi * t)
            pts.append((cx, cy))
        draw.line(pts, fill=vein, width=max(2, int(S * 0.0045)))


def build_master() -> Image.Image:
    y, x = np.mgrid[0:S, 0:S].astype(np.float32) / S
    t = np.clip(x * 0.55 + y * 0.45, 0, 1)
    c1 = np.array([35, 70, 60], dtype=np.float32)
    c2 = np.array([66, 111, 94], dtype=np.float32)
    base = c1 + (c2 - c1) * t[..., None]

    glow_d = np.sqrt((x - 0.83) ** 2 + (y - 0.16) ** 2)
    glow = np.clip(1 - glow_d / 0.58, 0, 1) ** 2
    base = base * (1 - 0.24 * glow[..., None]) + np.array([234, 178, 141], dtype=np.float32) * (0.24 * glow[..., None])

    cool_d = np.sqrt((x - 0.12) ** 2 + (y - 0.95) ** 2)
    cool = np.clip(1 - cool_d / 0.6, 0, 1) ** 2
    base = base * (1 - 0.16 * cool[..., None]) + np.array([20, 48, 42], dtype=np.float32) * (0.16 * cool[..., None])

    # 细微的纸张颗粒，避免大面积渐变过于生硬。
    rng = np.random.default_rng(7)
    grain = rng.normal(0, 1.25, (S, S, 1)).astype(np.float32)
    base = np.clip(base + grain, 0, 255)
    img = Image.fromarray(base.astype(np.uint8), "RGB")
    draw = ImageDraw.Draw(img)

    cream = (247, 241, 229)
    apricot = (234, 178, 141)
    cx, cy = S * 0.5, S * 0.505
    radius = S * 0.265
    ring_width = int(S * 0.052)

    draw.arc(
        [cx - radius, cy - radius, cx + radius, cy + radius],
        start=-34,
        end=278,
        fill=cream,
        width=ring_width,
    )
    for angle in (-34, 278):
        ex = cx + radius * math.cos(math.radians(angle))
        ey = cy + radius * math.sin(math.radians(angle))
        rr = ring_width / 2
        draw.ellipse([ex - rr, ey - rr, ex + rr, ey + rr], fill=cream)

    # 圆环缺口里的一颗小小“太阳”。
    angle = math.radians(302)
    sun_r = S * 0.022
    sx = cx + radius * math.cos(angle)
    sy = cy + radius * math.sin(angle)
    draw.ellipse([sx - sun_r, sy - sun_r, sx + sun_r, sy + sun_r], fill=apricot)

    # 两片叶子和一根茎。
    make_leaf(
        draw,
        base=(cx + S * 0.005, cy - S * 0.02),
        tip=(cx + S * 0.17, cy - S * 0.155),
        width=S * 0.055,
        color=(157, 189, 173),
        curve=S * 0.012,
        vein=(93, 133, 116),
    )
    make_leaf(
        draw,
        base=(cx, cy + S * 0.05),
        tip=(cx - S * 0.155, cy - S * 0.075),
        width=S * 0.05,
        color=(234, 178, 141),
        curve=-S * 0.008,
        vein=(187, 126, 94),
    )
    stem_w = int(S * 0.024)
    draw.line([(cx, cy + S * 0.135), (cx, cy - S * 0.045)], fill=cream, width=stem_w)
    for sy2 in (cy + S * 0.135, cy - S * 0.045):
        rr = stem_w / 2
        draw.ellipse([cx - rr, sy2 - rr, cx + rr, sy2 + rr], fill=cream)

    return img


def main():
    ASSETS.mkdir(parents=True, exist_ok=True)
    master = build_master()
    outputs = {
        "icon-512.png": 512,
        "icon-192.png": 192,
        "apple-touch-icon.png": 180,
        "favicon-32.png": 32,
    }
    for name, size in outputs.items():
        resized = master.resize((size, size), Image.Resampling.LANCZOS)
        resized.save(ASSETS / name, "PNG", optimize=True)
        print(f"已生成 assets/{name} ({size}x{size})")


if __name__ == "__main__":
    main()
