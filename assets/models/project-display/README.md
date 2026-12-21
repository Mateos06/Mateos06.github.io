# ATRIUM D-06 · Modular invention display

A reusable project bay with a machined graphite plinth, burgundy service pockets, champagne trim, clear glazing, and an independent lift and turntable. The screen and turntable are empty by design. Supply an approved project asset at runtime to use the same display for different work.

## Deliverables

- [project-display.blend](../../../asset-sources/models/project-display/project-display.blend) — Editable hard-surface parts, six NLA clips, two display spotlights, and four studio views. The source opens with the chamber open and the pedestal raised. The optional holder's mesh is hidden for renders by default.
- **project-display.glb** and **project-display-mobile.glb** — Meshopt-compressed models with the same component names, animation clips, 16:9 UV layout, and two embedded directional spotlights. The mobile version reduces radial subdivisions and vent and fastener detail.
- **project-display-controller.mjs** — Controller for independent animation, media replacement, two-light dimming, and reduced motion.
- **preview-*.png** and **thumb-*.webp** — The open bay, closed glazing, lift mechanism, and optional holder. No demo products or simulated project screenshots are present.

Desktop: 0.85 MB and 34,934 triangles. Mobile: 0.42 MB and 14,582 triangles. Both exports contain the same 46 named nodes and both embedded lights.

## Part map

| Node | Function |
| --- | --- |
| ATRIUM_D06 | Root for placement or a viewer rotation rig |
| Chassis | Precision-machined plinth, feet, anchors and worktop |
| Service_Pockets, Enclosure_Roof, Enclosure_FixedGlazing | Mechanical frame, guide tracks and transparent roof, side and rear panes |
| Door_L_Inner, Door_L_Outer, Door_R_Inner, Door_R_Outer | Four telescoping protective leaves. Left and right pairs each run on two separate depth lanes. |
| Lift_Guide, Lift_Carriage | Fixed collar and telescoping piston. Travel is 0.37 model units. |
| Product_Pedestal | Independent 360° turntable under the lift |
| Product_Mount | Attachment point on the platen. Set the submitted model's bottom to local zero. |
| Optional_DeviceHolder | Removable angled holder under Product_Mount. The controller hides it by default. |
| Screen_Module, Screen_Surface | Mechanical cassette and a dedicated replaceable 16:9 quad. The readable face points toward positive Z in glTF. |
| Spotlight_L_Swivel, Spotlight_R_Swivel | Swivels with two KHR_lights_punctual spotlights |
| Activation_Indicator, Transition_ScanBar | Emissive physical indicators, separate from the replaceable media |

The bay is about 4.7 × 3.1 × 2.7 model units in glTF X/Y/Z. The usable turntable diameter is approximately 1.38 model units. Leave clearance around the asset and scale it with a wrapper group when integrating it into the site. The door pairs disappear into the side pockets without changing the overall cabinet footprint.

## Clips and independence

| Clip | Approx. duration | Operation |
| --- | ---: | --- |
| CHAMBER_OPEN | 2.7 s | Four leaves move into their service pockets on staggered strokes. |
| CHAMBER_CLOSE | 2.7 s | Reverse of the open path. |
| PLATFORM_RISE | 2.5 s | Raises the assembly and mounted product. Scrub backwards to lower it. |
| PRODUCT_ROTATE | 10 s | One full revolution. Loop on its own track. |
| PROJECT_ACTIVATE | 2.5 s | Swivels the spotlights toward the pedestal and reveals the status strip. |
| PROJECT_TRANSITION | 2 s | A narrow scan bar crosses the screen. Swap the texture at the midpoint. |

Door motion, lift, spin, activation, and media transition target separate nodes. CHAMBER_OPEN and CHAMBER_CLOSE both own the door tracks, so use one at a time. GLBs bake the motion and embed spotlight positions and optics. Live light levels, content ownership and timing, and actual screen pixels are handled by the frontend. The controller dims and raises the spot power alongside the activation clip.

## Reusing one bay for multiple projects

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { createProjectDisplay } from './project-display-controller.mjs';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const model = useMobile ? 'project-display-mobile.glb' : 'project-display.glb';
const gltf = await loader.loadAsync('/assets/models/project-display/' + model);
scene.add(gltf.scene);
const display = createProjectDisplay(gltf, {
  reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
});

display.setChamber(true);
display.setRaised(true);
display.setActive(true);
display.setSpinning(true);

// Call once the project has a verified image URL.
await display.loadImage(verifiedProjectImageUrl, { transition: true });

// In the application's render loop:
display.update(deltaSeconds);
```

Use setVideo(video, options) with a video element you manage, or setCanvas(canvas, options) with a canvas you update. For canvas updates after the first frame, set needsUpdate on the returned texture. A video element's playback, mute, and user-gesture handling remain with the application. Use 16:9 input or letterbox onto a 16:9 canvas to preserve composition. Set a caller-owned Three.js texture directly with setTexture(texture, options). Passing null restores the neutral surface. The controller disposes the textures it creates when replaced or unmounted. Add verified 3D models under display.mount, or call setHolderVisible(true) to expose the optional cradle.


