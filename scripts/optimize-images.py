import os
import json
import shutil
from PIL import Image

ROOT = r"d:\claude projects\casurina-futuristic-demo\casurina"
PUB_IMG = os.path.join(ROOT, "public", "img")
CUT_DIR = os.path.join(PUB_IMG, "cut")
SHAPE_DIR = os.path.join(PUB_IMG, "shape")

# 1. Copy & optimize user's exact lingerie.png cursor (preserve transparency, 128x128 retina for 32-42px display)
cursor_src = os.path.join(ROOT, "lingerie.png")
cursor_dst = os.path.join(PUB_IMG, "lingerie-cursor.png")
if os.path.exists(cursor_src):
    im = Image.open(cursor_src).convert("RGBA")
    im = im.resize((128, 128), Image.Resampling.LANCZOS)
    im.save(cursor_dst, "PNG", optimize=True)
    print(f"Cursor copied & resized: {os.path.getsize(cursor_src)//1024}KB -> {os.path.getsize(cursor_dst)//1024}KB")

# Keep these exact filenames untouched as PNG
KEEP_PNG = {
    "Casurina-Logo.png",
    "guaranteed-safe-checkout-filled.png",
    "lingerie-cursor.png",
}

def resize_max_width(im, max_w):
    if im.width > max_w:
        new_h = int(round(im.height * (max_w / im.width)))
        return im.resize((max_w, new_h), Image.Resampling.LANCZOS)
    return im

# Track rename map old_basename -> new_basename
rename_map = {}
before_bytes = 0
after_bytes = 0

# 2. Optimize public/img/*.png, *.jpg, *.jpeg -> crisp WebP (max 960px for portraits, 1400px for wide banners)
for fname in sorted(os.listdir(PUB_IMG)):
    fpath = os.path.join(PUB_IMG, fname)
    if not os.path.isfile(fpath):
        continue
    if fname in KEEP_PNG:
        sz = os.path.getsize(fpath)
        before_bytes += sz
        after_bytes += sz
        continue
    ext = os.path.splitext(fname)[1].lower()
    if ext not in (".png", ".jpg", ".jpeg"):
        continue

    orig_sz = os.path.getsize(fpath)
    before_bytes += orig_sz
    im = Image.open(fpath)
    is_wide = im.width > im.height * 1.4
    max_w = 1400 if is_wide else 900
    has_alpha = False
    if im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info):
        rgba = im.convert("RGBA")
        # Check if alpha channel actually has transparent pixels
        extrema = rgba.getchannel("A").getextrema()
        has_alpha = extrema[0] < 250
        im = rgba if has_alpha else rgba.convert("RGB")
    else:
        im = im.convert("RGB")

    im = resize_max_width(im, max_w)
    new_name = os.path.splitext(fname)[0] + ".webp"
    new_path = os.path.join(PUB_IMG, new_name)
    im.save(new_path, "WEBP", quality=82, method=4)
    new_sz = os.path.getsize(new_path)
    after_bytes += new_sz
    rename_map[fname] = new_name
    if new_path != fpath:
        os.remove(fpath)

print(f"Main public/img: {before_bytes/1048576:.2f} MB -> {after_bytes/1048576:.2f} MB ({len(rename_map)} converted to WebP)")

# 3. Optimize public/img/cut/*.png -> RGBA WebP (max 820px wide, preserve razor-sharp transparency)
cut_before = 0
cut_after = 0
cut_renamed = {}
for fname in sorted(os.listdir(CUT_DIR)):
    fpath = os.path.join(CUT_DIR, fname)
    if not os.path.isfile(fpath):
        continue
    ext = os.path.splitext(fname)[1].lower()
    if ext not in (".png", ".jpg", ".jpeg"):
        continue
    cut_before += os.path.getsize(fpath)
    im = Image.open(fpath).convert("RGBA")
    im = resize_max_width(im, 820)
    new_name = os.path.splitext(fname)[0] + ".webp"
    new_path = os.path.join(CUT_DIR, new_name)
    im.save(new_path, "WEBP", quality=82, method=4)
    cut_after += os.path.getsize(new_path)
    cut_renamed[os.path.splitext(fname)[0]] = new_name
    if new_path != fpath:
        os.remove(fpath)

print(f"Cutouts public/img/cut: {cut_before/1048576:.2f} MB -> {cut_after/1048576:.2f} MB ({len(cut_renamed)} converted to WebP)")

# 4. Optimize shape/*.png -> shape/*.webp
shape_before = 0
shape_after = 0
for fname in sorted(os.listdir(SHAPE_DIR)):
    fpath = os.path.join(SHAPE_DIR, fname)
    if not fname.lower().endswith(".png"):
        continue
    shape_before += os.path.getsize(fpath)
    im = Image.open(fpath).convert("RGB")
    new_name = os.path.splitext(fname)[0] + ".webp"
    new_path = os.path.join(SHAPE_DIR, new_name)
    im.save(new_path, "WEBP", quality=86, method=4)
    shape_after += os.path.getsize(new_path)
    os.remove(fpath)

print(f"Shape crops: {shape_before/1024:.1f} KB -> {shape_after/1024:.1f} KB")

# 5. Update src/products.json to reference optimized .webp filenames
p_path = os.path.join(ROOT, "src", "products.json")
products = json.load(open(p_path, "r", encoding="utf-8"))
for p in products:
    if p.get("img") and p["img"].startswith("local:"):
        base = p["img"][6:]
        if base in rename_map:
            p["img"] = "local:" + rename_map[base]
    p["gallery"] = [
        ("local:" + rename_map[g[6:]]) if g.startswith("local:") and g[6:] in rename_map else g
        for g in p.get("gallery", [])
    ]
json.dump(products, open(p_path, "w", encoding="utf-8"), indent=2, ensure_ascii=False)
print("Updated src/products.json")

# 6. Update src/cutouts.json to match base keys (cutUrl() resolves to cut/<base>.webp)
c_path = os.path.join(ROOT, "src", "cutouts.json")
cuts = json.load(open(c_path, "r", encoding="utf-8"))
updated_cuts = [rename_map.get(c, c) for c in cuts]
json.dump(updated_cuts, open(c_path, "w", encoding="utf-8"))
print("Updated src/cutouts.json:", len(updated_cuts))

# 7. Save rename map summary for our report
summary = {
    "mainBeforeMB": round(before_bytes / 1048576, 2),
    "mainAfterMB": round(after_bytes / 1048576, 2),
    "cutBeforeMB": round(cut_before / 1048576, 2),
    "cutAfterMB": round(cut_after / 1048576, 2),
    "totalBeforeMB": round((before_bytes + cut_before + shape_before) / 1048576, 2),
    "totalAfterMB": round((after_bytes + cut_after + shape_after) / 1048576, 2),
    "filesConverted": len(rename_map) + len(cut_renamed),
}
json.dump(summary, open(os.path.join(ROOT, "scripts", "image-opt-report.json"), "w", encoding="utf-8"), indent=2)
print("TOTAL:", summary)
