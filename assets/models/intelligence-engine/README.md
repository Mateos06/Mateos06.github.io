
# AUREL IE-07 | Vector Inference Engine

AUREL is an original six-cassette aerospace inference engine. The titanium shell carries a six-coil field rotor and a separate graduated index rotor. Radial burgundy keepers retain the housing while three titanium spokes suspend the optical assembly. Warm segmented light guides identify the active aperture.

## Files

- [intelligence-engine.blend](../../../asset-sources/models/intelligence-engine/intelligence-engine.blend) — Editable Blender 5.3 source. The interactive assembly and photography rig occupy separate collections. Packed directional normal texture, two independent rotors, six individually animated radial locks, five still cameras and a keyed assembly camera and five named NLA clips are included. The file opens at the assembled end of the assembly animation. To preview another clip in Blender, enable only its NLA track on the animated objects and play from frame 1 at 24 fps.
- **intelligence-engine.glb** — Desktop asset. Includes UVs, PBR materials, smoked glass transmission, a packed 256 × 256 tangent-space brushing map, and all five clips.
- **intelligence-engine-mobile.glb** — Mobile asset. Uses fewer radial segments and coil samples, meshes consolidated within their original pivots, solid smoked glass, and material factors with zero texture downloads. The main pivots and animation names match desktop.
- **intelligence-engine-assembly.mp4** — Studio assembly film at 960 × 720, 24 fps, about 5.2 seconds, encoded as H.264. The keyed camera is named Camera / 05 Assembly Film in Blender.
- **preview-*.png** and **thumb-*.webp** — Hero, core detail, lock and coil detail, exploded view and plan stills with browser-sized thumbnails.

## Moving parts

| Pivot name | Function |
| --- | --- |
| 01_RearPressureShell | Rear plate, ribs, seal and structural foundation |
| 02_CircuitBackplane | Graphite laminate, copper traces and ceramic vias |
| 03_FieldRotor | Inner bearing, six copper windings, alumina terminals and bus shoes |
| 04_SegmentedTitaniumHousing | Machined outer ring, louvers, cassette caps and serial plaque |
| 05_Lock_01_Radial through 05_Lock_06_Radial | Six radial latches with gold keepers and captive hardware |
| 06_IndexRotor | Independent outer rotor, polished wire edge and graduated collar |
| 07_CoreSuspension | Three spokes, ceramic shoes and routed copper feeds |
| 08_OpticalCore | Suspended case, smoked glass, retaining ring and recessed aperture |
| 09_EmitterIris | Warm-white and amber emissive inserts under the core pivot |

Meshes below the pivots have descriptive names in Blender. Highlight and pick by pivot for stable behavior across the two exports. Model coordinates use positive Y for the front face of the rotor in glTF, with the rotor center on the Y axis. The assembled model is approximately 4.46 × 1.19 × 4.88 glTF units (X × Y × Z). Apply any site scaling to a wrapper group.

Measured delivery budgets:

| Model | GLB size | Triangles | Material primitives | Embedded images |
| --- | ---: | ---: | ---: | ---: |
| Desktop | 2.02 MB | 101,012 | 214 | 1 |
| Mobile | 1.08 MB | 49,432 | 112 | 0 |

## Animation clips

| Clip | Approximate length | Use |
| --- | --- | --- |
| IDLE | 5 s | Loop. Subtle independent rotor indexing and aperture breathing. |
| EXPLODE | 4.5 s | Play once from assembled to spaced layers. |
| ASSEMBLE | 4.5 s | Play once or scrub from fully exploded to seated. |
| ACTIVATE | 2.5 s | Rotor indexing and a staged aperture opening. |
| SHUTDOWN | 2.5 s | Rotor settling and aperture closure. |

Activation is encoded as mesh motion on the separate emissive iris. To keep the device off during an extended hold after SHUTDOWN, retain the final action pose. The host page can also tune material emissive intensity and bloom. The GLBs contain neither studio cameras nor lights. A neutral HDR environment or a studio reflection rig is needed to reproduce the metal finish on the website.

## Three.js integration

Load the mobile GLB on the lower quality tier. An application using a quality setting can choose the model explicitly using the same path map. Set your Three.js environment map and tone mapping before tuning the core bloom. The model uses `EXT_meshopt_compression`, so register the decoder before loading. For scroll, keep ASSEMBLE as the only enabled action in this mixer. When switching to another clip, stop the current action and switch control modes so two tracks do not write the same pivot simultaneously.

~~~js
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const folder = '/assets/models/intelligence-engine/';
const file = mobileQuality ? 'intelligence-engine-mobile.glb' : 'intelligence-engine.glb';
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const gltf = await loader.loadAsync(folder + file);

const rotationRig = new THREE.Group();
scene.add(rotationRig);
rotationRig.add(gltf.scene);

const mixer = new THREE.AnimationMixer(gltf.scene);
const clip = THREE.AnimationClip.findByName(gltf.animations, 'ASSEMBLE');
const assemble = mixer.clipAction(clip);
assemble.setLoop(THREE.LoopOnce, 1);
assemble.clampWhenFinished = true;
assemble.play();
assemble.paused = true;

const picking = /^(01_RearPressureShell|02_CircuitBackplane|03_FieldRotor|04_SegmentedTitaniumHousing|05_Lock_0[1-6]_Radial|06_IndexRotor|07_CoreSuspension|08_OpticalCore|09_EmitterIris)$/;
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

export function setAssemblyProgress(progress) {
  assemble.time = THREE.MathUtils.clamp(progress, 0, 1) * clip.duration;
  mixer.update(0);
}

export function updateParallax(ndcX, ndcY, dt) {
  rotationRig.rotation.x = THREE.MathUtils.damp(rotationRig.rotation.x, -ndcY * 0.14, 6, dt);
  rotationRig.rotation.z = THREE.MathUtils.damp(rotationRig.rotation.z, -ndcX * 0.14, 6, dt);
}

export function pickComponent(clientX, clientY, canvas, camera) {
  const viewport = canvas.getBoundingClientRect();
  pointer.set(
    ((clientX - viewport.left) / viewport.width) * 2 - 1,
    1 - ((clientY - viewport.top) / viewport.height) * 2
  );
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObject(gltf.scene, true)[0];
  for (let node = hit?.object; node && node !== rotationRig; node = node.parent) {
    if (!node.isMesh && picking.test(node.name)) return node;
  }
  return null;
}
~~~

Pass the selected pivot to your outline pass, or traverse it and highlight its descendant meshes. Keep live camera motion in the host page. Leave an assembled poster visible while the GLB loads and use the assembled frame with cursor motion disabled if reduced motion is requested.




