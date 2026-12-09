/* Executes the book-library migration in PostgreSQL/WASM. Auth roles and
   auth.uid() are local fixtures that mirror hosted Supabase (service_role has
   no SELECT on auth.users). */
import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const dir=path.join(root,'supabase/migrations');
const file=suffix=>fs.readFileSync(path.join(dir,fs.readdirSync(dir).find(n=>n.endsWith(suffix))),'utf8');
const A='11111111-1111-4111-8111-111111111111',B='22222222-2222-4222-8222-222222222222';
const db=new PGlite(),checks=[];
const ok=name=>{checks.push(name);console.log('OK',name);};
async function role(name,fn,sub=null){await db.exec('set role '+name);if(sub)await db.query("select set_config('request.jwt.claim.sub',$1,false)",[sub]);try{return await fn();}finally{await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub','',false)");}}
async function denied(fn){let code=null;try{await fn();}catch(e){code=e.code;}assert.equal(code,'42501','Operation should be denied');}
const chunk=(id,extra={})=>({chunk_id:id,kind:'teoria',heading:'Polinômios',body:'Um polinômio de grau n tem no máximo n raízes reais. Pelo teorema do resto, p(a) é o resto da divisão por x - a.',page_start:10,page_end:10,topic_ids:['t_9'],topic_scores:[0.4],has_formula:true,...extra});
const book={book_id:'algebra_elementar',subject:'Matemática',title:'Tópicos de Álgebra Elementar',level:'avancado',extraction:{fractions:3}};
const imp=(owner,b,chunks,replace=false)=>db.query('select public.lab_import_book($1,$2::jsonb,$3::jsonb,$4) as n',[owner,JSON.stringify(b),JSON.stringify(chunks),replace]);
try{
  await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin bypassrls;
    create schema auth;create table auth.users(id uuid primary key);grant usage on schema auth to service_role, authenticated;
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
    insert into auth.users values('${A}'),('${B}');`);
  await db.exec(file('_labs_theory_tutor.sql'));await db.exec(file('_labs_tutor_user_check.sql'));await db.exec(file('_labs_book_library.sql'));
  ok('Migration executes after the theory and user-check migrations');

  for(const r of ['anon','authenticated'])await role(r,async()=>{
    await denied(()=>db.query('select * from private.lab_book_chunks'));
    await denied(()=>db.query('select * from private.lab_books'));
    await denied(()=>imp(A,book,[chunk('algebra_elementar:10:0')]));
    await denied(()=>db.query("select * from public.lab_search_books($1,'t_9','raízes')",[A]));
  },A);
  ok('Browsers (anonymous or signed in) cannot read the library or call its functions');

  await role('service_role',async()=>{
    const n=(await imp(A,book,[chunk('algebra_elementar:10:0'),chunk('algebra_elementar:11:1',{kind:'exercicio',body:'Determine as raízes do polinômio x^2 - 5x + 6 e verifique pelo teorema do resto.',topic_ids:['t_9','t_8'],topic_scores:[0.3,0.2]}),chunk('outro_livro:1:2')],true)).rows[0].n;
    assert.equal(n,2,'chunks of another book id are ignored');
    assert.equal((await imp(A,book,[chunk('algebra_elementar:10:0')],true)).rows[0].n,1);
    assert.equal((await db.query('select count(*)::int n from private.lab_book_chunks')).rows[0].n,1,'replace removes the previous import');
    await imp(A,book,[chunk('algebra_elementar:11:1',{kind:'exercicio',body:'Determine as raízes do polinômio x^2 - 5x + 6 e verifique pelo teorema do resto.',topic_ids:['t_9','t_8'],topic_scores:[0.3,0.2]})]);
    assert.equal((await db.query('select count(*)::int n from private.lab_book_chunks')).rows[0].n,2,'later batches append');
  });
  ok('Imports are idempotent per book and ignore blocks from other books');

  await role('service_role',async()=>{
    await denied(()=>imp(B,book,[chunk('algebra_elementar:12:3')]));
    await assert.rejects(()=>imp('99999999-9999-4999-8999-999999999999',book,[]),/INVALID_USER/);
    await assert.rejects(()=>imp(A,book,[chunk('algebra_elementar:13:4',{body:'curto'})]),/check/i);
    await assert.rejects(()=>imp(A,book,[chunk('algebra_elementar:13:5',{topic_ids:['t_1','t_2','t_3','t_4'],topic_scores:[1,1,1,1]})]),/check/i);
  });
  ok('Another user cannot overwrite a book; unknown users and invalid blocks are refused');

  await role('service_role',async()=>{
    const rows=(await db.query("select * from public.lab_search_books($1,'t_9','quais são as raízes?','avancado',9)",[A])).rows;
    assert.ok(rows.length>=1&&rows.length<=5);
    assert.equal(rows[0].book_title,'Tópicos de Álgebra Elementar');
    assert.ok(rows.every(r=>r.page_start>=1));
    assert.equal((await db.query("select * from public.lab_search_books($1,'t_8','raízes')",[A])).rows.length,1,'secondary topic ids are searchable');
    assert.equal((await db.query("select * from public.lab_search_books($1,'t_1','raízes')",[A])).rows.length,0,'topic filter is mandatory');
    assert.equal((await db.query("select * from public.lab_search_books($1,'t_9','raízes')",[B])).rows.length,0,'another owner sees nothing');
    assert.equal((await db.query("select * from public.lab_search_books($1,'t_9','',null,0)",[A])).rows.length,1,'empty query falls back to the topic; limit is at least 1');
  });
  ok('Search is restricted to the owner and topic, accepts any word of the question and bounds the limit');

  await role('authenticated',async()=>{await denied(()=>db.query('select count(*) from private.lab_book_chunks'));},A);
  const {rows:fn}=await db.query("select proname,prosecdef from pg_proc where proname in ('lab_import_book','lab_search_books')");
  assert.equal(fn.length,2);assert.ok(fn.every(f=>f.prosecdef===false));
  ok('Library functions run with the caller privileges (no SECURITY DEFINER)');
  console.log(JSON.stringify({status:'passed',checks:checks.length}));
}catch(e){console.error(e);console.log(JSON.stringify({status:'failed',checks:checks.length,error:String(e.message||e)}));process.exitCode=1;}
