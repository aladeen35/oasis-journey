# Gathers the reviewed encyclopedia entries and lore into src/book/heritage.json and the photos into public/assets/book/.
# Usage: python3 tools/build-book.py <folder with entries/, photos/ and lore/>
import json, os, sys, glob
from PIL import Image, ImageOps
src = sys.argv[1]; out = "public/assets/book"; os.makedirs(out, exist_ok=True)
E = []
for f in sorted(glob.glob(src + "/entries/*.json")):
    e = json.load(open(f, encoding="utf-8")); p = e.get("photo")
    if p:
        im = ImageOps.exif_transpose(Image.open(os.path.join(src, "photos", p["file"]))).convert("RGB")
        if p.get("crop"): a, b, c, d = p["crop"]; im = im.crop((int(a * im.width), int(b * im.height), int(c * im.width), int(d * im.height)))
        for w, tag, q in ((1000, "", 74), (360, "-s", 70)):
            t = im.copy(); t.thumbnail((w, w * 1.3)); t.save(f"{out}/{e['id']}{tag}.webp", quality=q, method=6)
        e["photo"] = {k: p[k] for k in ("title", "author", "license", "url", "alt", "focus")}
    if os.path.exists(f"{out}/g-{e['id']}.webp"): e["still"] = 1  # a picture from the game itself (tools/make-stills.mjs)
    E.append({k: v for k, v in e.items() if k not in ("sure", "note")})
L = {k: json.load(open(f"{src}/lore/{k}.json", encoding="utf-8")) if os.path.exists(f"{src}/lore/{k}.json") else [] for k in ("riddles", "proverbs", "rhymes")}
json.dump({"entries": E, **L}, open("src/book/heritage.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(E), "entries", sum(1 for e in E if e["photo"]), "photos", {k: len(v) for k, v in L.items()})
