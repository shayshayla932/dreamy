# Turns the drawings from icon.js into every App icon file. python3 scripts/crayon-art/icon.py <folder that holds out/>
import os, sys
from PIL import Image, ImageDraw
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
src = sys.argv[1] + "/out/"
full = Image.open(src + "icon.png").convert("RGB")
bg, fg = Image.open(src + "icon_bg.png").convert("RGB"), Image.open(src + "icon_fg.png").convert("RGBA")
fit = lambda im, s: im.resize((s, s), Image.LANCZOS)
def save(im, path): im.save(os.path.join(root, path), optimize=True)
def shaped(size, radius, pad=0):
    s = size - 2 * pad
    m = Image.new("L", (s * 4, s * 4))
    ImageDraw.Draw(m).rounded_rectangle([0, 0, s * 4 - 1, s * 4 - 1], s * 4 * radius, fill=255)
    out = Image.new("RGBA", (size, size))
    out.paste(fit(full, s), (pad, pad), m.resize((s, s), Image.LANCZOS))
    return out
save(full, "docs/store/icon-1024.png"); save(fit(full, 512), "docs/store/icon-512.png")
save(fit(full, 512), "assets/icon-512.png"); save(fit(full, 192), "assets/icon-192.png")
for n, k in (("mdpi", 1), ("hdpi", 1.5), ("xhdpi", 2), ("xxhdpi", 3), ("xxxhdpi", 4)):
    d = f"android/app/src/main/res/mipmap-{n}/"
    save(shaped(int(48 * k), 0.24, int(2 * k)), d + "ic_launcher.png"); save(shaped(int(48 * k), 0.5, int(2 * k)), d + "ic_launcher_round.png")
    save(fit(fg, int(108 * k)), d + "ic_launcher_foreground.png"); save(fit(bg, int(108 * k)), d + "ic_launcher_background.png")
mac = {}
for s in (16, 32, 128, 256, 512):
    for k in (1, 2):
        px = s * k
        mac[px] = shaped(px, 0.225, round(px * 0.09))
        save(mac[px], f"assets/AppIcon.iconset/icon_{s}x{s}{'@2x' if k == 2 else ''}.png")
mac[1024].save(os.path.join(root, "assets/AppIcon.icns"), append_images=[mac[k] for k in (16, 32, 64, 128, 256, 512) if k in mac])
