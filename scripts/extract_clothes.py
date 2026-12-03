#!/usr/bin/env python3
"""
Extrae los 30 artículos pixel art de ropa y accesorios desde la lámina 5x6
a PNGs transparentes individuales en /public/assets/clothes/, orientados hacia
la derecha (vista 3/4) para coincidir con la pose de las 9 mascotas.
"""

from collections import deque
import math
import os
from PIL import Image, ImageOps

SRC_IMG = "/Users/jorgeesteban/.gemini/antigravity/brain/7d78afa8-79bf-47f8-b559-3c6a482012bf/.user_uploaded/media_1796292699126_1f1307f8.jpg"
OUT_DIR = os.path.join(os.path.dirname(__file__), "..", "public", "assets", "clothes")

COLS = [(29, 197), (217, 384), (404, 571), (591, 757), (779, 946)]
ROWS = [(131, 262), (280, 410), (429, 561), (577, 710), (729, 839), (857, 970)]

# (id, mirror_for_right_facing_pet)
ITEMS_GRID = [
    [
        ("cap_red", True),        # Visera a la derecha
        ("beanie_blue", False),
        ("hood_duck", False),
        ("hood_frog", False),
        ("hood_cat", False),
    ],
    [
        ("hat_sun", True),
        ("hat_wizard", False),
        ("hat_santa", False),
        ("headband_antlers", False),
        ("headphones_blue", True),  # Auricular grande en primer plano izquierdo
    ],
    [
        ("scarf_red", True),
        ("scarf_blue", True),
        ("scarf_green", True),
        ("scarf_pink", True),
        ("scarf_yellow", True),
    ],
    [
        ("hoodie_red", True),
        ("hoodie_blue", True),
        ("sweater_green", True),
        ("sweater_pink", True),
        ("overalls_denim", True),
    ],
    [
        ("shorts_blue", True),
        ("skirt_dark", False),
        ("shorts_brown", True),
        ("shoes_red", True),      # Puntas mirando a la derecha como los pies
        ("shoes_blue", True),
    ],
    [
        ("glasses_round", True),  # Patilla hacia la oreja izquierda
        ("bag_brown", True),
        ("clip_star", False),
        ("backpack_green", False),  # En la espalda (lado izquierdo de la mascota)
        ("wings_angel", False),
    ],
]

# El fondo de cada tarjeta es crema (#f7eedc ~ (247, 238, 220)) con sombra suave (#e4d5be ~ (228, 213, 190))
# y esquinas exteriores negras (#0b0806).
# Todos los ítems tienen un contorno pixelado negro/marrón muy oscuro (R,G,B < 55) que encierra el dibujo.

def is_card_bg_or_shadow(rgb):
    """Crema de la tarjeta (~250,235,212) y su sombra suave (~235,216,202).
    Los detalles blancos de las prendas (patitas, pez, corazón, pompones, rayas) tienen
    B >= 222 o tono rosado/azulado (G-B < 12), por eso NO coinciden con este criterio."""
    r, g, b = rgb[:3]
    return r >= 205 and (r - b) >= 29 and (g - b) >= 12 and b >= 170


def is_strict_cream(rgb):
    r, g, b = rgb[:3]
    return r >= 238 and 198 <= b <= 222 and (g - b) >= 16 and (r - b) >= 30


HOLE_ITEMS = {'glasses_round': (60, 0.6), 'bag_brown': (30, 0.99), 'backpack_green': (30, 0.99), 'clip_star': (30, 0.99)}


PET_PIXEL_SCALE = 0.40  # Reduce las prendas a la misma "densidad de píxel" que las mascotas (lienzo 128x128)


def downscale_to_pet_pixels(img):
    w, h = img.size
    nw, nh = max(8, round(w * PET_PIXEL_SCALE)), max(8, round(h * PET_PIXEL_SCALE))
    pm = img.convert('RGBa').resize((nw, nh), Image.BOX).convert('RGBA')
    px = pm.load()
    for y in range(nh):
        for x in range(nw):
            r, g, b, a = px[x, y]
            px[x, y] = (r, g, b, 255) if a >= 120 else (0, 0, 0, 0)
    return pm


def extract_item(cell_img, mirror=False, hole_cfg=None):
    # Recortar 10px del borde exterior para evitar las esquinas negras del marco de la tarjeta
    w, h = cell_img.size
    inner = cell_img.crop((10, 8, w - 10, h - 8)).convert("RGBA")
    iw, ih = inner.size
    px = inner.load()

    removed = [[False] * ih for _ in range(iw)]
    q = deque()

    # 1. Flood-fill desde los 4 bordes (todo el fondo crema y la sombra bajo el ítem)
    for x in range(iw):
        for y in (0, ih - 1):
            if is_card_bg_or_shadow(px[x, y]):
                removed[x][y] = True
                q.append((x, y))
    for y in range(ih):
        for x in (0, iw - 1):
            if not removed[x][y] and is_card_bg_or_shadow(px[x, y]):
                removed[x][y] = True
                q.append((x, y))

    while q:
        cx, cy = q.popleft()
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < iw and 0 <= ny < ih and not removed[nx][ny]:
                if is_card_bg_or_shadow(px[nx, ny]):
                    removed[nx][ny] = True
                    q.append((nx, ny))

    # 2. Eliminar huecos interiores grandes de crema pura (aros de gafas, asa del bolso/mochila, argolla del clip).
    #    Solo se eliminan los componentes comparables al mayor (los detalles pequeños como patitas se conservan).
    if hole_cfg is not None:
        hole_min, hole_ratio = hole_cfg
        visited = [[False] * ih for _ in range(iw)]
        comps = []
        for x in range(iw):
            for y in range(ih):
                if not removed[x][y] and not visited[x][y] and is_strict_cream(px[x, y]):
                    comp = []
                    cq = deque([(x, y)])
                    visited[x][y] = True
                    while cq:
                        ux, uy = cq.popleft()
                        comp.append((ux, uy))
                        for nx, ny in ((ux - 1, uy), (ux + 1, uy), (ux, uy - 1), (ux, uy + 1)):
                            if 0 <= nx < iw and 0 <= ny < ih and not removed[nx][ny] and not visited[nx][ny]:
                                if is_strict_cream(px[nx, ny]):
                                    visited[nx][ny] = True
                                    cq.append((nx, ny))
                    comps.append(comp)
        if comps:
            biggest = max(len(c) for c in comps)
            for comp in comps:
                if len(comp) >= max(hole_min, int(biggest * hole_ratio)):
                    for ux, uy in comp:
                        removed[ux][uy] = True

    # 3. Limpieza de 1px de halo beige pegado al área transparente
    fringe = []
    for x in range(iw):
        for y in range(ih):
            if not removed[x][y]:
                r, g, b, _ = px[x, y]
                if r >= 200 and (r - b) >= 26 and (g - b) >= 11:
                    adj_trans = any(
                        not (0 <= nx < iw and 0 <= ny < ih) or removed[nx][ny]
                        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))
                    )
                    if adj_trans:
                        fringe.append((x, y))
    for x, y in fringe:
        removed[x][y] = True

    out = Image.new("RGBA", (iw, ih), (0, 0, 0, 0))
    out_px = out.load()
    pts = []
    for x in range(iw):
        for y in range(ih):
            if not removed[x][y]:
                out_px[x, y] = px[x, y]
                pts.append((x, y))

    minx = min(p[0] for p in pts)
    maxx = max(p[0] for p in pts)
    miny = min(p[1] for p in pts)
    maxy = max(p[1] for p in pts)

    trimmed = out.crop((minx, miny, maxx + 1, maxy + 1))
    if mirror:
        trimmed = ImageOps.mirror(trimmed)
    return downscale_to_pet_pixels(trimmed)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    sheet = Image.open(SRC_IMG).convert("RGBA")

    preview = Image.new("RGBA", (160 * 5, 130 * 6), (42, 130, 120, 255))

    for r in range(6):
        for c in range(5):
            item_id, mirror = ITEMS_GRID[r][c]
            x0, x1 = COLS[c]
            y0, y1 = ROWS[r]
            cell = sheet.crop((x0, y0, x1, y1))
            sprite = extract_item(cell, mirror=mirror, hole_cfg=HOLE_ITEMS.get(item_id))
            out_path = os.path.join(OUT_DIR, f"{item_id}.png")
            sprite.save(out_path)
            sw, sh = sprite.size
            print(f"  ✓ {item_id:18s} -> {sw:3d}x{sh:3d} (mirror={mirror})")
            px_x = c * 160 + (160 - sw) // 2
            px_y = r * 130 + (130 - sh) // 2
            preview.paste(sprite, (px_x, px_y), sprite)

    qa_path = "/Users/jorgeesteban/.gemini/antigravity/brain/7d78afa8-79bf-47f8-b559-3c6a482012bf/scratch/clothes_preview.png"
    preview.save(qa_path)
    print("Saved QA preview:", qa_path)


if __name__ == "__main__":
    main()
