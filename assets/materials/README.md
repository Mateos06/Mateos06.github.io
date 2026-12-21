# Portfolio material library

[Material atlas](material-reference.png) · [WebP atlas](material-reference.webp) · [Lighting studios](../lighting/README.md) · [Texture and glTF guide](../textures/README.md)

[portfolio-material-library.blend](../../asset-sources/materials/portfolio-material-library.blend) contains 13 reusable Principled materials. Each finish is marked as a material asset, retains a fake user, and contains packed base color, ORM, and a tangent normal map. The neutral comparison scene has an editable curved specimen and a flat machined coupon.

To use a finish in an existing project, choose File → Append, open this Blender file, enter Material, and select the desired finish. Or add this folder as a Blender Asset Library under Preferences → File Paths. Assign the material to your mesh and use its configured UVMap. Match the grain direction to your fabrication process: the brushed grain runs along U. The supplied tile widths assume approximately square physical tiles and are listed in the texture manifest and on the atlas.

| Finish | Look |
| --- | --- |
| Brushed titanium | Fine directional grain and broad satin highlights |
| Polished aluminium | Near-mirror neutral reflection with low micro-roughness |
| Champagne-gold anodized metal | Warm desaturated gold with subtle brushed response |
| Deep burgundy painted metal | Nonmetallic paint layer with restrained orange peel and clearcoat |
| Machined steel | Cool satin steel with fine tool lines |
| Copper | Warm conductive-metal response with light directional texture |
| Carbon fiber | Ordered twill weave under a resin coat |
| Graphite composite | Dark satin composite with mild granular variation |
| Matte ivory ceramic | Warm neutral ceramic with fine microtexture |
| Smoked architectural glass | Light neutral-gray tint and dielectric transmission |
| Industrial concrete | Honed mineral surface with restrained pores and mottling |
| Warm white emissive | Warm diffuser suitable for architectural or optical inserts |
| Restrained amber emissive | Controlled amber indicator color |

The atlas uses the same neutral studio, exposure, camera, and sample dimensions for every material. The material library adds new reusable assets. Existing portfolio models keep their current material assignments.

