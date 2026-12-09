'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const crypto=require('node:crypto');
const {makeContext,Evt}=require('../tests/dom_harness');
const html=fs.readFileSync('Exatas_Labs_Questoes_Integradas.html','utf8');
const h=makeContext(html);h.ctx.AbortController=AbortController;
let currentEmail='';
h.ctx.fetch=async(url,init)=>{
 if(url.includes('/auth/v1/otp')){currentEmail=JSON.parse(init.body).email;return new Response('{}');}
 if(url.includes('/auth/v1/verify'))return new Response(JSON.stringify({access_token:'abc.def.ghi',expires_in:3600,user:{id:currentEmail,email:currentEmail}}));
 if(url.includes('/auth/v1/logout'))return new Response(null,{status:204});
 if(url.includes('/functions/v1/labs-tutor'))return new Response(JSON.stringify({answer:'Resposta privada da conta de teste.',steps:['Etapa um.'],checkQuestion:'O que significa?',citations:[{id:'t_1:introducao'}],needsMoreContext:false}));
 throw Error('Unexpected endpoint');
};
vm.createContext(h.ctx);
for(const m of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))vm.runInContext(m[1].replace(/window\.EXATAS_TUTOR_CONFIG=\{[^;]+\};/,'window.EXATAS_TUTOR_CONFIG={enabled:true,supabaseUrl:"https://example.supabase.co",publishableKey:"sb_publishable_test",functionName:"labs-tutor"};'),h.ctx,{timeout:30000});
const $=id=>h.document.getElementById(id);const fire=(node,type)=>node.dispatchEvent(new Evt(type,{bubbles:true}));
const settle=async()=>{for(let i=0;i<40;i++)await Promise.resolve();};
(async()=>{
 h.ctx.__openTutor('t_1');$('tuEmail').value='student@example.com';fire($('tuEmailForm'),'submit');await settle();$('tuCode').value='123456';fire($('tuCodeForm'),'submit');await settle();$('tuQuestion').value='Explique a posição decimal.';fire($('tuForm'),'submit');await settle();
 assert.match($('tuConversation').textContent,/Resposta privada/);
 $('tuQuestion').value='Rascunho ainda não enviado antes de sair da página.';
 h.document.dispatchEvent(new Evt('pagehide',{persisted:true}));
 h.document.dispatchEvent(new Evt('pageshow',{persisted:true}));
 let error='';try{$('tutorRoot').querySelector('[data-tutor-mode="pista"]').click();}catch(e){error=e.message;}
 assert.equal($('tuConversation').textContent.includes('Resposta privada'),false);
 assert.equal($('tuQuestion').value,'');
 assert.equal(error,'');
 assert.equal($('tutorRoot').querySelector('[data-tutor-mode="pista"]').getAttribute('aria-pressed'),'true');
 assert.equal($('tuAsk').disabled,false);
 h.ctx.__openTutor('t_1');$('tuQuestion').value='Rascunho privado da conta anterior';$('tuSignOut').click();await settle();
 assert.equal($('tuQuestion').value,'');
 assert.equal(h.ctx.ExatasTutorClient.status().signedIn,false);
 assert.equal($('tuConversation').textContent,'');
 const files=['src/theory_ui.js','src/theory_core.js','src/tutor_ui.js','src/tutor_client.js','src/theory.css'];
 const report={status:'passed',date:'2026-12-07',environment:'Deterministic Node DOM. No browser rendering, local server or external service.',htmlSha256:crypto.createHash('sha256').update(html).digest('hex'),checks:[{name:'BFCache return remounts tutor and clears prior conversation and draft',status:'passed'},{name:'Signing out clears unsent private question and conversation',status:'passed'}],files:Object.fromEntries(files.map(f=>[f,crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')]))};
 fs.writeFileSync('review/theory_frontend_independent_validation.json',JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify(report,null,2));
})();
