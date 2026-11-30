# People v5: approved serious style

The runtime library at `src/assets/people.glb` now uses the right-hand character
from `art/avatars/people-serious-study-v01.blend`. All seven hairstyles, ears,
lashes, glasses, cap, headphones and helmet with front-only visor fit the reduced head. Body/clothes,
bone transforms, bind matrices and all 22 animation clips are preserved.

Cheek blush is a separate skinned mesh named `blush`. It defaults off; enable it
with **Character / appearance > Skin > Blush**. Lashes and blush are independent.
The helmet covers both while retaining their saved choices; its reflective visor is front-only. New random
looks also start with blush off.

`src/core/look.js` appends `blush` (0/1) as the 14th look-key field. Existing
13-field saved keys still decode, preserving all old choices and setting blush
to zero. The existing save/network path carries the new field automatically.
Older clients should reload to understand 14-field keys.

Files:

- `src/assets/people.glb`, `src/assets/people.json`: runtime asset and contract.
- `art/avatars/people-v05.blend`: editable modular library with all source actions;
  one outfit shown initially, other parts hidden in the viewport.
- `art/avatars/people-v04-source.glb`: immutable input/rollback asset.
- `docs/avatars/people-v05-fit-sheet.png`: seven hairstyles, four head accessories
  and optional blush rendered from the actual runtime GLB.
- `docs/avatars/people-v05-validation.json`: approved-study geometry comparison.

Rebuild the GLB (Python standard library only):

```powershell
python tools/avatars/upgrade-people.py
```

The script checks the v4 source hash and refuses to shrink an already-upgraded
input. It appends new position/colour/index data, preserving original animation
and bind bytes rather than resampling clips through an exporter. It does not
regenerate `people.json` or application code.

Rebuild the Blender library and fit sheet:

```powershell
& 'D:\Blenders\blender-5.0.1-windows-x64\blender.exe' --background --python tools/avatars/render-people-library.py
```

Validation: nine avatar tests pass, production Vite build passes (isolated output
directory), every animation sampled at three times with finite skinned vertices.
Approved study vs runtime visible mesh error is at most 0.000000121 metres. Body,
clothing and shoe geometry remain identical. The fit sheet was visually inspected.
No live deployment is included in this change.

The **Helmet** option retains the legacy `acc_helmet` mesh name / accessory bit 16.
It has a full shell and bevelled front-only lens, rigidly bound to Head.
It covers hair and ears and excludes glasses, cap and headphones. See the newer helmet review for the current mesh.
Geometry source: `tools/avatars/visor_geometry.py`, called by the upgrade script.
