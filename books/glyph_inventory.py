"""Inventory characters emitted by math/symbol fonts, to build exact per-font remaps.

Usage: py -P -E books/glyph_inventory.py <pdf_dir> <book_id> [--pages 60]
For each (font, char) pair in symbol-like fonts it records the count and renders
one example crop to books/work/glyphs/<book_id>/ so the true glyph can be checked
by eye. Output: books/work/glyphs/<book_id>/inventory.json
"""
import json, re, sys
from pathlib import Path
import pymupdf

HERE = Path(__file__).resolve().parent
SYMBOL_FONT = re.compile(r'Symbol|Math|MT ?Extra|Euclid|Cambria ?Math|JSD|Wingding|Fences', re.I)

def main():
    pdf_dir, book_id = Path(sys.argv[1]), sys.argv[2]
    pages = int(sys.argv[sys.argv.index('--pages') + 1]) if '--pages' in sys.argv else 60
    book = next(b for b in json.loads((HERE / 'manifest.json').read_text(encoding='utf-8'))['books'] if b['id'] == book_id)
    doc = pymupdf.open(pdf_dir / book['file'])
    n = doc.page_count
    idx = sorted({int(n * 0.05) + int(i * (n * 0.9) / pages) for i in range(pages)})
    out_dir = HERE / 'work' / 'glyphs' / book_id
    out_dir.mkdir(parents=True, exist_ok=True)
    inv = {}
    for pi in idx:
        page = doc[pi]
        for block in page.get_text('rawdict')['blocks']:
            for line in block.get('lines', []):
                for span in line['spans']:
                    font = span['font'].split('+')[-1]
                    if not SYMBOL_FONT.search(font):
                        continue
                    for ch in span['chars']:
                        key = f"{font}\t{ch['c']}"
                        item = inv.setdefault(key, {'font': font, 'char': ch['c'], 'code': f"U+{ord(ch['c']):04X}" if ch['c'] else '', 'count': 0, 'example': None})
                        item['count'] += 1
                        if item['example'] is None:
                            x0, y0, x1, y1 = ch['bbox']
                            # Crop with context so the glyph is readable next to its neighbours.
                            clip = pymupdf.Rect(x0 - 40, y0 - 6, x1 + 40, y1 + 6) & page.rect
                            name = f"{len(inv):03d}.png"
                            page.get_pixmap(clip=clip, dpi=160).save(out_dir / name)
                            tight = pymupdf.Rect(x0 - 1.5, y0 - 1, x1 + 1.5, y1 + 1) & page.rect
                            page.get_pixmap(clip=tight, dpi=400).save(out_dir / ('t' + name))
                            item['example'] = {'page': pi + 1, 'file': name, 'tight': 't' + name}
    rows = sorted(inv.values(), key=lambda r: (r['font'], -r['count']))
    (out_dir / 'inventory.json').write_text(json.dumps(rows, ensure_ascii=False, indent=1), encoding='utf-8', newline='\n')
    print(book_id, 'symbol-font glyphs:', len(rows), 'occurrences:', sum(r['count'] for r in rows))

if __name__ == '__main__':
    main()
