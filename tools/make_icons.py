#!/usr/bin/env python3
"""Generate PWA icons into ./icons (needs Pillow). Copyright (c) 2026 Sam Lin - MIT License"""
import pathlib
from PIL import Image, ImageDraw
OUT = pathlib.Path(__file__).resolve().parent.parent / 'icons'
OUT.mkdir(exist_ok=True)

def draw(size, pad):
    s = size * 4
    im = Image.new('RGBA', (s, s), '#1d2a30')
    d = ImageDraw.Draw(im)
    u = s * (1 - 2 * pad) / 100
    o = s * pad
    r = lambda x0, y0, x1, y1, c, rad=0: d.rounded_rectangle((o+x0*u, o+y0*u, o+x1*u, o+y1*u), radius=rad*u, fill=c)
    r(8, 30, 32, 70, '#b8c6cd', 4)      # chuck
    r(32, 38, 88, 62, '#e1efe8', 3)     # workpiece
    r(62, 62, 78, 84, '#b87a00', 2)     # tool
    r(8, 78, 92, 84, '#2f6b55', 2)      # bed
    return im.resize((size, size), Image.LANCZOS)

draw(192, .08).save(OUT / 'icon-192.png')
draw(512, .08).save(OUT / 'icon-512.png')
draw(512, .2).save(OUT / 'icon-maskable-512.png')
