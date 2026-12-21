# Portfolio lighting studios

[Lighting comparison](lighting-reference.png) · [WebP comparison](lighting-reference.webp) · [Shared materials](../materials/README.md)

[portfolio-lighting-studios.blend](../../asset-sources/lighting/portfolio-lighting-studios.blend) opens in DARK_CINEMATIC and contains four named scenes. Each has a marked appendable rig collection with area lights, a curved seamless sweep, and a camera. Worlds and exposure are stored in their corresponding scenes. The reference subject collection is separate.

| Scene | Setup | Typical use |
| --- | --- | --- |
| WHITE_EDITORIAL | Broad silk key, fill card, and backdrop wash | Clean product photography and light-background thumbnails |
| DARK_CINEMATIC | Narrow warm key, cool contour, and champagne edge | Metal silhouettes, optical cores, and low-key product close-ups |
| WARM_WORKSHOP | Warm overhead and task strips with cooler window bounce | Benchtop tools, prototypes, and warm workshop inserts |
| NEUTRAL_TECHNICAL | Balanced neutral fills, overhead key, and rear separation | Technical stills, exploded views, and material comparisons |

Use the scene selector to switch rigs. To keep the supplied world, exposure, camera, and lights together, append the full scene from the Blender file and replace its reference subject. To light an existing scene, append only the named rig collection, choose its camera and match the world and exposure from the corresponding source scene. Leave the sweeps behind if the destination already has a background.

The product examples are sized around a 100 mm sample at the source scene's unit scale. Place the subject around the origin with its base at Z=0. Larger subjects need a proportional rig resize and exposure adjustment. WARM_WORKSHOP is a reusable task-light pattern; adapt it to the scale and openings of the target room. The lights are designed for Cycles area-light reflections and soft shadows. For glTF and Three.js, build the equivalent look with an environment map, supported lights, and postprocessing in the application.

