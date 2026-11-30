# Helmet with front-only visor

The `Helmet` accessory keeps the legacy `acc_helmet` mesh and saved accessory bit
16. It has a complete opaque shell over the crown, sides, back and chin. The old
wraparound reflective band is now shell material; the new light visor is confined
to the front of the face. All reflective-slot vertices are checked to stay there.

Hair, ears, lashes and blush are covered while worn. Their appearance settings
remain saved. Glasses, cap and headphones are excluded to prevent overlaps.
Backpacks and all clothing remain compatible. The 22 original animation tracks
and bind matrices are unchanged.

Runtime: `src/assets/people.glb`, shared by kuukan_city and city_editor.
Builder: `tools/avatars/visor_geometry.py`, invoked by `upgrade-people.py`.
Blender library: `art/avatars/people-v05.blend`.
Review scene: `art/avatars/helmet-showcase.blend`.
Review image: `docs/avatars/helmet-sheet.png`.

Render with Blender in background:
`--python tools/avatars/render-helmet.py -- <repo> <repo>/docs/avatars/helmet-review.json <output-dir>`.

This supersedes the front-only accessory from `front-visor-v1`.
