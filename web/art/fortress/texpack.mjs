import {createRequire} from 'module';import fs from 'fs';import path from 'path';
const [root,...jobs]=process.argv.slice(2);const {chromium}=createRequire(root+'/x.js')('playwright-core');const b=await chromium.launch({channel:'chrome'}),p=await b.newPage();
for(const j of jobs){const [src,out,size,q='.86']=j.split('|');const mime=src.endsWith('png')?'png':'jpeg';
 const d=await p.evaluate(async([u,s,q])=>{const bmp=await createImageBitmap(await (await fetch(u)).blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'});const c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(bmp,0,0,s,s);return c.toDataURL('image/webp',q);},[`data:image/${mime};base64,`+fs.readFileSync(src).toString('base64'),+size,+q]);
 fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,Buffer.from(d.split(',')[1],'base64'));console.log(path.basename(out),Math.round(fs.statSync(out).size/1024)+' KB');}
await b.close();
