/* Upload book blocks to the owner's private library through the server-only
   RPC public.lab_import_book. The secret key comes from the environment (set by
   import_books.ps1 from a hidden prompt) and is never printed or written.

   Usage: node books/import_books.mjs --owner <uuid> <book_id> [<book_id> ...]
*/
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://ttgldhjpivfpbqwyugkp.supabase.co';
const KEY = process.env.LABS_SUPABASE_SECRET_KEY || '';
const args = process.argv.slice(2);
const owner = args[args.indexOf('--owner') + 1];
const books = args.filter((a, i) => a !== '--owner' && args[i - 1] !== '--owner');
if (!KEY.startsWith('sb_secret_')) { console.error('Chave secreta ausente (use import_books.ps1).'); process.exit(2); }
if (!/^[0-9a-f-]{36}$/.test(owner || '')) { console.error('Informe --owner <uuid>.'); process.exit(2); }
const manifest = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(HERE, 'manifest.json'), 'utf8')).books.map(b => [b.id, b]));

async function rpc(body) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(BASE + '/rest/v1/rpc/lab_import_book', {
      method: 'POST', headers: {apikey: KEY, 'Content-Type': 'application/json'}, body: JSON.stringify(body)});
    const text = await res.text();
    if (res.ok) return JSON.parse(text);
    if (res.status >= 500 && attempt < 3) { await new Promise(r => setTimeout(r, 1500 * (attempt + 1))); continue; }
    throw new Error(`HTTP ${res.status}: ${text.slice(0, 300)}`);
  }
}

let total = 0;
for (const id of books) {
  const meta = manifest[id];
  if (!meta) throw new Error('Livro desconhecido: ' + id);
  const chunks = fs.readFileSync(path.join(HERE, 'work', 'chunks', id + '.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l))
    .map(c => ({chunk_id: c.id, kind: c.kind, heading: (c.heading || '').slice(0, 300), body: c.text.slice(0, 4000),
                page_start: c.page_start, page_end: c.page_end, topic_ids: c.topic_ids, topic_scores: c.topic_scores, has_formula: c.has_formula}))
    // Search always filters by topic: an excerpt with no topic could never be found.
    .filter(c => c.body.length >= 40 && Array.isArray(c.topic_ids) && c.topic_ids.length > 0);
  const reportPath = path.join(HERE, 'work', 'text', id + '.report.json');
  const report = fs.existsSync(reportPath) ? JSON.parse(fs.readFileSync(reportPath, 'utf8')) : {};
  delete report.decode_examples;
  const book = {book_id: id, subject: meta.subject, title: meta.title, level: meta.level || 'medio', extraction: report};
  let sent = 0;
  for (let i = 0; i < chunks.length; i += 300) {
    const n = await rpc({p_owner: owner, p_book: book, p_chunks: chunks.slice(i, i + 300), p_replace: i === 0});
    sent += n;
  }
  total += sent;
  console.log(`${id}: ${sent} trechos enviados`);
}
console.log(`Total: ${total} trechos.`);
