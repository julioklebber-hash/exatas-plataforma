"""Expand books/glyph_maps_src.json (font families + which book uses which)
into books/glyph_maps.json ({book_id: {font: {char: true_char}}}), the table
extract.py reads.  Usage: py -X utf8 -P -E books/build_glyph_maps.py"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent

def main():
    src = json.loads((HERE / 'glyph_maps_src.json').read_text(encoding='utf-8'))
    fams = src['families']
    out = {}
    for book, fonts in src['books'].items():
        out[book] = {font: fams[fam] for font, fam in fonts.items()}
    (HERE / 'glyph_maps.json').write_text(json.dumps(out, ensure_ascii=False, indent=1, sort_keys=True) + '\n', encoding='utf-8')
    print({b: len(f) for b, f in out.items()})

if __name__ == '__main__':
    main()
