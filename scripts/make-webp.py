"""Makes smaller WebP copies of the site images for faster pages.

For every public/images/<name>.jpg it writes <name>-480.webp and <name>-800.webp
(480 and 800 pixels wide). The originals stay, because the database stores the
.jpg paths and older browsers can still use them. Projects.jsx picks the WebP
copies with srcset (src/utils/images.js).

Run from the project folder: python3 scripts/make-webp.py  (needs Pillow)
"""
from pathlib import Path

from PIL import Image

WIDTHS = (480, 800)
QUALITY = 72

for jpg in sorted(Path("public/images").glob("*.jpg")):
    with Image.open(jpg) as image:
        image = image.convert("RGB")
        for width in WIDTHS:
            height = round(image.height * width / image.width)
            target = jpg.with_name(f"{jpg.stem}-{width}.webp")
            image.resize((width, height), Image.LANCZOS).save(target, "WEBP", quality=QUALITY, method=6)
            print(f"{target}: {target.stat().st_size // 1024} KB")
