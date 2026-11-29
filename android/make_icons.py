#!/usr/bin/env python3
"""Generate Android launcher icons from the PWA icon-512.png.

Only needs Pillow at authoring time. The generated PNGs are committed, so the
APK build itself has no Python imaging dependency.

SPDX-License-Identifier: MIT
"""
import os
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, "icon-512.png")
DENSITIES = {
    "mipmap-mdpi": 1.0,
    "mipmap-hdpi": 1.5,
    "mipmap-xhdpi": 2.0,
    "mipmap-xxhdpi": 3.0,
    "mipmap-xxxhdpi": 4.0,
}
BG = (245, 246, 248, 255)  # #f5f6f8, matches theme_color


def scale(im, px):
    return im.resize((px, px), Image.LANCZOS)


def main():
    src = Image.open(SRC).convert("RGBA")
    for folder, ratio in DENSITIES.items():
        out = os.path.join(HERE, "res", folder)
        os.makedirs(out, exist_ok=True)

        # Legacy square launcher icon (transparent rounded corners).
        side = int(round(48 * ratio))
        scale(src, side).save(os.path.join(out, "ic_launcher.png"))

        # roundIcon: circular clip over a filled background.
        round_bg = Image.new("RGBA", (side, side), BG)
        round_bg.alpha_composite(scale(src, side))
        mask = Image.new("L", (side * 4, side * 4), 0)
        ImageDraw.Draw(mask).ellipse((0, 0, side * 4 - 1, side * 4 - 1), fill=255)
        round_bg.putalpha(mask.resize((side, side), Image.LANCZOS))
        round_bg.save(os.path.join(out, "ic_launcher_round.png"))

        # Adaptive icon foreground: 108dp canvas, artwork kept inside the
        # 66dp safe zone (~61%) so OEM masks never crop the viewfinder frame.
        fg_size = int(round(108 * ratio))
        fg = Image.new("RGBA", (fg_size, fg_size), (0, 0, 0, 0))
        art = int(round(fg_size * 0.62))
        scaled = scale(src, art)
        fg.alpha_composite(scaled, ((fg_size - art) // 2, (fg_size - art) // 2))
        fg.save(os.path.join(out, "ic_launcher_fg.png"))
        print(folder, side, round_bg.size, fg_size)

    ad = os.path.join(HERE, "res", "mipmap-anydpi-v26")
    os.makedirs(ad, exist_ok=True)
    xml = ('<?xml version="1.0" encoding="utf-8"?>\n'
           '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
           '    <background android:drawable="@color/ic_bg" />\n'
           '    <foreground android:drawable="@mipmap/ic_launcher_fg" />\n'
           '</adaptive-icon>\n')
    for name in ("ic_launcher.xml", "ic_launcher_round.xml"):
        with open(os.path.join(ad, name), "w", encoding="utf-8") as f:
            f.write(xml)
    print("adaptive icons written")


if __name__ == "__main__":
    main()
