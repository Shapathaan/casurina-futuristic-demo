import os
import re
import shutil
import zipfile

ROOT = r"d:\claude projects\casurina-futuristic-demo\casurina"
DIST = os.path.join(ROOT, "dist")
THEME = os.path.join(ROOT, "wordpress-theme", "casurina-futuristic")
APP_DST = os.path.join(THEME, "assets", "app")
IMG_DST = os.path.join(THEME, "assets", "images")
ZIP_OUT = os.path.join(ROOT, "CASURINA-FUTURISTIC-THEME.zip")

# 1. Copy compiled Vite dist/ -> assets/app/
if os.path.exists(APP_DST):
    shutil.rmtree(APP_DST)
shutil.copytree(DIST, APP_DST)

# 2. Copy core brand images -> assets/images/
os.makedirs(IMG_DST, exist_ok=True)
for fname in ["Casurina-Logo.png", "guaranteed-safe-checkout-filled.png", "lingerie-cursor.png"]:
    shutil.copy2(os.path.join(ROOT, "public", "img", fname), os.path.join(IMG_DST, fname))

# 3. Structural PHP validation (NOTE: php -l CLI is not installed locally)
php_files = [f for f in sorted(os.listdir(THEME)) if f.endswith(".php")]
for pf in php_files:
    txt = open(os.path.join(THEME, pf), "r", encoding="utf-8").read()
    blocks = re.findall(r"<\?php([\s\S]*?)(?:\?>|$)", txt)
    code = "\n".join(blocks)
    # Single-pass strip: comments (/*...*/ or //...) OR string literals so https:// isn't treated as a comment
    code_clean = re.sub(
        r"'(?:\\.|[^'\\])*'|\"(?:\\.|[^\"\\])*\"|/\*[\s\S]*?\*/|//[^\n]*",
        "",
        code,
    )
    bd = code_clean.count("{") - code_clean.count("}")
    pd = code_clean.count("(") - code_clean.count(")")
    has_abs = "ABSPATH" in txt
    print(f"PHP check {pf:22s}: blocks={len(blocks)} braceDiff={bd} parenDiff={pd} abspath={has_abs}")
    assert bd == 0 and pd == 0, f"Syntax imbalance in {pf}"
    assert has_abs, f"Missing ABSPATH guard in {pf}"

# 4. Validate WordPress theme headers in style.css
hdr = open(os.path.join(THEME, "style.css"), "r", encoding="utf-8").read()
for field in ["Theme Name:", "Description:", "Version:", "Text Domain:", "Requires PHP:"]:
    assert field in hdr, f"Missing header {field}"
print("WordPress style.css headers OK")

# 5. Validate Safari backdrop-filter ordering in woocommerce.css
wccss = open(os.path.join(THEME, "assets", "css", "woocommerce.css"), "r", encoding="utf-8").read()
wk_idx = wccss.index("-webkit-backdrop-filter:")
bf_idx = wccss.index("\n  backdrop-filter:")
assert wk_idx < bf_idx, "Safari prefix check failed in woocommerce.css"
print("woocommerce.css Safari backdrop-filter OK")

# 6. Validate all local product, cutout, and special asset references exist in dist/img/
import json
products = json.load(open(os.path.join(ROOT, "src", "products.json"), "r", encoding="utf-8"))
missing = []
for p in products:
    for g in p.get("gallery", []):
        rel = g[6:] if g.startswith("local:") else g
        if not os.path.exists(os.path.join(DIST, "img", rel)):
            missing.append(rel)
for extra in [
    "Casurina-Logo.png",
    "guaranteed-safe-checkout-filled.png",
    "lingerie-cursor.png",
    "The-Panty-Club-Editorial-Banner.webp",
    "Shape-Up-Shapewear-Collection.webp",
    "shape/belly.webp", "shape/waist.webp", "shape/rear.webp", "shape/thigh.webp", "shape/hips.webp",
]:
    if not os.path.exists(os.path.join(DIST, "img", extra)):
        missing.append(extra)
print("dist/img missing assets:", missing)
assert not missing, f"Missing assets in dist/img: {missing}"

# 7. Package installable WordPress theme ZIP with top-level casurina-futuristic/ directory
if os.path.exists(ZIP_OUT):
    os.remove(ZIP_OUT)
file_count = 0
with zipfile.ZipFile(ZIP_OUT, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
    for base, dirs, files in os.walk(THEME):
        for fn in sorted(files):
            full = os.path.join(base, fn)
            rel = os.path.relpath(full, os.path.dirname(THEME)).replace(os.sep, "/")
            zf.write(full, rel)
            file_count += 1

zip_mb = os.path.getsize(ZIP_OUT) / 1048576
print(f"ZIP OK: {ZIP_OUT} ({file_count} files, {zip_mb:.2f} MB)")

# Verify top-level style.css entry inside ZIP
with zipfile.ZipFile(ZIP_OUT, "r") as zf:
    names = zf.namelist()
    assert "casurina-futuristic/style.css" in names, "Missing casurina-futuristic/style.css in ZIP root"
    assert "casurina-futuristic/functions.php" in names, "Missing functions.php in ZIP"
    assert "casurina-futuristic/assets/images/lingerie-cursor.png" in names, "Missing cursor PNG in ZIP"
    print("ZIP root layout verified: casurina-futuristic/style.css present!")
