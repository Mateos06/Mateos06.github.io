# Workshop art sources

The scripts that produced `assets/environments/laboratory/`. They run in Blender 5.3 without a window and share `forge.py`, `looks.py` and `denoise.py` with the fortress next door.

```sh
blender -b --factory-startup -P <script>.py -- [arguments]
```

| Order | Script | Result |
| --- | --- | --- |
| 1 | `preview.py -- <here> <textures> <samples> <views> <out>` | quick renders of the visitor's viewpoints |
| 2 | `bake.py -- <here> <textures> <work> <room> <size> <samples>` | `light_<room>.npy`: the light on every wall, with the shadows of the real machines |
| 3 | `../fortress/fort/denoise.py -- <work> <room>` | `light_<room>.png` |
| 4 | `ship.py -- <work> <out> <rooms>` | compressed `hall.glb`, `vault.glb`, `lab.glb` |
| 5 | `mask.py -- <here> <textures> <work>` | `mask.glb`, from the mask re-sculpted by `../fortress/doom/mask.py` |

`plan.py` holds the building and every position a visitor can stand near. `python ../plan-json.py <work>/anchors.json ../../workshop-plan.json` hands those positions to the website. `../fortress/texpack.mjs` turns the light maps and textures into WebP.

Afterwards, build the site, start the preview and run `node web/art/stills.mjs workshop` from the repository root. It retakes the pictures shown before the 3D is ready.

Textures: Poly Haven, CC0, concrete_wall_007 and brushed_concrete_04. The mask derives from “Dr doom avengers doomsday armor” by Madhesh03, CC BY 4.0.

Blender packs geometry loosely. After an export, run [`../pack.mjs`](../pack.mjs) on the new files. It roughly halves the download without changing any surface, and refuses to write a file whose surfaces, names or clips differ.
