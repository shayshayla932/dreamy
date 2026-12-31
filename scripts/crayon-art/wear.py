# Crops the drawings from wear.js, saves them as webp and writes their places into assets/puff/puff.js.
# python3 scripts/crayon-art/wear.py <folder that holds out/>
import glob, json, os, re, sys
from PIL import Image
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
boxes = {}
for f in sorted(glob.glob(sys.argv[1] + "/out/*_[bf].png")):
    name, side = os.path.basename(f)[:-4].rsplit("_", 1)
    im = Image.open(f).convert("RGBA")
    k = im.width / 320
    a = im.getchannel("A").point(lambda v: 255 if v > 6 else 0).getbbox()
    x0, y0 = int(a[0] // k), int(a[1] // k)
    x1, y1 = int(-(-a[2] // k)), int(-(-a[3] // k))
    cut = im.crop((int(x0 * k), int(y0 * k), int(x1 * k), int(y1 * k)))
    cut = cut.resize((round((x1 - x0) * 2.5), round((y1 - y0) * 2.5)), Image.LANCZOS)
    cut.save(f"{root}/assets/crayon/w_{name}_{side}.webp", quality=80, method=6, alpha_quality=80)
    boxes.setdefault(name, {})[side] = [x0 - 40, y0 - 40, x1 - x0, y1 - y0]
p = root + "/assets/puff/puff.js"
s = open(p, encoding="utf-8").read()
s = re.sub(r"/\*boxes\*/.*?/\*end\*/", lambda _: "/*boxes*/ " + json.dumps(boxes, separators=(",", ":")) + " /*end*/", s, flags=re.S)
open(p, "w", encoding="utf-8").write(s)
print(sum(os.path.getsize(x) for x in glob.glob(root + "/assets/crayon/w_*")) // 1024, "KB")
