"""Draw every inventoried glyph of a book's symbol fonts on its own, straight
from the embedded font program, so each code can be identified without
guessing from page context.

Usage: py -X utf8 -P -E books/glyph_font_sheet.py <pdf_dir> <book_id>
Reads books/work/glyphs/<id>/inventory.json; writes books/work/glyphs/<id>/font_sheet.png
"""
import json, sys
from pathlib import Path
import pymupdf

HERE = Path(__file__).resolve().parent

def glyph_reachable(buf, char):
    try:
        return len(char) == 1 and pymupdf.Font(fontbuffer=buf).has_glyph(ord(char)) > 0
    except Exception:
        return False

def page_glyph(doc, e):
    """Tight crop of the first occurrence of (font, char) on its example page."""
    page = doc[e['example']['page'] - 1]
    for b in page.get_text('rawdict')['blocks']:
        for line in b.get('lines', []):
            for span in line['spans']:
                if span['font'].split('+')[-1] != e['font']:
                    continue
                for c in span['chars']:
                    if c['c'] == e['char']:
                        r = pymupdf.Rect(c['bbox'])
                        if r.is_empty or r.width < .5:
                            r = pymupdf.Rect(r.x0 - 2, r.y0, r.x0 + 6, r.y1)
                        return page.get_pixmap(clip=r + (-.5, -.5, .5, .5), dpi=600)
    return None

def main():
    pdf_dir, book_id = Path(sys.argv[1]), sys.argv[2]
    meta = next(b for b in json.loads((HERE / 'manifest.json').read_text(encoding='utf-8'))['books'] if b['id'] == book_id)
    inv = json.loads((HERE / 'work' / 'glyphs' / book_id / 'inventory.json').read_text(encoding='utf-8'))
    doc = pymupdf.open(pdf_dir / meta['file'])
    # One embedded font program per font name (first one found).
    wanted = {e['font'] for e in inv}
    buffers = {}
    for pno in range(doc.page_count):
        for xref, ext, ftype, name, *_ in doc.get_page_fonts(pno):
            base = name.split('+')[-1]
            if base in wanted and base not in buffers:
                _, _, _, buf = doc.extract_font(xref)
                if buf:
                    buffers[base] = buf
        if len(buffers) == len(wanted):
            break
    out = pymupdf.open()
    cols, cw, ch = 6, 100, 70
    rows = (len(inv) + cols - 1) // cols
    page = out.new_page(width=cols * cw, height=rows * ch)
    fonts = {}
    for i, e in enumerate(inv):
        x, y = (i % cols) * cw, (i // cols) * ch
        page.draw_rect(pymupdf.Rect(x, y, x + cw, y + ch), color=(.8, .8, .8), width=.5)
        page.insert_text((x + 3, y + 10), f"{i:03d} {e['code']} x{e['count']}", fontsize=7, color=(.3, .3, .3))
        # Right half: the glyph's own box cut out of the page where it occurs
        # (works for custom-encoded fonts and subsets with blank outlines).
        pix = page_glyph(doc, e)
        if pix is not None:
            page.insert_image(pymupdf.Rect(x + cw / 2 + 2, y + 14, x + cw - 4, y + ch - 8), pixmap=pix, keep_proportion=True)
        buf = buffers.get(e['font'])
        if not buf or not glyph_reachable(buf, e['char']):
            continue
        if e['font'] not in fonts:
            fonts[e['font']] = f'F{len(fonts)}'
            page.insert_font(fontname=fonts[e['font']], fontbuffer=buf)
        try:
            page.insert_text((x + 8, y + 55), e['char'], fontname=fonts[e['font']], fontsize=34)
        except Exception as err:
            page.insert_text((x + 3, y + 40), 'err', fontsize=9)
        page.insert_text((x + 3, y + 66), e['font'][-14:], fontsize=6, color=(.5, .5, .5))
    dest = HERE / 'work' / 'glyphs' / book_id / 'font_sheet.png'
    page.get_pixmap(dpi=110).save(dest)
    print(dest, 'fonts found', sorted(buffers), 'missing', sorted(wanted - set(buffers)))

if __name__ == '__main__':
    main()
