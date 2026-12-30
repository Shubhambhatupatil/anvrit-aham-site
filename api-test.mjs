// Uses a local test stub in place of the model: checks the adapter, not model quality.
import http from 'node:http';
const stub = http.createServer((q,s) => { s.writeHead(200);
  if(q.url.endsWith('/models')) return s.end('{"data":[{"id":"stub"}]}');
  s.write('data: {"choices":[{"delta":{"content":"नम"}}]}\n\nda'); setTimeout(() => s.end('ta: {"choices":[{"delta":{"content":"स्ते"}}]}\n\ndata: [DONE]\n'), 20); }).listen(0);
Object.assign(process.env, { AI_BASE_URL:`http://127.0.0.1:${stub.address().port}`, AI_MODEL:'stub', AI_API_KEY:'k', ACCESS_CODE:'c' });
const { GET, POST } = await import('./api/chat.js');
const send = (body, code='c') => POST(new Request('http://x', { method:'POST', headers:{ 'x-access-code':code }, body:JSON.stringify(body) }));
let failed = 0; const check = (n, ok) => { if(!ok) failed++; console.log(ok?'PASS':'FAIL', n); };
const good = { messages:[{ role:'user', content:'hi' }] };
check('health', (await GET()).status === 200);
check('streams split chunks', await (await send(good)).text() === 'नमस्ते');
check('rejects wrong code', (await send(good,'x')).status === 401);
check('rejects injected system role', (await send({ messages:[{ role:'system', content:'x' }] })).status === 400);
check('rejects long message', (await send({ messages:[{ role:'user', content:'a'.repeat(4001) }] })).status === 413);
delete process.env.AI_API_KEY; check('no key means unavailable', (await send(good)).status === 503);
stub.close(); process.exitCode = failed ? 1 : 0;
