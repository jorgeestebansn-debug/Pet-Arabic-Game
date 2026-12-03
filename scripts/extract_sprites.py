#!/usr/bin/env python3
"""
Recorte automático del sprite sheet 3x3 (Image.png) a 9 PNGs transparentes de 128x128 px.
- Elimina el fondo gris sólido (incluyendo artefactos leves de compresión en bordes)
  mediante flood-fill desde los bordes + detección de huecos cerrados de fondo.
- Conserva intactos los contornos oscuros pixel art, el pelaje gris (gato/mapache)
  y convierte la sombra inferior en sombra pixelada semitransparente para integrarse
  sobre cualquier fondo de habitación.
- Alinea la base de los pies/sombra en y=122 y centra el cuerpo horizontalmente en el lienzo 128x128.
"""

from collections import deque
import math
import os
from PIL import Image

SRC_PATH = os.path.join(os.path.dirname(__file__), "..", "Image.png")
OUT_DIR = os.path.join(os.path.dirname(__file__), "..", "public", "assets", "pets")
CANVAS_SIZE = 128
FLOOR_Y = 122

BG_REF = (144.5, 144.5, 148.0)

GRID_COLS = [(30, 165), (195, 320), (340, 475)]
GRID_ROWS = [(0, 111), (112, 228), (229, 341)]

PET_GRID = [
    ["fox", "rabbit", "cat"],
    ["panda", "deer", "bluebird"],
    ["squirrel", "penguin", "raccoon"],
]


def bg_dist(rgb):
    return math.sqrt(
        (rgb[0] - BG_REF[0]) ** 2
        + (rgb[1] - BG_REF[1]) ** 2
        + (rgb[2] - BG_REF[2]) ** 2
    )


def is_bg_pixel(rgb, tol=22.0):
    r, g, b = rgb[:3]
    # Background is neutral cool grey around (144, 144, 148)
    # Shadow is darker slate-blue around (108, 107, 124) -> b - r >= 13 and r <= 122
    if b - r >= 12 and r <= 124:
        return False
    chroma = max(r, g, b) - min(r, g, b)
    if chroma > 14:
        return False
    return bg_dist(rgb) <= tol


def is_shadow_pixel(rgb, y, feet_y_threshold):
    r, g, b = rgb[:3]
    if y < feet_y_threshold:
        return False
    # Floor shadow under feet has cool slate tint
    return 75 <= r <= 138 and 75 <= g <= 138 and 92 <= b <= 148 and (b - r) >= 7


def clean_cell(crop_img):
    cw, ch = crop_img.size
    px = crop_img.load()
    removed = [[False] * ch for _ in range(cw)]
    q = deque()

    # 1. Seed BFS from all 4 outer borders (preserves all interior grey fur on cat/raccoon)
    for x in range(cw):
        for y in (0, ch - 1):
            if is_bg_pixel(px[x, y], tol=25.0):
                removed[x][y] = True
                q.append((x, y))
    for y in range(ch):
        for x in (0, cw - 1):
            if not removed[x][y] and is_bg_pixel(px[x, y], tol=25.0):
                removed[x][y] = True
                q.append((x, y))

    while q:
        cx, cy = q.popleft()
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < cw and 0 <= ny < ch and not removed[nx][ny]:
                if is_bg_pixel(px[nx, ny], tol=22.0):
                    removed[nx][ny] = True
                    q.append((nx, ny))

    # 2. Edge halo cleanup: 1px fringe right next to transparent pixels that is still light neutral grey
    fringe = []
    for x in range(cw):
        for y in range(ch):
            if not removed[x][y]:
                adj_transparent = any(
                    not (0 <= nx < cw and 0 <= ny < ch) or removed[nx][ny]
                    for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))
                )
                if adj_transparent and is_bg_pixel(px[x, y], tol=27.5):
                    fringe.append((x, y))
    for x, y in fringe:
        removed[x][y] = True

    # Find bounding box of remaining opaque pixels
    opaque_pts = [(x, y) for x in range(cw) for y in range(ch) if not removed[x][y]]
    miny = min(p[1] for p in opaque_pts)
    maxy = max(p[1] for p in opaque_pts)
    feet_y_threshold = maxy - 6

    out = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    out_px = out.load()
    for x, y in opaque_pts:
        r, g, b, _ = px[x, y]
        if is_shadow_pixel((r, g, b), y, feet_y_threshold):
            # Preserve crisp pixel shadow with natural alpha so it works on any room floor
            out_px[x, y] = (24, 20, 44, 115)
        else:
            out_px[x, y] = (r, g, b, 255)

    return out


def place_on_canvas(clean_img):
    cw, ch = clean_img.size
    px = clean_img.load()
    pts = [(x, y) for x in range(cw) for y in range(ch) if px[x, y][3] > 0]
    minx = min(p[0] for p in pts)
    maxx = max(p[0] for p in pts)
    miny = min(p[1] for p in pts)
    maxy = max(p[1] for p in pts)

    # Measure horizontal center using the lower 20px (feet + shadow) so long tails don't shift body off-center!
    foot_pts = [p[0] for p in pts if p[1] >= maxy - 16]
    foot_center_x = (min(foot_pts) + max(foot_pts)) / 2.0

    trimmed = clean_img.crop((minx, miny, maxx + 1, maxy + 1))
    tw, th = trimmed.size

    target_center_x = CANVAS_SIZE // 2 + 2  # Slight right bias since 3/4 view faces right
    paste_x = int(round(target_center_x - (foot_center_x - minx)))
    paste_x = max(2, min(CANVAS_SIZE - tw - 2, paste_x))
    paste_y = FLOOR_Y - th

    canvas = Image.new("RGBA", (CANVAS_SIZE, CANVAS_SIZE), (0, 0, 0, 0))
    canvas.paste(trimmed, (paste_x, paste_y), trimmed)
    return canvas


def measure_anchors(canvas_img):
    px = canvas_img.load()
    body_pts = [(x, y) for x in range(CANVAS_SIZE) for y in range(CANVAS_SIZE) if px[x, y][3] == 255]
    miny = min(p[1] for p in body_pts)
    maxy = max(p[1] for p in body_pts)

    # Yellow eye pixels
    eyes = [
        (x, y)
        for x, y in body_pts
        if px[x, y][0] > 205 and px[x, y][1] > 165 and px[x, y][2] < 120
    ]
    ex = sum(p[0] for p in eyes) / len(eyes) if eyes else 66
    ey = sum(p[1] for p in eyes) / len(eyes) if eyes else 60
    return {
        "top_y": miny,
        "feet_y": maxy,
        "eyes_x": round(ex, 1),
        "eyes_y": round(ey, 1),
    }


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    sheet = Image.open(SRC_PATH).convert("RGBA")

    # Also build a diagnostic preview strip on bright emerald background to verify zero grey halo
    preview = Image.new("RGBA", (CANVAS_SIZE * 3, CANVAS_SIZE * 3), (42, 157, 143, 255))

    print("Extracting 9 pixel-art pets to /public/assets/pets/ ...")
    for r in range(3):
        for c in range(3):
            pet_id = PET_GRID[r][c]
            x0, x1 = GRID_COLS[c]
            y0, y1 = GRID_ROWS[r]
            cell = sheet.crop((x0, y0, x1, y1))
            cleaned = clean_cell(cell)
            canvas = place_on_canvas(cleaned)
            out_path = os.path.join(OUT_DIR, f"{pet_id}.png")
            canvas.save(out_path)
            anchors = measure_anchors(canvas)
            print(f"  ✓ {pet_id:10s}.png -> top_y={anchors['top_y']:3d}, eyes=({anchors['eyes_x']}, {anchors['eyes_y']}), feet_y={anchors['feet_y']:3d}")
            preview.paste(canvas, (c * CANVAS_SIZE, r * CANVAS_SIZE), canvas)

    preview_path = "/Users/jorgeesteban/.gemini/antigravity/brain/7d78afa8-79bf-47f8-b559-3c6a482012bf/scratch/sprites_preview.png"
    os.makedirs(os.path.dirname(preview_path), exist_ok=True)
    preview.save(preview_path)
    print(f"Saved QA preview to {preview_path}")


if __name__ == "__main__":
    main()
