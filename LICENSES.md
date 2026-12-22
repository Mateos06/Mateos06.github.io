# Asset licenses and publication status

## Shipping portfolio frontend

The website includes Three.js, glTF Draco decoders and the Meshopt decoder. The built /licenses/ directory contains their notices and the font licenses for DM Sans and Instrument Serif. AUREL photography derives from the original portfolio Blender scene. The White Lies chess scene is original editorial artwork. It illustrates the research topic and does not depict its application UI. The portfolio CV is generated from approved public professional fields.


## Original portfolio work

AUREL, LUMEN, KESTREL, ATRIUM, Private Workshop, the mechanical library, and the shared finishes, textures and lighting are original work produced for this portfolio. The engine exhibit and some of its geometry also appear in the workshop and KESTREL demonstration. ATRIUM and KESTREL are also instanced in the workshop. No standalone third-party grant is expressed by this inventory. The site owner controls how original portfolio files are distributed.

The supplied KUMA Heavy Robot R-9000S by Heinrich, the JARVIS animation supplied by the user, and the helmet image credited to @coldstar.art served as visual references. Their source files, geometry, pixels and video frames are excluded from the public staging list. No project imagery was supplied for the ATRIUM display.

## Restricted helmet derivative

The helmet rebuild modifies the supplied model's geometry, UVs and atlas and adds new hardware, lighting and animation. It retains the source model's Iron Man design and associated rights considerations. Both GLBs, the Blender scene, stills and film are under `asset-sources/restricted/` and excluded from public staging. Confirm the intended use and obtain any required source and character/design permissions before including the derivative in a public portfolio package.

Attribution for any authorized distribution is **Iron Man Helmet by Ashwani-Tyagi, modified for mateossharka.me, licensed under Creative Commons Attribution-NonCommercial 4.0 International**. Keep the source link and note of changes with any authorized redistribution. The source attribution is recorded in the supplied GLB's metadata. [Source model listing](https://sketchfab.com/3d-models/iron-man-helmet-4cb973027cfb430d8d815531dfad65fd) · [CC BY-NC 4.0 deed](https://creativecommons.org/licenses/by-nc/4.0/) · [Local helmet package](asset-sources/restricted/models/mechanical-helmet/README.md)

## Runtime code and audit dependencies

Three.js r187 and its bundled Meshopt and Draco integrations were used by the temporary viewer. Playwright Core, the Khronos validator, Chromium and Rapier were used for QA. These packages and their binaries are excluded from the staged asset files. If the frontend ships any of them or their decoder binaries, retain the notices from the versions actually deployed.

### ParadigmCart application capture

The portfolio uses a read-only screenshot of the original standalone ParadigmCart demonstration requested as project media. The repository records Mateos’s work on the implementation and standalone demonstration. The capture shows the default local demonstration cart in the engine room. [Captured view](https://paradigmcart.netlify.app/#engine-room) and [source repository](https://github.com/Mateos06/ParadigmCart).
