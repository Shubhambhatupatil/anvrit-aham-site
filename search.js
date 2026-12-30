// Keyword (BM25) search, with cosine similarity added when chunks and query have embeddings.
export const tokens = s => s.toLowerCase().match(/[\p{L}\p{M}\p{N}]{2,}/gu) || [];
const STOP = new Set('the and for are with that this what how is of to in on an it be as by or from does do can me explain'.split(' '));
const cosine = (a,b) => { let d=0,x=0,y=0; for(let i=0;i<a.length;i++){ d+=a[i]*b[i]; x+=a[i]*a[i]; y+=b[i]*b[i]; } return d/Math.sqrt(x*y || 1); };
export function searchVault(chunks, query, limit = 3, vector){
  const terms = [...new Set(tokens(query))].filter(t => !STOP.has(t));
  const docs = chunks.map(c => tokens(c.title + ' ' + c.text));
  const average = docs.reduce((s,d) => s + d.length, 0) / (docs.length || 1);
  const df = terms.map(t => docs.filter(d => d.includes(t)).length);
  return chunks.map((c,i) => {
    let score = terms.reduce((s,t,k) => {
      const f = docs[i].filter(w => w === t).length;
      return f ? s + Math.log(1 + (docs.length-df[k]+.5)/(df[k]+.5)) * f*2.2/(f + 1.2*(.25 + .75*docs[i].length/average)) : s;
    }, 0);
    if(vector && c.vector){ const sim = cosine(vector, c.vector); if(sim > .75) score += 10*sim; }
    return { ...c, score };
  }).filter(c => c.score > 1).sort((a,b) => b.score - a.score).slice(0, limit);
}
export async function embed(texts){          // optional OpenAI-compatible embeddings service
  const { EMBED_BASE_URL:url, EMBED_MODEL:model, EMBED_API_KEY:key } = process.env;
  if(!url || !model) return null;
  const r = await fetch(url + '/embeddings', { method:'POST', headers:{ 'content-type':'application/json', ...(key && { authorization:'Bearer ' + key }) }, body:JSON.stringify({ model, input:texts }) });
  if(!r.ok) throw new Error('Embedding service error ' + r.status);
  return (await r.json()).data.map(d => d.embedding);
}
