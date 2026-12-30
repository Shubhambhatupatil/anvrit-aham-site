// Local run: AI_API_KEY=... ACCESS_CODE=... node dev-server.mjs
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { GET, POST } from './api/chat.js';
const types = { html:'text/html', js:'text/javascript' };
http.createServer(async (req, res) => {
  const path = new URL(req.url, 'http://x').pathname;
  if(path === '/api/chat'){
    const chunks = []; for await (const c of req) chunks.push(c);
    const r = req.method === 'POST' ? await POST(new Request('http://x' + path, { method:'POST', headers:req.headers, body:Buffer.concat(chunks) })) : await GET();
    res.writeHead(r.status, Object.fromEntries(r.headers));
    if(r.body) for await (const c of r.body) res.write(c);
    return res.end();
  }
  const file = path === '/' ? 'index.html' : path.slice(1);
  if(!/^[\w-]+\.(html|js)$/.test(file)){ res.writeHead(404); return res.end(); }
  try { const body = await readFile(new URL(file, import.meta.url)); res.writeHead(200, { 'content-type':types[file.split('.').pop()] }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
}).listen(process.env.PORT || 8000, '127.0.0.1');
