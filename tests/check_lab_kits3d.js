// Kits 3D (api.kit): cada peça roda com valores normais e extremos sem NaN, erro ou excesso de objetos,
// e o motor entrega api.kit às cenas.
'use strict';
const {spawnSync} = require('node:child_process');
const fs = require('node:fs'), path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const r = spawnSync(process.execPath, [path.join(ROOT, 'design', 'labs3d', 'validar_cenas.mjs'), '--kits'], {encoding: 'utf8', cwd: ROOT});
const out = (r.stdout || '') + (r.stderr || '');
const engine = fs.readFileSync(path.join(ROOT, 'src', 'lab_scene_engine.js'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'Exatas_Labs_Questoes_Integradas.html'), 'utf8');
const problems = [];
if (r.status !== 0) problems.push('validador dos kits falhou:\n' + out.split('\n').filter(l => /✗|Kits:/.test(l)).slice(0, 20).join('\n'));
if (!/api\.kit = window\.ExatasKits3D/.test(engine)) problems.push('o motor não monta api.kit');
if (!/window\.ExatasKits3D = /.test(html)) problems.push('a plataforma construída não inclui os kits');
console.log(JSON.stringify({kits: (out.match(/Kits: .*/) || ['?'])[0], problems: problems.length}));
problems.forEach(p => console.log(' -', p));
if (problems.length) process.exitCode = 1;
