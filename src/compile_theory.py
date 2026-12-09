"""Validate authored lessons and build the same corpus for offline study and RAG."""
from pathlib import Path
from collections import Counter
import hashlib, json, re

SRC = Path(__file__).resolve().parent
ROOT = SRC.parent
def dumps(value, indent=None):
    return json.dumps(value, ensure_ascii=False, indent=indent, separators=None if indent else (',', ':'))
def digest(value):
    return hashlib.sha256(dumps(value).encode()).hexdigest()
def js(value):
    return dumps(value).replace('<', '\\u003c').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')
def words(value):
    return len(re.findall(r'\S+', value))

def compile_theory():
    topics = json.loads((SRC/'topics.json').read_text())
    canonical = {t['id']: t for t in topics}
    records = []
    for name in ['theory_math.json', 'theory_physics.json', 'theory_chem_bio.json']:
        records.extend(json.loads((SRC/name).read_text()))
    assert len(records) == len(canonical) == 321, 'A biblioteca precisa cobrir os 321 assuntos.'
    assert set(r['topicId'] for r in records) == set(canonical), 'IDs duplicados ou ausentes.'
    lessons, chunks, metrics = [], [], []
    for r in sorted(records, key=lambda x: int(x['topicId'][2:])):
        tid = r['topicId']; t = canonical[tid]
        def check(condition, message):
            assert condition, f'{tid}: {message}'
        def strings(seq, minimum=1):
            return isinstance(seq, list) and len(seq) >= minimum and all(isinstance(x, str) and x.strip() for x in seq)
        check(all(isinstance(r.get(k), str) and r[k].strip() for k in ['title','lead']), 'título e apresentação')
        check(strings(r.get('objectives'), 2), 'objetivos')
        check(strings(r.get('summary'), 3), 'síntese')
        check(len(r.get('sections', [])) >= 3, 'três seções')
        check(len({s['id'] for s in r['sections']}) == len(r['sections']), 'seções únicas')
        for s in r['sections']:
            check(re.fullmatch(r'[a-z0-9_-]+', s['id']), 'ID de seção seguro')
            check(isinstance(s['title'], str) and strings(s['paragraphs']), 'seção vazia')
            check(words(' '.join(s['paragraphs'])) >= 35, 'seção sem desenvolvimento: '+s['id'])
        section_words = words(' '.join(p for s in r['sections'] for p in s['paragraphs']))
        check(section_words >= 180, f'teoria precisa de desenvolvimento próprio ({section_words} palavras)')
        check(len(r.get('glossary', [])) >= 2, 'glossário')
        check(all(g.get('term') and g.get('definition') for g in r['glossary']), 'definições')
        check(all(all(e.get(k) for k in ['expression','meaning','conditions']) for e in r.get('relations', [])), 'condições das relações')
        example = r.get('workedExample', {})
        check(all(example.get(k) for k in ['title','statement','conclusion']) and strings(example.get('steps'), 2), 'exemplo resolvido')
        check(r.get('pitfall', {}).get('title') and r['pitfall'].get('text'), 'erro conceitual')
        for other in r.get('prerequisites', []) + [c['topicId'] for c in r.get('connections', [])]:
            check(other in canonical and other != tid, 'conexão inválida')
        check(r.get('sources') and all(s.get('title') and s.get('coverage') and s.get('note') for s in r['sources']), 'fontes e cobertura')
        check(not re.search(r'<(?:script|iframe|img|style|a|div)(?=[\s/>])[^<>]*>', dumps(r), re.I), 'conteúdo deve ser texto')
        lesson = {**r, 'subject':t['materia'], 'topicTitle':t['topico'], 'module':t['modulo'], 'version':1}
        lesson['contentHash'] = digest(lesson)
        reading_text = ' '.join([r['lead'], *r['objectives'], *[p for s in r['sections'] for p in s['paragraphs']], *[g['term']+' '+g['definition'] for g in r['glossary']], *[e['expression']+' '+e['meaning']+' '+e['conditions'] for e in r.get('relations',[])], example['statement'], *example['steps'], example['conclusion'], *r['summary'], r['pitfall']['text']])
        lesson['readingMinutes'] = max(3, round(words(reading_text)/190))
        lessons.append(lesson)
        def chunk(section, title, body, position):
            chunks.append({'id':f'{tid}:{section}', 'topicId':tid, 'subject':t['materia'], 'topicTitle':t['topico'], 'sectionId':section,
                           'heading':title, 'body':body, 'position':position, 'sources':r['sources'], 'contentHash':hashlib.sha256(body.encode()).hexdigest()})
        chunk('introducao', r['title'], r['lead']+'\n\nObjetivos:\n'+'\n'.join(r['objectives']), 0)
        for i, section in enumerate(r['sections'], 1):
            chunk(section['id'], section['title'], '\n\n'.join(section['paragraphs']), i)
        definitions = '\n\n'.join(g['term']+': '+g['definition'] for g in r['glossary'])
        relations = '\n\n'.join(e['expression']+'\n'+e['meaning']+'\nCondições: '+e['conditions'] for e in r.get('relations', []))
        chunk('relacoes', 'Conceitos e relações', definitions+'\n\n'+relations, 80)
        chunk('exemplo', example['title'], example['statement']+'\n\n'+'\n'.join(example['steps'])+'\n\n'+example['conclusion'], 90)
        chunk('sintese', 'Síntese e erro comum', '\n'.join(r['summary'])+'\n\n'+r['pitfall']['title']+': '+r['pitfall']['text'], 99)
        metrics.append({'topicId':tid, 'subject':t['materia'], 'sectionWords':section_words, 'sections':len(r['sections']), 'sources':len(r['sources']), 'contentHash':lesson['contentHash']})
    check_ids = [c['id'] for c in chunks]
    assert len(check_ids) == len(set(check_ids)), 'IDs de trechos duplicados.'
    corpus_hash = digest(lessons)
    book = {'version':1, 'corpusHash':corpus_hash, 'editorialStatus':'Demonstração autoral para revisão da equipe', 'lessons':lessons}
    knowledge = {'version':1, 'corpusHash':corpus_hash, 'chunks':chunks}
    (ROOT/'Biblioteca_Teorica_321.json').write_text(newline='\n',data=dumps(book, 2)+'\n')
    (ROOT/'Base_Conhecimento_Tutor.json').write_text(newline='\n',data=dumps(knowledge, 2)+'\n')
    config = json.loads((SRC/'tutor_config.json').read_text())
    config.setdefault('provider', 'responses')
    config.setdefault('accessMode', 'authenticated')
    config.setdefault('authMode', 'email_otp')
    allowed = {'enabled','supabaseUrl','publishableKey','functionName','provider','accessMode','authMode'}
    assert set(config) == allowed, 'Configuração pública contém campos inesperados.'
    assert isinstance(config['enabled'], bool)
    assert config['provider'] in {'workspace_agent', 'responses', 'gemini'}, 'Provedor de tutor inválido'
    assert config['accessMode'] in {'single_account', 'authenticated'}, 'Modo de acesso inválido'
    assert config['authMode'] in {'magic_link', 'email_otp'}, 'Método de autenticação inválido'
    assert config['accessMode'] != 'single_account' or config['authMode'] == 'magic_link', 'O acesso desta equipe usa link de autenticação'
    if config['supabaseUrl']:
        assert re.fullmatch(r'https://[a-z0-9-]+\.supabase\.co', config['supabaseUrl']), 'URL Supabase HTTPS inválida'
    if config['publishableKey']:
        assert re.fullmatch(r'sb_publishable_[A-Za-z0-9_-]+', config['publishableKey']), 'Use somente chave pública sb_publishable_'
    if config['enabled']:
        assert config['supabaseUrl'] and config['publishableKey'], 'URL e chave pública são obrigatórias para ativar o tutor'
    assert re.fullmatch(r'[a-z0-9-]+', config['functionName'])
    (SRC/'compiled_theory.js').write_text(newline='\n',data='/* Authored theory; no PDF pages or secrets embedded. */\nwindow.EXATAS_THEORY='+js({l['topicId']:l for l in lessons})+';\nwindow.EXATAS_THEORY_MANIFEST='+js({'version':1,'topics':len(lessons),'chunks':len(chunks),'corpusHash':corpus_hash})+';\nwindow.EXATAS_TUTOR_CONFIG='+js(config)+';\n')
    summary = {'status':'passed','topics':321,'bySubject':dict(Counter(l['subject'] for l in lessons)),'sections':sum(len(l['sections']) for l in lessons),'chunks':len(chunks),'sectionWords':sum(x['sectionWords'] for x in metrics),'corpusHash':corpus_hash,'topicChecks':metrics}
    (ROOT/'review/theory_content_validation.json').write_text(newline='\n',data=dumps(summary, 2)+'\n')
    print(dumps({k:v for k,v in summary.items() if k!='topicChecks'}, 2))
    return book, knowledge

if __name__ == '__main__':
    compile_theory()
