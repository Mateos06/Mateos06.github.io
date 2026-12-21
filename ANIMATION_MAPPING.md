# Animation mapping

All five animated families expose identical clip names across their two tiers. The audit sampled interior frames in Three.js and found 68 of 68 export-level clip instances with changing channels. The registry lists the actual duration and target names for every clip in every GLB.

| Family | Clips and timeline |
| --- | --- |
| AUREL | **IDLE** loops rotor and aperture motion. **EXPLODE** and **ASSEMBLE** are one-shot structural opposites. **ACTIVATE** opens the emitter iris and starts the visual core, and **SHUTDOWN** eases it closed. Use one structural clip at a time. When scrubbing assembly, set the paused action time from scroll progress and evaluate the mixer with a zero delta. |
| LUMEN | **DORMANT**, **IDLE**, **LISTENING**, **THINKING**, **SPEAKING** loop. **INITIALIZING**, **SUCCESS**, **ERROR** play once and return to IDLE. **SHUTDOWN** plays once and enters DORMANT. Audio amplitude acts on the dedicated wrappers independently of clip keys. |
| KESTREL | **IDLE** starts with the core in the source nest. Run **PICK_UP** → **ROTATE_COMPONENT** → **PRECISION_INSPECTION** → **ASSEMBLY** → **RELEASE** → **RETURN_HOME**. The core remains in the receiver after return. Reset before starting a new demonstration. Keep crisp continuity through the grip/release boundaries by preserving the baked local payload transforms. |
| ATRIUM | **CHAMBER_OPEN** and **CHAMBER_CLOSE** share door bindings. **PLATFORM_RISE**, **PRODUCT_ROTATE**, **PROJECT_ACTIVATE** and **PROJECT_TRANSITION** address separate systems. Use the controller for spotlight dimming and swap verified media at the midpoint of the transition. |
| Helmet, local rights hold | **FACEPLATE_OPEN**, **FACEPLATE_CLOSE**, **FULL_DISASSEMBLY**, **FULL_ASSEMBLY**, **SYSTEM_ACTIVATION**, **SENSOR_SCAN**, **IDLE**. The faceplate follows translation and lift before rotation. The sensor-only clips use aperture geometry. |

Keep the mixer attached to the export root, including any nested pivots. Cursor movement affects a parent wrapper. When replacing per-model runtime materials for highlighting or changing an exhibit, preserve ownership and selection state across transitions. AUREL and LUMEN's baked illumination cues use emissive geometry transforms. Actual light intensity, bloom and audio-derived behavior belong to the frontend.

## Workshop camera paths

The workshop source has six separate editable cameras at 24 fps. The web layout JSON supplies browser curve positions, look targets and the associated MP4 paths for **Entrance reveal**, **Workshop flythrough**, **Engineering approach**, **Engine reveal**, **Invention displays** and **Architectural pullback**. Evaluate the path and look target together. The browser camera belongs to the app. The materials, lighting library and static mechanical kit have no asset animation clips.

[Workshop layout and camera curves](assets/environments/workshop/workshop-layout.json) · [LUMEN state controller](assets/models/intelligence-assistant/assistant-controller.mjs) · [ATRIUM display controller](assets/models/project-display/project-display-controller.mjs)
