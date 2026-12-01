# Trees

Copied from City (`city_editor/src/assets/trees`) on 2026-11-29, as Mikko asked ("ottaa hyvät puut citystä").

| Files | What | Where they came from |
| --- | --- | --- |
| `birch_a.glb`, `birch_a_lod1.glb`, `birch_b.glb`, `birch_b_lod1.glb`, `oak_a.glb`, `oak_a_lod2.glb`, `oak_b.glb`, `oak_b_lod1.glb`, `garden_tree_a.glb`, `birch_512.webp`, `oak_512.webp`, `garden_tree_512.webp` | game-ready tree models and their leaf/bark pictures | **Not recorded.** City brought them in in commits 25715ad and 3405ac0 (2026-11-14) as "made elsewhere and brought in as models"; neither the commit nor City says who made them or under what licence. |
| `garden_tree_a_lod1.glb` | the garden tree's lighter model | made in City from `garden_tree_a.glb` (commit 3405ac0) |
| `sakura_1024.webp` | the cherry's bark and blossom picture | generated in City with the built-in image generator (see City's `src/assets/trees/sakura/README.md`); the cherry trees themselves are made in code (`src/core/sakura.js`) |

**Before Kuukan City is sold or published, write down where the models in the first row came from and check that their licence allows it.** If it does not, they have to be replaced: without them the yards fall back to plain trees (garden.js), but the woods of the land and the country (eco.js) have nothing to be drawn with.
