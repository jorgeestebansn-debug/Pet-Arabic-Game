#!/usr/bin/env python3
"""
Compositor de calibración: viste las 9 mascotas con las mismas fórmulas de ajuste que usa
PetAvatar.jsx (src/data/petAnchors.json + src/data/clothesFit.json) y genera hojas de contacto.
Uso: python3 scripts/preview_fit.py
"""
import json, os, sys
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), "..")
ANCH = json.load(open(os.path.join(ROOT, "src/data/petAnchors.json")))
FITS = json.load(open(os.path.join(ROOT, "src/data/clothesFit.json")))
FITS = {k: v for k, v in FITS.items() if not k.startswith("_")}
OUT = "/Users/jorgeesteban/.gemini/antigravity/brain/7d78afa8-79bf-47f8-b559-3c6a482012bf/scratch"

PETS = ["fox", "rabbit", "cat", "panda", "deer", "bluebird", "squirrel", "penguin", "raccoon"]

SLOT_ORDER = ["legs", "feet", "torso", "neck", "eyes", "head", "extra"]  # sobre la mascota (back va detrás)


def place(item_id, pet):
    fit = FITS[item_id]
    a = ANCH[pet]
    ref = a[fit["ref"]]
    spr = Image.open(os.path.join(ROOT, "public/assets/clothes", item_id + ".png")).convert("RGBA")
    w0, h0 = spr.size
    head_mod = fit["ref"] == "head"
    scale_mul = ref.get("scale", 1.0) if head_mod else 1.0
    w = fit.get("w", 1.0) * ref["w"] * scale_mul
    sx = w / w0
    if "h" in fit and "h" in ref:
        sy = fit["h"] * ref["h"] / h0
    else:
        sy = sx
    cx = ref["cx"] + fit.get("dx", 0) * ref["w"]
    y = ref["top"] if (head_mod and fit.get("at") == "top") else ref["y"]
    y += fit.get("dy", 0)
    if head_mod:
        y += ref.get("lift", 0)
    nw, nh = max(1, round(w0 * sx)), max(1, round(h0 * sy))
    img = spr.resize((nw, nh), Image.NEAREST)
    anchor = fit.get("anchor", "center")
    left = cx - nw / 2
    if anchor == "bottom":
        top = y - nh
    elif anchor == "top":
        top = y
    else:
        top = y - nh / 2
    tilt = ref.get("tilt", 0) if head_mod else 0
    if tilt:
        img = img.rotate(-tilt, resample=Image.NEAREST, expand=True)
        left -= (img.size[0] - nw) / 2
        top -= (img.size[1] - nh) / 2
    return img, round(left), round(top)


def dress(pet, items, scale=2, bg=(60, 130, 120, 255)):
    base = Image.open(os.path.join(ROOT, "public/assets/pets", pet + ".png")).convert("RGBA")
    canvas = Image.new("RGBA", (128, 128), bg)
    behind = [i for i in items if FITS[i]["slot"] == "back"]
    front = [i for i in items if FITS[i]["slot"] != "back"]
    for it in behind:
        img, l, t = place(it, pet)
        canvas.alpha_composite(img, (max(l, -img.size[0]), max(t, -img.size[1])) if False else (0, 0)) if False else None
        tmp = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
        tmp.paste(img, (l, t), img)
        canvas.alpha_composite(tmp)
    canvas.alpha_composite(base)
    for slot in SLOT_ORDER:
        for it in front:
            if FITS[it]["slot"] == slot:
                img, l, t = place(it, pet)
                tmp = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
                tmp.paste(img, (l, t), img)
                canvas.alpha_composite(tmp)
    return canvas.resize((128 * scale, 128 * scale), Image.NEAREST)


OUTFITS = [
    ["cap_red", "glasses_round", "scarf_yellow", "hoodie_red", "shorts_blue", "shoes_blue"],
    ["hood_cat", "sweater_pink", "skirt_dark", "shoes_red", "bag_brown", "wings_angel"],
    ["hat_wizard", "scarf_blue", "overalls_denim", "backpack_green", "clip_star"],
    ["tarboush", "sunglasses", "vest_baladi", "shorts_brown"],
    ["hat_santa", "scarf_red", "sweater_green", "headphones_blue"],
    ["hood_frog", "hoodie_blue", "beanie_blue"],
    ["headband_antlers", "scarf_pink", "hat_sun", "crown"],
]


def main():
    scale = 2
    cell = 128 * scale
    for part, group in enumerate([PETS[:5], PETS[5:]]):
        sheet = Image.new("RGBA", (cell * len(OUTFITS), cell * len(group)), (0, 0, 0, 255))
        for r, pet in enumerate(group):
            for c, outfit in enumerate(OUTFITS):
                try:
                    im = dress(pet, outfit, scale)
                except Exception as e:
                    print("ERR", pet, outfit, e)
                    continue
                sheet.paste(im, (c * cell, r * cell))
        sheet.save(os.path.join(OUT, f"fit_{part}.png"))
    print("ok")


if __name__ == "__main__":
    main()
