import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createAssistantController } from '../assets/models/intelligence-assistant/assistant-controller.mjs';
import { exhibits, drawerModel, sculptureParts, roomFiles, workshop } from './design.mjs';

export function createStudio() {
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.dataset.renderer = 'workshop';
  const compact = matchMedia('(max-width:850px)').matches || navigator.connection?.saveData;
  let density = Math.min(devicePixelRatio, compact ? 1.25 : 1.65);
  renderer.setPixelRatio(density);
  renderer.setClearColor(0, 0);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(32, 1, 0.025, 100);
  const environment = new RoomEnvironment(),
    pmrem = new T.PMREMGenerator(renderer);
  const reflections = pmrem.fromScene(environment, 0.025);
  scene.environment = reflections.texture;
  scene.environmentIntensity = 1.25;
  environment.dispose();
  pmrem.dispose();
  scene.add(new T.HemisphereLight(0xfff6df, 0x635747, 1.25));
  for (const [x, y, z, intensity, color] of [
    [-3, 5, 4, 3.1, 0xffefcc],
    [3, 3, -3, 2.2, 0xffffff],
  ]) {
    const light = new T.DirectionalLight(color, intensity);
    light.position.set(x, y, z);
    scene.add(light);
  }
  const shadow = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: { strength: { value: 0.15 } },
      vertexShader: 'varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.999,1.);}',
      fragmentShader:
        'uniform float strength;varying vec2 at;void main(){vec2 q=(at-vec2(.5,.155))/vec2(.32,.064);float f=exp(-dot(q,q)*2.4);gl_FragColor=vec4(.13,.10,.055,f*strength);}',
    }),
  );
  shadow.frustumCulled = false;
  shadow.renderOrder = -10;
  scene.add(shadow);
  const drag = { x: 0, y: 0, target: 0, pitch: 0, hold: false },
    pointer = new T.Vector2(0, 0);
  const decoder = new DRACOLoader().setDecoderPath('/decoders/');
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).setDRACOLoader(decoder);
  let host,
    mode,
    item,
    visual,
    mixer,
    action,
    lum,
    bodies = [],
    frame = 0,
    previous = 0,
    epoch = 0,
    progress = 0,
    stageSpin = 0,
    slow = 0,
    dead = false;
  const posed = new T.Box3(),
    focus = new T.Vector3(),
    extent = new T.Vector3();
  let selection,
    layout,
    roomCamera,
    inspection = 0;
  let forced = false,
    roomTime = 0;
  const ray = new T.Raycaster(),
    cache = new Map(),
    timer = { value: 0 };
  const orientation = new T.Group();
  scene.add(orientation);
  const load = (url) => {
    if (!cache.has(url))
      cache.set(
        url,
        loader
          .loadAsync(url, (e) => {
            if (
              mode === 'hero' &&
              e.lengthComputable &&
              url === exhibits[item]?.[compact ? 'mobile' : 'desktop']
            )
              document.querySelector('#interaction-note').textContent =
                'Loading exhibit · ' + Math.round((100 * e.loaded) / e.total) + '%';
          })
          .catch((e) => {
            cache.delete(url);
            throw e;
          }),
      );
    return cache.get(url);
  };
  function normalize(root) {
    const box = new T.Box3().setFromObject(root),
      center = box.getCenter(new T.Vector3()),
      size = box.getSize(new T.Vector3());
    const frame = new T.Group();
    frame.add(root);
    frame.position.copy(center).negate();
    const scaled = new T.Group();
    scaled.add(frame);
    scaled.scale.setScalar(2 / Math.max(size.x, size.y, size.z));
    return scaled;
  }
  function clearSelection() {
    if (selection) {
      selection.mesh.material = selection.original;
      selection.highlighted.forEach(material => material.dispose());
      selection = null;
    }
  }
  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    previous = 0;
    clearSelection();
    lum?.dispose();
    lum = null;
    mixer?.stopAllAction();
    if (mixer) mixer.uncacheRoot(mixer.getRoot());
    mixer = null;
    action = null;
    if (visual) orientation.remove(visual);
    visual = null;
    bodies = [];
    orientation.rotation.set(0, 0, 0);
    host?.classList.remove('live');
    drag.target = drag.pitch = stageSpin = 0;
    drag.hold = false;
  }
  function resize() {
    if (!host || !visual) return;
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const resizeObserver = new ResizeObserver(resize);
  let projectScreen;
  async function presentProject(root) {
    const screen = root.getObjectByName('Screen_Surface');
    if (!screen) return;
    projectScreen ??= new T.TextureLoader()
      .loadAsync('/media/paradigmcart-engine.webp')
      .then((map) => {
        map.flipY = false;
        map.colorSpace = T.SRGBColorSpace;
        return new T.MeshBasicMaterial({ map, toneMapped: false });
      })
      .catch(() => {
        projectScreen = undefined;
        return null;
      });
    const material = await projectScreen;
    if (material) screen.material = material;
  }
  async function show(node, kind, index = 0) {
    const request = ++epoch;
    clear();
    resizeObserver.disconnect();
    host = node;
    mode = kind;
    item = index;
    if (!host || dead) {
      canvas.remove();
      return;
    }
    camera.fov = kind === 'room' ? 63 : 32;
    camera.updateProjectionMatrix();
    scene.background = kind === 'room' ? new T.Color(0x514c44) : null;
    roomTime = 0;
    inspection = 0;
    canvas.remove();
    shadow.visible = kind === 'hero';
    const roomZones = [
      [0, 1, 2, 3, 4, 5, 6],
      [0, 2, 4],
      [0, 3, 4],
    ][index] ?? [0, 1];
    const urls =
      kind === 'room'
        ? roomZones.map((i) => roomFiles[i])
        : kind === 'guide'
          ? [drawerModel]
          : kind === 'contact'
            ? sculptureParts
            : [compact ? exhibits[index].mobile : exhibits[index].desktop];
    try {
      const models = await Promise.all(urls.map(load));
      if (kind === 'room') {
        layout ??= await fetch(workshop + 'workshop-layout.json').then((r) => {
          if (!r.ok) throw Error('Workshop plan unavailable');
          return r.json();
        });
        roomCamera =
          index === 2
            ? {
                positionCurve: [
                  [1.2, 2.2, -2],
                  [2.3, 2, -3],
                  [3.1, 1.9, -3.8],
                ],
                targetCurve: [
                  [5.6, 1.2, -5.5],
                  [6, 1.25, -5.5],
                  [6.4, 1.25, -5.5],
                ],
              }
            : layout.cameras.find(
                (c) => c.id === (index === 1 ? 'engineering-approach' : 'workshop-flythrough'),
              );
      }
      if (request !== epoch || dead) return;
      visual = new T.Group();
      orientation.add(visual);
      for (const [i, g] of models.entries()) {
        const obj = g.scene.clone(true);
        if (kind === 'room') {
          visual.add(obj);
          for (const exhibit of layout.exhibits) {
            const anchor = obj.getObjectByName(exhibit.anchor);
            if (anchor) {
              const part = await load('/assets/models/' + exhibit.mobile);
              const mounted = part.scene.clone(true);
              if (exhibit.anchor === 'Anchor_ATRIUM_South') await presentProject(mounted);
              if (request !== epoch) return;
              anchor.add(mounted);
            }
          }
          continue;
        }
        if (kind === 'hero' && index === 2) {
          await presentProject(obj);
          if (request !== epoch) return;
        }
        const wrapper = normalize(obj);
        visual.add(wrapper);
        if (kind === 'contact') {
          const home = new T.Vector2(
            ...[
              [-0.62, 0.29],
              [0.48, 0.36],
              [0.16, -0.63],
            ][i],
          );
          wrapper.scale.multiplyScalar([0.58, 0.43, 0.49][i]);
          wrapper.position.set(home.x, home.y, 0);
          wrapper.rotation.set(0.78, 0.25 * i, 0.24 * i);
          bodies.push({ wrapper, home, v: new T.Vector2(), r: [0.49, 0.36, 0.42][i] });
          continue;
        }
        if (kind === 'guide') {
          lum = createAssistantController(
            { scene: obj, animations: g.animations },
            { initial: 'INITIALIZING' },
          );
          continue;
        }
        mixer = new T.AnimationMixer(obj);
        const clip = T.AnimationClip.findByName(g.animations, exhibits[index].clip);
        if (clip) {
          action = mixer.clipAction(clip);
          action.setLoop(T.LoopOnce, 1);
          action.clampWhenFinished = true;
          action.play();
          action.paused = true;
        }
        if (index === 0)
          obj.traverse((o) => {
            for (const m of [].concat(o.material ?? [])) {
              if (m.userData.aurelPulse || !m.emissive || m.emissive.getHex() === 0) continue;
              m.userData.aurelPulse = true;
              m.onBeforeCompile = (shader) => {
                shader.uniforms.workshopTime = timer;
                shader.fragmentShader =
                  'uniform float workshopTime;\n' +
                  shader.fragmentShader.replace(
                    '#include <emissivemap_fragment>',
                    '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= 0.96 + 0.11 * sin(workshopTime * 1.4);',
                  );
              };
            }
          });
      }
      host.append(canvas);
      resizeObserver.observe(host);
      resize();
      draw(performance.now());
      host.classList.add('live');
      node.dispatchEvent(new Event('studio-ready'));
    } catch (e) {
      if (request === epoch) {
        clear();
        canvas.remove();
        node.dispatchEvent(new Event('studio-failed'));
      }
    }
  }
  function physics(dt, t) {
    for (const [i, b] of bodies.entries()) {
      const p = b.wrapper.position;
      const dx = p.x - pointer.x * 1.55,
        dy = p.y - pointer.y * 1.15,
        d = Math.max(0.12, Math.hypot(dx, dy));
      const impulse = Math.max(0, 0.86 - d) * (drag.hold ? 11 : 3.5);
      b.v.x += (8 * (b.home.x - p.x) + (impulse * dx) / d - 3 * b.v.x) * dt;
      b.v.y += (8 * (b.home.y - p.y) + (impulse * dy) / d - 3 * b.v.y) * dt;
      p.x += b.v.x * dt;
      p.y += b.v.y * dt;
      b.wrapper.rotation.y = t * 0.12 * (i % 2 ? -1 : 1);
      b.wrapper.rotation.z = 0.15 * Math.sin(t * 0.4 + i);
    }
    for (let i = 0; i < bodies.length; i++)
      for (let j = i + 1; j < bodies.length; j++) {
        const a = bodies[i],
          b = bodies[j],
          pa = a.wrapper.position,
          pb = b.wrapper.position,
          n = new T.Vector2(pb.x - pa.x, pb.y - pa.y);
        const d = n.length(),
          over = a.r + b.r - d;
        if (over <= 0 || !d) continue;
        n.multiplyScalar(1 / d);
        pa.x -= (n.x * over) / 2;
        pa.y -= (n.y * over) / 2;
        pb.x += (n.x * over) / 2;
        pb.y += (n.y * over) / 2;
        const speed = (b.v.x - a.v.x) * n.x + (b.v.y - a.v.y) * n.y;
        if (speed < 0) {
          a.v.addScaledVector(n, speed * 0.76);
          b.v.addScaledVector(n, -speed * 0.76);
        }
      }
  }
  function draw(now) {
    if (!host || !visual || document.hidden || dead) {
      frame = 0;
      return;
    }
    const elapsed = previous ? (now - previous) / 1000 : 1 / 60,
      dt = Math.min(0.045, elapsed);
    previous = now;
    timer.value += dt;
    if (elapsed > 0.045 && previous) slow++;
    else slow = Math.max(0, slow - 1);
    if (slow > 24 && density > 0.85) {
      density = Math.max(0.85, density - 0.25);
      renderer.setPixelRatio(density);
      resize();
      slow = 0;
    }
    const aspect = Math.max(0.3, camera.aspect),
      fit = Math.max(1, 1 / aspect);
    if (mode === 'hero') {
      const top = host.closest('.hero').getBoundingClientRect().top;
      progress = T.MathUtils.clamp((-top + 12) / (host.closest('.hero').offsetHeight * 0.75), 0, 1);
      inspection = T.MathUtils.damp(inspection, forced ? 1 : progress, 7, dt);
      progress = inspection;
      if (action) {
        action.time = action.getClip().duration * progress;
        mixer.update(0);
      }
      stageSpin = T.MathUtils.damp(stageSpin, drag.target + pointer.x * 0.1, 7, dt);
      orientation.rotation.set(
        item === 0 ? 0.76 + drag.pitch + pointer.y * 0.045 : drag.pitch,
        stageSpin + (item === 0 ? -0.28 : 0.42),
        item === 0 ? -0.19 : 0,
      );
      const dist = (item === 0 ? 3.85 : 4.2) * fit + (item === 0 ? progress * 0.45 : 0);
      if (item === 0 && progress > 0.01) {
        orientation.updateMatrixWorld(true);
        posed.setFromObject(visual);
        posed.getCenter(focus);
        posed.getSize(extent);
        const spread = T.MathUtils.smoothstep(progress, 0, 0.3);
        const fitDistance =
          extent.z * 0.5 +
          (Math.max(extent.y, extent.x / aspect) * 0.56) /
            Math.tan(T.MathUtils.degToRad(camera.fov) / 2);
        focus.multiplyScalar(spread);
        camera.position.set(
          focus.x,
          focus.y + 0.34,
          focus.z + T.MathUtils.lerp(dist, Math.max(dist, fitDistance), spread),
        );
        camera.lookAt(focus.x, focus.y + 0.08 * (1 - spread), focus.z);
      } else {
        camera.position.set(0, 0.34, dist);
        camera.lookAt(0, 0.08, 0);
      }
    } else if (mode === 'room') {
      roomTime += dt;
      const section = host.closest('section').getBoundingClientRect();
      const t = T.MathUtils.smootherstep(
        T.MathUtils.clamp(
          (roomTime / 15) * 0.25 +
            ((innerHeight - section.top) / (innerHeight + section.height)) * 0.75,
          0,
          1,
        ),
        0,
        1,
      );
      const curve = (points) =>
        new T.Vector3(
          ...points.map(
            (_, k) =>
              (1 - t) ** 2 * points[0][k] + 2 * (1 - t) * t * points[1][k] + t * t * points[2][k],
          ),
        );
      camera.position.copy(curve(roomCamera.positionCurve));
      camera.lookAt(curve(roomCamera.targetCurve));
    } else if (mode === 'contact') {
      physics(dt, timer.value);
      camera.position.set(0, 0, 4.25 * fit);
      camera.lookAt(0, 0, 0);
    } else {
      lum?.update(dt);
      orientation.rotation.y = 0.2 * Math.sin(timer.value * 0.22);
      camera.position.set(0.25, 0.24, 3.85 * fit);
      camera.lookAt(0, 0, 0);
    }
    renderer.render(scene, camera);
    frame = requestAnimationFrame(draw);
  }
  function pos(e) {
    const b = host.getBoundingClientRect();
    pointer.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2);
  }
  let downX = 0,
    downY = 0;
  canvas.addEventListener('pointerdown', (e) => {
    drag.hold = true;
    downX = drag.x = e.clientX;
    downY = drag.y = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    pos(e);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!host) return;
    pos(e);
    if (drag.hold) {
      drag.target += (e.clientX - drag.x) * 0.012;
      drag.pitch = T.MathUtils.clamp(drag.pitch + (e.clientY - drag.y) * 0.003, -0.35, 0.35);
      drag.x = e.clientX;
      drag.y = e.clientY;
    }
  });
  canvas.addEventListener('pointerup', (e) => {
    drag.hold = false;
    if (mode !== 'hero' || Math.hypot(downX - e.clientX, downY - e.clientY) > 6) return;
    pos(e);
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObject(visual, true)[0];
    clearSelection();
    if (hit) {
      const original = hit.object.material;
      const highlighted = [].concat(original).map(material => {
        const copy = material.clone();
        copy.onBeforeCompile = material.onBeforeCompile;
        copy.emissive?.setHex(0x382012);
        return copy;
      });
      selection = {mesh: hit.object, original, highlighted};
      hit.object.material = Array.isArray(original) ? highlighted : highlighted[0];
      const label = hit.object.name.replace(/[_|]+/g, ' ').trim();
      document.querySelector('#interaction-note').textContent = label || exhibits[item].name;
    }
  });
  canvas.addEventListener('pointercancel', () => (drag.hold = false));
  canvas.addEventListener('pointerleave', () => {
    if (!drag.hold) pointer.set(0, 0);
  });
  const visibility = () => {
    if (!document.hidden && visual && !frame) {
      previous = 0;
      frame = requestAnimationFrame(draw);
    }
  };
  document.addEventListener('visibilitychange', visibility);
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    dead = true;
    clear();
    host?.dispatchEvent(new Event('studio-failed'));
  });
  return {
    show,
    inspect: (value) => (forced = value),
    turn: (amount) => (drag.target += amount),
    state: (name) => lum?.setState(name),
    dispose() {
      dead = true;
      ++epoch;
      clear();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      canvas.remove();
      for (const pending of cache.values())
        pending
          .then((g) =>
            g.scene.traverse((o) => {
              o.geometry?.dispose();
              for (const m of [].concat(o.material ?? [])) {
                for (const v of Object.values(m)) if (v?.isTexture) v.dispose();
                m.dispose();
              }
            }),
          )
          .catch(() => {});
      decoder.dispose();
      projectScreen?.then((material) => {
        material?.map.dispose();
        material?.dispose();
      });
      reflections.dispose();
      shadow.geometry.dispose();
      shadow.material.dispose();
      renderer.dispose();
      cache.clear();
    },
  };
}
