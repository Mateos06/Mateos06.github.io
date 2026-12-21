# Mechanical component library

Twelve original workshop components built as one kit. All use the shared portfolio finishes, with reduced-size PBR maps, beveled hard surfaces, machined interfaces, and small enamel or champagne accents. The GLBs are in **metres, Y-up**, with a named root per part. Objects are static meshes ready for frontend animation and physics.

[Contact sheet](mechanical-contact-sheet.png) · [Catalog render](library-preview.png) · [Machine-readable metadata](components.json)

## Deliverables

- **objects/** contains one Meshopt-compressed GLB per component, at its recorded pivot.
- **objects-mobile/** and **mechanical-library-mobile.glb** use simplified geometry and scalar PBR. The 12 component IDs and pivots match desktop. Use the mobile paths from the same metadata.
- **mechanical-library.glb** contains all 12 objects arranged in a common catalog layout, with separately named roots and shared materials.
- [mechanical-library.blend](../../../asset-sources/models/mechanical-library/mechanical-library.blend) is the editable library. It has 12 marked component collections, a catalog scene with instances, a separate collision scene, and the inspection studio used for the contact sheet. Append any Component collection to recover its original pivot and local geometry.
- **mechanical-colliders.glb** is the visual debugging set on the same grid as the combined model. Its collider children retain the matching part ID. Use the JSON descriptors for simulation.
- **mechanical-kit.mjs** is an optional Three.js loader that caches the individual GLBs and creates independent instances with the original pivot or a centered display wrapper.

## Part index

| Part | Use or distinguishing feature | Pivot |
| --- | --- | --- |
| [Vernier spur gear](objects/vernier-spur-gear.glb) | Open-spoke involute ring gear | Shaft center, local +Y axis |
| [Chevron reduction gear](objects/chevron-reduction-gear.glb) | Twin-helix teeth and splined central sleeve | Shaft center, local +Y axis |
| [Angular contact bearing](objects/angular-contact-bearing.glb) | Open ball path with paired races | Rolling plane center, local +Y axis |
| [Indexed bayonet ring](objects/indexed-bayonet-ring.glb) | Three release shoes and six anti-lift dogs | Mating aperture center, local +Y axis |
| [Offset clevis coupler](objects/offset-clevis-coupler.glb) | Double-shear pivot and pin | Cross-pin center, local +Z axis |
| [Triad frame node](objects/triad-frame-node.glb) | Three bored structural sockets | Intersection of the socket centerlines |
| [Axial turbine impeller](objects/axial-turbine-impeller.glb) | Thirteen individually swept metal airfoils | Shaft center, local +Y axis |
| [Stator vane sector](objects/stator-vane-sector.glb) | Fixed vane cassette and indexed curved flange | Parent turbine axis outside the part |
| [Ceramic vacuum feedthrough](objects/ceramic-vacuum-feedthrough.glb) | Ribbed alumina body and copper post | Center of the mounting plane |
| [Alumina terminal block](objects/alumina-terminal-block.glb) | Twin insulated copper bus terminals | Center of the mounting footprint |
| [Sealed servo housing](objects/sealed-servo-housing.glb) | Gasketed output housing with cooling fins | Spindle center, local +Y axis |
| [Photonic logic cartridge](objects/photonic-logic-cartridge.glb) | Shielded die, copper paths and optical window | Chip socket datum, local +Y top |

For each part, `mobile` lists its exported path and measured size. The JSON gives exact local AABB `bounds`, `dimensions` in X/Y/Z metres, `boundingCenterOffsetMetres`, `approximateGroundOffsetMetres`, catalog translations, triangle counts, URLs, and simplified colliders. The ground offset is the distance to the lowest visible surface in the authored pose. The bounding-center offset is useful for dragging or floating arrangements. It is a visual center, not a measured center of mass.

## Frontend use

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { createMechanicalLibrary } from './mechanical-kit.mjs';

const kit = await createMechanicalLibrary({
  loader: new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),
  tier: 'mobile', // Choose desktop for close-ups.
});

const { object, meta } = await kit.instantiate('angular-contact-bearing');
scene.add(object);
// Set object.position from the rigid body's translation and object.quaternion
// from its rotation. meta.colliders are local to this exact authored pivot.
```

For cursor attraction or scrolling, drive a parent transform or rigid-body target from the pointer or scroll timeline. Use `{ centered: true }` for rotation around the visual center in floating compositions. When simulating against that centered wrapper, subtract `boundingCenterOffsetMetres` from each collider center or vertex. Alternatively keep the authored pivot for the physics body and apply the wrapper to presentation only. Use one shared environment map to give the metals readable reflections. Independent instances share geometry and material resources. For large swarms, group repeated opaque meshes into instanced draws and reduce the number of simultaneously active close-up parts.

## Collision descriptors

- **box** uses local `halfExtents` and optional center in metres.
- **cylinder** uses `radius`, `halfHeight`, `center` and `axis`. Cylinder axes are +Y except the clevis cross pin, which is +Z.
- **convexHull** uses arrays of local 3D vertices plus `center`. Attach all shapes for a part to the same rigid body. The five circular through-bored parts use several hulls around the opening. Gear teeth and small fasteners are omitted from the collision silhouette.

The proxies are intended for interaction and stacking. Thin gears and races benefit from smaller fixed physics steps. The verified Rapier drop test used metres, a 1/120 s step, continuous collision detection, and a solid floor. It tested all 12 bodies and checked that rays pass through the five annular bores. Chromium checks decoded each export, verified pivots and dimensions, and matched the visual and collision catalog roots.

