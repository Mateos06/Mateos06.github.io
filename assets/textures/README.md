# Portfolio web textures

The [material manifest](portfolio/materials.json) lists the 13 material names, file paths, physical tile widths, normal convention, and physical shader factors. Relative texture paths are resolved from `assets/textures/portfolio/`.

Each finish has five 1024 × 1024 maps. For runtime, load only base color, normal and ORM for the finishes used by the asset. The separate roughness and metallic maps are available for authoring. Brushed titanium, carbon fiber, and industrial concrete also include lossless 2048 × 2048 sources under [asset-sources/textures/portfolio](../../asset-sources/textures/portfolio/). The maps are repeatable and carry no studio lighting or scenic reflections.

| File | Color space | Use |
| --- | --- | --- |
| `base-color.jpg` | sRGB | Base color. Reuse as the emissive color map for the two luminous finishes. |
| `normal.png` | Non-Color / linear data | Tangent-space OpenGL +Y. Reverse green only for a target expecting the opposite convention. |
| `roughness.png` | Non-Color / linear data | Standalone linear perceptual roughness. |
| `metallic.png` | Non-Color / linear data | Standalone metallic factor. |
| `orm.png` | Non-Color / linear data | Red is 1, green is roughness, blue is metallic. Ambient occlusion is intentionally unbaked. |

The manifest's `baseColorLinear` is a linear value suitable for a fallback without the base-color map. Texture data already contains the base color, roughness, and metallic values. With maps connected, keep base color white and metallic/roughness multipliers at 1 to avoid applying the values twice. For Three.js, set base color and emissive textures to SRGBColorSpace, and keep normal and ORM as linear data. The same ORM texture can serve as roughnessMap and metalnessMap. On a manually supplied texture for an imported glTF mesh, use flipY=false. Leave the UV convention of other mesh sources explicit.

### What travels through glTF

A temporary export of all 13 materials verified core base color, normal, and metallic/roughness maps. Blender also emitted KHR_materials_clearcoat, KHR_materials_anisotropy, KHR_materials_transmission, KHR_materials_ior, and KHR_materials_emissive_strength where required. Check the target renderer's extension support. For lower tiers, omit anisotropy and clearcoat if needed. For glass, use thin alpha-blended glazing as the cheaper fallback when transmission is unavailable.

Node graph logic, arbitrary procedural shaders, Blender World settings, Cycles area-light behavior, AgX color management, compositor bloom, and true volumetric glow do not transfer as the same shader or lighting setup. Bake surface variation into maps, keep UV orientation consistent, and configure the viewer's environment map, tone mapping, real lights, and postprocessing separately. Transmission is sensitive to environment, geometry thickness, and render order. Use an appropriate glass mesh and tune it in the target scene.

All 65 web maps were checked for size and readback. The green and blue channels of every packed ORM were verified against the corresponding standalone files. The runtime triplets total about 13.2 MB across all 13 finishes. Load only the needed sets per project; use the 2K sources for close-up work.

