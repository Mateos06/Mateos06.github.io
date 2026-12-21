
import { AnimationMixer, LoopOnce, LoopRepeat, MathUtils } from 'three';

export const assistantStates = Object.freeze({
  DORMANT: { loop: true, signal: 0.08 },
  INITIALIZING: { loop: false, next: 'IDLE', signal: 0.55 },
  IDLE: { loop: true, signal: 0.32 },
  LISTENING: { loop: true, signal: 0.80 },
  THINKING: { loop: true, signal: 0.50 },
  SPEAKING: { loop: true, signal: 1 },
  SUCCESS: { loop: false, next: 'IDLE', signal: 0.45 },
  ERROR: { loop: false, next: 'IDLE', signal: 0.20 },
  SHUTDOWN: { loop: false, next: 'DORMANT', signal: 0 },
});

export function createAssistantController(gltf, { initial = 'IDLE', reducedMotion = false } = {}) {
  const mixer = new AnimationMixer(gltf.scene);
  const rig = gltf.scene.getObjectByName('Audio_Rig');
  const nucleus = gltf.scene.getObjectByName('Audio_Nucleus');
  if (!rig || !nucleus) throw new Error('Missing LUMEN audio pivots');

  const actions = new Map();
  for (const [name, settings] of Object.entries(assistantStates)) {
    const clip = gltf.animations.find(clip => clip.name === name);
    if (!clip) throw new Error('Missing LUMEN clip: ' + name);
    const action = mixer.clipAction(clip);
    action.setLoop(settings.loop ? LoopRepeat : LoopOnce, settings.loop ? Infinity : 1);
    action.clampWhenFinished = !settings.loop;
    actions.set(name, action);
  }

  let state, current, level = 0, pending;
  const retired = new Map();
  function setState(name, fadeSeconds = 0.20) {
    const next = actions.get(name);
    if (!next) throw new RangeError('Unknown LUMEN state: ' + name);
    if (next === current) return;
    pending = undefined;
    const prior = current;
    const duration = reducedMotion ? 0 : Math.max(0, fadeSeconds);
    const settings = assistantStates[name];
    retired.delete(next);
    next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
    if (reducedMotion) {
      next.time = settings.loop ? 0 : next.getClip().duration;
      next.paused = true;
    }
    if (prior && duration) {
      prior.crossFadeTo(next, duration, false);
      retired.set(prior, duration);
    } else if (prior) {
      prior.stop();
    }
    state = name;
    current = next;
    if (reducedMotion) mixer.update(0);
  }
  const finished = ({ action }) => {
    if (action === current) pending = assistantStates[state].next;
  };
  mixer.addEventListener('finished', finished);
  setState(initial, 0);

  return {
    get state() { return state; },
    setState,
    update(dt, amplitude = 0) {
      dt = MathUtils.clamp(dt, 0, 0.1);
      mixer.update(reducedMotion ? 0 : dt);
      if (pending) setState(pending);
      for (const [action, remaining] of retired) {
        if (remaining <= dt) {
          action.stop();
          retired.delete(action);
        } else retired.set(action, remaining - dt);
      }
      const input = Number.isFinite(amplitude) ? MathUtils.clamp(amplitude, 0, 1) : 0;
      const target = reducedMotion ? 0 : input * assistantStates[state].signal;
      level = MathUtils.damp(level, target, target > level ? 14 : 7, dt);
      rig.scale.setScalar(1 + 0.045 * level);
      nucleus.scale.setScalar(1 + 0.20 * level);
      return level;
    },
    dispose() {
      mixer.removeEventListener('finished', finished);
      mixer.stopAllAction();
      mixer.uncacheRoot(gltf.scene);
      rig.scale.setScalar(1);
      nucleus.scale.setScalar(1);
    }
  };
}

export function rmsAmplitude(analyser, buffer) {
  analyser.getFloatTimeDomainData(buffer);
  let squared = 0;
  for (const sample of buffer) squared += sample * sample;
  return MathUtils.clamp(Math.sqrt(squared / buffer.length) * 3.5, 0, 1);
}

