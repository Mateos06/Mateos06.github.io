# Asset integration guide

## Live portfolio integration

The implemented site selects 26 catalog files for runtime use. The homepage loads AUREL first, KESTREL and ATRIUM on exhibit changes, workspace modules on explicit tour entry, the LUMEN widget on guide open and three gear meshes near contact. The asset registry lists the frontend subset and the independently generated presentation media. The renderer, scene controls and chapter behavior live in web/scene.mjs and web/app.mjs. See [the choreography](EXPERIENCE_CHOREOGRAPHY.md) and [integrated QA](QA_REPORT.md).


The audited set is ready for frontend development. Public release still needs a deployed-site check on physical mobile devices and Safari. The supplied Iron Man helmet rebuild is held outside the public package. The asset audit did not change the production site.

[Asset registry](ASSET_REGISTRY.json) · [Quality audit](QUALITY_AUDIT.md) · [Performance report](PERFORMANCE_REPORT.md) · [Animation mapping](ANIMATION_MAPPING.md) · [Material system](MATERIAL_SYSTEM.md) · [Licenses](LICENSES.md)

Open the [local Three.js preview](asset-sources/audit-evidence/README.md) to check a model, test a clip or review the benchmark setup.

## Packaging and loading order

- Use the listed WebP poster for the initial frame. Start one interactive model when it becomes visible or the visitor opens its viewer. Keep one active animation/render loop per scene and suspend hidden views.
- Choose one desktop or mobile GLB. Use the mobile tier by default on phones or when several exhibits are visible. Keep the same named component controls across tiers. Use the LUMEN widget GLB for the persistent assistant.
- Load the workshop shell and entrance first, then the visible neighboring zones. Keep the optional exterior and each exhibit deferred. For the mechanical kit, request the individual parts needed in that arrangement. The combined collections are for a catalog view.
- Stage the runtime files from the repository root with `python scripts/stage-public-assets.py C:\path\to\empty-staging-directory`. The command copies the audited allowlist, preserving paths under `assets/`. Serve the staged directory through the site's static build. Keep the authoring tree and raw repository out of the Pages artifact. The registry is a handoff catalog and contains local source paths, so use its public entries when building the site manifest.
- Use the root URLs in the package examples with the custom-domain deployment. On a preview deployed under a path prefix, resolve package URLs relative to the configured site asset base. The staged manifest dependencies keep their relative paths.

## Loader and interaction

Use a Three.js GLTFLoader configured with MeshoptDecoder and DRACOLoader. Several families require Meshopt, and both KESTREL tiers require Draco. Serve the decoder files from a pinned release and set DRACOLoader's decoder path to their deployed location. Use a shared neutral-to-warm environment map for metal reflections. Keep lights, pointer camera motion, orbit controls, bloom and audio input in the application. The interactive GLBs contain named model nodes and any asset-authored lights such as the ATRIUM spotlights. The workshop camera curves are separate.

Use an application wrapper for global placement, scroll or cursor rotation. Raycast the model or a simple hit target, then walk up to the nearest documented pivot. Keep selection materials per-instance if they are mutated, since clones can share materials. Fit the camera to the visible scene bounds, using the tighter horizontal or vertical field of view, and use the same framing across device widths. Cap DPR on smaller devices, resize from the container, pause offscreen playback, and provide a keyboard-accessible poster and controls. On reduced motion, show a stable pose and allow direct state selection. Stop mixers and dispose unused geometry, materials and textures when tearing down a viewer, respecting shared caches.

## Asset-specific contracts

| Family | Integration |
| --- | --- |
| AUREL engine | Work against the named shell, rotor, lock and core pivots. Scrub ASSEMBLE from normalized scroll and reserve cursor rotation for the wrapper. The rotor's front points along +Y. |
| LUMEN assistant | Use the supplied state controller. Drive `Audio_Rig` and `Audio_Nucleus` through its amplitude input; use authored states for gross motion, and add bloom or orbital trails only if the render budget allows. |
| KESTREL arm | Keep the joint hierarchy and workcell transforms together. Keep one baked structural clip active. For manual joint control, stop the mixer on those joints and observe the limits in the asset guide. |
| ATRIUM display | `Screen_Surface` is an isolated 16:9 quad, readable from +Z. Supply approved media as a texture and attach an approved product under `Product_Mount`. Isolate media, controller and mixer per instance. Leave the neutral surface visible if project media is absent. |
| Workshop | The seven modules are Y-up in metres with north at −Z and share an origin. Attach each exhibit to the named `Anchor_*` in its module using either that node or the manifest transform. Use the same exhibit GLB cache for both ATRIUM bays. |
| Mechanical library | Use `components.json` for dimensions, local pivots and physics shapes. `mechanical-kit.mjs` accepts `tier: 'mobile'`. Attach compound shapes to the authored pivot, instance repeated opaque pieces, and avoid using the visual mesh for collisions. |

Package-level contracts and downloadable previews are indexed in [the asset index](assets/models/README.md). AUREL, LUMEN, KESTREL and ATRIUM each use its own authored exhibit scale. Preserve nested transforms and use the registry size plus the workshop anchors for placement.

### Live project content

The ATRIUM hero and south gallery instance load the ParadigmCart screen capture on demand into Screen_Surface. The runtime uses an sRGB texture with flipY disabled and shares its material across those two instances. If the media request fails, the authored surface remains available. The case study renders the same source-linked capture as accessible HTML. The GLBs remain reusable for other projects.
