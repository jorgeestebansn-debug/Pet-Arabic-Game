import os
from collections import deque
from PIL import Image

SRC = "/Users/jorgeesteban/.gemini/antigravity/brain/7d78afa8-79bf-47f8-b559-3c6a482012bf/.user_uploaded/media_1796337651298_9a1bad7f.jpg"
OUT_DIR = "public/assets/furniture"

ROWS = [
    ["bed_blue_single", "bed_dark_single", "bed_green_single", "bed_blue_double", "bed_cream_double"],
    ["armchair_blue", "armchair_dark", "armchair_cream", "sofa_blue", "sofa_dark", "sofa_cream"],
    ["table_square", "table_round", "table_coffee", "desk_study", "tv_stand", "bookshelf_dark"],
    ["wardrobe_wood", "dresser_3drawer", "nightstand_small", "cabinet_white", "shelf_plant_books", "lamp_floor_cream", "lamp_desk_black", "plant_fiddle"],
    ["rug_blue_rect", "rug_diamond_cream", "rug_blue_round", "rug_green_rect", "art_mountain", "art_star", "clock_modern", "wall_shelf_books"],
]


def is_bg(r, g, b):
    return r > 236 and g > 236 and b > 236


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    im = Image.open(SRC).convert("RGBA")
    w, h = im.size
    px = im.load()

    # Build foreground mask
    visited = [[False] * w for _ in range(h)]
    boxes = []

    for y in range(h):
        for x in range(w):
            if visited[y][x]:
                continue
            r, g, b, _ = px[x, y]
            if is_bg(r, g, b):
                continue
            q = deque([(x, y)])
            visited[y][x] = True
            min_x, min_y, max_x, max_y = x, y, x, y
            count = 0
            while q:
                cx, cy = q.popleft()
                count += 1
                if cx < min_x: min_x = cx
                if cy < min_y: min_y = cy
                if cx > max_x: max_x = cx
                if cy > max_y: max_y = cy
                for dx in (-2, -1, 0, 1, 2):
                    for dy in (-2, -1, 0, 1, 2):
                        nx, ny = cx + dx, cy + dy
                        if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                            nr, ng, nb, _ = px[nx, ny]
                            if not is_bg(nr, ng, nb):
                                visited[ny][nx] = True
                                q.append((nx, ny))
            if count >= 80 and (max_x - min_x) >= 15 and (max_y - min_y) >= 15:
                boxes.append((min_x, min_y, max_x + 1, max_y + 1))

    # Group boxes into 5 rows by center Y
    boxes.sort(key=lambda b: (b[1] + b[3]) / 2)
    row_groups = []
    for b in boxes:
        cy = (b[1] + b[3]) / 2
        if not row_groups or abs(cy - row_groups[-1][0]) > h * 0.1:
            row_groups.append([cy, [b]])
        else:
            row_groups[-1][1].append(b)

    print(f"Detected {len(boxes)} objects in {len(row_groups)} rows.")
    for idx, (_, grp) in enumerate(row_groups):
        grp.sort(key=lambda b: b[0])
        print(f"  Row {idx}: {len(grp)} items (expected {len(ROWS[idx]) if idx < len(ROWS) else '?'})")
        if idx >= len(ROWS) or len(grp) != len(ROWS[idx]):
            continue
        for item_id, (x0, y0, x1, y1) in zip(ROWS[idx], grp):
            crop = im.crop((x0, y0, x1, y1))
            cw, ch = crop.size
            cpx = crop.load()
            # Flood fill exterior white background to transparent
            ext_vis = set()
            fq = deque()
            for bx in range(cw):
                fq.append((bx, 0))
                fq.append((bx, ch - 1))
            for by in range(ch):
                fq.append((0, by))
                fq.append((cw - 1, by))
            while fq:
                fx, fy = fq.popleft()
                if (fx, fy) in ext_vis or not (0 <= fx < cw and 0 <= fy < ch):
                    continue
                fr, fg, fb, _ = cpx[fx, fy]
                if fr > 228 and fg > 228 and fb > 228:
                    ext_vis.add((fx, fy))
                    cpx[fx, fy] = (0, 0, 0, 0)
                    for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                        fq.append((fx + dx, fy + dy))
            out_path = os.path.join(OUT_DIR, f"{item_id}.png")
            crop.save(out_path, "PNG")
    print("Done extracting furniture!")


if __name__ == "__main__":
    main()
