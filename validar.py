"""Build and verify the platform. --database also runs PostgreSQL/WASM checks."""
from pathlib import Path
import argparse
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
parser = argparse.ArgumentParser(description='Construir e validar Exatas + Labs + Questões.')
parser.add_argument('--draft', action='store_true', help='Permitir lotes incompletos durante a edição; não usar como entrega.')
parser.add_argument('--database', action='store_true', help='Executar migração, carga e políticas em PostgreSQL/WASM (npm ci primeiro).')
args = parser.parse_args()
extra = ['--draft'] if args.draft else []
commands = [
    [sys.executable, str(ROOT / 'src/build.py'), *extra],
    [sys.executable, str(ROOT / 'src/build_theory_seed.py')],
    ['node', str(ROOT / 'tests/check_question_core.js')],
    ['node', str(ROOT / 'tests/check_application.js'), *extra],
    ['node', str(ROOT / 'tests/check_study_route_core.js')],
    ['node', str(ROOT / 'tests/check_activity_insights.js')],
    ['node', str(ROOT / 'tests/check_study_experience.js'), *extra],
    ['node', str(ROOT / 'tests/check_legacy_upgrade.js'), *extra],
    ['node', str(ROOT / 'tests/check_expanded_labs.js'), *extra],
    ['node', str(ROOT / 'tests/check_theory_ui.js')],
    ['node', str(ROOT / 'tests/check_tutor_contracts.mjs')],
    ['node', '--test', str(ROOT / 'tests/workspace_agent_backend.test.mjs')],
    ['node', '--test', str(ROOT / 'tests/workspace_agent_output.test.mjs')],
    ['node', str(ROOT / 'tests/check_workspace_agent_ui.js')],
    ['node', '--test', str(ROOT / 'tests/gemini_backend.test.mjs')],
    ['node', str(ROOT / 'tests/check_gemini_ui.js')],
    ['node', str(ROOT / 'tests/check_team_access_ui.js')],
    ['node', str(ROOT / 'tests/check_editorial_corrections.js')],
    ['node', str(ROOT / 'review/theory_backend_repro.mjs')],
    ['node', str(ROOT / 'review/theory_frontend_repro.js')],
]
if args.database:
    commands.append(['node', str(ROOT / 'tests/check_theory_database.mjs')])
    commands.append(['node', str(ROOT / 'tests/check_workspace_agent_database.mjs')])
for command in commands:
    print('Executando:', ' '.join(command), flush=True)
    subprocess.run(command, check=True, cwd=ROOT)
reports = {}
for name in ['build_manifest', 'question_core_validation', 'application_validation', 'study_route_core_validation', 'activity_insights_validation', 'study_experience_validation', 'legacy_upgrade_validation', 'expanded_labs_validation', 'theory_content_validation', 'theory_ui_validation', 'tutor_backend_validation', 'editorial_corrections_validation', 'theory_backend_independent_validation', 'theory_frontend_independent_validation', 'workspace_agent_backend_validation', 'workspace_agent_output_validation', 'workspace_agent_ui_validation', 'gemini_backend_validation', 'gemini_ui_validation', 'team_access_ui_validation']+(['theory_database_validation', 'workspace_agent_database_validation'] if args.database else []):
    reports[name] = json.loads((ROOT / 'review' / (name + '.json')).read_text(encoding='utf-8'))
(ROOT / 'review/validation_summary.json').write_text(newline='\n',data=json.dumps(reports, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('Validação concluída. Evidências em review/validation_summary.json.')
