# More serious avatar study v01

Editable comparison: `art/avatars/people-serious-study-v01.blend`.
Collection `Avatar Comparison - Serious v01` contains the original on the left
(`01 Original`) and the variation on the right (`02 Serious`). Both use the same
green tee, cargo pants and sneakers. The studio is a separate collection.

The variation has 12% narrower, 9% shallower and 7% shorter head geometry,
a subtly tapered jaw, smaller eyes/highlights, calmer brows and a nearly neutral
mouth. Cheek blush geometry is removed. Body geometry is unchanged.

This is the historical visual study. Its approved right-hand geometry is now
promoted to the runtime library; see `people-v05.md`. The comparison stays intact.
The selected six meshes retain their original 13-bone hierarchy and
weights. All source actions are retained as fake-user datablocks, but no action is
assigned in the comparison. Other hairstyles/accessories are adapted in v5.

Validation: all vertex weights sum to one; both head-turn skinning checks move the
head vertices and produce finite coordinates. Variation: 1,221 vertices / 2,270
triangles; original selected outfit: 1,269 vertices / 2,358 triangles. This does not
constitute a test of every gameplay animation or accessory combination.

Rebuild with Blender 5.0.1:

```powershell
& 'D:\Blenders\blender-5.0.1-windows-x64\blender.exe' --background --python tools/avatars/build-serious-study.py
```

Optional arguments after `--`: source GLB path, output directory. Rebuild runs in
an isolated background Blender document. Do not execute this build script in an
existing interactive document: it deliberately starts with an empty scene.

Source GLB SHA256: `34a32c932f38a9abc3f489e8e1553ddf7a08007ebdcc09b08e2f2708e375fa2d`.
