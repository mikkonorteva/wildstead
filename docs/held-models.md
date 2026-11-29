# Held models: lightweight world set + detailed FPS set

There are two separate packages. The 15 weapons have detailed first-person models; the four working tools still use their world models in first person.

| Use | GLB | Contract | Contents |
| --- | --- | --- | --- |
| Other people, dropped items and world rendering | `src/assets/held.glb` | `held.json` | All 19 original lightweight items; 108–342 triangles each |
| The local player's first-person overlay | `src/assets/held-fps.glb` | `held-fps.json` | All 15 weapons; 484–4,276 triangles each |

The world GLB bytes and JSON data match the original low-detail set from commit `1b00f29`, including the 314-triangle shotgun. The detailed 4,062-triangle shotgun belongs in the FPS pack. The FPS pack is about 755 kB; the world pack about 121 kB. No downloaded models or textures were used.

## Runtime integration

`heldMesh(id)` in `src/heldview.js` always returns a lightweight world/remote mesh. Only `handView().show()` uses `firstPersonHeld(id, heldMesh)` from `src/held-fps.js`. That loader requests the FPS GLB once, when a supported weapon first enters the local view. Until it loads, on failure, or for a missing detail item, the existing lightweight/stand-in path remains usable. Completion refreshes the currently selected item, even if the player switched weapons while loading.

FPS meshes use vertex-colour `MeshStandardMaterial`, flat shading, roughness 0.62 and metalness 0.12. The arc-lance cell remains an unlit child. World materials stay unchanged. Geometry and materials are shared between cloned instances and must not be disposed when switching weapons. The existing movement, swing, ADS, flash and recoil logic remains in `handView`.

Both sets use metres, glTF +Y up, +Z forward, identity root transforms and the same right-palm origin, named helpers and hold metadata. Every item is one root mesh with optional helper/glow children. No textures, rigs or animations are embedded; colours are linear RGB and normals are omitted for the flat-shading contract.

## Review and source

- `/src/preview/example-held.html?detail=fps&view=gallery` shows the detailed pack; `?view=gallery` shows world models. Use the dropdown for item detail, first-person or actual animated-person views.
- `docs/held-fps-1.png`: firearms, crossbow and arc lance. `docs/held-fps-2.png`: sling and melee weapons. Gallery model sizes are normalized for inspection, not their physical scales.
- Delivery copies: `D:/tmp/hahmo/export/`, including both GLB/JSON pairs, `example-held.html`, `held-fps.blend`, world `held.blend` and review images. Serve the folder over HTTP; the standalone preview uses Three r187 from jsDelivr and the existing people files beside it.
- `tools/held/weapons_mid.py` authors the 14 new FPS models; `shotgun_mid.py` authors the detailed shotgun; `mid_mesh.py` supplies chamfered profile and fitting construction.
- `tools/held/build-held.py` now defaults to the lightweight world set. `--shotgun-lod` is retained as a legacy flag. `build-fps.py` creates the separate detailed set, using world metadata for matching attachments.

From the repository root:

```powershell
python tools/held/build-held.py --out src/assets
python tools/held/build-fps.py --world src/assets --out src/assets
node --test test/held-assets.test.mjs test/held-detail-cache.test.mjs test/held-fps-runtime.test.mjs test/held.test.js
npm run build
```

The builders need Python's standard library only. `render-fps.py` is run using Blender in background mode after generating to `tools/held/export`; it renders review sheets and saves an editable FPS library. Item objects stay at identity in the library; only the shotgun is initially unhidden to avoid overlapping all models.

## Existing rig limits

The right palm is `[0, 0.265, 0]` in `Forearm.R` local space. Per-clip `holds` override `hold`. The rig and these fits have not changed. `people_sha256` identifies the actual rig used for validation; recalibrate with `node tools/held/rig-fit.mjs` after a deliberate rig revision.

The existing Aim clip holds the two palms about 59 cm apart laterally. Its left hand cannot meet a gun fore-end without revised animation or IK. Chop, Dig and Fish also need support-hand adjustment. Those requests remain in JSON `wishes`; the FPS model split does not alter the character animation. Sling release, rod line and gameplay effects remain runtime responsibilities.

Three GLTFLoader strips dots from node names. Use `object.userData.name` for original names such as `rod.tip`, and `object.userData.heldRole === 'glow'` for glowing children. Bone `Forearm.R` loads as `ForearmR`.

Tests validate both exported packages, triangle/scale budgets, non-degenerate triangles, outward closed surfaces, visible gun bores, matching palm attachments and the actual `handView` selection/fallback path using real GLTF loading. Review images are offline renders of the exported assets; the runtime integration test does not require a GPU/browser.
