import os
from PIL import Image

SHEET_1 = "/Users/jorgeesteban/.gemini/antigravity/brain/7d78afa8-79bf-47f8-b559-3c6a482012bf/.user_uploaded/media_1796307838872_e9cd9b6b.jpg"
SHEET_2 = "/Users/jorgeesteban/.gemini/antigravity/brain/7d78afa8-79bf-47f8-b559-3c6a482012bf/.user_uploaded/media_1796307855063_61a2e0c4.jpg"
OUT_DIR = "public/assets/backgrounds"

NAMES_1 = [
    ["bg_cozy_wood.png", "bg_pink_boutique.png", "bg_cafe_warm.png"],
    ["bg_blue_tiles.png", "bg_green_awning.png", "bg_pastel_rug.png"],
    ["bg_kitchen_tiles.png", "bg_blue_stars.png", "bg_green_rug.png"],
]

NAMES_2 = [
    ["bg_white_brick.png", "bg_dark_loft.png", "bg_nautical.png"],
    ["bg_space.png", "bg_tatami.png", "bg_explorer.png"],
    ["bg_gamer.png", "bg_gym.png", "bg_cabin.png"],
]


def slice_sheet(src, names):
    im = Image.open(src).convert("RGBA")
    w, h = im.size
    cw = w / 3.0
    ch = h / 3.0
    margin = 8
    for r in range(3):
        for c in range(3):
            left = int(round(c * cw)) + margin
            top = int(round(r * ch)) + margin
            right = int(round((c + 1) * cw)) - margin
            bottom = int(round((r + 1) * ch)) - margin
            crop = im.crop((left, top, right, bottom))
            out_path = os.path.join(OUT_DIR, names[r][c])
            crop.save(out_path, "PNG")
            print(f"Saved {out_path} ({crop.size[0]}x{crop.size[1]})")


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    slice_sheet(SHEET_1, NAMES_1)
    slice_sheet(SHEET_2, NAMES_2)


if __name__ == "__main__":
    main()
