"""Survey every book in manifest.json: page count, text layer, symbol health.

Usage: py -P -E books/survey.py <pdf_dir> [--samples 24]
Writes books/work/survey.json and prints a table. Reads the PDFs only.
"""
import json, re, sys, statistics
from pathlib import Path
import pymupdf

HERE = Path(__file__).resolve().parent
PDF_DIR = Path(sys.argv[1])
SAMPLES = int(sys.argv[sys.argv.index('--samples') + 1]) if '--samples' in sys.argv else 24
COMMON = set('de a o que e do da em um para é com não uma os no se na por mais as dos como mas ao ele das à seu sua ou quando muito nos já eu também só pelo pela até isso entre depois sem mesmo aos seus quem nas me esse eles você essa num nem suas meu às minha numa pelos elas qual nós lhe deles essas esses pelas este dele tu te vocês vos lhes meus minhas teu tua teus tuas nosso nossa nossos nossas dela delas esta estes estas aquele aquela aqueles aquelas isto aquilo valor número temos sendo seja figura exemplo então logo onde calcule determine'.split())

# Symptoms described in the briefing: '=' extracted as '5', 'Δ' as 'S', '>' as '.'.
EQ_AS_5 = re.compile(r'(?<![\d,.])([A-Za-zα-ωΔ]{1,3}|\))\s5\s[\d\-−(]')   # "v 5 30", "x 5 -2"
DELTA_AS_S = re.compile(r'(?<![A-Za-z])S(?:v|t|s|x|E|U|H|T|p|m)\b')        # "Sv", "St" standing for Δv, Δt
NUM_EQ = re.compile(r'[\w)]\s?=\s?[\w(\-−]')

def page_stats(page):
    text = page.get_text('text')
    words = re.findall(r'[A-Za-zÀ-ÿ]+', text.lower())
    fonts = page.get_fonts(full=False)
    return {
        'chars': len(text.strip()),
        'common': (sum(w in COMMON for w in words) / len(words)) if words else 0.0,
        'eq': len(NUM_EQ.findall(text)),
        'eq5': len(EQ_AS_5.findall(text)),
        'deltaS': len(DELTA_AS_S.findall(text)),
        'fonts': len(fonts),
        'images': len(page.get_images(full=False)),
    }

def survey(book):
    path = PDF_DIR / book['file']
    if not path.exists():
        return {**book, 'error': 'missing'}
    doc = pymupdf.open(path)
    n = doc.page_count
    start = max(1, int(n * 0.06))
    idx = sorted({start + int(i * (n - start - 1) / max(1, SAMPLES - 1)) for i in range(SAMPLES)})
    stats = [page_stats(doc[i]) for i in idx]
    textual = [s for s in stats if s['chars'] > 200]
    res = {
        'id': book['id'], 'subject': book['subject'], 'pages': n,
        'sampled': len(stats),
        'pages_with_text': len(textual),
        'median_chars': int(statistics.median([s['chars'] for s in stats])) if stats else 0,
        'common_ratio': round(statistics.mean([s['common'] for s in textual]), 3) if textual else 0,
        'eq': sum(s['eq'] for s in stats), 'eq5': sum(s['eq5'] for s in stats), 'deltaS': sum(s['deltaS'] for s in stats),
        'pages_no_fonts': sum(1 for s in stats if s['fonts'] == 0),
        'image_only_pages': sum(1 for s in stats if s['chars'] < 40 and s['images'] > 0),
    }
    # Classification used by the pipeline (confirmed by eye on sample pages before loading).
    if res['pages_with_text'] < res['sampled'] * 0.5 or res['common_ratio'] < 0.12:
        res['group'] = 3   # no usable text layer: OCR
    elif res['eq5'] >= 3 and res['eq5'] > res['eq'] * 0.5:
        res['group'] = 2   # silent symbol substitution
    else:
        res['group'] = 1
    doc.close()
    return res

def main():
    manifest = json.loads((HERE / 'manifest.json').read_text(encoding='utf-8'))
    out = []
    for book in manifest['books']:
        try:
            r = survey(book)
        except Exception as e:  # keep going; report the failure
            r = {'id': book['id'], 'error': f'{type(e).__name__}: {e}'}
        out.append(r)
        print(json.dumps(r, ensure_ascii=False), flush=True)
    (HERE / 'work').mkdir(exist_ok=True)
    (HERE / 'work' / 'survey.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8', newline='\n')

if __name__ == '__main__':
    main()
