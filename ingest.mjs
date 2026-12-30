// Downloads ONLY the approved sources, records provenance, builds index.json. Run: node vault/ingest.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { embed } from './search.js';
const at = f => new URL(f, import.meta.url);
const sources = JSON.parse(await readFile(at('sources.json'))), chunks = [];
for(const s of sources){
  const r = await fetch(s.url); if(!r.ok) throw new Error(`${r.status} ${s.url}`);
  const text = await r.text();
  Object.assign(s, { retrieved:new Date().toISOString().slice(0,10), bytes:Buffer.byteLength(text), sha256:createHash('sha256').update(text).digest('hex') });
  await writeFile(at(`docs/${s.id}.md`), text);
  if(s.id.endsWith('license')) continue;
  let part = '';
  const push = () => { if(part.trim().length > 80) chunks.push({ id:s.id, title:s.title, url:s.url, license:s.license, text:part.trim().slice(0,1500) }); part = ''; };
  for(const p of text.split(/\n\s*\n/)){ if(part.length + p.length > 1200) push(); part += p + '\n\n'; }
  push();
}
for(let i=0;i<chunks.length;i+=32){
  const vectors = await embed(chunks.slice(i,i+32).map(c => c.text));
  if(!vectors) break;
  vectors.forEach((v,k) => chunks[i+k].vector = v);
}
await writeFile(at('sources.json'), JSON.stringify(sources, null, 1));
await writeFile(at('index.json'), JSON.stringify(chunks));
console.log(sources.map(s => `${s.id} ${s.bytes} B`).join('\n'), `\n${chunks.length} chunks, embeddings: ${chunks[0]?.vector ? 'yes' : 'no'}`);
