
import { Group, Vector3 } from 'three';

export async function createMechanicalLibrary({
  base = '/assets/models/mechanical-library/',
  loader,
  tier = 'desktop',
} = {}) {
  if (!loader?.loadAsync) throw new TypeError('Pass a configured Three.js GLTFLoader.');
  const root = new URL(base, globalThis.location?.href);
  const response = await fetch(new URL('components.json', root));
  if (!response.ok) throw new Error('Unable to load component metadata: ' + response.status);
  const catalog = await response.json();
  const index = new Map(catalog.parts.map(part => [part.id, part]));
  const cache = new Map();

  function get(id) {
    const part = index.get(id);
    if (!part) throw new RangeError('Unknown mechanical component: ' + id);
    return part;
  }

  function ready(id) {
    const part = get(id);
    if (!cache.has(id)) {
      const file = tier === 'mobile' ? part.mobile?.file ?? part.file : part.file;
      const promise = loader.loadAsync(new URL(file, root).href).then(gltf => {
        const model = gltf.scene.getObjectByName(id);
        if (!model) throw new Error('Missing component root: ' + id);
        return model;
      }).catch(error => {
        cache.delete(id);
        throw error;
      });
      cache.set(id, promise);
    }
    return cache.get(id);
  }

  return {
    catalog,
    get,
    async preload(ids) {
      await Promise.all(ids.map(ready));
    },
    async instantiate(id, { centered = false } = {}) {
      const meta = get(id);
      const component = (await ready(id)).clone(true);
      if (!centered) return { object: component, component, meta };
      const center = new Vector3(...meta.boundingCenterOffsetMetres);
      const object = new Group();
      object.name = id + '_Centered';
      object.add(component);
      component.position.sub(center);
      return { object, component, meta };
    },
  };
}


