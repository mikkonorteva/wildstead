# Cartoon tree atlases

Four tree materials used by `src/trees.js`: birch, oak, garden/linden and flowering cherry.
Both leaves and bark are simplified. The original photographic atlases remain alongside this directory.

- `birch.webp`, `oak.webp`, `garden.webp`: 512 x 512 RGBA, lossless.
- `sakura.webp`: 1024 x 1024 RGBA, lossless.
- Matching PNGs are editable delivery copies; `sources/` contains the generated artwork.
- `generation.json` records the exact prompts and relative source paths. Artwork was made with built-in image_gen.
- `validation.json` records decoded-WebP equality, alpha coverage and vertical bark seam checks.
- `alpha-review.jpg` compares the cards against dark, light and green backgrounds.

The original mesh UVs are retained. Birch/oak bark occupies the left 200/512; garden bark 150/512.
Four large cards and four small cards fill their existing UV slots. Cherry large cards follow
`PICTURE.sprays` in `src/core/sakura.js`. A small transparent gutter protects each card from its neighbours.

Packing: `python tools/pack-cartoon-trees.py` (Pillow and NumPy).
Alpha is retained from imagegen through premultiplied resizing. Interior RGB is extended through
antialiased and fully transparent edge pixels to remove matte contamination. No alpha is added by that padding.
Bark is opaque and its vertical seam is closed over a narrow band.

Runtime: `src/core/foliage-texture.js` restores the transparent RGB padding after Canvas readback,
which otherwise loses it, and builds alpha-weighted mipmaps while retaining alpha-test coverage.
Materials use `alphaTest: 0.42`, opaque depth writing, and no alpha-to-coverage. The old rounded-clump
blur and large positive colour mip bias are removed: the simplified shapes are already in the atlas.
Existing wind, instancing, shadows and tree geometry are retained.

Check: `node --test test/foliage-texture.test.js`, `npm run build`.
Visual review: `/src/preview/trees-preview.html`, `?dark`, or `?kind=birch&dark` (also oak/garden/cherry).
The original tree-model provenance remains documented in the parent README; generating new textures
does not change the provenance of those meshes.

## Sparse top cards

The four top slots use independent small terminal twigs from `sources/sparse-tips.png`: three leaves for birch/oak/garden, two or three flowers for cherry. Rows in that source are birch, oak, garden and sakura; each row has four variants. These are not downscaled copies of the large cards. `small-cards-review.jpg` and `small-cards-validation.json` verify the change; bark and visible large-card pixels are unchanged.
