import test from 'node:test';
import assert from 'node:assert/strict';
import {fetchBookExcerpts,BOOK_PREFIX,BOOK_SECTION} from '../supabase/functions/labs-tutor/books.mjs';
import {validateOutput} from '../supabase/functions/_shared/tutor_contract.mjs';

const row=(extra={})=>({chunk_id:'algebra_elementar:66:12',book_id:'algebra_elementar',book_title:'Tópicos de Álgebra Elementar',kind:'exercicio',heading:'Polinômios',body:'Seja p(x) um polinômio de grau 4...',page_start:66,page_end:66,rank:.4,...extra});
const fetcher=(data,status=200,calls=[])=>async(url,init)=>{calls.push({url,init});return {res:{ok:status<400,status},data};};
const base='https://example.supabase.co';

test('Book excerpts become citable chunks with page references',async()=>{
  const calls=[];
  const out=await fetchBookExcerpts({base,serviceKey:'sb_secret_x',userId:'u1',topicId:'t_9',question:'raízes',level:'avancado',jsonFetch:fetcher([row(),row({chunk_id:'algebra_elementar:67:13',kind:'teoria',page_start:67,page_end:68})],200,calls)});
  assert.equal(out.length,2);
  assert.equal(out[0].chunk_id,BOOK_PREFIX+'algebra_elementar:66:12');
  assert.equal(out[0].topic_id,'t_9');
  assert.equal(out[0].section_id,BOOK_SECTION);
  assert.match(out[0].heading,/p\. 66, exercício/);
  assert.match(out[1].heading,/p\. 67–68, teoria/);
  assert.equal(out[0].sources[0].coverage,'livro pessoal');
  const body=JSON.parse(calls[0].init.body);
  assert.equal(calls[0].url,base+'/rest/v1/rpc/lab_search_books');
  assert.equal(calls[0].init.headers.apikey,'sb_secret_x');
  assert.equal(calls[0].init.headers.Authorization,undefined);
  assert.deepEqual([body.p_user_id,body.p_topic_id,body.p_level,body.p_limit],['u1','t_9','avancado',3]);
});

test('Book chunks pass the citation check like theory chunks',async()=>{
  const out=await fetchBookExcerpts({base,serviceKey:'sb_secret_x',userId:'u1',topicId:'t_9',question:'x',jsonFetch:fetcher([row()])});
  const result=validateOutput({answer:'Veja o exercício.',steps:[],checkQuestion:'?',citationIds:[out[0].chunk_id],needsMoreContext:false},out);
  assert.equal(result.citations[0].id,'livro:algebra_elementar:66:12');
  assert.equal(result.citations[0].sectionId,'livro');
  assert.equal(result.citations[0].sources[0].pages,'p. 66');
});

test('Excerpts respect the remaining character budget',async()=>{
  const long='x'.repeat(5000);
  const rows=[row({body:long}),row({chunk_id:'algebra_elementar:70:1',body:long}),row({chunk_id:'algebra_elementar:71:1',body:long})];
  const out=await fetchBookExcerpts({base,serviceKey:'sb_secret_x',userId:'u1',topicId:'t_9',question:'x',maxChars:2500,jsonFetch:fetcher(rows)});
  assert.deepEqual(out.map(c=>c.body.length),[1800,700],'1800 per excerpt, nothing past the budget');
  assert.deepEqual(await fetchBookExcerpts({base,serviceKey:'sb_secret_x',userId:'u1',topicId:'t_9',question:'x',maxChars:0,jsonFetch:fetcher(rows)}),[]);
});

test('Failures, bad rows and missing inputs never block the tutor',async()=>{
  assert.deepEqual(await fetchBookExcerpts({base,serviceKey:'sb_secret_x',userId:'u1',topicId:'t_9',question:'x',jsonFetch:fetcher({message:'denied'},403)}),[]);
  assert.deepEqual(await fetchBookExcerpts({base,serviceKey:'sb_secret_x',userId:'u1',topicId:'t_9',question:'x',jsonFetch:async()=>{throw new Error('net');}}),[]);
  assert.deepEqual(await fetchBookExcerpts({base,serviceKey:'',userId:'u1',topicId:'t_9',question:'x',jsonFetch:fetcher([row()])}),[]);
  const out=await fetchBookExcerpts({base,serviceKey:'sb_secret_x',userId:'u1',topicId:'t_9',question:'x',level:'hacker',limit:99,jsonFetch:fetcher([row({chunk_id:'../etc'}),row({body:null}),row()])});
  assert.equal(out.length,1,'malformed ids and bodies are dropped');
});

test('Level and limit are bounded before reaching the database',async()=>{
  const calls=[];
  await fetchBookExcerpts({base,serviceKey:'sb_secret_x',userId:'u1',topicId:'t_9',question:'q'.repeat(5000),level:'hacker',limit:99,jsonFetch:fetcher([],200,calls)});
  const body=JSON.parse(calls[0].init.body);
  assert.equal(body.p_level,null);assert.equal(body.p_limit,5);assert.equal(body.p_query.length,1600);
});
