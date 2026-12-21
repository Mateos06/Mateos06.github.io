# KESTREL P-04 · Precision robotic manipulator

An original workshop manipulator with a cast swivel base, two articulated links, a pitch-and-roll wrist, a parallel gripper, and an exposed telescoping ram. The supplied KUMA Heavy Robot R-9000S informed the proportions, modular housings, and articulation. No model geometry, materials, or animation were reused from that reference.

The demo uses the optical-core assembly from the existing AUREL IE-07 asset. The arm lifts it from the titanium source nest, turns it for inspection, seats it in the burgundy receiver, releases it, and returns home. Hide Demo_Workcell for the fixtures and Demo_AUREL_OpticalCore for the payload. The payload is parented to the tool datum. Its baked local keys hold it stationary in the workcell while the jaws are open.

## Deliverables

- [robotic-arm.blend](../../../asset-sources/models/robotic-arm/robotic-arm.blend) — Editable hard-surface meshes, local-axis limits, workcell geometry, individual NLA clips and studio rig. It opens on the pickup shot. Keep one clip's NLA strips enabled across the animated objects when editing.
- **robotic-arm.glb** and **robotic-arm-mobile.glb** — Draco-compressed geometry with uncompressed sampled animation transforms. Desktop: 0.88 MB and 80,236 unique triangles. Mobile: 0.54 MB and 39,992 unique triangles. The mobile build simplifies cylinders, fasteners, bevels and a few payload details while keeping the same controls. The mobile payload uses tinted alpha glass, which avoids the transmission pass.
- **robotic-arm-cycle.mp4** — Labeled full workcell sequence recorded from the desktop GLB in Three.js.
- **preview-*.png** and **thumb-*.webp** — Studio hero, profile, precision-grip detail and seated assembly views.

## Controllable joints

| Pivot | Blender local axis | Three.js local channel | Physical limit | Function |
| --- | --- | --- | --- | --- |
| J1_Base_Yaw | +Z | rotation.y | −165° to +165° | Rotates the turntable |
| J2_Shoulder_Pitch | +Y | negative rotation.z | −67° to +105° | Raises the upper arm |
| J3_Elbow_Pitch | +Y | negative rotation.z | +12° to +151° | Folds the forearm |
| J4_Wrist_Pitch | +Y | negative rotation.z | −35° to +151° | Sets tool inclination |
| J5_Wrist_Roll | +Z | rotation.y | −165° to +165° | Rolls the gripper about the tool axis |
| J6_Jaw_L / J6_Jaw_R | local X | position.x | ±0.729 closed to ±0.875 open | Drives both fingers symmetrically |

TCP_Grip_Center is the tool datum about which the prop is held. Passive_Ram_Barrel and Passive_Ram_Shaft are follower controls, not independent joints. The piston sleeve pivots from the shoulder and its shaft follows an offset mount on the elbow. The visible conduit runs are tied to their respective housings.

## Playback

| Clip | Approximate duration | Action |
| --- | ---: | --- |
| IDLE | 4 s | Slow, small settling movement at home |
| PICK_UP | 3.7 s | Descend with open jaws, close at the source nest, lift vertically |
| ROTATE_COMPONENT | 3 s | Transfer to the inspection point and rotate the captive core |
| PRECISION_INSPECTION | 3.7 s | Two small positional and angular corrections with the jaws closed |
| ASSEMBLY | 4 s | Align at clearance height, lower into the receiver and settle |
| RELEASE | 2.5 s | Open the jaws before retracting, keeping the component seated |
| RETURN_HOME | 3 s | Follow a raised route back to the home pose |

Play those clips in order for a continuous cycle. IDLE begins with the demo core at the source nest. After RETURN_HOME the arm is at home with the part in the receiver. Reset the demo payload to the source to run another full cycle.

The picker trajectory comes from a planar two-link solve beneath J1 yaw, with a wrist correction that keeps the grasp axis vertical. Waypoints use quintic timing for zero endpoint speed and acceleration. The exported clips contain sampled transforms for the joints, ram and payload. No IK solver, Blender constraint evaluator, or runtime parenting change is needed to play the GLB.

## Three.js integration

Load through Three.js GLTFLoader with DRACOLoader pointed at its decoder assets. Joint limits are enforced in Blender and recorded as node extras. Apply the same limits for manual interactions in the frontend. Pause or stop a clip before directly writing its joint transforms, and keep an additional wrapper group for whole-arm placement. Play the demo with a single mixer and no structural crossfade while a component is seated or held. The static stage cameras and studio lights remain in Blender.

For manual control, update the passive ram after moving J3. In the Blender coordinate convention within J2, the barrel starts at (−0.175, −0.355, 0.31). The far end is the elbow pivot at z=1.58 plus J3's Y rotation applied to (−0.15, −0.355, 0.49). Aim its local +Z at the far end and place the rod at the resulting distance along that axis. In GLB coordinates map Blender (x, y, z) to (x, z, −y).


