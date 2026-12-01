"""The grass of the village, made small enough to go with the page: City's own ground pictures (city_editor,
src/assets/textures/terrain_v1 — made with an image generator; the prompts are in its generation.json, so nothing in
them is anybody else's), three of its grasses, each a square that tiles, of TILE metres a side:

  src/assets/textures/grass_web/meadow.avif   everyday short grass: most of it
  src/assets/textures/grass_web/lush.avif     thicker and greener, where it is damp
  src/assets/textures/grass_web/dry.avif      straw-coloured, on what is exposed
  src/assets/textures/grass_web/forest.avif   moss, earth and old leaves, under the woods

and grass.json: { tile, size, mean: { name: [r, g, b] } } — each picture's mean colour, linear (0…1), so that the
shader (grass.js) can lay them on the village's own green as how much lighter, darker, yellower each place is than
the meadow on the whole — and not paint over the colours the village is drawn in.

AVIF for its size: these are colours only (no normals for JPEG's squares to show up in).
Needs Pillow 11.3 or later.   python tools/grass-web.py [size] [from]   (size: pixels a side, 1024)
"""
import json
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT.parent / 'city_editor/src/assets/textures/terrain_v1'
OUT = ROOT / 'src/assets/textures/grass_web'
SIZE = int(sys.argv[1]) if len(sys.argv) > 1 else 1024
TILE = 8
NAMES = {'meadow': 'grass_meadow_basecolor.png', 'lush': 'grass_lush_basecolor.png', 'dry': 'grass_dry_basecolor.png', 'forest': 'forest_floor_basecolor.png', 'soil': 'soil_loam_basecolor.png'}


def linear(v):
    v /= 255
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    means = {}
    for name, file in NAMES.items():
        picture = Image.open(SRC / file).convert('RGB').resize((SIZE, SIZE), Image.LANCZOS)
        picture.save(OUT / f'{name}.avif', quality=72, subsampling='4:2:0', speed=3)
        small = picture.resize((128, 128), Image.BOX)
        lut = [linear(v) for v in range(256)]
        px = list(small.get_flattened_data() if hasattr(small, "get_flattened_data") else small.getdata())
        means[name] = [round(sum(lut[p[c]] for p in px) / len(px), 5) for c in range(3)]
        print(name, (OUT / f'{name}.avif').stat().st_size // 1024, 'KB', means[name])
    (OUT / 'grass.json').write_text(json.dumps({'tile': TILE, 'size': SIZE, 'mean': means}, indent=2) + '\n')


if __name__ == '__main__':
    main()
