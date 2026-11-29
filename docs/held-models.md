# Held items

Original low-poly props for the existing Kuukan City people, built for the supplied `HELD_ITEMS_BRIEF.md`. All 15 weapons and four tools are included; optional small objects from section C are not included.

- Runtime files: `src/assets/held.glb` and `held.json`.
- Preview: `/src/preview/example-held.html` (also copied beside the files in `D:/tmp/hahmo/export`). Serve the folder over HTTP; the standalone preview loads Three r187 from jsDelivr and needs the existing `people.glb` and `people.json` beside it.
- Preview views: in hand with the actual animations, item detail, first person, and all items. URL options: `?item=shotgun&clip=Aim&pause`, `?view=gallery`.
- Source: `tools/held/build-held.py`, `rig-fit.mjs`, `rig-fit.json`. An editable `held.blend` is in the delivery folder. Its overlapping item meshes stay at identity; only the shotgun is initially visible. Unhide an item and its children to edit it.
- Review images: `held-gallery.png` and `held-poses.png` in the delivery folder. Gallery lengths are normalized for inspection; the posed views use exported metre scale.

## Rebuild and verify

From the repository root:

```powershell
node tools/held/rig-fit.mjs
python tools/held/build-held.py --out src/assets
node --test test/held-assets.test.mjs
```

The Python builder needs only the standard library. To also save an editable Blender file, run it with Blender's `--background --python tools/held/build-held.py -- --out <delivery-folder> --blend`. Geometry is authored directly, without downloaded models or textures. The GLB writer deliberately omits normals and stores shared vertices and linear RGB colours. The triangle count includes the glow child.

## Attachment and loader details

All root nodes are identity meshes, origin at the right palm, +Z toward the working end and +Y up. Right-palm attachment is `[0, 0.265, 0]` in `Forearm.R` local space, measured from this rig; the brief's `[0, 0.21, 0.02]` was illustrative. Use the per-clip `holds` override, falling back to `hold`. Default carry poses differ for guns, long tools, short tools, the sling and the torch.

**Three GLTFLoader sanitizes dots in object names.** The file contains `Forearm.R`, `rod.tip`, `torch.glow`, etc., but Three exposes `ForearmR`, `rodtip`, `torchglow`. Use `object.userData.name` for original names, and `object.userData.heldRole === 'glow'` for glowing meshes. The supplied preview demonstrates this. Preserve their unlit materials or use `MeshBasicMaterial({vertexColors:true})`; use `flatShading:true` for the other meshes. Runtime code which tests only `/\.glow$/` against `object.name` will miss these children.

The existing Aim clip keeps the two palms about 59 cm apart laterally. These models attach correctly to the right hand, but the left hand cannot reach the fore-end with that clip. The JSON `wishes` records this and the support-hand adjustments needed for Chop, Dig and Fish. Future IK should target `<id>.left`; the meshes have not been distorted to fit the old poses. `people.glb` has not been changed. Its SHA-256 is recorded in the contract, and tests catch a rig revision requiring recalibration.

Rod line, sling motion, firing, flame particles and left-hand IK remain runtime/animation responsibilities. The rod has no baked line; use `rod.tip`. The torch and arc-lance cell have separate unlit child meshes. Lengths are nominal; `bounds_m` gives precise mesh bounds including fittings.
