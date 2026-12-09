"""Package a verified theory/tutor release; --check never writes release files."""
from pathlib import Path
from collections import Counter
import argparse
import csv
import hashlib
import io
import json
import re
import zipfile

ROOT = Path(__file__).resolve().parents[1]
RELEASE_DATE = '2026-12-08'
ARCHIVE = ROOT / 'Exatas_Labs_Questoes_Pacote_Equipe.zip'
MIGRATION = '20261207101906_labs_theory_tutor.sql'
AGENT_MIGRATIONS = sorted((ROOT / 'supabase/migrations').glob('*_labs_workspace_agent.sql'))
if len(AGENT_MIGRATIONS) != 1:
    raise SystemExit('Esperada exatamente uma migração identificada de pedidos do agente.')
AGENT_MIGRATION = AGENT_MIGRATIONS[0].name

# Explicit allowlists keep PDFs, extracted pages, credentials and node_modules out.
ROOT_FILES = [
    'Exatas_Labs_Questoes_Integradas.html', 'Banco_Questoes_Exatas.json',
    'Catalogo_Ampliacoes_Labs.json', 'Modelo_Questoes_Equipe.json',
    'GUIA_EDITORIAL.md', 'Matriz_321_Assuntos.csv', 'README.md',
    'Relatorio_de_Entrega.md', 'Analise_dos_Livros_e_Cobertura.md', 'validar.py',
    'Revisao_Roteiro_Simulados_Design.md', 'Revisao_Visual_Referencia.md',
    'package.json', 'package-lock.json', 'Teoria_e_Tutor_IA_Entrega.md',
    'Guia_Ativacao_Tutor_Supabase.md', 'Matriz_Teoria_321.csv',
    'Biblioteca_Teorica_321.json', 'Base_Conhecimento_Tutor.json',
    'Integracao_Agente_Labs.md', 'Instrucoes_Agente_Tutor.md',
    'Integracao_Gemini_Labs.md',
]
SOURCE_FILES = [
    'CONTENT_CONTRACT.md', 'THEORY_CONTRACT.md', 'build.py', 'build_documents.py',
    'package_release.py', 'compile_theory.py', 'build_theory_seed.py',
    'build_theory_documents.py', 'topics.json', 'platform_observatorio_original.html',
    'questions_core.js', 'questions_ui.js', 'questions.css',
    'platform_questions_bridge.js', 'labs_expansion.js', 'compile_content.js',
    'compiled_content.js', 'content_math.json', 'content_physics.json',
    'content_chem_bio.json', 'conversion_workshop.json', 'study_route_core.js',
    'activity_insights.js', 'study_experience.js', 'study_experience.css',
    'experience_polish.css', 'reference_shell.css', 'reference_learning.css',
    'reference_home.css', 'reference_home.js', 'editorial_corrections.js',
    'theory_math.json', 'theory_physics.json', 'theory_chem_bio.json',
    'compiled_theory.js', 'theory_core.js', 'theory_ui.js', 'theory.css',
    'tutor_client.js', 'tutor_ui.js', 'tutor_config.json', 'tutor_auth_callback.js',
    'WORKSPACE_AGENT_CONTRACT.md', 'build_workspace_agent_documents.py',
    'build_gemini_documents.py',
]
TEST_FILES = [
    'dom_harness.js', 'check_question_core.js', 'check_application.js',
    'check_legacy_upgrade.js', 'check_expanded_labs.js', 'check_study_route_core.js',
    'check_activity_insights.js', 'check_study_experience.js',
    'check_reference_design.js', 'check_editorial_corrections.js',
    'check_theory_ui.js', 'check_theory_preservation.py', 'tutor_backend.test.mjs',
    'check_tutor_contracts.mjs', 'check_theory_database.mjs',
    'workspace_agent_backend.test.mjs', 'workspace_agent_output.test.mjs',
    'check_workspace_agent_database.mjs', 'check_workspace_agent_ui.js',
    'gemini_backend.test.mjs', 'check_gemini_ui.js', 'check_team_access_ui.js',
]
REVIEW_FILES = [
    'model_manifest.json', 'legacy_question_contexts.json', 'build_manifest.json',
    'content_build.json', 'content_errors.json', 'validation_summary.json',
    'question_core_validation.json', 'application_validation.json',
    'legacy_upgrade_validation.json', 'expanded_labs_validation.json',
    'content_math_validation.json', 'content_physics_validation.json',
    'content_chem_bio_validation.json', 'math_answer_evidence.json',
    'physics_numeric_audit.json', 'conversion_numeric_audit.json',
    'content_chem_bio_numeric_checks.json', 'content_chem_bio_investigation_cases.json',
    'legacy_chemistry_validation.json', 'legacy_chemistry_solutions.json',
    'legacy_biology_solutions.json', 'math_source_map.json', 'physics_source_map.json',
    'chemistry_biology_source_map.json', 'analise_base_anterior.md',
    'analise_matematica_livros.md', 'analise_fisica_livros.md',
    'analise_quimica_biologia.md', 'fontes_primeiras30_math.md',
    'fontes_primeiras30_physics.md', 'fontes_primeiras30_chemistry.md',
    'independent_integration_review.md', 'independent_integration_probes.json',
    'independent_integration_checks.js', 'validate_math_content.py',
    'validate_content_physics.py', 'validate_content_chem_bio.py',
    'revision_scope.md', 'coherence_findings.md', 'design_source_review.md',
    'study_route_core_validation.json', 'activity_insights_validation.json',
    'study_experience_validation.json', 'revision_independent_validation.json',
    'revision_independent_checks.js', 'revision_independent_review.md',
    'content_unchanged_validation.json', 'native_controls_validation.json',
    'reference_design_source.json', 'reference_design_review.md',
    'reference_design_validation.json', 'reference_preservation_validation.json',
    'baseline_before_theory.json', 'theory_content_validation.json',
    'theory_ui_validation.json', 'theory_seed_manifest.json',
    'theory_database_schema_validation.json', 'theory_database_validation.json',
    'tutor_backend_validation.json', 'tutor_backend_tests.tap',
    'tutor_activation_status.json', 'theory_cloud_validation.json',
    'theory_math_author.py', 'theory_math_validate.py', 'theory_math_validation.json',
    'theory_math_sources.json', 'theory_math_sources.md',
    'theory_physics_author.py', 'theory_physics_validate.py',
    'theory_physics_validation.json', 'theory_physics_source_map.json',
    'theory_physics_sources.md', 'theory_chem_bio_author.py',
    'theory_chem_bio_validation.json', 'theory_chem_bio_source_evidence.json',
    'theory_chem_bio_book_meta.json', 'theory_chem_bio_sources.md',
    'theory_pitot_review.md', 'editorial_corrections_validation.json',
    'theory_frontend_independent_validation.json',
    'theory_frontend_independent_review.md', 'theory_frontend_repro.js',
    'theory_backend_independent_validation.json',
    'theory_backend_independent_review.md', 'theory_backend_repro.mjs',
    'site_publication_status.json',
    'baseline_before_workspace_agent.json', 'workspace_agent_backend_validation.json',
    'workspace_agent_output_validation.json', 'workspace_agent_database_validation.json',
    'workspace_agent_ui_validation.json', 'workspace_agent_cloud_validation.json',
    'workspace_agent_cloud_checks.sql',
    'workspace_agent_independent_review.md',
    'workspace_agent_http_validation.json',
    'baseline_before_gemini.json', 'gemini_backend_validation.json',
    'gemini_ui_validation.json', 'gemini_live_validation.json', 'gemini_live_probe.mjs',
    'gemini_deployment_validation.json', 'baseline_before_team_access.json',
    'team_access_ui_validation.json', 'team_access_deployment_validation.json',
    'team_end_to_end_validation.json',
]
SUPABASE_FILES = [
    'config.jsonc', 'seed.sql', '.env.example', '.gitignore',
    'migrations/' + MIGRATION, 'functions/labs-tutor/index.ts',
    'functions/labs-tutor/handler.mjs', 'functions/labs-tutor/deployment_config.mjs', 'templates/otp.html',
    'migrations/' + AGENT_MIGRATION, 'functions/labs-tutor/workspace_agent.mjs',
    'functions/labs-tutor/gemini.mjs',
    'functions/_shared/tutor_contract.mjs', 'functions/labs-agent-output/index.ts',
    'functions/labs-agent-output/handler.mjs',
]
PATHS = sorted(ROOT_FILES + ['src/' + n for n in SOURCE_FILES]
               + ['tests/' + n for n in TEST_FILES]
               + ['review/' + n for n in REVIEW_FILES]
               + ['supabase/' + n for n in SUPABASE_FILES])


def digest(data):
    return hashlib.sha256(data).hexdigest()


def json_text(value):
    # Same canonical serialization as compile_theory.py (including key order).
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))


def json_digest(value):
    return digest(json_text(value).encode('utf-8'))


def require(condition, message):
    if not condition:
        raise SystemExit(message)


def read_json(relative):
    path = ROOT / relative
    require(path.is_file(), 'Arquivo necessário ausente: ' + relative)
    return json.loads(path.read_text(encoding='utf-8'))


def file_hash(relative):
    require(relative in PATHS, 'Evidência aponta para arquivo fora do pacote: ' + relative)
    path = ROOT / relative
    require(path.is_file() and not path.is_symlink(), 'Arquivo necessário ausente ou simbólico: ' + relative)
    return digest(path.read_bytes())


def verify_hashes(mapping, label, required=()):
    require(isinstance(mapping, dict) and set(required) <= set(mapping), 'Hashes incompletos: ' + label)
    for relative, expected in mapping.items():
        require(expected == file_hash(relative), 'Arquivo mudou após ' + label + ': ' + relative)


def passed_report(relative):
    report = read_json(relative)
    require(report.get('status') == 'passed', 'Revisão não aprovada: ' + relative)
    require(not report.get('errors') and not report.get('console_errors'), 'Erros registrados: ' + relative)
    require(not report.get('draft', False), 'Relatório provisório: ' + relative)
    return report


def verify_theory(build, html):
    book = read_json('Biblioteca_Teorica_321.json')
    knowledge = read_json('Base_Conhecimento_Tutor.json')
    content = passed_report('review/theory_content_validation.json')
    lessons, chunks = book['lessons'], knowledge['chunks']
    canonical = {t['id']: t for t in read_json('src/topics.json')}
    require(len(canonical) == len(lessons) == 321 and len(chunks) == 2247, 'Teoria/corpus incompletos: esperados 321 assuntos e 2.247 trechos.')
    require({l['topicId'] for l in lessons} == set(canonical), 'IDs da teoria não correspondem ao currículo.')
    corpus_hash = json_digest(lessons)
    require(book['corpusHash'] == knowledge['corpusHash'] == content['corpusHash'] == corpus_hash, 'Hash do corpus divergente dos dados atuais.')
    require(content['topics'] == 321 and content['chunks'] == 2247 and content['sections'] == 963, 'Contagens da validação teórica divergentes.')
    require(content['bySubject'] == dict(Counter(l['subject'] for l in lessons)), 'Disciplinas divergentes na teoria.')
    require(build['theory'] == {k: content[k] for k in ['topics', 'sections', 'chunks', 'corpusHash']}, 'HTML construído com outra versão da teoria.')

    authored = {}
    for area, count in [('math', 121), ('physics', 85), ('chem_bio', 115)]:
        records = read_json('src/theory_' + area + '.json')
        report = passed_report('review/theory_' + area + '_validation.json')
        require(len(records) == count, 'Lote teórico incompleto: ' + area)
        hash_key = 'sha256' if area == 'physics' else 'contentSha256'
        require(report[hash_key] == file_hash('src/theory_' + area + '.json'), 'Teoria mudou após revisão: ' + area)
        for record in records:
            require(record['topicId'] not in authored, 'ID repetido nos lotes teóricos: ' + record['topicId'])
            authored[record['topicId']] = record
    require(set(authored) == set(canonical), 'Lotes autorais não cobrem o currículo.')

    expected_chunks = []
    for lesson in lessons:
        tid = lesson['topicId']
        original, topic = authored[tid], canonical[tid]
        bare = {k: v for k, v in lesson.items() if k not in ['contentHash', 'readingMinutes']}
        expected = {**original, 'subject': topic['materia'], 'topicTitle': topic['topico'], 'module': topic['modulo'], 'version': 1}
        require(bare == expected and lesson['contentHash'] == json_digest(bare), 'Aula compilada diverge do arquivo autoral: ' + tid)

        def chunk(section, title, body, position):
            expected_chunks.append({'id': f'{tid}:{section}', 'topicId': tid,
                'subject': lesson['subject'], 'topicTitle': lesson['topicTitle'],
                'sectionId': section, 'heading': title, 'body': body,
                'position': position, 'sources': lesson['sources'],
                'contentHash': digest(body.encode('utf-8'))})

        chunk('introducao', lesson['title'], lesson['lead'] + '\n\nObjetivos:\n' + '\n'.join(lesson['objectives']), 0)
        for position, section in enumerate(lesson['sections'], 1):
            chunk(section['id'], section['title'], '\n\n'.join(section['paragraphs']), position)
        definitions = '\n\n'.join(g['term'] + ': ' + g['definition'] for g in lesson['glossary'])
        relations = '\n\n'.join(r['expression'] + '\n' + r['meaning'] + '\nCondições: ' + r['conditions'] for r in lesson.get('relations', []))
        chunk('relacoes', 'Conceitos e relações', definitions + '\n\n' + relations, 80)
        example = lesson['workedExample']
        chunk('exemplo', example['title'], example['statement'] + '\n\n' + '\n'.join(example['steps']) + '\n\n' + example['conclusion'], 90)
        chunk('sintese', 'Síntese e erro comum', '\n'.join(lesson['summary']) + '\n\n' + lesson['pitfall']['title'] + ': ' + lesson['pitfall']['text'], 99)
    require(chunks == expected_chunks and len({c['id'] for c in chunks}) == 2247, 'Trechos do tutor divergentes das aulas autorais.')
    require(len(content['topicChecks']) == 321 and {c['topicId']: c['contentHash'] for c in content['topicChecks']} == {l['topicId']: l['contentHash'] for l in lessons}, 'Relatório teórico não corresponde às aulas atuais.')

    config = read_json('src/tutor_config.json')
    require(set(config) == {'enabled', 'supabaseUrl', 'publishableKey', 'functionName', 'provider', 'accessMode', 'authMode'}, 'Campos inesperados na configuração pública do tutor.')
    require(config['provider'] in {'workspace_agent', 'responses', 'gemini'}, 'Provedor público inválido.')
    require(config['accessMode'] in {'single_account', 'authenticated'}, 'Modo público de acesso inválido.')
    require(config['authMode'] in {'magic_link', 'email_otp'}, 'Método público de autenticação inválido.')
    require(config['accessMode'] != 'single_account' or config['authMode'] == 'magic_link', 'A versão restrita da equipe deve usar link de acesso.')
    require(isinstance(config['enabled'], bool), 'Estado público do tutor inválido.')
    require(not config['supabaseUrl'] or re.fullmatch(r'https://[a-z0-9-]+\.supabase\.co', config['supabaseUrl']), 'URL pública do Supabase inválida.')
    require(not config['publishableKey'] or re.fullmatch(r'sb_publishable_[A-Za-z0-9_-]+', config['publishableKey']), 'A configuração do cliente deve conter somente a chave pública sb_publishable_.')
    require(re.fullmatch(r'[a-z0-9-]+', config['functionName']), 'Nome de função inválido.')
    require(not config['enabled'] or (config['supabaseUrl'] and config['publishableKey']), 'Tutor habilitado sem configuração pública completa.')

    def js(value):
        return json_text(value).replace('<', '\\u003c').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')

    expected_compiled = ('/* Authored theory; no PDF pages or secrets embedded. */\n'
        + 'window.EXATAS_THEORY=' + js({l['topicId']: l for l in lessons}) + ';\n'
        + 'window.EXATAS_THEORY_MANIFEST=' + js({'version': 1, 'topics': 321, 'chunks': 2247, 'corpusHash': corpus_hash}) + ';\n'
        + 'window.EXATAS_TUTOR_CONFIG=' + js(config) + ';\n')
    require((ROOT / 'src/compiled_theory.js').read_text(encoding='utf-8') == expected_compiled, 'Teoria/configuração compilada está desatualizada.')
    early_auth = '<script id="tutor-auth-callback">\n' + (ROOT / 'src/tutor_auth_callback.js').read_text(encoding='utf-8') + '\n</script>'
    require(early_auth in html and html.index(early_auth) == html.index('<script'), 'O retorno de autenticação deve ser limpo antes dos demais scripts.')
    for name in ['compiled_content.js', 'editorial_corrections.js', 'labs_expansion.js',
                 'compiled_theory.js', 'theory_core.js', 'theory_ui.js',
                 'tutor_client.js', 'tutor_ui.js', 'theory.css']:
        require((ROOT / 'src' / name).read_text(encoding='utf-8') in html, 'HTML não contém o módulo atual: ' + name)
    require(html.index((ROOT / 'src/compiled_content.js').read_text())
            < html.index((ROOT / 'src/editorial_corrections.js').read_text())
            < html.index((ROOT / 'src/labs_expansion.js').read_text()), 'Ordem incorreta da correção editorial no HTML.')
    return content, config


def prepare_release():
    require(len(PATHS) == len(set(PATHS)), 'O pacote contém caminhos repetidos.')
    for relative in PATHS:
        parts = Path(relative).parts
        require(not Path(relative).is_absolute() and '..' not in parts, 'Caminho inválido no pacote.')
        require(not any(p in {'node_modules', 'booktext', '__pycache__'} for p in parts), 'Intermediário proibido no pacote: ' + relative)
        require(Path(relative).suffix.lower() not in {'.pdf', '.png', '.jpg', '.jpeg', '.pyc'}, 'Original/intermediário proibido no pacote: ' + relative)
        require(not Path(relative).name.startswith('.env') or relative == 'supabase/.env.example', 'Credenciais não podem entrar no pacote.')
        file_hash(relative)
    for line in (ROOT / 'supabase/.env.example').read_text().splitlines():
        if line.strip() and not line.lstrip().startswith('#'):
            require('=' in line and not line.split('=', 1)[1].strip(), '.env.example deve conter apenas nomes, sem valores.')

    build = read_json('review/build_manifest.json')
    validation = read_json('review/validation_summary.json')
    require(not build['draft'], 'Uma construção provisória não pode ser empacotada como entrega.')
    require(build['output'] == 'Exatas_Labs_Questoes_Integradas.html', 'Saída inesperada da construção.')
    require(build['sha256'] == file_hash(build['output']), 'O HTML mudou após a construção.')
    require(build['sha256'] == validation['build_manifest']['sha256'], 'O relatório geral não corresponde ao HTML atual.')
    require(build['source_sha256'] == file_hash('src/platform_observatorio_original.html'), 'A fonte original mudou.')
    require((build['topics'], build['expandedTopics'], build['questions']) == (321, 321, 1047), 'Contagens inesperadas na entrega.')
    require(validation['expanded_labs_validation']['labs_passed'] == 321, 'A verificação dos Labs está incompleta.')
    for name, report in validation.items():
        require(not report.get('errors') and not report.get('console_errors'), 'Falha de validação: ' + name)
        require(not report.get('draft', False), 'Relatório provisório: ' + name)
        require(report.get('status', 'passed') == 'passed', 'Relatório não aprovado: ' + name)
    independent = passed_report('review/revision_independent_validation.json')
    reference = passed_report('review/reference_design_validation.json')
    preservation = passed_report('review/reference_preservation_validation.json')
    require(independent['sha256'] == reference['sha256'] == preservation['outputSha256'] == build['sha256'], 'Revisão de interface/preservação desatualizada.')
    require(preservation['theoryLessons'] == 321 and preservation['questions'] == 1047 and preservation['originalRegistryScriptUnchanged'] is True, 'Preservação da versão teórica não foi verificada.')
    verify_hashes(preservation['unchangedFiles'], 'verificação de preservação', ['src/topics.json', 'Banco_Questoes_Exatas.json'])
    verify_hashes(read_json('review/baseline_before_theory.json')['files'], 'linha de base anterior à teoria')
    for area in ['math', 'chem_bio']:
        report = passed_report('review/content_' + area + '_validation.json')
        require(report['contentSha256'] == file_hash('src/content_' + area + '.json'), 'Conteúdo mudou após revisão: ' + area)
    physics = passed_report('review/content_physics_validation.json')
    verify_hashes({'src/' + name: value['sha256'] for name, value in physics['files'].items()}, 'revisão de Física')
    require(len(read_json('Banco_Questoes_Exatas.json')['questions']) == 1047, 'Banco divergente do manifesto.')
    for name in ['Matriz_321_Assuntos.csv', 'Matriz_Teoria_321.csv']:
        rows = list(csv.DictReader(io.StringIO((ROOT / name).read_text(encoding='utf-8-sig')), delimiter=';'))
        require(len(rows) == 321 and {r['ID'] for r in rows} == {'t_' + str(i) for i in range(1, 322)}, 'Matriz de cobertura incompleta: ' + name)

    html = (ROOT / build['output']).read_text(encoding='utf-8')
    content, config = verify_theory(build, html)
    ui = passed_report('review/theory_ui_validation.json')
    require(ui['sha256'] == build['sha256'], 'Verificação de teoria/tutor da interface desatualizada.')
    require(ui['passed'] == len(ui['checks']) > 0 and all(c['status'] == 'passed' for c in ui['checks']), 'Verificação de interface incompleta.')
    require(validation['theory_content_validation']['corpusHash'] == content['corpusHash'] and validation['theory_ui_validation']['sha256'] == build['sha256'], 'Resumo geral não corresponde à teoria/interface atual.')

    editorial = passed_report('review/editorial_corrections_validation.json')
    require(editorial['correctionSha256'] == file_hash('src/editorial_corrections.js') and editorial['sourceSha256'] == build['source_sha256'], 'Revisão da correção editorial desatualizada.')
    require(editorial['checks'] == len(editorial['results']) and all(r['passed'] for r in editorial['results']), 'Correção editorial sem aprovação de todos os testes.')
    require(editorial['numericalCombinations'] == 490 and editorial['canonicalQuestionsPreserved'] == 3 and editorial['entireQuestionBankPreserved'] is True and editorial['noStoredProgressMutatedByOverlay'] is True, 'Regressão editorial incompleta.')
    verify_hashes(editorial['archivedFiles'], 'correção editorial')

    backend = passed_report('review/tutor_backend_validation.json')
    require(backend['passed'] == backend['total'] > 0, 'Verificação do tutor incompleta.')
    verify_hashes(backend['files'], 'testes do backend', ['supabase/functions/labs-tutor/handler.mjs', 'supabase/functions/labs-tutor/index.ts', 'supabase/functions/labs-tutor/deployment_config.mjs', 'tests/tutor_backend.test.mjs'])
    require(validation['tutor_backend_validation']['files'] == backend['files'], 'Resumo do backend desatualizado.')
    frontend_review = passed_report('review/theory_frontend_independent_validation.json')
    backend_review = passed_report('review/theory_backend_independent_validation.json')
    require(frontend_review['htmlSha256'] == build['sha256'], 'Revisão independente do leitor/tutor desatualizada.')
    for report, names, label in [
        (frontend_review, ['src/theory_ui.js', 'src/theory_core.js', 'src/tutor_ui.js', 'src/tutor_client.js', 'src/theory.css'], 'revisão independente do frontend'),
        (backend_review, ['src/tutor_client.js', 'src/tutor_ui.js', 'supabase/functions/labs-tutor/handler.mjs', 'supabase/migrations/' + MIGRATION], 'revisão independente do backend'),
    ]:
        require(report['checks'] and all(c['status'] == 'passed' for c in report['checks']), 'Revisão independente incompleta: ' + label)
        verify_hashes(report['files'], label, names)

    database = passed_report('review/theory_database_validation.json')
    schema = passed_report('review/theory_database_schema_validation.json')
    seed = read_json('review/theory_seed_manifest.json')
    migration_hash, seed_hash = file_hash('supabase/migrations/' + MIGRATION), file_hash('supabase/seed.sql')
    require(database['schemaOnly'] is False and schema['schemaOnly'] is True, 'Evidência de execução do esquema/corpus incompleta.')
    for report in [database, schema]:
        require(report['migration'] == MIGRATION and report['migrationSha256'] == migration_hash, 'Migração mudou após a execução no banco.')
        require(report['passed'] == len(report['checks']) > 0 and all(c['status'] == 'passed' for c in report['checks']), 'Verificação do banco incompleta.')
    require(seed['status'] == 'generated' and seed['lessons'] == 321 and seed['chunks'] == 2247, 'Manifesto da carga SQL incompleto.')
    require(seed['seedSha256'] == database['seedSha256'] == seed_hash, 'Carga SQL mudou após a execução no banco.')
    require(seed['corpusHash'] == database['corpusHash'] == content['corpusHash'], 'Banco/carga foram verificados com outro corpus.')
    require(seed['bytes'] == (ROOT / 'supabase/seed.sql').stat().st_size, 'Tamanho da carga SQL divergente.')
    if 'theory_database_validation' in validation:
        require(validation['theory_database_validation']['migrationSha256'] == migration_hash and validation['theory_database_validation']['seedSha256'] == seed_hash, 'Resumo geral do banco desatualizado.')

    cloud = passed_report('review/theory_cloud_validation.json')
    require(cloud['topics'] == 321 and cloud['chunks'] == 2247 and cloud['corpusHash'] == content['corpusHash'], 'Projeto hospedado não corresponde ao corpus entregue.')
    require(isinstance(cloud['projectId'], str) and re.fullmatch(r'[a-z0-9-]+', cloud['projectId']), 'Identificador do projeto hospedado inválido.')
    require(config['supabaseUrl'] == 'https://' + cloud['projectId'] + '.supabase.co', 'Cliente e evidência cloud apontam para projetos diferentes.')
    for key, expected in [('migrationSha256', migration_hash), ('seedSha256', seed_hash)]:
        if key in cloud:
            require(cloud[key] == expected, 'Evidência cloud desatualizada: ' + key)
    require(cloud['topicsJsonbFingerprint'] == database['topicsJsonbFingerprint'], 'Os corpos das aulas hospedadas divergem da carga local.')
    expected_migrations = [{'version': MIGRATION.split('_')[0], 'name': 'labs_theory_tutor'},
                           {'version': AGENT_MIGRATION.split('_')[0], 'name': 'labs_workspace_agent'}]
    require(cloud['migrationHistory'] == expected_migrations, 'Histórico de migrações hospedado divergente.')
    for filename, expected in cloud['function']['files'].items():
        relative = (ROOT / 'supabase/functions/labs-tutor' / filename).resolve().relative_to(ROOT).as_posix()
        require(file_hash(relative) == expected == backend['files'].get(relative), 'Função entregue difere da função publicada: ' + filename)
    site = read_json('review/site_publication_status.json')
    require(site['status'] == 'succeeded' and site['applicationSha256'] == build['sha256'], 'A publicação HTTPS não corresponde ao HTML entregue.')
    require(site['nativeDeploymentConfirmed'] and site['url'].startswith('https://'), 'Publicação HTTPS não confirmada.')
    activation = read_json('review/tutor_activation_status.json')
    require(all(isinstance(activation.get(k), str) and activation[k].strip() for k in ['status', 'summary', 'detail']), 'Estado de ativação não documentado.')
    for key in ['projectCreated', 'schemaAppliedRemotely', 'functionDeployed', 'liveProviderTested']:
        require(isinstance(activation.get(key), bool), 'Estado de ativação sem informação explícita: ' + key)
    require(activation['projectCreated'] and activation['schemaAppliedRemotely'], 'Estado de ativação não reflete o banco hospedado verificado.')
    if 'projectId' in activation:
        require(activation['projectId'] == cloud['projectId'], 'Estado de ativação refere-se a outro projeto.')
    require(activation['functionVersion'] == cloud['function']['version'], 'Versão publicada da função divergente.')
    require(activation['siteUrl'] == site['url'], 'Endereço publicado divergente.')
    if config['enabled']:
        require(activation['functionDeployed'] and activation['liveProviderTested'], 'O cliente não pode declarar tutor ativado antes da homologação real registrada.')

    agent_reports = {name: passed_report('review/workspace_agent_' + name + '_validation.json')
                     for name in ['backend', 'output', 'database', 'ui']}
    for name, report in agent_reports.items():
        require(report['passed'] > 0 and report['passed'] == len(report['checks'])
                and all(c['status'] == 'passed' for c in report['checks']), 'Verificação do agente incompleta: ' + name)
        verify_hashes(report['files'], 'validação do agente: ' + name)
        require(validation['workspace_agent_' + name + '_validation']['files'] == report['files'], 'Resumo geral do agente desatualizado: ' + name)
    require(agent_reports['ui']['htmlSha256'] == build['sha256'], 'Interface assíncrona foi testada com outro HTML.')
    agent_cloud = passed_report('review/workspace_agent_cloud_validation.json')
    require(agent_cloud['projectId'] == cloud['projectId'] and agent_cloud['corpusHash'] == content['corpusHash'], 'Destino/corpus da integração do agente divergente.')
    require(agent_cloud['migrationHistory'] == expected_migrations, 'Migrações do agente não coincidem com o banco hospedado.')
    require(agent_cloud['migration']['path'] == 'supabase/migrations/' + AGENT_MIGRATION
            and agent_cloud['migration']['sha256'] == file_hash(agent_cloud['migration']['path']), 'Migração de pedidos mudou após publicação.')
    for name, jwt in [('labs-tutor', True), ('labs-agent-output', False)]:
        deployed = agent_cloud['functions'][name]
        require(deployed['status'] == 'ACTIVE' and deployed['verify_jwt'] is jwt, 'Estado/autenticação da função divergente: ' + name)
        required_files = ['supabase/functions/' + name + '/index.ts', 'supabase/functions/' + name + '/handler.mjs',
                          'supabase/functions/_shared/tutor_contract.mjs']
        if name == 'labs-tutor':
            required_files += ['supabase/functions/labs-tutor/deployment_config.mjs', 'supabase/functions/labs-tutor/workspace_agent.mjs']
            if config['provider'] == 'gemini':
                required_files += ['supabase/functions/labs-tutor/gemini.mjs']
        verify_hashes(deployed['files'], 'função publicada: ' + name, required_files)
    require(agent_cloud['checks'] and all(c['status'] == 'passed' for c in agent_cloud['checks']), 'Verificação remota da integração incompleta.')
    http_report = passed_report('review/workspace_agent_http_validation.json')
    require(http_report['projectId'] == cloud['projectId'] and http_report['checks']
            and all(c['status'] == 'passed' for c in http_report['checks']), 'Verificação HTTPS da ponte do agente incompleta.')
    require(activation['provider'] == config['provider'], 'Provedor implantado e cliente divergentes.')
    require(activation.get('accessMode') == config['accessMode'] and activation.get('authMode') == config['authMode'], 'Modo de acesso ou método de autenticação divergente.')
    team_mode = config['accessMode'] == 'single_account'
    if team_mode:
        require(site.get('audience') == 'owner_only' and activation.get('studentAccessEnabled') is False, 'A versão da equipe deve permanecer exclusiva do proprietário e sem acesso para alunos.')
        team_ui = passed_report('review/team_access_ui_validation.json')
        require(team_ui['passed'] > 0 and team_ui['passed'] == len(team_ui['checks']) and all(c['status'] == 'passed' for c in team_ui['checks']), 'Testes do acesso da equipe incompletos.')
        verify_hashes(team_ui['files'], 'acesso da equipe')
        require(team_ui['htmlSha256'] == build['sha256'], 'O acesso da equipe foi testado com outro HTML.')
        team_deploy = passed_report('review/team_access_deployment_validation.json')
        require(team_deploy['sourceReadbackMatches'] and team_deploy['functionVersion'] == activation['functionVersion'] and team_deploy['verifyJwt'] is True and team_deploy['accessModeConfigured'] == 'single_account' and team_deploy['teamAccountConfigured'] is True, 'A restrição da conta única precisa estar publicada e configurada no servidor.')
        verify_hashes(team_deploy['files'], 'restrição da equipe publicada')
    require(activation['functionVersion'] == agent_cloud['functions']['labs-tutor']['version']
            and activation['outputFunctionVersion'] == agent_cloud['functions']['labs-agent-output']['version'], 'Versões publicadas do agente divergentes.')
    if config['enabled']:
        require(activation['hostedAuthTested'], 'Ativação requer Auth hospedado homologado.')
        if config['provider'] == 'workspace_agent':
            require(activation['agentToolConnected'], 'Ativação do Workspace Agent requer conexão real da ferramenta.')
    gemini_reports = {}
    if config['provider'] == 'gemini':
        staged = passed_report('review/gemini_deployment_validation.json')
        require(staged['sourceReadbackMatches'] and staged['function']['version'] == activation['functionVersion'], 'Publicação do suporte Gemini não confirmada.')
        verify_hashes(staged['files'], 'publicação do suporte Gemini')
        for name in ['backend', 'ui']:
            report = passed_report('review/gemini_' + name + '_validation.json')
            require(report['passed'] > 0 and report['passed'] == len(report['checks'])
                    and all(c['status'] == 'passed' for c in report['checks']), 'Verificação Gemini incompleta: ' + name)
            verify_hashes(report['files'], 'validação Gemini: ' + name)
            require(validation['gemini_' + name + '_validation']['files'] == report['files'], 'Resumo Gemini desatualizado: ' + name)
            gemini_reports[name] = report
        require(gemini_reports['ui']['tutorSourcesMatchHtml'] and gemini_reports['ui']['htmlSha256'] == build['sha256'], 'Interface Gemini não corresponde ao HTML entregue.')
        live = read_json('review/gemini_live_validation.json')
        require(live['provider'] == 'gemini' and live['corpusHash'] == content['corpusHash'], 'Teste real Gemini refere-se a outro corpus/provedor.')
        if config['enabled']:
            if team_mode:
                team_live = passed_report('review/team_end_to_end_validation.json')
                require(activation.get('teamEndToEndTested') and activation.get('teamAccountConfigured') and team_live.get('authenticatedGenerationTested') is True, 'A entrega habilitada requer conversa real com a conta autorizada da equipe.')
                require(team_live.get('htmlSha256') == build['sha256'] and team_live.get('functionVersion') == activation['functionVersion'], 'Homologação da equipe refere-se a outra versão publicada.')
                verify_hashes(team_live['files'], 'homologação real da equipe')
            else:
                require(live['status'] == 'passed' and live['generationTested'], 'Ativação Gemini requer resposta real validada.')
                verify_hashes(live['files'], 'teste real Gemini')
                require(activation.get('studentEndToEndTested'), 'A ativação para alunos requer conversa autenticada homologada.')
            require(activation.get('geminiSecretConfigured') and activation.get('geminiFunctionDeployed')
                    and activation.get('geminiProviderConfigured') and activation.get('deployedProvider') == 'gemini'
                    and activation.get('geminiGenerationTested'), 'Ativação Gemini requer segredo no servidor, seleção explícita e geração real validada.')
        unchanged_google = read_json('review/baseline_before_gemini.json')['files']
        verify_hashes({n: h for n, h in unchanged_google.items() if n != build['output']}, 'preservação do conteúdo anterior ao Gemini')
    unchanged = read_json('review/baseline_before_workspace_agent.json')['files']
    verify_hashes({n: h for n, h in unchanged.items() if n != build['output']}, 'preservação do conteúdo anterior à integração')
    unchanged_team = read_json('review/baseline_before_team_access.json')['files']
    verify_hashes({n: h for n, h in unchanged_team.items() if n != build['output']}, 'preservação do conteúdo na restrição à equipe')

    delivery = (ROOT / 'Teoria_e_Tutor_IA_Entrega.md').read_text(encoding='utf-8')
    require(build['sha256'] in delivery and content['corpusHash'] in delivery and activation['summary'] in delivery, 'Documento de entrega está desatualizado para o HTML/corpus/ativação.')
    payload = {relative: (ROOT / relative).read_bytes() for relative in PATHS}
    evidence_names = [
        'build_manifest.json', 'validation_summary.json', 'reference_preservation_validation.json',
        'revision_independent_validation.json', 'reference_design_validation.json',
        'theory_content_validation.json', 'theory_math_validation.json',
        'theory_physics_validation.json', 'theory_chem_bio_validation.json',
        'theory_ui_validation.json', 'editorial_corrections_validation.json',
        'tutor_backend_validation.json', 'theory_database_schema_validation.json',
        'theory_database_validation.json', 'theory_seed_manifest.json',
        'theory_frontend_independent_validation.json', 'theory_backend_independent_validation.json',
        'theory_cloud_validation.json', 'tutor_activation_status.json', 'site_publication_status.json',
        'workspace_agent_backend_validation.json', 'workspace_agent_output_validation.json',
        'workspace_agent_database_validation.json', 'workspace_agent_ui_validation.json',
        'workspace_agent_cloud_validation.json',
        'workspace_agent_http_validation.json',
        'gemini_backend_validation.json', 'gemini_ui_validation.json', 'gemini_live_validation.json',
        'gemini_deployment_validation.json', 'team_access_ui_validation.json',
        'team_access_deployment_validation.json', 'team_end_to_end_validation.json',
    ]
    manifest = {
        'schemaVersion': 3,
        'releaseDate': RELEASE_DATE,
        'packageVersion': read_json('package.json')['version'],
        'application': {'path': build['output'], 'sha256': build['sha256'], 'topics': 321, 'questions': 1047},
        'site': site,
        'theory': {'topics': 321, 'sections': content['sections'], 'chunks': 2247,
                  'sectionWords': content['sectionWords'], 'bySubject': content['bySubject'],
                  'corpusHash': content['corpusHash'], 'standaloneStudyAvailable': True,
                  'sourcePDFsRedistributed': False, 'editorialStatus': read_json('Biblioteca_Teorica_321.json')['editorialStatus']},
        'tutor': {'status': activation['status'], 'clientEnabled': config['enabled'],
                  'provider': config['provider'],
                  'accessMode': config['accessMode'], 'authMode': config['authMode'],
                  'teamAccountConfigured': activation.get('teamAccountConfigured', False),
                  'teamEndToEndTested': activation.get('teamEndToEndTested', False),
                  'studentAccessEnabled': activation.get('studentAccessEnabled', False),
                  'triggerId': activation.get('triggerId') if config['provider'] == 'workspace_agent' else None,
                  'agentToolConnected': activation.get('agentToolConnected', False) if config['provider'] == 'workspace_agent' else None,
                  'geminiModel': activation.get('geminiModel') if config['provider'] == 'gemini' else None,
                  'geminiSecretConfigured': activation.get('geminiSecretConfigured', False),
                  'studentEndToEndTested': activation.get('studentEndToEndTested', False),
                  'projectId': cloud['projectId'], 'supabaseUrl': config['supabaseUrl'],
                  'functionName': config['functionName'], 'projectCreated': activation['projectCreated'],
                  'schemaAppliedRemotely': activation['schemaAppliedRemotely'],
                  'functionDeployed': activation['functionDeployed'],
                  'liveProviderTested': activation['liveProviderTested'],
                  'summary': activation['summary'], 'detail': activation['detail'],
                  'cloudCorpusStatus': cloud['status'], 'localLookupAvailable': True},
        'backend': {'migration': 'supabase/migrations/' + MIGRATION,
                    'migrationSha256': migration_hash, 'seedSha256': seed_hash,
                    'agentMigration': agent_cloud['migration'], 'agentFunctions': agent_cloud['functions'],
                    'functionFiles': backend['files'], 'localDatabaseEngine': database['engine'],
                    'localBackendEnvironment': backend['environment']},
        'validation': {
            'coreGroups': validation['question_core_validation']['passed'],
            'applicationGroups': validation['application_validation']['passed'],
            'routeGroups': validation['study_route_core_validation']['passed'],
            'activityGroups': validation['activity_insights_validation']['passed'],
            'experienceGroups': validation['study_experience_validation']['passed'],
            'independentExperienceChecks': independent['passed'], 'labsPassed': 321,
            'referenceNavigationGroups': reference['passed'], 'theoryUIGroups': ui['passed'],
            'backendTests': backend['passed'], 'databaseChecks': database['passed'],
            'workspaceAgentChecks': {name: report['passed'] for name, report in agent_reports.items()},
            'geminiChecks': {name: report['passed'] for name, report in gemini_reports.items()},
            'independentFrontendChecks': len(frontend_review['checks']),
            'independentBackendChecks': len(backend_review['checks']),
            'editorialCorrectionChecks': editorial['checks'],
            'editorialControlCombinations': editorial['numericalCombinations'],
            'canonicalQuestionBankPreserved': True, 'browserVisualValidation': False,
            'liveProviderTested': activation['liveProviderTested'],
        },
        'evidence': [{'path': 'review/' + name, 'sha256': digest(payload['review/' + name])} for name in evidence_names],
        'note': 'Every payload file is listed below. Manifest bytes are excluded to avoid a circular hash. Historical reports remain archived; evidence identifies the current release gates. Local DOM tests do not certify rendered browser appearance, and hosted corpus validation does not certify a live AI conversation.',
        'files': [{'path': name, 'bytes': len(data), 'sha256': digest(data)} for name, data in payload.items()],
    }
    return payload, manifest


def main():
    parser = argparse.ArgumentParser(description='Verificar e empacotar a entrega Exatas + Labs + Teoria + Tutor.')
    parser.add_argument('--check', action='store_true', help='Validar todos os requisitos sem gravar ZIP, manifesto ou recibo.')
    args = parser.parse_args()
    payload, manifest = prepare_release()
    if args.check:
        print(json.dumps({'status': 'passed', 'mode': 'check', 'files': len(payload) + 1,
            'applicationSha256': manifest['application']['sha256'],
            'corpusHash': manifest['theory']['corpusHash'], 'topics': 321, 'chunks': 2247,
            'tutorStatus': manifest['tutor']['status'], 'archiveWritten': False}, ensure_ascii=False, indent=2))
        return
    manifest_bytes = (json.dumps(manifest, ensure_ascii=False, indent=2) + '\n').encode('utf-8')
    (ROOT / 'Manifesto_Integridade.json').write_bytes(manifest_bytes)
    payload['Manifesto_Integridade.json'] = manifest_bytes
    with zipfile.ZipFile(ARCHIVE, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for name, data in payload.items():
            info = zipfile.ZipInfo(name, date_time=(2026, 12, 7, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            info.compress_type = zipfile.ZIP_DEFLATED
            archive.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    with zipfile.ZipFile(ARCHIVE) as archive:
        require(archive.testzip() is None, 'Falha de integridade CRC no pacote.')
        require(set(archive.namelist()) == set(payload), 'Arquivos inesperados no pacote.')
        for name, data in payload.items():
            require(digest(archive.read(name)) == digest(data), 'Conteúdo do pacote divergente: ' + name)
    receipt = {'status': 'passed', 'archive': ARCHIVE.name, 'archiveBytes': ARCHIVE.stat().st_size,
        'archiveSha256': digest(ARCHIVE.read_bytes()), 'files': len(payload),
        'uncompressedBytes': sum(map(len, payload.values())),
        'applicationSha256': manifest['application']['sha256'],
        'corpusHash': manifest['theory']['corpusHash'], 'theoryTopics': 321, 'theoryChunks': 2247,
        'tutorStatus': manifest['tutor']['status'], 'projectId': manifest['tutor']['projectId'],
        'allArchivedFilesMatch': True, 'crcPassed': True}
    (ROOT / 'review/package_validation.json').write_text(newline='\n',data=json.dumps(receipt, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(receipt, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()

