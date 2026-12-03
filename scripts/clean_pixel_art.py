import glob
import os
from collections import deque
from PIL import Image


def binary_alpha_and_defringe(im: Image.Image) -> Image.Image:
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()

    # 1. Binary alpha threshold: alpha < 180 -> 0, >= 180 -> 255
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 180:
                px[x, y] = (0, 0, 0, 0)
            else:
                px[x, y] = (r, g, b, 255)

    # 2. Defringe: remove bright/grayish pixels touching transparent background
    to_clear = []
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            is_bright_neutral = (r > 185 and g > 185 and b > 185 and max(r, g, b) - min(r, g, b) < 35)
            if not is_bright_neutral:
                continue
            touches_transparent = False
            for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                nx, ny = x + dx, y + dy
                if nx < 0 or nx >= w or ny < 0 or ny >= h or px[nx, ny][3] == 0:
                    touches_transparent = True
                    break
            if touches_transparent:
                to_clear.append((x, y))

    for x, y in to_clear:
        px[x, y] = (0, 0, 0, 0)

    return im


def clean_enclosed_gray_holes(im: Image.Image) -> Image.Image:
    """Remove enclosed light-gray background pockets (e.g. between pet legs)."""
    w, h = im.size
    px = im.load()
    visited = set()

    for y in range(h):
        for x in range(w):
            if (x, y) in visited:
                continue
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            # Light neutral gray/white typical of extracted sprite backgrounds
            if not (190 <= r <= 245 and 190 <= g <= 245 and 190 <= b <= 245 and max(r, g, b) - min(r, g, b) <= 18):
                continue

            # Flood fill this neutral region
            q = deque([(x, y)])
            comp = []
            visited.add((x, y))
            touches_edge_or_dark_only = True
            while q:
                cx, cy = q.popleft()
                comp.append((cx, cy))
                for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    nx, ny = cx + dx, cy + dy
                    if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in visited:
                        nr, ng, nb, na = px[nx, ny]
                        if na > 0 and 190 <= nr <= 245 and 190 <= ng <= 245 and 190 <= nb <= 245 and max(nr, ng, nb) - min(nr, ng, nb) <= 18:
                            visited.add((nx, ny))
                            q.append((nx, ny))

            # Only clear small/medium enclosed pockets (between legs/arms), not large white fur bellies
            if 4 <= len(comp) <= 120:
                # Check if it's in the lower half (legs area)
                avg_y = sum(cy for _, cy in comp) / len(comp)
                if avg_y > h * 0.62:
                    for cx, cy in comp:
                        px[cx, cy] = (0, 0, 0, 0)

    return im


def quantize_solid_palette(im: Image.Image, colors: int = 5) -> Image.Image:
    """Reduce clothing colors to 3-5 solid colors with no dithering."""
    w, h = im.size
    alpha = im.getchannel("A")
    rgb = im.convert("RGB")
    quantized = rgb.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGBA")
    qpx = quantized.load()
    apx = alpha.load()
    for y in range(h):
        for x in range(w):
            if apx[x, y] == 0:
                qpx[x, y] = (0, 0, 0, 0)
            else:
                r, g, b, _ = qpx[x, y]
                qpx[x, y] = (r, g, b, 255)
    return quantized


def main():
    pet_files = sorted(glob.glob("public/assets/pets/*.png"))
    for path in pet_files:
        im = Image.open(path)
        im = binary_alpha_and_defringe(im)
        im = clean_enclosed_gray_holes(im)
        im.save(path, "PNG")
    print(f"Cleaned {len(pet_files)} pet PNGs.")

    clothes_files = sorted(glob.glob("public/assets/clothes/*.png"))
    for path in clothes_files:
        im = Image.open(path)
        im = binary_alpha_and_defringe(im)
        im = quantize_solid_palette(im, colors=5)
        im.save(path, "PNG")
    print(f"Cleaned & quantized {len(clothes_files)} clothes PNGs.")


if __name__ == "__main__":
    main()
