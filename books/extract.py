"""Layout-aware text extraction for the personal book library.

Plain page.get_text() silently corrupts these books:
  * MathType/InDesign formulas store glyphs grouped by font, so order is scrambled;
  * radicals and fraction bars are vector drawings: "x = √2" becomes "x = 2";
  * subset fonts map ligatures and some letters to private-use codes whose meaning
    differs per font ("Na [fi]gura", "[C]orr[e]ta");
  * some fonts lie in their ToUnicode table ('5' in MathSymbol_JSD is '=').
This rebuilds text from character positions:
  * columns from the empty gutter between them (character level, not blocks);
  * lines by baseline; smaller glyphs become ^superscripts / _subscripts;
  * radicals (stroke + vinculum) wrap the radicand as √(...);
  * short bars with glyphs above and below become (a)/(b);
  * private-use glyphs are decoded per (font, code) by voting over the book's own
    vocabulary; unresolved ones are dropped and counted;
  * per-font glyph maps (glyph_maps.json) fix fonts whose ToUnicode lies.

Usage: py -X utf8 -P -E books/extract.py <pdf_dir> <book_id> [--pages a-b] [--debug-page N]
Writes books/work/text/<book_id>.jsonl and books/work/text/<book_id>.report.json
"""
import json, math, re, statistics, sys, unicodedata
from collections import Counter, defaultdict
from pathlib import Path
import pymupdf

HERE = Path(__file__).resolve().parent
WORK = HERE / 'work'

# Adobe Symbol private-use pieces of large brackets: keep the opening piece only.
SYMBOL_PIECES = {0xF8EB: '(', 0xF8F6: ')', 0xF8EE: '[', 0xF8F9: ']', 0xF8F1: '{', 0xF8FC: '}'}
SYMBOL_PIECE_DROP = set(range(0xF8E5, 0xF8FF)) - set(SYMBOL_PIECES)
# Symbol-font characters exposed at U+F020..U+F0FF (only trusted in fonts named Symbol).
SYMBOL_F0 = dict(zip(range(0xF041, 0xF05B), 'ΑΒΧΔΕΦΓΗΙϑΚΛΜΝΟΠΘΡΣΤΥςΩΞΨΖ'))
SYMBOL_F0.update(zip(range(0xF061, 0xF07B), 'αβχδεφγηιϕκλμνοπθρστυϖωξψζ'))
SYMBOL_F0.update({0xF02B: '+', 0xF02D: '−', 0xF03D: '=', 0xF0B1: '±', 0xF0B4: '×', 0xF0B8: '÷', 0xF0A3: '≤', 0xF0B3: '≥', 0xF0B9: '≠', 0xF0BB: '≈', 0xF0AE: '→', 0xF0DE: '⇒', 0xF0DB: '⇔', 0xF0D6: '√', 0xF0A5: '∞', 0xF0B7: '•', 0xF0B0: '°', 0xF0D7: '·', 0xF0CE: '∈', 0xF044: 'Δ', 0xF0C6: '∅', 0xF0E5: '∑', 0xF0F2: '∫'})
LETTERS = list('abcdefghijklmnopqrstuvwxyzáàâãéêíóôõúüç') + ['fi', 'fl', 'ff', 'ffi', 'ffl', 'ft', 'tt']
HYPHEN_BREAK = '­'          # decoded glyph that is a line-break hyphen
ENCLITICS = {'se', 'lo', 'la', 'los', 'las', 'me', 'te', 'nos', 'lhe', 'lhes', 'o', 'a', 'os', 'as', 'no', 'na'}
SINGLE = {'a', 'e', 'o', 'à', 'é', 'y', 'x',
          # units that follow numbers ("20 m/s", "3 km")
          'm', 's', 'km', 'h', 'g', 'kg', 'cm', 'mm', 'n', 'j', 'w', 'v', 'rad', 'rpm', 'hz', 'l', 'ml', 'mol', 'k', 'c', 'pa', 'atm', 'min', 'dm', 'mg', 'kj', 'kw', 'kwh', 'nm', 'cal', 'kcal'}
import os
DEBUG_KEYS = set(filter(None, os.environ.get('BOOKS_DEBUG_KEYS', '').split(',')))
WORD = re.compile(r'[a-záàâãäéêëíïóôõöúüç]+', re.I)
MARK = re.compile(r'⟦(\d+)⟧')

class Book:
    """Book-level state: private-use glyph table and vocabulary."""
    def __init__(self, maps):
        self.maps = maps
        self.keys = {}          # (font, code) -> index
        self.key_list = []
        self.unmapped = Counter()
    def mark(self, font, code):
        k = (font, code)
        if k not in self.keys:
            self.keys[k] = len(self.key_list); self.key_list.append(k)
        return f'⟦{self.keys[k]}⟧'

class Ch:
    __slots__ = ('c', 'x0', 'y0', 'x1', 'y1', 'base', 'size', 'font', 'used')
    def __init__(self, c, bbox, base, size, font):
        self.c = c; self.x0, self.y0, self.x1, self.y1 = bbox
        self.base = base; self.size = size; self.font = font; self.used = False
    @property
    def cx(self): return (self.x0 + self.x1) / 2
    @property
    def cy(self): return (self.y0 + self.y1) / 2

# Scanned books (manifest "ocr": true) are read by MuPDF's built-in Tesseract
# with the Portuguese model kept in books/work/tessdata (never uploaded).
OCR = {'tessdata': None, 'dpi': 300}

def page_chars(page, book, stats):
    chars = []
    if OCR['tessdata']:
        tp = page.get_textpage_ocr(flags=pymupdf.TEXT_MEDIABOX_CLIP, language='por', dpi=OCR['dpi'], full=True, tessdata=OCR['tessdata'])
        raw = page.get_text('rawdict', textpage=tp)
        stats['ocr_pages'] += 1
    else:
        raw = page.get_text('rawdict', flags=pymupdf.TEXT_MEDIABOX_CLIP)
    for b in raw['blocks']:
        if b.get('type') != 0:
            continue
        for line in b['lines']:
            # Only horizontal text: rotated lines are watermarks (often the
            # downloader's identification) or rotated figure labels.
            dx, dy = line.get('dir', (1, 0))
            if dx < .99 or abs(dy) > .02:
                stats['rotated_chars'] += sum(len(s['chars']) for s in line['spans'])
                continue
            for span in line['spans']:
                font = span['font'].split('+')[-1]
                fmap = book.maps.get(font)
                for ch in span['chars']:
                    c = ch['c']
                    if not c:
                        continue
                    if fmap is not None:
                        if c in fmap:
                            c = fmap[c]
                            if not c:       # drawing piece (e.g. a radical's bar): no text
                                continue
                        elif c.strip():
                            book.unmapped[f'{font}:{c}'] += 1
                    code = ord(c[0]) if len(c) == 1 else 0
                    if code in SYMBOL_PIECES:
                        c = SYMBOL_PIECES[code]
                    elif code in SYMBOL_PIECE_DROP:
                        continue
                    elif 0xF020 <= code <= 0xF0FF and 'symbol' in font.lower() and code in SYMBOL_F0:
                        c = SYMBOL_F0[code]
                    elif 0xE000 <= code <= 0xF8FF:
                        c = book.mark(font, code); stats['private_use'] += 1
                    elif c in 'ﬀﬁﬂﬃﬄ':
                        c = {'ﬀ': 'ff', 'ﬁ': 'fi', 'ﬂ': 'fl', 'ﬃ': 'ffi', 'ﬄ': 'ffl'}[c]
                    chars.append(Ch(c, ch['bbox'], ch['origin'][1], span['size'], font))
    return attach_accents(chars, stats)

# LaTeX-made PDFs set accents as separate spacing glyphs placed over the letter.
SPACING_ACCENTS = {'´': '́', '`': '̀', '˜': '̃', '~': '̃', 'ˆ': '̂', '^': '̂', '¸': '̧', '¨': '̈', '˚': '̊'}

def attach_accents(chars, stats):
    accents = [c for c in chars if c.c in SPACING_ACCENTS]
    if not accents:
        return chars
    letters = [c for c in chars if c.c.isalpha() and len(c.c) == 1]
    drop = set()
    for a in accents:
        best, best_ov = None, 0.0
        for l in letters:
            if abs(l.size - a.size) > .35 * l.size or abs(l.base - a.base) > .9 * l.size:
                continue
            ov = min(a.x1, l.x1) - max(a.x0, l.x0)
            if ov > best_ov:
                best, best_ov = l, ov
        # An ASCII ^ or ~ is only an accent when it clearly sits over a letter.
        need = .5 * (a.x1 - a.x0) if a.c in '^~' else .25 * (a.x1 - a.x0)
        if best is not None and best_ov >= need:
            base = 'i' if best.c == 'ı' else best.c
            best.c = unicodedata.normalize('NFC', base + SPACING_ACCENTS[a.c])
            drop.add(id(a)); stats['accents_attached'] += 1
    # The accent's own advance leaves a phantom space glyph inside the word
    # ("c¸ ˜ao"): drop spaces that are mostly covered by neighbouring glyphs.
    rows = {}
    for c in chars:
        if c.c.strip() and id(c) not in drop:
            rows.setdefault(round(c.base), []).append(c)
    for s in chars:
        if s.c != ' ' or s.x1 <= s.x0:
            continue
        near = [c for k in (round(s.base) - 1, round(s.base), round(s.base) + 1) for c in rows.get(k, ())]
        cover = sum(max(0, min(s.x1, c.x1) - max(s.x0, c.x0)) for c in near
                    if abs(c.base - s.base) < .3 * s.size)
        if cover >= .6 * (s.x1 - s.x0):
            drop.add(id(s)); stats['phantom_spaces'] += 1
    return [c for c in chars if id(c) not in drop]

def drawings_shapes(page):
    """Horizontal bars (fraction candidates) and radicals (rising stroke touching a vinculum)."""
    segs, bars, radicals = [], [], []
    for d in page.get_drawings():
        rect = d.get('rect')
        lines = [(it[1], it[2]) for it in d.get('items', []) if it[0] == 'l']
        if not lines and rect and rect.height < 1.6 and 3 < rect.width < 260 and d.get('fill') is not None:
            y = (rect.y0 + rect.y1) / 2
            segs.append((rect.x0, y, rect.x1, y))
        for p, q in lines:
            if p.x > q.x:
                p, q = q, p
            segs.append((p.x, p.y, q.x, q.y))
    horiz = [s for s in segs if abs(s[3] - s[1]) < .6 and 3 < s[2] - s[0] < 260]
    rising = [s for s in segs if s[2] - s[0] > .3 and (s[1] - s[3]) > 2.5 * (s[2] - s[0]) and s[1] - s[3] > 5]
    used = set()
    for r in rising:
        for i, h in enumerate(horiz):
            if i not in used and abs(h[0] - r[2]) < 1.2 and abs(h[1] - r[3]) < 1.2:
                used.add(i)
                radicals.append({'x0': h[0], 'x1': h[2], 'top': h[1], 'bottom': r[1]})
                break
    for i, h in enumerate(horiz):
        if i not in used:
            y = (h[1] + h[3]) / 2
            bars.append((h[0], y - .3, h[2], y + .3))
    return bars, radicals

def simple_line(chars):
    out, last = [], None
    for c in sorted(chars, key=lambda c: c.x0):
        if last is not None and c.x0 - last.x1 > .25 * c.size and out and out[-1] != ' ':
            out.append(' ')
        out.append(c.c); last = c
    return re.sub(r'\s+', ' ', ''.join(out)).strip()

def build_fractions(chars, bars):
    tokens = []
    if not chars:
        return tokens
    s_all = statistics.median([c.size for c in chars])
    for x0, y0, x1, y1 in bars:
        if x1 - x0 > 200:
            continue
        y = (y0 + y1) / 2; s = s_all
        inside = lambda c: c.x0 >= x0 - 1.5 and c.x1 <= x1 + 1.5 and c.c.strip() and not c.used
        num = [c for c in chars if inside(c) and y - .55 * s - 2.5 <= c.y1 <= y + 1.2 and c.y0 > y - 2.2 * s]
        den = [c for c in chars if inside(c) and y - 1.2 <= c.y0 <= y + .55 * s + 2.5 and c.y1 < y + 2.2 * s]
        if not num or not den:
            continue
        widest = max(max(c.x1 for c in num) - min(c.x0 for c in num), max(c.x1 for c in den) - min(c.x0 for c in den))
        if (x1 - x0) > widest + 1.6 * s + 4:
            continue
        for c in num + den:
            c.used = True
        n, d = simple_line(num), simple_line(den)
        wrap = lambda t: t if re.fullmatch(r'[\w.,⟦⟧]+', t) else f'({t})'
        tokens.append(Ch(wrap(n) + '/' + wrap(d), (x0, y0 - .5 * s, x1, y1 + .5 * s), y1 + .35 * s, s, 'fraction'))
    return tokens

def radical_marks(chars, radicals):
    opens, closes = Counter(), Counter()
    for r in radicals:
        inside = sorted((c for c in chars if c.x0 >= r['x0'] - 1 and c.x1 <= r['x1'] + 1.5 and r['top'] < c.cy < r['bottom'] + 1), key=lambda c: c.x0)
        if inside:
            opens[id(inside[0])] += 1; closes[id(inside[-1])] += 1
    return opens, closes

def find_gutter(chars, width):
    """Empty vertical strip near the centre that splits text into two columns."""
    body = [c for c in chars if c.c.strip() and c.size >= 6]
    if len(body) < 200:
        return None
    lo, hi = int(width * .3), int(width * .7)
    cover = [0] * (hi - lo + 1)
    for c in body:
        for x in range(max(lo, int(c.x0)), min(hi, int(c.x1)) + 1):
            cover[x - lo] += 1
    limit = max(3, .02 * len(body))
    best, run_start = None, None
    for i, v in enumerate(cover + [limit + 1]):
        if v <= limit and run_start is None:
            run_start = i
        elif v > limit and run_start is not None:
            if best is None or i - run_start > best[1] - best[0]:
                best = (run_start, i)
            run_start = None
    if not best or best[1] - best[0] < 5:
        return None
    g0, g1 = lo + best[0], lo + best[1]
    # That glyph-coverage test alone also "finds" strips inside dense
    # single-column text.  Confirm it: cut each text row into stretches where
    # word spaces count as text; somewhere in the strip few stretches may cross.
    body.sort(key=lambda c: c.base)
    rows = []
    for c in body:
        if rows and abs(rows[-1][0] - c.base) <= .35 * c.size:
            rows[-1][1].append(c)
        else:
            rows.append((c.base, [c]))
    blocked = [0] * (g1 - g0 + 1)
    for _, cs in rows:
        cs.sort(key=lambda c: c.x0)
        size = statistics.median(c.size for c in cs)
        a, b = cs[0].x0, cs[0].x1
        for c in cs[1:] + [None]:
            if c is not None and c.x0 - b < .9 * size:
                b = max(b, c.x1); continue
            for x in range(max(g0, int(a)), min(g1, int(b)) + 1):
                blocked[x - g0] += 1
            if c is not None:
                a, b = c.x0, c.x1
    if min(blocked) > .3 * len(rows):
        return None
    gm = (g0 + g1) / 2
    left = sum(1 for c in body if c.cx < gm); right = len(body) - left
    if left < .2 * len(body) or right < .2 * len(body):
        return None
    return g0, g1

def build_lines(chars, opens, closes):
    if not chars:
        return []
    size_main = statistics.median([c.size for c in chars if c.c.strip()] or [10])
    mains = [c for c in chars if c.size >= .82 * size_main or c.font == 'fraction']
    smalls = [c for c in chars if c.size < .82 * size_main and c.font != 'fraction']
    lines = []
    for c in sorted(mains, key=lambda c: c.base):
        for L in reversed(lines[-6:]):
            if abs(L['base'] - c.base) <= .35 * max(L['size'], c.size):
                L['chars'].append((c, '')); break
        else:
            lines.append({'base': c.base, 'size': c.size, 'chars': [(c, '')]})
    for c in smalls:
        best, kind = None, ''
        for L in lines:
            if L['base'] - 1.15 * L['size'] <= c.cy <= L['base'] + .45 * L['size']:
                if best is None or abs(c.base - L['base']) < abs(c.base - best['base']):
                    best = L
                    kind = '^' if c.base < L['base'] - .18 * L['size'] else ('_' if c.base > L['base'] + .08 * L['size'] else '')
        if best is None:
            lines.append({'base': c.base, 'size': c.size, 'chars': [(c, '')]})
        else:
            best['chars'].append((c, kind))
    out_lines = []
    for L in lines:
        seq = sorted(L['chars'], key=lambda t: t[0].x0)
        out, last, run = [], None, ''
        for c, kind in seq:
            gap = last is not None and c.x0 - last.x1 > .22 * max(c.size, L['size'] * (.7 if kind else 1))
            if run and (kind != run or gap):
                out.append(')'); run = ''
            if gap and out and not out[-1].endswith(' '):
                out.append(' ')
            if kind and not run:
                out.append(kind + '('); run = kind
            out.append('√(' * opens[id(c)]); out.append(c.c); out.append(')' * closes[id(c)])
            last = c
        if run:
            out.append(')')
        t = ''.join(out)
        t = re.sub(r'([\^_])\(([^()\s]+)\)', lambda m: m.group(1) + m.group(2) if len(MARK.sub('x', m.group(2))) == 1 else m.group(0), t)
        t = re.sub(r'[ \t ]+', ' ', t).strip()
        t = t.replace('∈/', '∉')    # LaTeX \notin is ∈ overprinted with a slash
        if t:
            out_lines.append({'base': L['base'], 'size': L['size'], 'x0': seq[0][0].x0, 'x1': max(c.x1 for c, _ in seq), 'text': t})
    return out_lines

MARKER = re.compile(r'^(\(?[a-eA-E]\)|⟦\d+⟧\)|\d{1,3}[.)]\s|\d{1,3}\)|•|–|—|[IVX]+\.\s|Exemplo|Exerc[íi]cio|Resolu[çc][ãa]o|Solu[çc][ãa]o|Observa[çc][ãa]o|Defini[çc][ãa]o|Teorema|Propriedade)')

def paragraphs(lines):
    bands = []
    for L in sorted(lines, key=lambda L: (L['flow'], L['base'])):
        b = bands[-1] if bands else None
        if b and b['flow'] == L['flow'] and abs(b['base'] - L['base']) <= .5 * max(b['size'], L['size']):
            b['parts'].append(L); b['size'] = max(b['size'], L['size'])
        else:
            bands.append({'flow': L['flow'], 'base': L['base'], 'size': L['size'], 'parts': [L]})
    gaps = [b2['base'] - b1['base'] for b1, b2 in zip(bands, bands[1:]) if b1['flow'] == b2['flow'] and 0 < b2['base'] - b1['base'] < 3 * max(b1['size'], b2['size'])]
    pitch = statistics.median(gaps) if len(gaps) >= 3 else None
    paras = []
    for b in bands:
        b['parts'].sort(key=lambda L: L['x0'])
        text = ' '.join(L['text'] for L in b['parts'])
        text = re.sub(r'\(\s+', '(', re.sub(r'\s+\)', ')', text))
        p = paras[-1] if paras else None
        limit = (1.3 * pitch) if pitch else (1.75 * max(p['size'], b['size']) if p else 0)
        if p and p['flow'] == b['flow'] and 0 < b['base'] - p['last'] <= limit and not MARKER.match(text) and abs(b['size'] - p['size']) < 1.5:
            p['text'] = (p['text'][:-1] + text) if (p['text'].endswith('-') and text[:1].islower()) else (p['text'] + ' ' + text)
            p['last'] = b['base']
        else:
            paras.append({'flow': b['flow'], 'size': b['size'], 'x0': b['parts'][0]['x0'], 'first': b['base'], 'last': b['base'], 'text': text})
    return paras

def extract_page(page, book, stats):
    chars = page_chars(page, book, stats)
    if not chars:
        return []
    bars, radicals = drawings_shapes(page)
    frac = build_fractions(chars, bars)
    live = [c for c in chars if not c.used] + frac
    opens, closes = radical_marks(live, radicals)
    stats['fractions'] += len(frac); stats['radicals'] += sum(opens.values())
    gutter = find_gutter(live, page.rect.width)
    if not gutter:
        lines = build_lines(live, opens, closes)
        for L in lines:
            L['flow'] = (0, 0)
    else:
        g0, g1 = gutter; gm = (g0 + g1) / 2
        left = build_lines([c for c in live if c.cx < gm], opens, closes)
        right = build_lines([c for c in live if c.cx >= gm], opens, closes)
        full = []
        for L in left:      # a line that crosses the gutter is one full-width line
            for R in right:
                if abs(L['base'] - R['base']) < .3 * L['size'] and 0 <= R['x0'] - L['x1'] < min(.45 * L['size'], .6 * (g1 - g0)):
                    # A word cut by the split keeps no space ("p|ois" -> "pois").
                    sep = ' ' if R['x0'] - L['x1'] > .2 * L['size'] else ''
                    full.append({**L, 'x1': R['x1'], 'text': L['text'] + sep + R['text']}); R['merged'] = True; L['merged'] = True
                    break
        left = [L for L in left if not L.get('merged')]; right = [R for R in right if not R.get('merged')]
        fb = sorted(F['base'] for F in full)
        for L in left:
            L['flow'] = (sum(1 for b in fb if b < L['base']), 0)
        for R in right:
            R['flow'] = (sum(1 for b in fb if b < R['base']), 1)
        for F in full:
            F['flow'] = (sum(1 for b in fb if b < F['base']) + .5, 0)
        lines = left + right + full
        stats['two_column_pages'] += 1
    return [{'top': round(p['first'] - p['size'], 1), 'bottom': round(p['last'] + .3 * p['size'], 1), 'size': round(p['size'], 1), 'text': p['text']} for p in paragraphs(lines)]

def strip_running_heads(pages):
    norm = lambda t: re.sub(r'\d+', '#', MARK.sub('', t).lower()).strip()[:60]
    cnt = Counter()
    for p in pages:
        for x in p['paras']:
            if x['top'] < p['height'] * .09 or x['bottom'] > p['height'] * .93:
                cnt[norm(x['text'])] += 1
    common = {k for k, v in cnt.items() if v >= max(4, len(pages) * .08)}
    for p in pages:
        h = p['height']
        p['paras'] = [x for x in p['paras'] if not ((x['top'] < h * .09 or x['bottom'] > h * .93) and (norm(x['text']) in common or re.fullmatch(r'[\W\d_]{0,8}', MARK.sub('', x['text']))))]

def base_vocabulary():
    """Portuguese vocabulary from the platform's own authored content (same subjects).
    Books rarely spell ligature words cleanly ("figura" is always set with the fi
    ligature), so their own text alone cannot vouch for those words."""
    cache = WORK / 'vocab.json'
    if cache.exists():
        return Counter(json.loads(cache.read_text(encoding='utf-8')))
    vocab = Counter()
    root = HERE.parent
    sources = ['Banco_Questoes_Exatas.json', 'Base_Conhecimento_Tutor.json', 'Biblioteca_Teorica_321.json',
               'src/theory_math.json', 'src/theory_physics.json', 'src/theory_chem_bio.json',
               'src/content_math.json', 'src/content_physics.json', 'src/content_chem_bio.json']
    def walk(v):
        if isinstance(v, str):
            for w in WORD.findall(v):
                if len(w) > 1:
                    vocab[w.lower()] += 1
        elif isinstance(v, dict):
            for x in v.values(): walk(x)
        elif isinstance(v, list):
            for x in v: walk(x)
    for s in sources:
        p = root / s
        if p.exists():
            walk(json.loads(p.read_text(encoding='utf-8')))
    WORK.mkdir(exist_ok=True)
    cache.write_text(json.dumps(vocab, ensure_ascii=False), encoding='utf-8', newline='\n')
    return vocab

def decode_private(pages, book):
    """Vote, per (font, code), for the letter/ligature that turns words into known words."""
    vocab = base_vocabulary()
    token = re.compile(r'((?:[A-Za-zÀ-ÿ]|⟦\d+⟧)*⟦\d+⟧(?:[A-Za-zÀ-ÿ]|⟦\d+⟧)*)(?:\s+([a-zà-ÿ]+))?')
    for p in pages:
        for x in p['paras']:
            # Words touching an unknown glyph are fragments ("a⟦k⟧rmativas"): never vocabulary.
            for w in WORD.findall(token.sub(' ', x['text'])):
                if len(w) > 1:
                    vocab[w.lower()] += 1
    occ = defaultdict(list)     # key index -> list of (word, next word)
    for p in pages:
        for x in p['paras']:
            for m in token.finditer(x['text']):
                w = m.group(1)
                ks = MARK.findall(w)
                if len(set(ks)) == 1:
                    occ[int(ks[0])].append((w, m.group(2) or ''))
    known = lambda s: s in vocab or s in SINGLE
    def reading(cand, w, nxt):
        """The word(s) a candidate produces, or None when it explains nothing."""
        if cand == ' ':
            parts = [q.lower() for q in MARK.split(w)[::2]]
            while parts and not parts[0]: parts.pop(0)
            while parts and not parts[-1]: parts.pop()
            return ' '.join(parts) if parts and all(parts) and all(known(q) for q in parts) else None
        if cand == HYPHEN_BREAK:
            if not w.endswith('⟧') or not nxt or w.startswith('⟦'):
                return None
            t = (MARK.sub('', w) + nxt).lower()
            return t if t in vocab else None
        if cand == '-':
            parts = [q.lower() for q in MARK.split(w)[::2]]
            return '-'.join(parts) if len(parts) == 2 and parts[0] in vocab and parts[1] in ENCLITICS else None
        t = MARK.sub(cand, w).lower()
        return t if t in vocab else None
    decided = {}
    for k, words in occ.items():
        ranked = []
        for cand in LETTERS + [' ', '-', HYPHEN_BREAK]:
            explained, score, long_evidence = set(), 0.0, False
            for i, (w, nxt) in enumerate(words):
                t = reading(cand, w, nxt)
                if t is not None:
                    explained.add(i)
                    freq = min(vocab.get(q, 50) for q in re.split(r'[ -]', t))
                    score += math.log(1 + freq) * min(len(t), 8) / 4
                    long_evidence |= len(t) >= 4
            if explained:
                ranked.append((len(explained), score, cand, long_evidence))
        if not ranked:
            continue
        ranked.sort(reverse=True)
        dbg = f'{book.key_list[k][0]}:U+{book.key_list[k][1]:04X}'
        if dbg in DEBUG_KEYS:
            print('DEBUG', dbg, len(words), [w for w, _ in words[:8]], [(c, n, round(s, 1)) for n, s, c, _ in ranked[:5]])
        cov, score, best, long_evidence = ranked[0]
        second = ranked[1] if len(ranked) > 1 else (0, 0.0, None, False)
        enough = cov >= max(1, .6 * len(words))
        clear = cov > second[0] or score >= 2 * second[1]
        # Short words alone ("no", "do") cannot tell letters apart.
        if enough and clear and (long_evidence or (cov >= 2 and cov > second[0])):
            decided[k] = best
    # Option markers "a) ⟦k⟧) c)" carry no word: the sequence tells the letter.
    seq_votes = defaultdict(Counter)
    for p in pages:
        last = None
        for x in p['paras']:
            m = re.match(r'^\(?([a-eA-E])\)', x['text'])
            mk = re.match(r'^\(?⟦(\d+)⟧\)', x['text'])
            if m:
                last = m.group(1)
            elif mk and last and last.lower() < 'e':
                nxt = chr(ord(last) + 1)
                seq_votes[int(mk.group(1))][nxt] += 1
                last = nxt
            elif not mk:
                last = last if re.match(r'^\s*$', x['text']) else last
    for k, votes in seq_votes.items():
        if k not in decided:
            (letter, n), *rest = votes.most_common(2) + [(None, 0)]
            if n >= 1 and n > (rest[0][1] if rest else 0):
                decided[k] = letter
    report = {'keys': len(book.key_list), 'decoded': len(decided), 'examples': {}, 'dropped': 0, 'dropped_in_word': 0}
    undecided = defaultdict(list)
    in_word = re.compile(r'[A-Za-zÀ-ÿ]⟦(\d+)⟧|⟦(\d+)⟧[A-Za-zÀ-ÿ]')
    for p in pages:
        for x in p['paras']:
            for m in in_word.finditer(x['text']):
                k = int(m.group(1) or m.group(2))
                if k not in decided:
                    report['dropped_in_word'] += 1
                    if len(undecided[k]) < 4:
                        s = max(0, m.start() - 14)
                        undecided[k].append(MARK.sub(lambda mm: '□' if int(mm.group(1)) == k else '·', x['text'][s:m.end() + 14]))
            # A glyph decoded as a line-break hyphen joins the word halves.
            x['text'] = re.sub(r'⟦(\d+)⟧\s+', lambda m: '' if decided.get(int(m.group(1))) == HYPHEN_BREAK else m.group(0), x['text'])
            # Undecided glyph between a number and a unit is a thin space ("300□rpm").
            x['text'] = re.sub(r'(\d)⟦(\d+)⟧(?=[A-Za-zµπΩ°])', lambda m: m.group(0) if int(m.group(2)) in decided else m.group(1) + ' ', x['text'])
            def rep(m):
                k = int(m.group(1))
                if k in decided:
                    return '' if decided[k] == HYPHEN_BREAK else decided[k]
                report['dropped'] += 1
                return ''
            x['text'] = re.sub(r'\s+', ' ', MARK.sub(rep, x['text'])).strip()
    report['undecided_samples'] = {f'{book.key_list[k][0]}:U+{book.key_list[k][1]:04X}': v for k, v in sorted(undecided.items(), key=lambda kv: -len(kv[1]))[:40]}
    for k, v in list(decided.items())[:40]:
        font, code = book.key_list[k]
        report['examples'][f'{font}:U+{code:04X}'] = v
    for p in pages:
        p['paras'] = [x for x in p['paras'] if x['text']]
    return report

def main():
    pdf_dir, book_id = Path(sys.argv[1]), sys.argv[2]
    book_meta = next(b for b in json.loads((HERE / 'manifest.json').read_text(encoding='utf-8'))['books'] if b['id'] == book_id)
    maps_path = HERE / 'glyph_maps.json'
    maps = json.loads(maps_path.read_text(encoding='utf-8')).get(book_id, {}) if maps_path.exists() else {}
    doc = pymupdf.open(pdf_dir / book_meta['file'])
    if book_meta.get('ocr'):
        tess = WORK / 'tessdata'
        if not (tess / 'por.traineddata').exists():
            sys.exit('OCR book: books/work/tessdata/por.traineddata is missing')
        OCR['tessdata'] = str(tess)
    book = Book(maps)
    a, b = 0, doc.page_count
    if '--pages' in sys.argv:
        a, b = (int(v) for v in sys.argv[sys.argv.index('--pages') + 1].split('-')); a -= 1
    debug = int(sys.argv[sys.argv.index('--debug-page') + 1]) if '--debug-page' in sys.argv else None
    stats = Counter()
    pages = []
    for i in range(a, b):
        page = doc[i]
        pages.append({'page': i + 1, 'height': page.rect.height, 'paras': extract_page(page, book, stats)})
    strip_running_heads(pages)
    if debug:
        # Decode against a vocabulary built from nearby pages too.
        ctx = [{'page': j + 1, 'height': doc[j].rect.height, 'paras': extract_page(doc[j], book, Counter())} for j in range(max(0, debug - 15), min(doc.page_count, debug + 15)) if j != debug - 1]
        report = decode_private([x for x in pages if x['page'] == debug] + ctx, book)
        for x in next(x for x in pages if x['page'] == debug)['paras']:
            print(f"--- [{x['top']}-{x['bottom']}] size {x['size']}\n{x['text']}")
        print(dict(stats), {k: v for k, v in report.items() if k != 'examples'})
        return
    report = decode_private(pages, book)
    (WORK / 'text').mkdir(parents=True, exist_ok=True)
    with open(WORK / 'text' / f'{book_id}.jsonl', 'w', encoding='utf-8', newline='\n') as f:
        for p in pages:
            f.write(json.dumps({'page': p['page'], 'paras': p['paras']}, ensure_ascii=False) + '\n')
    summary = {'book': book_id, 'pages': len(pages), 'chars': sum(len(x['text']) for p in pages for x in p['paras']), **stats,
               'private_use_keys': report['keys'], 'private_use_decoded': report['decoded'], 'private_use_dropped': report['dropped'],
               'private_use_dropped_in_word': report['dropped_in_word'],
               'unmapped_glyph_map_chars': sum(book.unmapped.values()), 'unmapped_top': dict(book.unmapped.most_common(40)),
               'decode_examples': report['examples'],
               'undecided_samples': report['undecided_samples']}
    (WORK / 'text' / f'{book_id}.report.json').write_text(json.dumps(summary, ensure_ascii=False, indent=1), encoding='utf-8', newline='\n')
    print(json.dumps({k: v for k, v in summary.items() if k not in ('decode_examples', 'undecided_samples')}, ensure_ascii=False))

if __name__ == '__main__':
    main()
