"""Ferramentas de PDF para a importação de questões (ver questoes/FORMATO.md).

  py questoes/pdf_util.py paginas  <pdf>
  py questoes/pdf_util.py texto    <pdf> <pagina>
  py questoes/pdf_util.py recortar <pdf> <pagina> x0 y0 x1 y1 <saida.png> [zoom]

Páginas contadas a partir de 1. Coordenadas em pontos do PDF (as mesmas que 'texto' mostra).
"""
import sys
from pathlib import Path

import pymupdf

sys.stdout.reconfigure(encoding='utf-8')


def abrir(caminho):
    return pymupdf.open(caminho)


def paginas(pdf):
    print(len(abrir(pdf)))


def texto(pdf, pagina):
    doc = abrir(pdf)
    page = doc[int(pagina) - 1]
    print(f"# página {pagina} · {page.rect.width:.0f} x {page.rect.height:.0f} pt")
    for x0, y0, x1, y1, txt, _n, tipo in page.get_text("blocks"):
        rotulo = "IMAGEM" if tipo == 1 else "texto"
        corpo = " ".join(txt.split()) if tipo == 0 else ""
        print(f"[{x0:.0f} {y0:.0f} {x1:.0f} {y1:.0f}] {rotulo}: {corpo}")
    for i, img in enumerate(page.get_image_info()):
        x0, y0, x1, y1 = img["bbox"]
        print(f"[{x0:.0f} {y0:.0f} {x1:.0f} {y1:.0f}] figura {i + 1}")


def recortar(pdf, pagina, x0, y0, x1, y1, saida, zoom="2"):
    doc = abrir(pdf)
    page = doc[int(pagina) - 1]
    area = pymupdf.Rect(float(x0), float(y0), float(x1), float(y1)) & page.rect
    if area.is_empty:
        sys.exit("Área vazia ou fora da página.")
    pix = page.get_pixmap(matrix=pymupdf.Matrix(float(zoom), float(zoom)), clip=area)
    Path(saida).parent.mkdir(parents=True, exist_ok=True)
    pix.save(saida)
    kb = Path(saida).stat().st_size / 1024
    print(f"{saida} · {pix.width}x{pix.height} px · {kb:.0f} KB")
    if kb > 300:
        print("Aviso: acima de 300 KB; recorte menos área ou use zoom 1.5.")


COMANDOS = {"paginas": (paginas, 1), "texto": (texto, 2), "recortar": (recortar, 7)}

if __name__ == "__main__":
    if len(sys.argv) < 2 or sys.argv[1] not in COMANDOS:
        sys.exit(__doc__)
    fn, minimo = COMANDOS[sys.argv[1]]
    args = sys.argv[2:]
    if len(args) < minimo:
        sys.exit(__doc__)
    fn(*args)
