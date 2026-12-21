# Material system

The shared Blender library contains 13 Principled material assets. Use the neutral comparison scene to check finish scale and color, then use the lighting scenes for presentation. The source collections, comparison sheet and export definitions are available here. [Blender material library](asset-sources/materials/portfolio-material-library.blend) · [Material sheet](assets/materials/material-reference.webp) · [Texture manifest](assets/textures/portfolio/materials.json) · [Blender lighting studios](asset-sources/lighting/portfolio-lighting-studios.blend) · [Lighting sheet](assets/lighting/lighting-reference.webp)

| Finish family | Materials |
| --- | --- |
| Bare and coated metal | Brushed titanium, polished aluminium, champagne-gold anodized metal, deep burgundy painted metal, machined steel, copper |
| Composite and mineral | Carbon fiber, graphite composite, matte ivory ceramic, industrial concrete |
| Optics and illumination | Smoked architectural glass, warm white emissive, restrained amber emissive |

Every finish has five 1024 × 1024 maps. Use the base-color, normal and packed ORM maps where surface detail is useful. Load individual roughness or metallic maps for material authoring or applications that require split textures. The 15 lossless 2048 × 2048 sources cover brushed titanium, carbon fiber and industrial concrete. [Authoring textures](asset-sources/textures/portfolio/)

| Texture | Interpretation |
| --- | --- |
| Base color and emissive color | sRGB. Use the matching base map for the emissive color when applying the luminous shared finishes. |
| Normal | Linear, tangent-space OpenGL/+Y. Use Blender's Non-Color setting and a glTF-compatible UV convention. |
| ORM | Linear. Red is 1 with no baked AO, green is roughness, blue is metalness. In Three.js the same texture can supply roughnessMap and metalnessMap. |
| Standalone roughness and metallic | Linear data. |

When assigning a new image texture to imported glTF UVs in Three.js, set `flipY = false`; when replacing screen media, follow the controller so its UV orientation and color conversion stay consistent. Set mapped roughness and metallic multipliers to 1 and base color to white unless intentionally tinting. Use the manifest's physical tile metres when setting mapping scale on new geometry. Three.js rendered derivatives-based normal mapping on the target assets. The validator found missing authored tangents on several mapped primitives, so review close-up shading before switching renderers.

The inventory lists the extensions used and required by each GLB. Three.js decoded the audited Meshopt and Draco assets. PBR factors, normal maps, alpha modes, supported clearcoat/anisotropy/IOR/transmission and emissive strength carry through glTF where present. Blender World, studio area-light behavior, AgX, compositor bloom and procedural shader networks require runtime lighting and effects or baked media. The four reusable studio scenes are WHITE_EDITORIAL, DARK_CINEMATIC, WARM_WORKSHOP and NEUTRAL_TECHNICAL. The workshop environment additionally supplies DAYLIGHT and CINEMATIC lighting recipes in its layout manifest.

The mobile mechanical kit uses scalar PBR and a tinted alpha treatment for its optical insert. Mobile KESTREL uses a tinted alpha treatment for smoked payload glass. Desktop AUREL and KESTREL keep transmission.
