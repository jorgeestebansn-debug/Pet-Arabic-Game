import os
from PIL import Image

SRC = "/Users/jorgeesteban/.gemini/antigravity/brain/7d78afa8-79bf-47f8-b559-3c6a482012bf/.user_uploaded/media_1796306135597_89f1bd35.jpg"
OUT_DIR = "public/assets/rooms"

NAMES = [
    ["room_home.png", "room_clothes.png", "room_cafe.png"],
    ["room_clinic.png", "room_market.png", "room_bedroom.png"],
    ["room_kitchen.png", "room_stars.png", "room_library.png"],
]


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    im = Image.open(SRC).convert("RGBA")
    w, h = im.size
    cell_w = w / 3.0
    cell_h = h / 3.0
    margin = 8

    for r in range(3):
        for c in range(3):
            left = int(round(c * cell_w)) + margin
            top = int(round(r * cell_h)) + margin
            right = int(round((c + 1) * cell_w)) - margin
            bottom = int(round((r + 1) * cell_h)) - margin
            crop = im.crop((left, top, right, bottom))
            out_path = os.path.join(OUT_DIR, NAMES[r][c])
            crop.save(out_path, "PNG")
            print(f"Saved {out_path} ({crop.size[0]}x{crop.size[1]})")


if __name__ == "__main__":
    main()
