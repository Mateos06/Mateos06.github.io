# Portfolio 3D assets

| Asset | Source and integration | Entry previews |
| --- | --- | --- |
| AUREL IE-07 intelligence engine | [Files and integration guide](intelligence-engine/README.md) | [Assembled](intelligence-engine/preview-hero.png) · [Exploded](intelligence-engine/preview-exploded.png) |
| Iron Man helmet rebuild (local rights hold) | [Files and integration guide](../../asset-sources/restricted/models/mechanical-helmet/README.md) | [Three-quarter](../../asset-sources/restricted/models/mechanical-helmet/preview-three-quarter.png) · [Exploded](../../asset-sources/restricted/models/mechanical-helmet/preview-exploded.png) |
| LUMEN A-03 personal intelligence assistant | [Files and integration guide](intelligence-assistant/README.md) | [Hero](intelligence-assistant/preview-hero.png) · [Behavior states](intelligence-assistant/assistant-states.mp4) |
| KESTREL P-04 robotic arm | [Files and joint guide](robotic-arm/README.md) | [Studio preview](robotic-arm/preview-hero.png) · [AUREL core handling cycle](robotic-arm/robotic-arm-cycle.mp4) |
| ATRIUM D-06 modular project display | [Files and screen integration](project-display/README.md) | [Open display](project-display/preview-hero.png) · [Closed enclosure](project-display/preview-closed.png) |

Editable Blender source is in the sibling asset-sources tree. Runtime folders supply desktop and mobile GLBs, PNG renders, and WebP thumbnails. The engine, assistant and arm also include an MP4. The held helmet package has its own previews and MP4. The engine has five named clips, the helmet has seven, the assistant has nine, the arm has seven, and the project display has six.

**Website handoff.** Stage the approved runtime files using the [integration guide](../../ASSET_INTEGRATION_GUIDE.md). Load the poster first, select the desktop or mobile model by device budget, then bind its named clips and component pivots to the portfolio controls. Check interaction and frame rate on the target phones before release. Review the helmet source attribution and noncommercial license in its asset guide before publishing the helmet.





The [private workshop environment](../environments/workshop/README.md) places AUREL, KESTREL and ATRIUM at named anchors without bundling the models into the architectural sections.

The [shared material library](../materials/README.md), [web texture sets](../textures/README.md), and [lighting studios](../lighting/README.md) supply reusable finishes and matching presentation rigs.

The [mechanical component library](mechanical-library/README.md) adds 12 individually loadable parts, with a combined display, functional pivots and collision metadata.

