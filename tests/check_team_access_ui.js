/* Team login tests use deterministic DOM and controlled Auth/Edge responses. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {makeContext,Evt}=require('./dom_harness');
const ROOT=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(ROOT,'Exatas_Labs_Questoes_Integradas.html'),'utf8');
const names=['src/tutor_auth_callback.js','src/tutor_client.js','src/tutor_ui.js','tests/check_team_access_ui.js'];
const [callbackSource,clientSource,uiSource]=names.slice(0,3).map(name=>fs.readFileSync(path.join(ROOT,name),'utf8'));
const marker='/* Browser credentials and temporary request handles never enter study backups. */';
const callbackMarker='/* Remove authentication fragments before any application or backup code runs. */';
const ORIGIN='https://exatas-labs-estudo.workspace-de-5911.chatgpt.site',BASE='https://testproject.supabase.co';
const USER='11111111-1111-4111-8111-111111111111',OTHER='22222222-2222-4222-8222-222222222222';
const TOKEN='test-header.test-owner-payload.test-signature',REFRESH='never-persist-refresh-token';
const CLOCK=Date.parse('2026-12-08T12:00:00Z'),config={enabled:true,provider:'gemini',accessMode:'single_account',authMode:'magic_link',supabaseUrl:BASE,publishableKey:'sb_publishable_test',functionName:'labs-tutor'};
const checks=[],settle=async()=>{for(let i=0;i<100;i++)await Promise.resolve();};
const reply=(data,status=200)=>new Response(JSON.stringify(data),{status});
const deferred=()=>{let resolve;const promise=new Promise(r=>{resolve=r;});return {promise,resolve};};
const validHash=changes=>{
  const p=new URLSearchParams({access_token:TOKEN,refresh_token:REFRESH,expires_in:'3600',expires_at:String(CLOCK/1000+3600),token_type:'bearer',type:'magiclink',...changes});
  return '#'+p.toString();
};
function service(){
  const s={calls:[],user:{id:USER,email:'owner@example.com',email_confirmed_at:'2026-12-08T00:00:00Z',is_anonymous:false},authReply:null,sessionReply:null,answerReply:null};
  s.fetch=async(url,init={})=>{
    assert.ok(url.startsWith(BASE+'/'),'Authentication and tutor use only the configured Supabase');
    const call={url,init,body:JSON.parse(init.body||'{}')};s.calls.push(call);
    if(url.includes('/auth/v1/otp'))return reply({});
    if(url.endsWith('/auth/v1/user'))return s.authReply?s.authReply(call):reply(s.user);
    if(url.includes('/auth/v1/logout'))return new Response(null,{status:204});
    assert.ok(url.endsWith('/functions/v1/labs-tutor'));
    assert.equal(init.headers.Authorization,'Bearer '+TOKEN);
    if(call.body.action==='session')return s.sessionReply?s.sessionReply(call):reply({kind:'tutor_session',accessMode:'single_account',userId:s.user.id,email:s.user.email});
    return s.answerReply?s.answerReply(call):reply({answer:'O valor posicional depende da ordem ocupada.',steps:['Identifique a ordem do algarismo.'],checkQuestion:'Quanto vale o 4 em 4.000?',citations:[{id:call.body.topicId+':introducao'}],needsMoreContext:false});
  };
  s.questions=()=>s.calls.filter(c=>c.url.endsWith('/functions/v1/labs-tutor')&&c.body.action!=='session');
  return s;
}
function boot(mock,{fragment='',href=ORIGIN+'/',override={},storage}={}){
  const h=makeContext(html,storage);h.clock=CLOCK;h.downloads=[];h.timers=new Map();let timer=0,replaced=0;
  h.ctx.Date=class extends Date{constructor(...a){super(...(a.length?a:[h.clock]));}static now(){return h.clock;}};
  h.ctx.location.href=href+fragment;h.ctx.location.search=new URL(h.ctx.location.href).search;
  h.ctx.AbortController=AbortController;h.ctx.crypto=crypto.webcrypto;h.ctx.fetch=mock.fetch;
  h.ctx.setTimeout=(fn,ms=0)=>{const id=++timer;h.timers.set(id,{fn,ms});return id;};h.ctx.clearTimeout=id=>h.timers.delete(id);
  h.ctx.URL=class extends URL{static createObjectURL(blob){h.downloads.push(blob);return 'blob:team-test';}static revokeObjectURL(){}};
  h.ctx.FileReader=class{readAsText(f){this.onload({target:{result:f.content}});}};
  vm.createContext(h.ctx);
  // Run the capture at the position required by the builder, before all other scripts.
  vm.runInContext(callbackSource,h.ctx);
  if(fragment.includes('access_token')||fragment.includes('error'))assert.equal(new URL(h.ctx.location.href).hash,'','Auth data removed before application startup');
  for(const match of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)){
    let code=match[1];if(code.includes(callbackMarker))continue;
    const start=code.indexOf(marker);if(start>=0){code=code.slice(0,start)+clientSource+'\n'+uiSource;replaced++;}
    code=code.replace(/window\.EXATAS_TUTOR_CONFIG=\{[^;]+\};/,'window.EXATAS_TUTOR_CONFIG='+JSON.stringify({...config,...override})+';');
    vm.runInContext(code,h.ctx,{timeout:30000});
  }
  assert.equal(replaced,1);
  h.$=id=>h.document.getElementById(id);
  h.fire=(node,type='click')=>{assert.ok(node);node.dispatchEvent(new Evt(type,{bubbles:true}));};
  h.export=async()=>{h.$('btnExportJSON').click();return JSON.parse(await h.downloads.at(-1).text());};
  h.close=()=>{h.document.dispatchEvent(new Evt('pagehide',{persisted:true}));h.timers.clear();};
  return h;
}
async function check(name,fn){try{const info=await fn();checks.push({name,status:'passed',...info});console.log('OK',name);}catch(e){checks.push({name,status:'failed',error:e.message});console.error('FAIL',name,e.stack);}}
async function ask(h){h.$('tuQuestion').value='Como funciona o valor posicional?';h.fire(h.$('tuForm'),'submit');await settle();}
(async()=>{
  await check('Auth fragments disappear before application code and refresh tokens are discarded',async()=>{
    const FixedDate=class extends Date{constructor(...a){super(...(a.length?a:[CLOCK]));}static now(){return CLOCK;}};
    const ctx={window:null,URL,URLSearchParams,Date:FixedDate,location:{href:ORIGIN+'/?view=labs'+validHash()},history:{replaceState(_s,_t,url){ctx.location.href=url;}}};ctx.window=ctx;vm.createContext(ctx);
    vm.runInContext(callbackSource,ctx);
    assert.equal(ctx.location.href,ORIGIN+'/?view=labs');
    const captured=ctx.ExatasTutorAuthReturn();assert.equal(captured.kind,'session');assert.equal(captured.accessToken,TOKEN);assert.equal('refreshToken' in captured,false);assert.equal(ctx.ExatasTutorAuthReturn(),null);
    assert.ok(!JSON.stringify(captured).includes(REFRESH));
    ctx.location.href=ORIGIN+'/#th-section-exemplo';delete ctx.ExatasTutorAuthReturn;vm.runInContext(callbackSource,ctx);
    assert.equal(ctx.location.href,ORIGIN+'/#th-section-exemplo');assert.equal(ctx.ExatasTutorAuthReturn,undefined);
    ctx.location.href=ORIGIN+'/#%61ccess_token='+TOKEN+'&refresh_token='+REFRESH;vm.runInContext(callbackSource,ctx);
    assert.equal(new URL(ctx.location.href).hash,'');assert.equal(ctx.ExatasTutorAuthReturn().kind,'invalid');
  });
  await check('Team callback verifies Auth and server authorization before enabling the tutor',async()=>{
    const mock=service(),late=deferred();mock.authReply=()=>late.promise;
    const h=boot(mock,{fragment:validHash()});h.ctx.__openTutor('t_1');
    assert.equal(h.ctx.ExatasTutorClient.status().signedIn,false);assert.equal(h.$('tuAsk').disabled,true);assert.equal(h.$('tuCodeForm').hidden,true);
    assert.match(h.$('tuConnection').textContent,/conferindo/);assert.equal(mock.calls.length,1);
    assert.equal(mock.calls[0].init.method,'GET');assert.equal(mock.calls[0].init.credentials,'omit');
    late.resolve(reply(mock.user));await settle();
    assert.equal(mock.calls.length,2);assert.equal(mock.calls[1].body.action,'session');assert.equal(mock.questions().length,0);
    assert.equal(h.ctx.ExatasTutorClient.status().signedIn,true);assert.equal(h.ctx.ExatasTutorClient.status().userId,USER);
    assert.equal(h.ctx.ExatasTutorAuthReturn,undefined);assert.equal(h.$('tuAsk').disabled,false);assert.equal(h.$('tuEmailForm').hidden,true);
    assert.match(h.$('tuConnection').textContent,/equipe conectada/);await ask(h);
    assert.equal(mock.questions().length,1);assert.match(h.$('tuConversation').textContent,/valor posicional/);h.close();
  });
  await check('Team login requests a same-origin magic link and never asks for a numeric code',async()=>{
    const mock=service(),h=boot(mock,{href:ORIGIN+'/?redirect_to=https://untrusted.example/'});h.ctx.__openTutor('t_1');
    assert.match(h.$('tuSendCode').textContent,/Receber link/);assert.match(h.$('tuAuthInfo').textContent,/única conta autorizada/);
    h.$('tuEmail').value='  OWNER@EXAMPLE.COM  ';h.fire(h.$('tuEmailForm'),'submit');await settle();
    const sent=mock.calls[0],u=new URL(sent.url);assert.equal(u.pathname,'/auth/v1/otp');assert.equal(u.searchParams.get('redirect_to'),ORIGIN);
    assert.equal(sent.body.email,'owner@example.com');assert.equal(sent.body.create_user,true);
    assert.equal(h.$('tuCodeForm').hidden,true);assert.equal(h.$('tuAsk').disabled,true);assert.match(h.$('tuAuthStatus').textContent,/link chegará/);
    await assert.rejects(()=>h.ctx.ExatasTutorClient.verifyCode('123456'),e=>e.code==='link');assert.equal(mock.calls.length,1);h.close();
  });
  await check('Invalid, duplicate, expired and error callbacks stay signed out without network',async()=>{
    const fragments=[validHash({expires_in:'0'}),validHash({expires_at:String(CLOCK/1000-5)}),validHash({token_type:'bad'}),validHash({type:'recovery'}),validHash()+'&access_token=other.token.value',validHash({access_token:'x'.repeat(24001)}),'#error=access_denied&error_description='+encodeURIComponent(TOKEN+' private provider error')];
    for(const fragment of fragments){const mock=service(),h=boot(mock,{fragment});h.ctx.__openTutor('t_1');await settle();assert.equal(mock.calls.length,0);assert.equal(h.ctx.ExatasTutorClient.status().signedIn,false);assert.equal(new URL(h.ctx.location.href).hash,'');assert.match(h.$('tuAuthStatus').textContent,/inválido|expirou/);assert.ok(!h.$('tutorRoot').textContent.includes(TOKEN));assert.equal(h.$('tuAsk').disabled,true);h.close();}
    return {rejectedCases:fragments.length};
  });
  await check('Invalid or anonymous Auth identities never reach the team authorization endpoint',async()=>{
    for(const kind of ['expired','anonymous','missing-user']){
      const mock=service();mock.authReply=()=>kind==='expired'?reply({error:'expired'},401):reply(kind==='anonymous'?{...mock.user,is_anonymous:true}:{email:mock.user.email});
      const h=boot(mock,{fragment:validHash()});h.ctx.__openTutor('t_1');await settle();assert.equal(mock.calls.length,1);assert.equal(h.ctx.ExatasTutorClient.status().signedIn,false);assert.equal(h.$('tuAsk').disabled,true);h.close();
    }
  });
  await check('A real Auth identity rejected by the team gate cannot invoke Gemini',async()=>{
    const mock=service();mock.user={...mock.user,id:OTHER,email:'other@example.com'};mock.sessionReply=()=>reply({error:'TEAM_ACCESS_DENIED',detail:'private detail'},403);
    const h=boot(mock,{fragment:validHash()});h.ctx.__openTutor('t_1');await settle();
    assert.equal(mock.calls.length,2);assert.equal(h.ctx.ExatasTutorClient.status().signedIn,false);assert.match(h.$('tuAuthStatus').textContent,/conta autorizada da equipe/);
    await assert.rejects(()=>h.ctx.ExatasTutorClient.ask({topicId:'t_1',question:'Explique a posição decimal.'}),e=>e.code==='auth');assert.equal(mock.questions().length,0);assert.ok(!h.$('tutorRoot').textContent.includes('private detail'));h.close();
  });
  await check('Malformed team-session responses cannot substitute another identity or access mode',async()=>{
    for(const patch of [{kind:'other'},{userId:OTHER},{email:'other@example.com'},{accessMode:'authenticated'}]){
      const mock=service();mock.sessionReply=()=>reply({kind:'tutor_session',accessMode:'single_account',userId:USER,email:mock.user.email,...patch});
      const h=boot(mock,{fragment:validHash()});h.ctx.__openTutor('t_1');await settle();assert.equal(h.ctx.ExatasTutorClient.status().signedIn,false);assert.equal(h.$('tuAsk').disabled,true);assert.equal(mock.questions().length,0);h.close();
    }
  });
  await check('Logout during callback verification prevents a late request from establishing a session',async()=>{
    const mock=service(),late=deferred();mock.authReply=()=>late.promise;
    const h=boot(mock,{fragment:validHash()});h.ctx.__openTutor('t_1');await h.ctx.ExatasTutorClient.signOut();late.resolve(reply(mock.user));await settle();
    assert.equal(mock.calls.length,1);assert.equal(h.ctx.ExatasTutorClient.status().signedIn,false);assert.equal(h.ctx.ExatasTutorClient.status().initializing,false);assert.equal(h.$('tuAsk').disabled,true);h.close();
  });
  await check('Starting a new login suppresses the previous callback result',async()=>{
    const mock=service(),late=deferred();mock.authReply=()=>late.promise;
    const h=boot(mock,{fragment:validHash()});await h.ctx.ExatasTutorClient.sendCode('owner@example.com');late.resolve(reply(mock.user));await settle();
    assert.equal(h.ctx.ExatasTutorClient.status().signedIn,false);assert.equal(h.ctx.ExatasTutorClient.status().initializing,false);assert.equal(h.ctx.ExatasTutorClient.status().pendingEmail,'owner@example.com');assert.equal(mock.calls.length,2);assert.equal(mock.questions().length,0);h.close();
  });
  await check('Private callback, session and conversation data stay out of backups and reloads',async()=>{
    const mock=service(),h=boot(mock,{fragment:validHash()});h.ctx.__openTutor('t_1');await settle();await ask(h);
    const backup=JSON.stringify(await h.export()),stored=[...h.map.values()].join('');
    for(const privateValue of [TOKEN,REFRESH,'owner@example.com','Como funciona o valor posicional?','O valor posicional depende']){assert.ok(!backup.includes(privateValue));assert.ok(!stored.includes(privateValue));}
    assert.ok(!h.ctx.location.href.includes(TOKEN));assert.equal(h.ctx.ExatasTutorAuthReturn,undefined);
    h.$('tuSignOut').click();await settle();assert.equal(h.ctx.ExatasTutorClient.status().signedIn,false);assert.equal(h.$('tuConversation').textContent,'');assert.equal(h.$('tuQuestion').value,'');
    const mock2=service(),h2=boot(mock2,{storage:new Map(h.map)});h2.ctx.__openTutor('t_1');await settle();assert.equal(h2.ctx.ExatasTutorClient.status().signedIn,false);assert.equal(mock2.calls.length,0);h.close();h2.close();
  });
  await check('Server revocation clears the current team session and its visible conversation',async()=>{
    const mock=service(),h=boot(mock,{fragment:validHash()});h.ctx.__openTutor('t_1');await settle();await ask(h);
    mock.answerReply=()=>reply({error:'TEAM_ACCESS_DENIED'},403);await ask(h);
    assert.equal(h.ctx.ExatasTutorClient.status().signedIn,false);assert.equal(h.$('tuAsk').disabled,true);assert.equal(h.$('tuConversation').textContent,'');assert.match(h.$('tuAuthStatus').textContent,/conta autorizada/);h.close();
  });
  await check('Session expiry and BFCache keep memory-only access private without automatic refresh',async()=>{
    const mock=service(),h=boot(mock,{fragment:validHash()});h.ctx.__openTutor('t_1');await settle();await ask(h);const count=mock.calls.length;
    h.document.dispatchEvent(new Evt('pagehide',{persisted:true}));h.document.dispatchEvent(new Evt('pageshow',{persisted:true}));await settle();
    assert.equal(mock.calls.length,count);assert.equal(h.$('tuConversation').textContent,'');assert.equal(h.$('tuQuestion').value,'');
    h.clock+=3601000;h.ctx.__openTutor('t_1');assert.equal(h.$('tuAsk').disabled,true);await assert.rejects(()=>h.ctx.ExatasTutorClient.ask({topicId:'t_1',question:'Explique a posição decimal.'}),e=>e.code==='auth');assert.equal(mock.calls.length,count);h.close();
  });
  await check('Unknown access settings and non-HTTPS magic-link pages fail closed',async()=>{
    for(const override of [{authMode:'bad'},{accessMode:'bad'},{enabled:false}]){const mock=service(),h=boot(mock,{fragment:validHash(),override});h.ctx.__openTutor('t_1');await settle();assert.equal(mock.calls.length,0);assert.equal(h.ctx.ExatasTutorClient.status().signedIn,false);assert.equal(h.$('tuAsk').disabled,true);h.close();}
    const mock=service(),h=boot(mock,{href:'http://test.invalid/'});h.ctx.__openTutor('t_1');assert.equal(h.ctx.ExatasTutorClient.status().available,false);assert.equal(mock.calls.length,0);h.close();
  });
  const report={status:checks.every(c=>c.status==='passed')?'passed':'failed',date:'2026-12-08',scope:'Current team magic-link frontend with deterministic DOM and mocked Supabase Auth and Edge responses; no live login, email or provider request.',htmlSha256:crypto.createHash('sha256').update(html).digest('hex'),tutorSourcesMatchHtml:[callbackSource,clientSource,uiSource].every(s=>html.includes(s.trim())),files:Object.fromEntries(names.map(name=>[name,crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT,name))).digest('hex')])),passed:checks.filter(c=>c.status==='passed').length,total:checks.length,checks};
  fs.writeFileSync(path.join(ROOT,'review/team_access_ui_validation.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({status:report.status,passed:report.passed,total:report.total,tutorSourcesMatchHtml:report.tutorSourcesMatchHtml}));if(report.status!=='passed')process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
