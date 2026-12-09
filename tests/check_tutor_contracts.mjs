import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import crypto from 'node:crypto';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const run=spawnSync(process.execPath,['--test','--test-reporter=tap','tests/tutor_backend.test.mjs'],{cwd:root,encoding:'utf8'});
const output=(run.stdout||'')+(run.stderr||'');
fs.writeFileSync(path.join(root,'review/tutor_backend_tests.tap'),output);
const passed=Number(output.match(/# pass (\d+)/)?.[1]||0),total=Number(output.match(/# tests (\d+)/)?.[1]||0);
const files=['supabase/functions/labs-tutor/handler.mjs','supabase/functions/labs-tutor/index.ts','supabase/functions/labs-tutor/deployment_config.mjs','supabase/functions/labs-tutor/workspace_agent.mjs','supabase/functions/labs-tutor/gemini.mjs','supabase/functions/_shared/tutor_contract.mjs','tests/tutor_backend.test.mjs'];
const report={status:run.status===0&&passed===total&&total>0?'passed':'failed',passed,total,liveProviderTested:false,hostedSupabaseTested:false,environment:'Node Web APIs with mocked Auth, database REST and Responses API; local execution of the shipped handler',files:Object.fromEntries(files.map(name=>[name,crypto.createHash('sha256').update(fs.readFileSync(path.join(root,name))).digest('hex')]))};
fs.writeFileSync(path.join(root,'review/tutor_backend_validation.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));if(report.status!=='passed'){console.error(output);process.exitCode=1;}
