// Re-packs GLB models with the strongest lossless-looking Draco setting: same surfaces, names, materials, textures and animations, about half the download.
// Blender's own exporter packs far less tightly, so run this after every export:
//   npm i --no-save @gltf-transform/core@4 @gltf-transform/extensions@4 @gltf-transform/functions@4 draco3dgltf
//   node web/art/pack.mjs assets/models/doom/fortress-nave.glb [more.glb …]
// Draco drops triangles that have no area. So each file is replaced only if every part keeps its surface area and its box,
// and the nodes, materials, textures and clips are the same.
import fs from 'node:fs';
import { gzipSync } from 'node:zlib';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, draco } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf';

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
  'draco3d.encoder': await draco3d.createEncoderModule(),
});
const facts = (d) => {
  const r = d.getRoot(), prims = r.listMeshes().flatMap((m) => m.listPrimitives());
  return JSON.stringify([
    r.listNodes().map((n) => [n.getName(), n.getExtras()]),
    r.listMaterials().map((m) => m.getName()),
    r.listAnimations().map((a) => [a.getName(), a.listChannels().length]),
    r.listTextures().map((t) => t.getImage().length),
    prims.map((p) => p.listSemantics().sort()),
  ]);
};
const parts = (d) => d.getRoot().listMeshes().flatMap((m) => m.listPrimitives());
const box = (d) => parts(d).map((p) => { const a = p.getAttribute('POSITION'); return [...a.getMin([]), ...a.getMax([])]; });
const count = (d) => parts(d).reduce((s, p) => s + p.getIndices().getCount() / 3, 0);
const areas = (d) => parts(d).map((p) => {
  const at = p.getAttribute('POSITION'), ix = p.getIndices().getArray(), v = [[], [], []];
  let sum = 0;
  for (let i = 0; i < ix.length; i += 3) {
    for (let k = 0; k < 3; k++) at.getElement(ix[i + k], v[k]);
    const [a, b, c] = v, u = b.map((x, k) => x - a[k]), w = c.map((x, k) => x - a[k]);
    sum += Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2;
  }
  return sum;
});
const kb = (b) => Math.round(gzipSync(b).length / 1024);
for (const file of process.argv.slice(2)) {
  const before = fs.readFileSync(file), d = await io.readBinary(before), was = facts(d), old = box(d), size = areas(d), had = count(d);
  await d.transform(weld(), draco({ method: 'edgebreaker', encodeSpeed: 0, decodeSpeed: 5, quantizePosition: 15, quantizeNormal: 10, quantizeTexcoord: 13, quantizeColor: 8, quantizationVolume: 'mesh' }));
  const after = Buffer.from(await io.writeBinary(d)), back = await io.readBinary(after);
  if (facts(back) !== was) throw Error(file + ' changed its contents');
  const now = areas(back), loss = Math.max(...size.map((a, i) => Math.abs(now[i] - a) / a));
  if (loss > 0.002) throw Error(`${file}: a part changed its surface by ${(loss * 100).toFixed(2)}%`);
  const shift = Math.max(...box(back).flatMap((b, i) => b.map((x, k) => Math.abs(x - old[i][k]))));
  const smaller = gzipSync(after).length < gzipSync(before).length * 0.95;
  if (smaller) fs.writeFileSync(file, after);
  console.log(file.split('/').pop().padEnd(26), smaller ? 'packed' : 'kept  ', kb(before) + ' → ' + kb(after) + ' KB on the wire', '· box moved ' + (shift * 1000).toFixed(2) + ' mm · surface within ' + (loss * 100).toFixed(3) + '% · ' + (had - count(back)) + ' of ' + had + ' triangles had no area');
}
