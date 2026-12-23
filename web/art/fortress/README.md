# Fortress art sources

The scripts that produced `assets/models/doom/`. They run in Blender 5.3 without a window and pass files to each other in one working folder, so copy `doom/` and `fort/` side by side into an empty folder and run them there:

```sh
blender -b --factory-startup -P <script>.py -- <folder of that script> [arguments]
```

| Order | Script | Result |
| --- | --- | --- |
| 1 | `doom/import_source.py -- <source.glb> <folder>` | `joined.blend` from the supplied figure |
| 2 | `doom/sdf0.py`, `doom/mask.py`, `doom/hand.py` | head volume, re-sculpted mask, armoured hand |
| 3 | `doom/char1.py`, `char2.py`, `char3.py`, `look.py` | assembled figure, low-poly cage, rig (`rig.py`) with the `RISE` clip, baked surfaces |
| 4 | `fort/relight.py -- <folder> <textures> <room> <size> <samples>` | each room (`plan.py`, `forge.py`, `looks.py`), its baked light and export |
| 5 | `fort/denoise.py`, `fort/exhibits_go.py`, `fort/ship.py` | denoised light, project exhibits (`exhibits.py`, `relics.py`), compressed GLBs |

`texpack.mjs` resizes textures to WebP. `figures.mjs` turns one run of the D.O.O.M. engine into the `run` block of `content/doom.json`.

The source figure is “Dr doom avengers doomsday armor” by Madhesh03, CC BY 4.0. It stays outside the repository; download it from its [Sketchfab page](https://sketchfab.com/3d-models/dr-doom-avengers-doomsday-armor-9a0e2d05229e4d9cb8a090908667c519). The textures are Poly Haven, CC0: medieval_blocks_03, grey_plaster_02, granite_tile, metal_plate_02 and velour_velvet.

Blender packs geometry loosely. After an export, run [`../pack.mjs`](../pack.mjs) on the new files. It roughly halves the download without changing any surface, and refuses to write a file whose surfaces, names or clips differ.
