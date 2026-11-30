# Rounded box helmet

The Helmet accessory is one rounded box with a slightly wider visor protruding
from its front. There are no separate chin/crown blocks or wraparound bands.
The light lens stops at the front; the sides and back are plain shell material.
The legacy acc_helmet name and accessory bit 16 stay unchanged.

Hair, ears, lashes and blush are covered while worn without losing their saved
choices. Glasses, cap and headphones are excluded; clothing and backpacks work.
The original 22 animation tracks and bind matrices remain unchanged.

In kuukan_city, rebuild with tools/avatars/upgrade-people.py.
Geometry: tools/avatars/visor_geometry.py.
Library: art/avatars/people-v05.blend.
Review: docs/avatars/helmet-sheet.png and art/avatars/helmet-showcase.blend.
Render: Blender --background --python tools/avatars/render-helmet.py -- <repo> <repo>/docs/avatars/helmet-review.json <output>.
