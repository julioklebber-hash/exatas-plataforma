"""Split extracted book text into typed blocks and map each block to topics.

Block kinds: teoria, exemplo (worked example), exercicio, exercicio_resolvido.
Topics: TF-IDF cosine against a profile of each of the 321 topics, built from the
platform's own material (topic title and module, authored theory passages and
question stems), restricted to the book's subject and smoothed over
neighbouring blocks (books stay on one topic for pages at a time). Each block
keeps up to three topic ids so a near miss is still found by search.

Usage: py -X utf8 -P -E books/chunk.py <book_id> [<book_id> ...]
Reads books/work/text/<id>.jsonl, writes books/work/chunks/<id>.jsonl and
books/work/chunks/<id>.review.md (sample for a human check).
"""
import json, math, random, re, statistics, sys, unicodedata
from collections import Counter, defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
WORK = HERE / 'work'
STOP = set('''a o e é de do da dos das em no na nos nas um uma uns umas para por com sem que se ao aos à às ou como mais menos
muito pela pelo pelas pelos entre sobre sua seu suas seus são ser foi está estão tem têm há isso esse essa este esta
cada qual quais quando onde também já não sim mas então logo assim pois porque ele ela eles elas lhe dele dela
temos sendo seja podemos pode podem deve devem valor figura abaixo acima seguir exemplo exercício questão resolução
calcule determine assinale alternativa correta incorreta afirmar afirmativa resposta dado dados'''.split())

def norm_word(w):
    w = unicodedata.normalize('NFKD', w.lower())
    w = ''.join(c for c in w if not unicodedata.combining(c))
    return w

def tokens(text):
    out = []
    for w in re.findall(r'[A-Za-zÀ-ÿ]{3,}', text):
        n = norm_word(w)
        if n in STOP:
            continue
        out.append(n[:6])          # crude stemming: Portuguese suffixes live past 6 chars
    return out

STOP = {norm_word(s) for s in STOP}

EXERCISE = re.compile(r'^(?:\d{1,3}[.)]\s?|\d{1,3}\s+(?=[A-ZÀ-Ý(]))')
OPTION = re.compile(r'^\(?[a-eA-E]\)')
SOLUTION = re.compile(r'^(Resolu[çc][ãa]o|Solu[çc][ãa]o|Resposta|Gabarito|Coment[áa]rio)\b', re.I)
EXAMPLE = re.compile(r'^(Exemplos?|Exerc[íi]cios? resolvidos?|Aplica[çc][ãa]o|Exerc[íi]cio comentado)\b', re.I)
SOURCE = re.compile(r'\b(ENEM|Fuvest|Unicamp|Unesp|UFRJ|UFMG|UFPR|UFSC|UFRGS|UFBA|UFPE|ITA|IME|Esc\. ?Naval|EPCAr|Col[ée]gio Naval|EsPCEx|AFA|EFOMM|Mackenzie|PUC|FGV|Unifesp|UERJ|UEL|UEM|Vunesp|Cesgranrio|OBMEP|OBM)\b')

def load_topics(subject):
    topics = [t for t in json.loads((ROOT / 'src' / 'topics.json').read_text(encoding='utf-8')) if t['materia'] == subject]
    prof = defaultdict(list)
    for t in topics:
        prof[t['id']] += [t['topico']] * 4 + [t['modulo']] * 2
    kb = json.loads((ROOT / 'Base_Conhecimento_Tutor.json').read_text(encoding='utf-8'))['chunks']
    for c in kb:
        if c['topicId'] in prof:
            prof[c['topicId']] += [c.get('heading', '')] * 2 + [c.get('body', '')]
    for q in json.loads((ROOT / 'Banco_Questoes_Exatas.json').read_text(encoding='utf-8'))['questions']:
        if q['topicId'] in prof:
            prof[q['topicId']] += [q.get('stem', ''), q.get('skill', '')]
    return topics, {k: Counter(tokens(' '.join(v))) for k, v in prof.items()}

class Tfidf:
    def __init__(self, docs):
        self.N = len(docs)
        df = Counter()
        for d in docs.values():
            df.update(d.keys())
        self.idf = {w: math.log((1 + self.N) / (1 + n)) + 1 for w, n in df.items()}
        self.vec = {k: self.weigh(d) for k, d in docs.items()}
    def weigh(self, counts):
        v = {w: (1 + math.log(c)) * self.idf[w] for w, c in counts.items() if w in self.idf}
        n = math.sqrt(sum(x * x for x in v.values())) or 1
        return {w: x / n for w, x in v.items()}
    def scores(self, counts):
        q = self.weigh(counts)
        return {k: sum(q[w] * d.get(w, 0) for w in q) for k, d in self.vec.items()}

# Personal identifiers never enter the library: e-mail addresses, @handles,
# CPF-like numbers and phone-like numbers are replaced before blocking.
PERSONAL = [(re.compile(r'[\w.+\-]+@[\w\-]+(\.[\w\-]+)+'), '[e-mail]'),
            (re.compile(r'(?<![\w@])@[A-Za-z0-9_.]{3,30}\b'), '[perfil]'),
            (re.compile(r'\b\d{3}\.\d{3}\.\d{3}-\d{2}\b'), '[documento]'),
            (re.compile(r'\(\d{2}\)\s?9?\d{4}-\d{4}\b'), '[telefone]')]   # area code required: "1990-2000" stays

IMPRINT = re.compile(r'Copyright\s*©|\bISBN\b|Dados Internacionais de Cataloga[çc][ãa]o|\bCEP\s*\d{5}-\d{3}', re.I)

def scrub(text):
    for rx, rep in PERSONAL:
        text = rx.sub(rep, text)
    return text

def fix_ocr(pages):
    """Tesseract often reads 'g' as 'q' ("iqual", "fiqura"). A Portuguese 'q' is
    always followed by 'u', so swap only when the corrected word is known."""
    vocab_path = WORK / 'vocab.json'
    if not vocab_path.exists():
        return
    vocab = json.loads(vocab_path.read_text(encoding='utf-8'))
    vocab = set(vocab if isinstance(vocab, list) else vocab)
    def swap(m):
        w = m.group(0)
        cand = re.sub(r'q(?!u)', 'g', w)
        cand = re.sub(r'Q(?![uU])', 'G', cand)
        return cand if cand.lower() in vocab else w
    rx = re.compile(r'\b\w*[qQ](?![uU])\w*\b')
    for p in pages:
        for x in p['paras']:
            x['text'] = rx.sub(swap, x['text'])

_KNOWN = None

def known_words():
    """Words a heading may use: the platform vocabulary plus every word seen at
    least three times in the books with a digital text layer (OCR noise rarely
    repeats, real terms like 'Coulomb' or 'Bhaskara' do)."""
    global _KNOWN
    if _KNOWN is None:
        known = set()
        vp = WORK / 'vocab.json'
        if vp.exists():
            known |= {w.lower() for w in json.loads(vp.read_text(encoding='utf-8'))}
        manifest = json.loads((HERE / 'manifest.json').read_text(encoding='utf-8'))['books']
        freq, books_with = Counter(), Counter()
        for b in manifest:
            f = WORK / 'text' / f'{b["id"]}.jsonl'
            if b.get('ocr') or not f.exists():
                continue
            seen = set()
            for line in f.read_text(encoding='utf-8').splitlines():
                if line.strip():
                    for x in json.loads(line)['paras']:
                        ws = [w.lower() for w in re.findall(r'[A-Za-zÀ-ÿ]{3,}', x['text'])]
                        freq.update(ws); seen.update(ws)
            books_with.update(seen)
        # In two books at least: one book's own glyph garbling ('Capítluo') repeats too.
        known |= {w for w, n in freq.items() if n >= 3 and books_with[w] >= 2}
        _KNOWN = known
    return _KNOWN

HEAD_EDGE_L = re.compile(r'^[\s•✓✔*^\-–—.·:;,|_)\]}>»"”\'’]+')
HEAD_EDGE_R = re.compile(r'[\s,;:|_\-–—·(\[{<«"“]+$')
SPLIT_STOP = {'de', 'do', 'da', 'dos', 'das', 'e', 'para', 'com', 'em', 'no', 'na', 'nos', 'nas', 'a', 'o', 'as', 'os',
              'por', 'ao', 'à', 'aos', 'às', 'sobre', 'entre', 'um', 'uma', 'pela', 'pelo', 'sem', 'ou', '—', '-'}

def split_runon(h):
    """'Força elástica Tomemos uma mola...' -> ('Força elástica', 'Tomemos uma mola...').
    The extractor sometimes glues a section title to the first line of its text."""
    if len(h) <= 40:
        return h, ''
    for m in re.finditer(r'\s(?=[A-ZÀ-Ý][a-zà-ÿ]+\b)', h):
        i = m.start()
        head, rest = h[:i].rstrip(), h[i + 1:]
        if i < 8 or len(rest) < 15:
            continue
        last = head.split()[-1].lower()
        if last in SPLIT_STOP or not re.search(r'[A-Za-zÀ-ÿ0-9º)]$', head):
            continue
        nxt = re.findall(r'[A-Za-zÀ-ÿ]+', rest)[1:5]
        if sum(1 for w in nxt if w.islower()) >= 2:     # the rest reads as a sentence
            return head, rest
    return h, ''

NUMBERING = re.compile(r'^(?:Se[çc][ãa]o\s+)?(?:[A-Z]\.)?\d+(?:\.\d+)*\.?(?:\s+|$)')
CHAPTER = re.compile(r'\bcap[íi]tulos?\b\s*\d*\s*[–—−\-:.]?\s*', re.I)

def clean_heading(raw, strict=False):
    """Return (heading, leftover_text). heading is None when the large-font
    paragraph is not a usable title (formula, OCR noise, a sentence); the caller
    then keeps it as ordinary text so nothing is lost. strict (OCR books): every
    word must be a known word."""
    t = re.sub(r'\s+', ' ', raw).strip()
    if '�' in t or re.search(r'(?:^|\s)\(?[a-eA-E]\)\s', t) or re.search(r'[=√^+_|&\[\]{}<>*#@$%~\\]|\.{2,}|…', t):
        return None, raw
    t = HEAD_EDGE_L.sub('', t)
    t = re.sub(r'^J{1,2}\s+', '', t)                    # 'J' glyph used as a bullet
    head, rest = split_runon(t)
    # 'Capítulo 2 — Gases' -> 'Gases'; '5.2 Máximo divisor comum' -> 'Máximo divisor comum'
    head = CHAPTER.sub(' ', head)
    for _ in range(2):
        head = NUMBERING.sub('', HEAD_EDGE_L.sub('', head.strip()))
    head = re.sub(r'[,.\s]+\d{1,3}$', '', head)          # trailing page number
    head = HEAD_EDGE_R.sub('', re.sub(r'\s+', ' ', head)).strip()
    letters = re.findall(r'[A-Za-zÀ-ÿ]', head)
    nonspace = re.sub(r'\s', '', head)
    if len(letters) < 4 or len(letters) < .6 * len(nonspace) or len(head) > 80:
        return None, raw
    if head[0].islower():                               # continuation of a sentence
        return None, raw
    if re.search(r'[a-zà-ÿ][A-ZÀ-Ý]', head) or re.search(r'(\w)\1\1', head, re.I):   # 'AlGERRre', 'Eeee'
        return None, raw
    if re.search(r'[A-Za-zÀ-ÿ]\d|\d[A-Za-zÀ-ÿ]{2,}', head):   # 'do2s5': glyph noise ('2º grau' stays)
        return None, raw
    long_words = [w.lower() for w in re.findall(r'[A-Za-zÀ-ÿ]{3,}', head)]
    known = known_words()
    unknown = [w for w in long_words if w not in known]
    if long_words and (len(unknown) > (0 if strict else .3 * len(long_words))):
        return None, raw
    words = head.split()
    alpha = [w.strip('.,;:!?()[]"“”') for w in words]
    last = alpha[-1].lower() if alpha else ''
    if last in TAIL_STOP:                                 # 'Teoremas decorrentes da': a cut line
        return None, raw
    latin = re.fullmatch(r'[a-zà-ÿ]+', last)
    if latin and ((len(last) >= 3 and last not in known) or (len(last) <= 2 and last not in SHORT_OK)):
        return None, raw                                  # 'filamen', 'horária d': cut mid-word
    if head.endswith('.') and len(words) >= 5:             # a sentence, not a title
        return None, raw
    if not head.endswith('?') and any(w.lower() in PROSE for w in alpha) and (len(words) >= 7 or ',' in head):
        return None, raw
    if not head.endswith('?') and re.search(r',\s+[a-zà-ÿ]', head) and len(words) >= 6:
        return None, raw
    if alpha and alpha[0].lower() in IMPERATIVE:          # an exercise prompt: 'Determine os valores...'
        return None, raw
    if re.match(r'(Acesso em|Dispon[íi]vel em|Fonte|Adaptado de)\b', head, re.I):   # a reference line
        return None, raw
    if re.search(r'[∈∉⊂⊃⇒→≠≤≥]|\s[,.;:]|[,.;:][,.;:]|\.\s+\w', head):   # maths, stray or mid-sentence periods
        return None, raw
    if re.search(r'/(?![A-Za-zÀ-ÿ])|(?<![A-Za-zÀ-ÿ])/', head) or head.count('"') % 2 or head.count('(') != head.count(')'):
        return None, raw
    if strict:
        if any(re.fullmatch(r'[A-Za-zÀ-ÿ]{1,2}', w) and w.lower() not in SHORT_OK for w in alpha):
            return None, raw
        if len([w for w in long_words if len(w) >= 4]) < 2 or len(words) > 8 or head.endswith('.') or '!' in head:
            return None, raw
        if len(alpha) >= 2 and len(alpha[0]) == 1 and alpha[1][:1].isupper():   # 'É Raios', 'O Euclides'
            return None, raw
    stray = [w for w in alpha if re.fullmatch(r'[A-Za-zÀ-ÿ]{1,2}', w) and w.lower() not in SHORT_OK]
    if len(stray) >= 2 or (stray and len(stray) > .3 * len(alpha)):   # 'Or sr', 'Fé a a', 'Us Re'
        return None, raw
    if re.fullmatch(r'cap[íi]tulo\s*\d*', head, re.I):
        return None, raw
    if head.isupper() and len(head) > 3:
        head = head[0] + head[1:].lower()
    return head, rest

TAIL_STOP = SPLIT_STOP | {'que', 'é', 'são', 'se', 'como', 'mais', 'seu', 'sua', 'cujo', 'cuja', 'res', 'seme',
                          'portanto', 'então', 'logo', 'assim', 'temos', 'onde', 'quando', 'mas', 'nem'}
IMPERATIVE = {'determine', 'calcule', 'obtenha', 'mostre', 'prove', 'resolva', 'encontre', 'sabendo', 'considere',
              'seja', 'sejam', 'dados', 'dado', 'dada', 'dadas', 'note', 'observe', 'verifique', 'assinale', 'indique'}
PROSE = {'que', 'é', 'são', 'será', 'seja', 'foi', 'temos', 'vamos', 'podemos', 'pode', 'podem', 'deve', 'devem',
         'então', 'se', 'nos', 'tem', 'têm', 'há', 'possui', 'possuem', 'está', 'estão', 'fica', 'ficam', 'logo', 'assim'}
SHORT_OK = {'a', 'o', 'e', 'é', 'à', 'de', 'do', 'da', 'em', 'no', 'na', 'os', 'as', 'ao', 'um', 'se', 'ou', 'i', 'ii',
            'iv', 'v', 'vi', 'x', 'ph', 'pa', 'pg', 'dc', 'ac', 'nº', 'mmc', 'mdc'}

def running_headers(pages, body):
    """Large-font lines repeated on many pages (book name, chapter banner) are
    page furniture, not section titles."""
    seen = defaultdict(set)
    for p in pages:
        for x in p['paras']:
            if x['size'] >= body + 1.4:
                seen[re.sub(r'\d+', '#', re.sub(r'\s+', ' ', x['text'].strip().lower()))].add(p['page'])
    return {k for k, v in seen.items() if len(v) >= 8}

HEADING_REACH = 12    # pages a section title keeps labelling the text after it

def blocks_from_pages(pages, footer_names=(), strict=False):
    """Paragraphs -> typed blocks (question + options + solution stay together).
    footer_names: names printed in the page footer (the book's author), removed
    from the text; a short line that carries one is footer and is dropped."""
    def loose(word):              # OCR drops accents: 'Ávila' also matches 'Avila'
        return ''.join(f'[{c}{norm_word(c)}]' if norm_word(c) != c.lower() else re.escape(c) for c in word)
    name_rx = [re.compile(r'(?<![A-Za-zÀ-ÿ])' + r'\s+'.join(map(loose, n.split())) + r'(?![A-Za-zÀ-ÿ])', re.I)
               for n in footer_names]   # not \b: OCR glues '_' (a word char) to the name
    for p in pages:
        kept = []
        for x in p['paras']:
            t = scrub(x['text'])
            for rx in name_rx:
                if rx.search(t):
                    t = rx.sub(' ', t)
                    if len(re.sub(r'\W', '', t)) < 40:
                        t = ''
            x['text'] = re.sub(r'[ \t]{2,}', ' ', t).strip()
            if x['text']:
                kept.append(x)
        p['paras'] = kept
    sizes = [x['size'] for p in pages for x in p['paras']]
    body = statistics.median(sizes) if sizes else 10
    furniture = running_headers(pages, body)
    blocks, cur, heading, heading_page = [], None, '', 0
    def close():
        nonlocal cur
        # Imprint/credits pages (copyright, ISBN, publisher address) teach nothing.
        if cur and len(cur['text']) >= 60 and not IMPRINT.search(cur['text']):
            blocks.append(cur)
        cur = None
    for p in pages:
        for x in p['paras']:
            t = x['text'].strip()
            if not t:
                continue
            is_heading = x['size'] >= body + 1.4 and len(t) < 120 and not EXERCISE.match(t)
            if is_heading:
                if re.sub(r'\d+', '#', re.sub(r'\s+', ' ', t.lower())) in furniture:
                    continue
                h, rest = clean_heading(t, strict)
                if h:
                    close(); heading, heading_page = h, p['page']
                    if not rest:
                        continue
                    t = rest.strip()
                # A rejected title (formula, sentence, noise) stays as text below.
            if SOLUTION.match(t) and cur and cur['kind'] in ('exercicio', 'exemplo', 'exercicio_resolvido'):
                cur['kind'] = 'exercicio_resolvido' if cur['kind'] == 'exercicio' else cur['kind']
                cur['text'] += '\n' + t; cur['page_end'] = p['page']; continue
            if OPTION.match(t) and cur and cur['kind'] in ('exercicio', 'exercicio_resolvido', 'exemplo'):
                cur['text'] += '\n' + t; cur['page_end'] = p['page']; continue
            if EXAMPLE.match(t):
                close(); cur = {'kind': 'exemplo', 'heading': heading if p['page'] - heading_page <= HEADING_REACH else '', 'text': t, 'page_start': p['page'], 'page_end': p['page']}; continue
            if EXERCISE.match(t) and (SOURCE.search(t[:60]) or re.search(r'[?:]\s*$', t) or len(t) < 900):
                if cur and cur['kind'] == 'exemplo' and len(cur['text']) < 1400:
                    cur['text'] += '\n' + t; cur['page_end'] = p['page']; continue
                close(); cur = {'kind': 'exercicio', 'heading': heading if p['page'] - heading_page <= HEADING_REACH else '', 'text': t, 'page_start': p['page'], 'page_end': p['page']}; continue
            # Theory (or continuation of the current block).
            if cur and cur['kind'] != 'teoria' and len(cur['text']) < 1800:
                cur['text'] += '\n' + t; cur['page_end'] = p['page']; continue
            if cur and cur['kind'] == 'teoria' and len(cur['text']) + len(t) < 1400:
                cur['text'] += '\n' + t; cur['page_end'] = p['page']; continue
            close(); cur = {'kind': 'teoria', 'heading': heading if p['page'] - heading_page <= HEADING_REACH else '', 'text': t, 'page_start': p['page'], 'page_end': p['page']}
    close()
    for b in blocks:              # a footer name split across two joined lines
        for rx in name_rx:
            b['text'] = re.sub(r'[ \t]{2,}', ' ', rx.sub(' ', b['text']))
            b['heading'] = rx.sub('', b['heading']).strip()
    return blocks

def classify(blocks, topics, profiles):
    tf = Tfidf(profiles)
    raw = [tf.scores(Counter(tokens((b['heading'] + ' ') * 2 + b['text']))) for b in blocks]
    ids = list(profiles)
    for i, b in enumerate(blocks):
        sm = {}
        for k in ids:
            own = raw[i][k]
            prev = raw[i - 1][k] if i > 0 else own
            nxt = raw[i + 1][k] if i + 1 < len(blocks) else own
            sm[k] = .6 * own + .2 * prev + .2 * nxt
        top = sorted(sm.items(), key=lambda kv: -kv[1])[:3]
        best = top[0][1] if top else 0
        keep = [(k, s) for k, s in top if s >= .12 and s >= .55 * best]
        b['topic_ids'] = [k for k, _ in keep]
        b['topic_scores'] = [round(s, 3) for _, s in keep]

def main():
    manifest = {b['id']: b for b in json.loads((HERE / 'manifest.json').read_text(encoding='utf-8'))['books']}
    (WORK / 'chunks').mkdir(parents=True, exist_ok=True)
    for book_id in sys.argv[1:]:
        meta = manifest[book_id]
        pages = [json.loads(l) for l in (WORK / 'text' / f'{book_id}.jsonl').read_text(encoding='utf-8').splitlines() if l.strip()]
        if meta.get('ocr'):
            fix_ocr(pages)
        blocks = blocks_from_pages(pages, meta.get('footer_names', []), strict=bool(meta.get('ocr')))
        if meta.get('ocr'):
            # Scanned pages: drop blocks that are mostly OCR noise (under half the
            # words are real words); they would only confuse the tutor.
            known = known_words()
            def readable(b):
                ws = [w.lower() for w in re.findall(r'[A-Za-zÀ-ÿ]{3,}', b['text'])]
                return bool(ws) and sum(w in known for w in ws) >= .5 * len(ws)
            blocks = [b for b in blocks if readable(b)]
        topics, profiles = load_topics(meta['subject'])
        classify(blocks, topics, profiles)
        title = {t['id']: t['topico'] for t in topics}
        with open(WORK / 'chunks' / f'{book_id}.jsonl', 'w', encoding='utf-8', newline='\n') as f:
            for n, b in enumerate(blocks):
                b.update({'id': f'{book_id}:{b["page_start"]}:{n}', 'book_id': book_id, 'subject': meta['subject'],
                          'has_formula': bool(re.search(r'[=^√/]|\d\s*[+\-×·]\s*\d', b['text']))})
                f.write(json.dumps(b, ensure_ascii=False) + '\n')
        kinds = Counter(b['kind'] for b in blocks)
        mapped = sum(1 for b in blocks if b['topic_ids'])
        covered = len({b['topic_ids'][0] for b in blocks if b['topic_ids']})
        # Review sample: the human checks whether the first topic fits the excerpt.
        random.seed(7)
        sample = random.sample(blocks, min(15, len(blocks)))
        lines = [f'# Revisão por amostragem — {meta["title"]}', '', f'Blocos: {len(blocks)} · tipos: {dict(kinds)} · com assunto: {mapped} · assuntos distintos: {covered}', '']
        for b in sample:
            lines += [f'## p. {b["page_start"]}–{b["page_end"]} · {b["kind"]}', '',
                      'Assuntos: ' + '; '.join(f'{title.get(k, k)} ({s})' for k, s in zip(b['topic_ids'], b['topic_scores'])), '',
                      '> ' + b['text'][:420].replace('\n', '\n> '), '']
        (WORK / 'chunks' / f'{book_id}.review.md').write_text('\n'.join(lines), encoding='utf-8', newline='\n')
        print(json.dumps({'book': book_id, 'blocks': len(blocks), 'kinds': dict(kinds), 'with_topic': mapped, 'distinct_topics': covered,
                          'avg_chars': int(statistics.mean(len(b['text']) for b in blocks)) if blocks else 0}, ensure_ascii=False))

if __name__ == '__main__':
    main()
