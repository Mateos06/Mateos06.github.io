
import {
  AnimationMixer, CanvasTexture, LoopOnce, MeshBasicMaterial,
  SRGBColorSpace, TextureLoader, VideoTexture,
} from 'three';

const clipNames = [
  'CHAMBER_OPEN', 'CHAMBER_CLOSE', 'PLATFORM_RISE',
  'PRODUCT_ROTATE', 'PROJECT_ACTIVATE', 'PROJECT_TRANSITION',
];

export function createProjectDisplay(gltf, { reducedMotion = false } = {}) {
  const root = gltf.scene;
  const find = (name) => {
    const object = root.getObjectByName(name);
    if (!object) throw new Error('Missing display node: ' + name);
    return object;
  };
  const screen = find('Screen_Surface');
  const holder = find('Optional_DeviceHolder');
  const mount = find('Product_Mount');
  const spots = ['Project_Spot_L', 'Project_Spot_R'].map(find);
  const nativePower = spots.map(light => light.intensity);
  const original = screen.material;
  const media = new MeshBasicMaterial({ toneMapped: false, color: 0xffffff });
  const mixer = new AnimationMixer(root);
  const slots = new Map();
  const actions = new Map(clipNames.map(name => {
    const clip = gltf.animations.find(clip => clip.name === name);
    if (!clip) throw new Error('Missing display clip: ' + name);
    const action = mixer.clipAction(clip).setLoop(LoopOnce, 1);
    action.clampWhenFinished = true;
    return [name, action];
  }));

  const state = { door: 0, lift: 0, rotation: 0, active: 0, transition: 0 };
  const targets = { open: false, raised: false, spinning: false, active: false };
  let pending = null;
  let playingTransition = false;
  let owned = null;
  let disposed = false;
  let request = 0;

  function show(texture, takeOwnership = false) {
    if (owned && owned !== texture) owned.dispose();
    owned = takeOwnership ? texture : owned === texture ? owned : null;
    if (texture) {
      texture.flipY = false;
      texture.colorSpace = SRGBColorSpace;
      texture.needsUpdate = true;
      media.map = texture;
      media.needsUpdate = true;
      screen.material = media;
    } else {
      screen.material = original;
      media.map = null;
    }
  }

  function pose(slot, name, amount) {
    const action = actions.get(name);
    const previous = slots.get(slot);
    if (previous !== action) {
      previous?.stop();
      action.reset().play();
      action.paused = true;
      slots.set(slot, action);
    }
    const duration = action.getClip().duration;
    // Blender starts its exported track at frame 1 at 24 fps.
    action.time = Math.min(duration, 1 / 24 + amount * (duration - 1 / 24));
  }

  function progress(value, target, dt, seconds) {
    if (reducedMotion) return target;
    if (value < target) return Math.min(target, value + dt / seconds);
    return Math.max(target, value - dt / seconds);
  }

  function update(dt) {
    if (disposed) return;
    dt = Math.max(0, Math.min(0.10, Number.isFinite(dt) ? dt : 0));
    state.door = progress(state.door, Number(targets.open), dt, 2.67);
    state.lift = progress(state.lift, Number(targets.raised), dt, 2.50);
    state.active = progress(state.active, Number(targets.active), dt, 2.50);
    if (targets.spinning && !reducedMotion) state.rotation = (state.rotation + dt / 10) % 1;

    if (playingTransition) {
      const previous = state.transition;
      state.transition = progress(previous, 1, dt, 2);
      if (previous < 0.5 && state.transition >= 0.5 && pending) {
        show(pending.texture, pending.owned);
        pending = null;
      }
      if (state.transition === 1) playingTransition = false;
    }

    pose('door', targets.open ? 'CHAMBER_OPEN' : 'CHAMBER_CLOSE', targets.open ? state.door : 1 - state.door);
    pose('lift', 'PLATFORM_RISE', state.lift);
    pose('spin', 'PRODUCT_ROTATE', state.rotation);
    pose('active', 'PROJECT_ACTIVATE', state.active);
    pose('transition', 'PROJECT_TRANSITION', state.transition);
    mixer.update(0);
    const glow = state.active * state.active * (3 - 2 * state.active);
    spots.forEach((light, i) => { light.intensity = nativePower[i] * (0.05 + 0.95 * glow); });
  }

  function cancelPending() {
    if (pending?.owned) pending.texture.dispose();
    pending = null;
    playingTransition = false;
    state.transition = 0;
  }

  function replace(texture, transition, takeOwnership = false) {
    cancelPending();
    if (transition && !reducedMotion) {
      pending = { texture, owned: takeOwnership };
      playingTransition = true;
    } else show(texture, takeOwnership);
  }

  holder.visible = false;
  update(0);

  return {
    screen, holder, mount, update,
    setChamber(open) { targets.open = Boolean(open); },
    setRaised(raised) { targets.raised = Boolean(raised); },
    setSpinning(spinning) { targets.spinning = Boolean(spinning); },
    setActive(active) { targets.active = Boolean(active); },
    setHolderVisible(visible) { holder.visible = Boolean(visible); },
    setTexture(texture, { transition = false } = {}) {
      request++;
      replace(texture, transition);
    },
    async loadImage(url, { transition = false } = {}) {
      const id = ++request;
      const texture = await new TextureLoader().loadAsync(url);
      if (disposed || id !== request) {
        texture.dispose();
        return false;
      }
      replace(texture, transition, true);
      return true;
    },
    setCanvas(canvas, { transition = false } = {}) {
      request++;
      const texture = new CanvasTexture(canvas);
      replace(texture, transition, true);
      return texture;
    },
    setVideo(video, { transition = false } = {}) {
      request++;
      const texture = new VideoTexture(video);
      replace(texture, transition, true);
      return texture;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      request++;
      cancelPending();
      mixer.stopAllAction();
      mixer.uncacheRoot(root);
      show(null);
      media.dispose();
      spots.forEach((light, i) => { light.intensity = nativePower[i]; });
    },
  };
}

