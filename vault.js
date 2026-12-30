// Public search over the approved, openly licensed library.
import { searchVault } from '../vault/search.js';
import chunks from '../vault/index.json' with { type:'json' };
export function GET(request){
  const q = (new URL(request.url).searchParams.get('q') || '').slice(0, 200);
  return Response.json(searchVault(chunks, q, 5).map(({ title, url, license, text }) => ({ title, url, license, excerpt:text.slice(0, 300) })));
}
