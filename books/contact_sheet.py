"""Compose glyph crops from glyph_inventory into labelled contact sheets.

Usage: py -X utf8 -P -E books/contact_sheet.py <book_id> [--min 2] [--per 24]
Writes books/work/glyphs/<book_id>/sheet_<n>.png
"""
import json, sys
from pathlib import Path
import pymupdf

HERE = Path(__file__).resolve().parent

def main():
    book_id = sys.argv[1]
    min_count = int(sys.argv[sys.argv.index('--min') + 1]) if '--min' in sys.argv else 2
    per = int(sys.argv[sys.argv.index('--per') + 1]) if '--per' in sys.argv else 24
    d = HERE / 'work' / 'glyphs' / book_id
    rows = [r for r in json.loads((d / 'inventory.json').read_text(encoding='utf-8')) if r['count'] >= min_count and r['char'].strip()]
    for s in range(0, len(rows), per):
        chunk = rows[s:s + per]
        doc = pymupdf.open()
        cols, cw, ch = 3, 260, 70
        page = doc.new_page(width=cols * cw, height=((len(chunk) + cols - 1) // cols) * ch)
        for i, r in enumerate(chunk):
            x, y = (i % cols) * cw, (i // cols) * ch
            label = f"{s + i:03d} {r['font'][:16]} {r['code']} x{r['count']}"
            page.insert_text((x + 4, y + 12), label, fontsize=8)
            page.insert_image(pymupdf.Rect(x + 4, y + 16, x + 54, y + ch - 4), filename=str(d / r['example']['tight']), keep_proportion=True)
            page.insert_image(pymupdf.Rect(x + 60, y + 16, x + cw - 6, y + ch - 4), filename=str(d / r['example']['file']), keep_proportion=True)
            page.draw_rect(pymupdf.Rect(x, y, x + cw, y + ch), color=(.8, .8, .8), width=.5)
        page.get_pixmap(dpi=110).save(d / f"sheet_{s // per}.png")
        print(d / f"sheet_{s // per}.png", len(chunk))

if __name__ == '__main__':
    main()
