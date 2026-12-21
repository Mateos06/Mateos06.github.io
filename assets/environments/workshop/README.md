# Private Workshop / 04

An original private engineering laboratory built around a north-facing panoramic window and a clear circulation route from the south entrance. Concrete piers and graphite steel frame the space. Warm linear fixtures, restrained oxide-red cabinetry, and champagne hardware connect it visually to the portfolio equipment.

![Top-view workshop layout](workshop-plan.png)

The interior is about **18 × 15.6 m**, with a **4.8 m** structural ceiling. The central aisle remains open from the entrance to the AUREL plinth. Engineering and prototype assembly occupy the west foreground, the robot cell sits behind them, and a glazed research alcove occupies the northeast. The east gallery has two reusable ATRIUM bays with neutral screens.

## Blender source and lighting

[private-workshop.blend](../../../asset-sources/environments/workshop/private-workshop.blend) contains both scenes, shared editable architecture and furnishings, packed materials, seven web-zone collections, six animated camera objects, and additional still cameras.

| Scene | Setup |
| --- | --- |
| **DAYLIGHT** | Soft north-window illumination, an angled sun, and a brighter portal bounce. |
| **CINEMATIC** | A dark exterior, localized amber fixture bounce, cool window reflections, and dedicated workbench, robot, and AUREL lights. |

Open the scene selector to switch looks. Objects and camera actions are shared, and lighting collections are separate. Existing portfolio models are placed as editable source collections. The architecture uses the existing AUREL intelligence engine, KESTREL robotic arm, and two ATRIUM displays. No project content is invented.

## Web sections

The seven GLBs share one origin. The browser build contains **25,069 triangles and 1.10 MB** of architectural modules in total, before fetching any exhibit models. Materials are batched within each zone. Load the shell and entrance first, then stream neighboring zones as the visitor proceeds. The distant exterior is optional outside north-facing views.

| Section | Geometry | File size |
| --- | ---: | ---: |
| [Architecture](modules/architecture.glb) | 3,792 triangles | 231 KB |
| [Entrance](modules/entrance.glb) | 2,725 triangles | 149 KB |
| [Engineering and assembly](modules/engineering.glb) | 6,740 triangles | 220 KB |
| [Robotics](modules/robotics.glb) | 2,065 triangles | 95 KB |
| [Research](modules/research.glb) | 4,498 triangles | 166 KB |
| [Invention gallery](modules/gallery.glb) | 4,557 triangles | 162 KB |
| [Exterior](modules/exterior.glb) | 692 triangles | 78 KB |

Blender coordinates are +Z up and +Y north. The web modules are glTF Y-up with north along **−Z**. Units are metres. Import each module directly under a shared scene group without translation. Attach the independent model GLB to the existing named anchor node within that module. Use the anchor transform **or** the manifest coordinates, never both. AUREL's anchor includes the cradle tilt. Cloning the ATRIUM scene under its second anchor lets both bays share mesh and material assets while retaining separate local transforms.

[workshop-layout.json](workshop-layout.json) lists module files, exhibit anchors and LOD paths, encoded video paths, camera curves, and starter lighting values. The architecture uses a Meshopt decoder; the separately loaded KESTREL exhibit uses Draco. Prefer the mobile exhibit versions when multiple zones are on screen. The build keeps architecture and animated exhibit assets separate so a low-end device can stage them at different distances.

### Three.js loading sketch

~~~js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const base = new URL('/assets/environments/workshop/', location.origin);
const layout = await fetch(new URL('workshop-layout.json', base)).then(r => r.json());
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const loaded = new Map();

function loadZone(id) {
  if (!loaded.has(id)) {
    const zone = layout.modules.find(module => module.id === id);
    if (!zone) throw new RangeError('Unknown workshop zone: ' + id);
    loaded.set(id, loader.loadAsync(new URL(zone.file, base).href).then(gltf => {
      scene.add(gltf.scene);
      return gltf.scene;
    }).catch(error => {
      loaded.delete(id);
      throw error;
    }));
  }
  return loaded.get(id);
}

await Promise.all(['architecture', 'entrance'].map(loadZone));
// Trigger additional loadZone calls from the current camera or room.
~~~

Scene-level sky, studio lights, and baked Cycles shadows stay in Blender; the architectural GLBs retain emissive fixtures, surface color textures, UVs, and glass. Rebuild the two looks in Three.js with the manifest's light values and your environment map and shadow settings. Start with the packaged backgrounds on low-end devices or while WebGL loads.

## Camera paths and backgrounds

Every named path is a separate camera with a 24 fps editable action. Positions and look targets follow separate quadratic curves with eased endpoints. The 768 × 432 MP4 previews are separate from the modular geometry. They were rendered in Cycles at every fourth source frame and interpolated to 24 fps. The Blender file retains the native paths for higher-resolution renders.

| Camera | Length | Rendered lighting |
| --- | ---: | --- |
| [Entrance reveal](videos/entrance-reveal.mp4) | 4.5 s | Daylight |
| [Workshop flythrough](videos/workshop-flythrough.mp4) | 5.1 s | Cinematic |
| [Approach to the engineering workstation](videos/engineering-approach.mp4) | 3.8 s | Cinematic |
| [Intelligence engine reveal](videos/engine-reveal.mp4) | 4.2 s | Cinematic |
| [Movement toward the invention displays](videos/invention-displays.mp4) | 3.9 s | Cinematic |
| [Final architectural pullback](videos/architectural-pullback.mp4) | 5.3 s | Cinematic |

Eight 1600 × 900 background PNGs cover the entrance, engineering, robotics, research, AUREL and gallery, plus matched daylight and cinematic wides. WebP copies are included for browser use.


