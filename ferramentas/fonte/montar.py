"""Monta a fonte Planner Pixel (TTF e WOFF2) a partir de glifos.py."""
import sys
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from glifos import G, ACENTO, COMPOSTOS, CEDILHA

U = 100            # unidades por pixel
BASE = 7           # a linha de base fica embaixo da linha 6
ASC, DESC = 10, 2  # 10 px acima da linha de base (com acentos), 2 abaixo


def pixels(rows, dx=0, dy=0):
    out = set()
    for r, line in enumerate(rows):
        for c, ch in enumerate(line):
            if ch == '#':
                out.add((c + dx, r + dy))
    return out


def largura(rows):
    return max((len(r) for r in rows), default=1)


glyphs = {}   # caractere -> (conjunto de pixels, largura)
for ch, rows in G.items():
    glyphs[ch] = (pixels(rows), largura(rows))
for ch, (base, ac) in COMPOSTOS.items():
    bp, bw = glyphs[base]
    a = ACENTO[ac]
    aw = largura(a)
    dx = (bw - aw) // 2
    dy = -3 if ch.isupper() else -1          # maiúsculas: linhas -3/-2; minúsculas: -1/0
    if ac == 'trema':
        dy = -2 if ch.isupper() else 0
    glyphs[ch] = (bp | pixels(a, dx, dy), bw)
for ch, base in CEDILHA.items():
    bp, bw = glyphs[base]
    cx = bw // 2
    glyphs[ch] = (bp | {(cx, 7), (cx - 1, 8)}, bw)


NEGRITO = '--negrito' in sys.argv
if NEGRITO:  # traço com 2 px de largura: cada pixel ganha um vizinho à direita
    glyphs = {ch: (px | {(x + 1, r) for x, r in px}, w + 1) for ch, (px, w) in glyphs.items()}


def desenhar(px):
    pen = TTGlyphPen(None)
    # junta pixels vizinhos na mesma linha em retângulos
    porlinha = {}
    for x, r in px:
        porlinha.setdefault(r, []).append(x)
    for r, xs in porlinha.items():
        xs.sort()
        ini = ant = xs[0]
        for x in xs[1:] + [None]:
            if x is not None and x == ant + 1:
                ant = x
                continue
            x0, x1 = ini * U, (ant + 1) * U
            y1 = (BASE - r) * U
            y0 = y1 - U
            pen.moveTo((x0, y0)); pen.lineTo((x0, y1)); pen.lineTo((x1, y1)); pen.lineTo((x1, y0)); pen.closePath()
            if x is not None:
                ini = ant = x
    return pen.glyph()


nomes = ['.notdef', 'space']
cmap = {32: 'space', 0xA0: 'space'}
desenhos = {'.notdef': desenhar({(0, r) for r in range(7)} | {(3, r) for r in range(7)} | {(c, 0) for c in range(4)} | {(c, 6) for c in range(4)}),
            'space': TTGlyphPen(None).glyph()}
metricas = {'.notdef': (5 * U, 0), 'space': (4 * U, 0)}
for ch, (px, w) in sorted(glyphs.items()):
    nome = f'uni{ord(ch):04X}'
    nomes.append(nome)
    cmap[ord(ch)] = nome
    desenhos[nome] = desenhar(px)
    xmin = min((x for x, _ in px), default=0)
    metricas[nome] = ((w + 1) * U, min(0, xmin) * U)

fb = FontBuilder(unitsPerEm=(ASC + DESC) * U, isTTF=True)
fb.setupGlyphOrder(nomes)
fb.setupCharacterMap(cmap)
fb.setupGlyf(desenhos)
fb.setupHorizontalMetrics(metricas)
fb.setupHorizontalHeader(ascent=ASC * U, descent=-DESC * U)
estilo = 'Bold' if NEGRITO else 'Regular'
fb.setupNameTable({'familyName': 'Planner Pixel', 'styleName': estilo,
                   'copyright': 'Fonte original feita para o Planner de rotina',
                   'uniqueFontIdentifier': 'PlannerPixel-' + estilo, 'fullName': 'Planner Pixel ' + estilo,
                   'psName': 'PlannerPixel-' + estilo, 'version': 'Versão 1.0'})
fb.setupOS2(sTypoAscender=ASC * U, sTypoDescender=-DESC * U, sTypoLineGap=0,
            usWinAscent=ASC * U, usWinDescent=DESC * U, sxHeight=5 * U, sCapHeight=7 * U, fsType=0,
            usWeightClass=700 if NEGRITO else 400, fsSelection=0x20 if NEGRITO else 0x40)
fb.setupPost()
if NEGRITO:
    fb.font['head'].macStyle = 1
saida = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else 'planner-pixel'
fb.save(saida + '.ttf')
f = TTFont(saida + '.ttf')
f.flavor = 'woff2'
f.save(saida + '.woff2')
print(len(glyphs), 'glifos')
