// Excerpts from the owner's personal book library (private.lab_book_chunks),
// fetched through the server-only RPC lab_search_books with the secret key and
// the already authenticated user id. Failures never block the tutor: without
// book excerpts it answers from the authored theory alone.
//
// Each excerpt comes back in the same shape as a theory chunk, so the handler
// can append it to the chunks it already turns into material, sources and
// citable ids: {chunk_id:'livro:<book>:<page>:<n>', topic_id, section_id:'livro',
// heading, body, sources:[{title,pages,coverage:'livro pessoal',note}]}.
const KINDS={teoria:'teoria',exemplo:'exemplo resolvido',exercicio:'exercício',exercicio_resolvido:'exercício resolvido'};
const LEVELS=new Set(['base','medio','avancado']);
const CHUNK_ID=/^[a-z0-9_]{3,40}:\d{1,4}:\d{1,6}$/;
export const BOOK_PREFIX='livro:';
export const BOOK_SECTION='livro';

export async function fetchBookExcerpts({base,serviceKey,userId,topicId,question,level=null,limit=3,maxChars=5400,jsonFetch}){
  if(!serviceKey||!userId||!topicId||!(maxChars>0))return [];
  try{
    const r=await jsonFetch(base+'/rest/v1/rpc/lab_search_books',{method:'POST',headers:{apikey:serviceKey,'Content-Type':'application/json'},
      body:JSON.stringify({p_user_id:userId,p_topic_id:topicId,p_query:String(question||'').slice(0,1600),p_level:LEVELS.has(level)?level:null,p_limit:Math.min(Math.max(limit|0,1),5)})});
    if(!r.res.ok||!Array.isArray(r.data))return [];
    const pages=x=>x.page_start===x.page_end?`p. ${x.page_start}`:`p. ${x.page_start}–${x.page_end}`;
    let left=Math.min(maxChars,9000);
    return r.data.filter(x=>x&&typeof x.chunk_id==='string'&&CHUNK_ID.test(x.chunk_id)&&typeof x.body==='string').slice(0,5).flatMap(x=>{
      // Citation authorization follows the transmitted text: no budget, no chunk.
      const body=x.body.slice(0,Math.min(1800,left));left-=body.length;
      if(!body.trim())return [];
      const title=String(x.book_title||'Livro').slice(0,160);
      const kind=KINDS[x.kind]||'trecho';
      return [{chunk_id:BOOK_PREFIX+x.chunk_id,topic_id:topicId,section_id:BOOK_SECTION,
        heading:`${title} (${pages(x)}, ${kind})`,body,
        sources:[{title:title.slice(0,240),pages:pages(x).slice(0,100),coverage:'livro pessoal',note:(kind+(x.heading?` · ${String(x.heading).slice(0,200)}`:'')).slice(0,300)}]}];
    });
  }catch{return [];}
}
