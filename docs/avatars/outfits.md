# Wasteland and survivor wardrobe

Four outfit presets for the shared Kuukan avatar, combining village workwear
and worn survival clothing:

- **Village dweller**: linen shirt, rolled sleeves, olive waistcoat, brown trousers and plain boots.
- **Wasteland**: asymmetric shoulder/chest protection, leather strap, belt pouches.
- **Field jacket**: olive jacket, canvas undershirt, flap pockets, elbow repairs.
- **Flannel**: red check shirt, rolled sleeves, patched jeans.

Seven new independent skinned parts: `top_village`, `top_wasteland`, `top_field`,
`top_flannel`, `bottom_utility`, `bottom_worn`, `shoes_workboots`.

Choose a preset under **Outfits** in either appearance editor. Hair, face, skin,
blush and existing headwear are retained. Survivor presets add the existing
backpack. Tops, trousers and boots remain independently selectable and recolourable.
The four fixed detail slots are ochre trim, leather, canvas and worn metal.

All part/material/palette additions are appended to preserve old saved look keys.
The cloth palette is unchanged, so the existing denim colour indices stay valid.
Random NPC appearances retain their previous seeded distribution. All 22 original
animation tracks and bind matrices are retained exactly; new geometry follows the
same bones, including shoulder blending. The prints are opaque mesh surfaces,
without alpha blending, extra materials or external textures.

Sources in `kuukan_city`:

- `tools/avatars/outfit_geometry.py`, called by `upgrade-people.py`.
- `tools/avatars/outfit-review.mjs` exports the actual runtime presets.
- `tools/avatars/render-outfits.py` renders them in Blender.
- `art/avatars/people-v05.blend`: complete modular library.
- `art/avatars/outfit-showcase.blend`: front/back comparison scene.
- `docs/avatars/outfit-sheet.png`: rendered review sheet.

Build with `python tools/avatars/upgrade-people.py`. Export the review JSON with
`node tools/avatars/outfit-review.mjs <review.json>`, then run Blender in background
with `--python tools/avatars/render-outfits.py -- <repo> <review.json> <output-dir>`.
Sync the GLB, people.json and core/look.js into `city_editor`, update both UI option
lists when adding parts, commit and rebuild the bundled app through Space's
`scripts/update-city-editor.cjs`.

Village dweller replaces the former Vault option at the same numeric top index (5).
Its geometry has no yellow piping, shoulder marks or vault insignia.
