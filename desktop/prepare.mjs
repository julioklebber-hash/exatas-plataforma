/* Copies the built platform into the app and applies the desktop differences:
   sign-in by e-mailed code (no link back to a website) and wording. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const source = path.join(here, '..', 'Exatas_Labs_Questoes_Integradas.html');
let html = fs.readFileSync(source, 'utf8');

function swap(from, to, {all = false} = {}) {
  const count = html.split(from).length - 1;
  if (all ? count < 1 : count !== 1) throw new Error(`Esperava ${all ? 'ao menos 1' : '1'} ocorrência, encontrei ${count}: ${from}`);
  html = all ? html.split(from).join(to) : html.replace(from, to);
  return count;
}

swap('"authMode":"magic_link"', '"authMode":"email_otp"');
const wording = swap('salvo neste navegador', 'salvo neste computador', {all: true});

fs.mkdirSync(path.join(here, 'web'), {recursive: true});
fs.writeFileSync(path.join(here, 'web', 'index.html'), html);
console.log(JSON.stringify({page: 'web/index.html', kb: Math.round(html.length / 1024), authMode: 'email_otp', wording}));
