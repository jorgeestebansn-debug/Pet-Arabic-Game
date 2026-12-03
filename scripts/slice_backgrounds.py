import os
from PIL import Image

FLAT_SHEET = "/Users/jorgeesteban/.gemini/antigravity/brain/7d78afa8-79bf-47f8-b559-3c6a482012bf/.user_uploaded/media_1796308747587_803d5ce1.jpg"
OUT_DIR = "public/assets/backgrounds"

NAMES_6x3 = [
    ["bg_cozy_wood.png", "bg_pink_boutique.png", "bg_cafe_warm.png"],
    ["bg_blue_tiles.png", "bg_green_awning.png", "bg_nautical.png"],
    ["bg_space.png", "bg_tatami.png", "bg_green_rug.png"],
    ["bg_gamer.png", "bg_gym.png", "bg_cabin.png"],
    ["bg_white_brick.png", "bg_blue_stars.png", "bg_pastel_rug.png"],
    ["bg_kitchen_tiles.png", "bg_explorer.png", "bg_dark_loft.png"],
]


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    im = Image.open(FLAT_SHEET).convert("RGBA")
    w, h = im.size
    cw = w / 3.0
    ch = h / 6.0
    margin = 8
    for r in range(6):
        for c in range(3):
            left = int(round(c * cw)) + margin
            top = int(round(r * ch)) + margin
            right = int(round((c + 1) * cw)) - margin
            bottom = int(round((r + 1) * ch)) - margin
            crop = im.crop((left, top, right, bottom))
            out_path = os.path.join(OUT_DIR, NAMES_6x3[r][c])
            crop.save(out_path, "PNG")
            print(f"Saved {out_path} ({crop.size[0]}x{crop.size[1]})")


if __name__ == "__main__":
    main()
