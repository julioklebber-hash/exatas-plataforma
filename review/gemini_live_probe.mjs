/* Manual provider verification. Read the credential from hidden parent stdin only.
   This probe does not authenticate a student or exercise hosted Supabase secrets. */
import fs from 'node:fs';
import crypto from 'node:crypto';
import {generateGeminiAnswer} from '../supabase/functions/labs-tutor/gemini.mjs';
import {deploymentConfig} from '../supabase/functions/labs-tutor/deployment_config.mjs';

const credential=JSON.parse(fs.readFileSync(0,'utf8'));
const apiKey=credential.apiKey;
if(typeof apiKey!=='string'||!apiKey||/\s/.test(apiKey))throw new Error('Invalid secure input');
const knowledge=JSON.parse(fs.readFileSync(new URL('../Base_Conhecimento_Tutor.json',import.meta.url),'utf8'));
const topicId='t_1';
const chunks=knowledge.chunks.filter(c=>c.topicId===topicId).slice(0,7).map(c=>({
  chunk_id:c.id,topic_id:c.topicId,section_id:c.sectionId,heading:c.heading,body:c.body,sources:c.sources
}));
let remaining=18000;
const material=chunks.map(c=>{const text=c.body.slice(0,Math.min(3000,remaining));remaining-=text.length;return {id:c.chunk_id,title:c.heading,text};});
const sources=[...new Map(chunks.flatMap(c=>c.sources||[]).map(s=>[s.title+'|'+s.pages,s])).values()].slice(0,12);
const context={topic:knowledge.chunks.find(c=>c.topicId===topicId).topicTitle,mode:'explicar',material,sources,history:[],question:'Explique o conceito central desta aula e mostre um exemplo que esteja no material.'};
const model=deploymentConfig.geminiModel;
const files=['supabase/functions/labs-tutor/gemini.mjs','supabase/functions/_shared/tutor_contract.mjs','supabase/functions/labs-tutor/deployment_config.mjs','review/gemini_live_probe.mjs'];
const report={status:'failed',provider:'gemini',model,topicId,corpusHash:knowledge.corpusHash,
  credentialValidated:false,generationTested:false,hostedSupabaseTested:false,studentEndToEndTested:false,
  environment:'Real Google Gemini HTTPS API using the shipped adapter and one authored platform lesson; no student login or hosted secret configuration',
  files:Object.fromEntries(files.map(n=>[n,crypto.createHash('sha256').update(fs.readFileSync(new URL('../'+n,import.meta.url))).digest('hex')]))};
try{
  const old=JSON.parse(fs.readFileSync(new URL('gemini_live_validation.json',import.meta.url),'utf8'));
  report.previousAttempts=[...(old.previousAttempts||[]),{model:old.model,credentialHttpStatus:old.credentialHttpStatus,generationHttpStatus:old.generationHttpStatus,generationTested:old.generationTested,errorCode:old.errorCode}].slice(-5);
}catch{/* First run has no prior report. */}
try{
  const auth=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model,{headers:{'x-goog-api-key':apiKey},redirect:'error',signal:AbortSignal.timeout(25000)});
  report.credentialHttpStatus=auth.status;
  if(auth.status!==200){await auth.body?.cancel();throw Object.assign(new Error('Model unavailable'),{code:'MODEL_METADATA_UNAVAILABLE'});}
  const metadata=await auth.json();
  report.credentialValidated=true;
  report.modelResource=metadata.name;
  if(!metadata.supportedGenerationMethods?.includes('generateContent'))throw Object.assign(new Error('Unsupported model'),{code:'GENERATION_NOT_SUPPORTED'});
  const start=Date.now();
  const result=await generateGeminiAnswer({apiKey,model,context,chunks,signal:AbortSignal.timeout(40000),fetchImpl:async(...args)=>{
    const response=await fetch(...args);report.generationHttpStatus=response.status;
    if(response.status!==200){
      try{
        const error=(await response.clone().json())?.error||{};
        report.googleErrorStatus=/^[A-Z_]{1,80}$/.test(error.status||'')?error.status:undefined;
        const message=String(error.message||'').split(apiKey).join('[redacted]').slice(0,400);
        if(message)report.googleErrorMessage=message;
      }catch{/* Raw upstream content is never printed. */}
    }
    return response;
  }});
  if(result.needsMoreContext||!result.citations.length||result.answer.length<30)throw Object.assign(new Error('Insufficient answer'),{code:'INSUFFICIENT_TEST_ANSWER'});
  report.generationTested=true;report.status='passed';report.elapsedMs=Date.now()-start;
  report.result=result;
}catch(error){
  report.errorCode=/^[A-Z_]{1,80}$/.test(error.code||'')?error.code:(['AbortError','TimeoutError'].includes(error.name)?'TIMEOUT':'PROVIDER_TEST_FAILED');
}
fs.writeFileSync(new URL('gemini_live_validation.json',import.meta.url),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({status:report.status,model,credentialHttpStatus:report.credentialHttpStatus,generationHttpStatus:report.generationHttpStatus,credentialValidated:report.credentialValidated,generationTested:report.generationTested,errorCode:report.errorCode,googleErrorStatus:report.googleErrorStatus,googleErrorMessage:report.googleErrorMessage,citations:report.result?.citations.length,elapsedMs:report.elapsedMs}));
process.exitCode=report.status==='passed'?0:1;
