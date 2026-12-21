# LUMEN A-03 · Personal intelligence assistant

LUMEN borrows the supplied clip's warm filaments, overlapping orbits, and bright center. Its geometry is original: three segmented instrument rings, a spherical routing cage, a faceted optical nucleus, and intermittent paths that run outside the chassis. The reference clip has no audio and is not bundled.

## Files

- [intelligence-assistant.blend](../../../asset-sources/models/intelligence-assistant/intelligence-assistant.blend) — Editable Blender project with component meshes, materials, nine NLA states, and a studio rig. The source opens in IDLE. To inspect another state in Blender, enable only tracks with that state's name on the animated objects and play its frame range.
- **intelligence-assistant.glb** — Desktop model with full circuit detail, translucent optical inserts, PBR material factors, and nine clips.
- **intelligence-assistant-widget.glb** — Simplified ring segments, thicker fine traces for small displays, reduced cage detail, and no transparent inserts. It keeps the same named pivots and clips.
- **assistant-controller.mjs** — Three.js state switching, crossfading, optional reduced motion, and normalized audio-envelope input.
- **assistant-states.mp4** — A 14.4-second labeled visual reel rendered from the desktop GLB in Three.js. Each section samples the corresponding clip and is shorter than some of the runtime clips.
- **preview-hero.png**, **preview-profile.png**, **preview-nucleus.png**, and matching WebP thumbnails — Blender studio stills. **preview-states.png** maps the nine states at a glance.

Desktop: 0.82 MB and 35,308 triangles. Widget: 0.47 MB and 15,842 triangles. Both use the same 35-node hierarchy and were verified in Chromium with Three.js.

## Animation states

| Clip | Approx. duration | Playback | Visual cue |
| --- | ---: | --- | --- |
| DORMANT | 8 s | Loop | Aperture retracts into the dark core. Rings barely rock. |
| INITIALIZING | 3 s | Once → IDLE | Rings and signal packets pick up in sequence, then the aperture opens. |
| IDLE | 10 s | Loop | Slow, steady counter-rotation at distinct angles. |
| LISTENING | 5 s | Loop | A two-beat rhythm passes through the rings and aperture. Map microphone input to this state after the user enables it. |
| THINKING | 4 s | Loop | Faster counter-rotation on selected axes with irregular acceleration and a tighter aperture rhythm. |
| SPEAKING | 4 s | Loop | Four measured aperture expansions per cycle. Feed the actual playback envelope through the controller for speech timing. |
| SUCCESS | 2 s | Once → IDLE | A single synchronized flare expands through the center, then relaxes. |
| ERROR | 2.5 s | Once → IDLE | Two amber-red signals with small ring reversals and a recessing core. |
| SHUTDOWN | 3 s | Once → DORMANT | The orbital stages ease down and the aperture retracts. |

The GLBs include mesh geometry, UVs, metallic and roughness factors, emissive material values, desktop alpha blending, and node transform keyframes. Changes to apparent light output come from animated emitter geometry. The runtime can add bloom with Three.js postprocessing, drive actual exposure or emissive intensity, or implement trailing arcs with a time-dependent shader. None of these effects is required for the clips to read. Keep the host camera, environment, and any live audio or microphone workflow in the frontend.

## Integration

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { createAssistantController, rmsAmplitude } from './assistant-controller.mjs';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const file = useWidget
  ? 'intelligence-assistant-widget.glb'
  : 'intelligence-assistant.glb';
const gltf = await loader.loadAsync('/assets/models/intelligence-assistant/' + file);
scene.add(gltf.scene);
const assistant = createAssistantController(gltf, {
  initial: 'DORMANT',
  reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
});

assistant.setState('INITIALIZING');
// In the render loop, with your existing Web Audio analyser:
assistant.update(deltaSeconds, analyser ? rmsAmplitude(analyser, sampleBuffer) : 0);
```

Use a preallocated Float32Array with the same length as analyser.fftSize. Update in seconds. Audio response is smoothed and weighted by state. The controller writes only the two unkeyed audio pivots, so it can run alongside the clip mixer. Call dispose when unmounting the widget.

Use LUMEN_A03 for placement or cursor offsets. Ring_Meridian, Ring_Equator, and Ring_Oblique rotate inside their inclined mounts. Cage_Lattice, Orbit_Weave, Nucleus, and Signal_Meridian/Equator/Oblique remain independently accessible. Audio_Rig and Audio_Nucleus are reserved for live amplitude. Crown_Indicator and Warning_Indicator are the normal and warning inserts. For direct ring control while a clip is playing, rotate a ring's mount or an additional parent rather than overwriting the keyed ring itself.


