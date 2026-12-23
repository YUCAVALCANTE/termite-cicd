#!/usr/bin/env python3
"""Arte de dentro do jogo: gera páginas SVG e as fotografa em WebP (os filtros de barro e metal pesam no navegador, a imagem não).

    python3 ferramentas/arte/gerar_arte.py [nome...]     # precisa de Playwright (NODE_PATH) e Pillow

Saídas: img/camaras/NN.webp (câmara de cada mundo), img/mapa-{largo,alto}.webp, img/sala/{parede,chao,chao-cel}.webp,
img/tinta.webp (tinta gasta dos botões e placas), img/bichos/*.webp. As posições das câmaras vão para conteudo/mapa.json.
"""
import json, math, random, re, subprocess, sys, tempfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from maq import *
from bichos import alado, soldado, larva, picapau
from cena import camara, lampada, conteiner, alada
from maquinas import MAQUINAS

RAIZ = Path(__file__).resolve().parents[2]
IMG = RAIZ / "img"

def svg(w, h, corpo, vb=None): return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{vb or f"0 0 {w} {h}"}">{corpo}</svg>'

def suave(pts, t=.28):
    d = f"M{pts[0][0]:.0f} {pts[0][1]:.0f}"
    for i in range(len(pts) - 1):
        a, b, c, e = pts[max(i - 1, 0)], pts[i], pts[i + 1], pts[min(i + 2, len(pts) - 1)]
        d += f" C{b[0] + (c[0] - a[0]) * t:.0f} {b[1] + (c[1] - a[1]) * t:.0f} {c[0] - (e[0] - b[0]) * t:.0f} {c[1] - (e[1] - b[1]) * t:.0f} {c[0]:.0f} {c[1]:.0f}"
    return d

# ---------- câmara de um mundo ----------
def arte_camara(no, k="c"):
    i = int(no); gr, d = camara(k, i, 170, 135, 150, 112)
    s = defs(k) + gr + barro(k, f'<path d="{d}" fill="#c4622f" stroke="#c4622f" stroke-width="17"/>') + f'<path d="{d}" fill="url(#{k}-l{i})"/><clipPath id="{k}-cl"><path d="{d}"/></clipPath><g clip-path="url(#{k}-cl)">'
    s += '<path d="M10 188 L170 118 L330 188 L330 300 H10Z" fill="#8a4522" opacity=".85"/><path d="M10 188 L170 118 L330 188" fill="none" stroke="#e59a5c" stroke-width="2" opacity=".45"/></g>'
    s += lampada(86 if i % 2 else 254, 56, k)
    m = {"01": .92, "06": .84, "07": .84, "14": .8, "10": .94, "08": .84, "13": .92, "12": .86, "09": .84, "03": .88}.get(no, .95)
    y = {"04": 196, "08": 186, "07": 196, "12": 180, "13": 198, "09": 184, "11": 188, "14": 184, "05": 178}.get(no, 180)
    return svg(340, 270, s + sombra(k, 170, y + 6, 88, 34, .4) + f'<g transform="translate(170 {y}) scale({m})">{MAQUINAS[no](k)}</g>')

# ---------- mapa: o cupinzeiro inteiro em corte, movido pela gravidade (o pedido entra pela chaminé e desce) ----------
def pontos(modo):
    if modo == "largo":
        W, H = 1200, 1560
        L = [[(400, 330), (600, 270), (800, 330)], [(930, 600), (710, 600), (490, 600), (270, 600)], [(210, 900), (470, 900), (730, 900), (990, 900)], [(900, 1210), (600, 1210), (300, 1210)]]
    else:
        W, H = 390, 2500
        xs = [118, 272]; L, y, n = [], 330, 0
        for q in (3, 4, 4, 3):
            fila = []
            for _ in range(q): fila.append((xs[n % 2], y)); n += 1; y += 138
            L.append(fila); y += 48
        L[-1][-1] = (246, L[-1][-1][1])   # a última câmara fica longe da parede, onde a terra sobe
    return W, H, L

def contorno(d, n=90):
    """Pontos ao longo de um caminho feito de curvas C e fechado."""
    v = [float(x) for x in re.findall(r"-?\d+(?:\.\d+)?", d)]; p = list(zip(v[::2], v[1::2])); a, out = p[0], []
    for i in range(1, len(p) - 2, 3):
        b, c, e = p[i:i + 3]
        for j in range(n):
            t = j / n; u = 1 - t; out.append(tuple(u ** 3 * a[q] + 3 * u * u * t * b[q] + 3 * u * t * t * c[q] + t ** 3 * e[q] for q in (0, 1)))
        a = e
    return out

def dentro(x, y, pol):
    r = False
    for (a, b), (c, d) in zip(pol, pol[1:] + pol[:1]):
        if (b > y) != (d > y) and x < (c - a) * (y - b) / (d - b) + a: r = not r
    return r

def pe_de_terra(modo, W, H, chao, k):
    """A base do cupinzeiro: a terra que escorre das paredes se junta no pé e o monte se assenta no chão sem linha reta."""
    g = random.Random(23); largo = modo == "largo"; e = 1 if largo else .5
    fora, dentro = (-68, 236) if largo else (-60, 64)      # onde o monte nasce no chão e onde encosta na parede, medido de cada lado
    # no computador o monte tem pico na parede e desce dos dois lados; no celular a parede toca a borda da tela, e a terra sobe até ela
    alto = lambda x: (lambda d: 74 * max(0, 1 - abs(d - 92) / 150) ** 1.5 if largo else 96 * max(0, 1 - max(d, 0) / 92) ** 2)(min(x, W - x))
    borda = lambda f, y0: [(x, chao + y0 - alto(x) * f + g.uniform(-9, 9) * e + 7 * e * math.sin(x / 83 + y0)) for x in range(fora, W - fora + 1, 34 if largo else 17)]
    s = ""
    for cor, f, y0 in (("#a04a28", 1, 6), ("#7d3a20", .5, 24)):   # a terra solta da parede e, na frente, o chão
        topo = borda(f, y0 * (1 if largo else .8))
        s += barro(k, f'<path d="{suave(topo)} L{W - fora} {H + 20} L{fora} {H + 20}Z" fill="{cor}"/>')
    # torrões que rolaram, inteiros, por cima da terra
    for _ in range(46 if largo else 30):
        x = g.choice([g.uniform(20, dentro), W - g.uniform(20, dentro), g.uniform(20, W - 20)]) if largo else g.uniform(-4, W + 4); q = g.uniform(5, 15) * (e + .2)
        y = chao + g.uniform(8, 22) - alto(x) * g.uniform(.35, .95)
        s += cer(k, f'<path d="M{x - q:.0f} {y:.0f} L{x - q * .5:.0f} {y - q * .8:.0f} L{x + q * .5:.0f} {y - q * .7:.0f} L{x + q:.0f} {y + q * .1:.0f} L{x + q * .3:.0f} {y + q * .6:.0f} L{x - q * .6:.0f} {y + q * .5:.0f}Z" fill="{g.choice(["#b4532a", "#93431f", "#c4622f"])}" stroke-linejoin="round"/>')
    for _ in range(30 if largo else 14):   # capim do Cerrado no pé do monte e no terreno
        x, y = g.uniform(0, W), g.uniform(chao + 26, H - 40); h = g.uniform(20, 38) * (e + .15)
        s += f'<g transform="translate({x:.0f} {y:.0f})" stroke="{g.choice(["#d9a85a", "#a8763a", "#c98f4a"])}" stroke-width="2.4" fill="none" stroke-linecap="round">' + "".join(f'<path d="M0 0Q{d * h * .2:.0f} {-h * .6:.0f} {d * h * .55:.0f} {-h * a:.0f}"/>' for d, a in ((-1, .7), (-.45, .95), (.1, 1), (.75, .8))) + '</g>'
    return s

def arte_mapa(modo, k="mp"):
    W, H, filas = pontos(modo); g = random.Random(8); pts = [p for f in filas for p in f]
    c, chao = W / 2, H - (170 if modo == "largo" else 164)
    s = defs(k) + f'<linearGradient id="{k}-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141a33"/><stop offset=".45" stop-color="#3b2f55"/><stop offset=".85" stop-color="#a8523f"/><stop offset="1" stop-color="#d9803f"/></linearGradient><rect width="{W}" height="{H}" fill="url(#{k}-ceu)"/>'
    s += "".join(f'<circle cx="{g.randint(0, W)}" cy="{g.randint(0, H // 3)}" r="{g.choice([1.2, 1.7, 2.3])}" fill="#fff3d6" opacity="{g.uniform(.4, .9):.2f}"/>' for _ in range(90))
    s += barro(k, f'<path d="M-20 {chao} C{W * .25:.0f} {chao - 22} {W * .7:.0f} {chao + 14} {W + 20} {chao - 8} V{H + 20} H-20Z" fill="#7d3a20"/>')
    s += "".join(f'<path d="M{x} {y} q-4 -16 -12 -26 M{x} {y} q1 -20 2 -34 M{x} {y} q5 -14 14 -22" stroke="{co}" stroke-width="2.4" fill="none" stroke-linecap="round"/>' for x, y, co in [(g.randint(0, W), g.randint(int(chao) + 20, H), g.choice(["#d9a85a", "#a8763a"])) for _ in range(26)])
    if modo == "largo":
        casca = lambda e: f"M{70 + e} {chao + 26} C{84 + e} {1080} {96 + e} {860} {150 + e} {640} C{190 + e} {430} {330 + e * .8:.0f} {190 + e} {520 + e * .3:.0f} {128 + e} C{570} {108 + e} {640} {108 + e} {690 - e * .3:.0f} {130 + e} C{880 - e * .8:.0f} {196 + e} {1010 - e} {430} {1050 - e} {640} C{1104 - e} {860} {1116 - e} {1080} {1130 - e} {chao + 26}Z"
        ex = 44
    else:
        casca = lambda e: f"M{-6 + e} {chao + 26} C{0 + e} {1600} {-4 + e} {900} {22 + e} {560} C{36 + e} {330} {90 + e * .8:.0f} {190 + e} {164 + e * .3:.0f} {150 + e} C{184} {138 + e} {206} {138 + e} {226 - e * .3:.0f} {150 + e} C{300 - e * .8:.0f} {190 + e} {354 - e} {330} {368 - e} {560} C{394 - e} {900} {390 - e} {1600} {396 - e} {chao + 26}Z"
        ex = 15
    miolo = casca(ex).replace(f"{chao + 26}", f"{chao + 70}")   # o miolo desce atrás do pé de terra, que esconde o corte
    s += barro(k, f'<path d="{casca(0)}" fill="{TERRA}"/>') + f'<path d="{miolo}" fill="#4a2012"/><linearGradient id="{k}-fio" gradientUnits="userSpaceOnUse" x1="0" y1="{chao - 330}" x2="0" y2="{chao - 40}"><stop offset="0" stop-color="#e08a52"/><stop offset="1" stop-color="#e08a52" stop-opacity="0"/></linearGradient>' + barro(k, f'<path d="{miolo}" fill="none" stroke="url(#{k}-fio)" stroke-width="4"/>') + f'<clipPath id="{k}-c"><path d="{miolo}"/></clipPath><g clip-path="url(#{k}-c)">'
    parede = contorno(miolo)
    for _ in range(430 if modo == "largo" else 330):   # bocas de galeria: inteiras, nunca cortadas pela parede
        x, y, rx, ry = g.randint(0, W), g.randint(150, int(chao) - 10), g.randint(7, 18), g.randint(4, 8)
        if any(((x - a) / (rx + 12)) ** 2 + ((y - b) / (ry + 14)) ** 2 < 1 for a, b in parede) or not dentro(x, y, parede): continue
        s += f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" transform="rotate({g.randint(-14, 14)} {x} {y})" fill="{g.choice(["#2c1009", "#351409", "#602c18"])}"/>'
    s += '</g>'
    s += pe_de_terra(modo, W, H, chao, k)
    fim = (pts[-1][0] if modo == "largo" else 150, chao + 40)
    e = 1 if modo == "largo" else .62
    tr = suave([(c, 118 if modo == "largo" else 150), (c, 176)] + ([(c - 120, 230)] if modo == "largo" else [(c - 40, 230)]) + pts + ([(pts[-1][0] - 60, (pts[-1][1] + chao) / 2 + 20)] if modo == "largo" else [(172, pts[-1][1] + 2), (152, chao - 4)]) + [fim])
    for cor, w, x in (("#1d0b06", 48, ""), ("#7a3a1e", 36, ""), ("#c9d2d2", 17, ""), ("#7a3a1e", 12, ""), ("#4a2a18", 24, f'stroke-dasharray="5 11"')):
        s += f'<path d="{tr}" fill="none" stroke="{cor}" stroke-width="{w * e:.0f}" stroke-linejoin="round" {x}/>'
    # chaminé por onde o pedido entra e porta do pátio por onde a versão sai
    s += f'<g transform="translate({c} {118 if modo == "largo" else 146}) scale({1.5 * e:.2f})">{met(k, caixa(-26, -26, 0, 52, 52, 26, ACO, (.2, .8), True))}<path d="M-34 -26 L0 -45 L34 -26 L0 -7Z" fill="#1d0b06"/></g>'
    chapa = " ".join(f"{a:.0f},{b:.0f}" for a, b in (P(-34, -26), P(82, -22), P(84, 24), P(-30, 32)))
    s += f'<polygon transform="translate({fim[0]} {chao + 46}) scale({1.2 * e:.2f})" points="{chapa}" fill="#120803" opacity=".75" filter="url(#{k}-sombra)"/>'
    s += f'<g transform="translate({fim[0]} {chao + 44}) scale({1.2 * e:.2f})">{met(k, esteira(-20, -16, 6, 96, 32) + caixa(-26, -24, 0, 12, 48, 58, AMAR, (.1, .9)))}</g>'
    # terra que se junta na frente do portão e da esteira e cobre os pés de metal
    q = [P(-30, 26), P(-26, 30), P(-4, 24, -3), P(20, 20, 2), P(46, 20, -3), P(74, 20, 2), P(82, 16), P(82, 30, -2), P(50, 34, 1), P(16, 36, -3), P(-20, 42), P(-34, 34)]
    s += f'<g transform="translate({fim[0]} {chao + 44}) scale({1.2 * e:.2f})">' + barro(k, f'<path d="{suave(q)}Z" fill="#7d3a20"/>') + '</g>'
    lado = [(.105, .52), (.143, .42), (.862, .42), (.895, .52), (.085, .7), (.915, .7), (.262, .22), (.742, .22)] if modo == "largo" else [(.04, .3), (.95, .36), (.03, .5), (.965, .56), (.035, .72), (.96, .8)]
    for x, y in lado: s += f'<circle cx="{x * W:.0f}" cy="{y * H:.0f}" r="12" fill="{VERDE}" opacity=".6" filter="url(#{k}-brilho)"/><circle cx="{x * W:.0f}" cy="{y * H:.0f}" r="5" fill="#1d0b06"/><circle cx="{x * W:.0f}" cy="{y * H:.0f}" r="3.2" fill="#eaffb8"/>'
    return svg(W, H, s)

# ---------- sala: o interior da câmara, fundo da lição e da pergunta ----------
def arte_parede(k="pa"):
    W, H = 1600, 1000; g = random.Random(5)
    s = defs(k) + f'<radialGradient id="{k}-l" cx=".5" cy=".02" r="1.05"><stop offset="0" stop-color="#c4712f"/><stop offset=".28" stop-color="#8c451f"/><stop offset=".7" stop-color="#4d2212"/><stop offset="1" stop-color="#2b120a"/></radialGradient>'
    s += barro(k, f'<rect x="-40" y="-40" width="{W + 80}" height="{H + 80}" fill="url(#{k}-l)"/>')
    for _ in range(26):   # bocas de galeria e marcas de escavação na parede
        x, y = g.choice([g.randint(0, 330), g.randint(1270, W)]), g.randint(120, 760); a = g.randint(12, 34)
        s += f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{a * .62:.0f}" fill="#1d0b06" opacity=".8"/><path d="M{x - a} {y + 2} A{a} {a * .62:.0f} 0 0 0 {x + a} {y + 2}" fill="none" stroke="#d98a52" stroke-width="2.4" opacity=".55"/>'
    return svg(W, H, s)

def arte_chao(k="ch"):
    """Faixa do chão do Cerrado, para continuar o terreno até as bordas da tela."""
    g = random.Random(11); W, H = 1600, 190
    s = defs(k) + barro(k, f'<rect x="-40" y="10" width="{W + 80}" height="{H + 40}" fill="#8f3f22"/>')
    for _ in range(26):
        x, y = g.randint(20, W - 20), g.randint(40, 170)
        s += f'<g transform="translate({x} {y})" stroke="{g.choice(["#c98f4a", "#a5713a"])}" stroke-width="3" fill="none" stroke-linecap="round">' + "".join(f'<path d="M0 0Q{d * .3:.0f} {-h * .6:.0f} {d} {-h}"/>' for d, h in ((-14, 22), (-6, 30), (3, 34), (11, 25))) + '</g>'
    return svg(W, H, s)

def arte_tinta(k="ti"):
    return svg(400, 400, defs(k) + f'<filter id="{k}-f" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".21" numOctaves="3" seed="4" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 .16  0 0 0 0 .09  0 0 0 0 .06  0 0 0 -15 4.3"/></filter><rect width="400" height="400" filter="url(#{k}-f)"/>')

BICHOS = {"termite": (alado, "-186 -232 436 262"), "termite-acerto": (lambda k: alado(k, pose="acerto"), "-236 -330 500 356"), "termite-erro": (lambda k: alado(k, pose="erro"), "-256 -182 512 206"), "muralha": (soldado, "-204 -236 384 250"), "lume": (larva, "-140 -226 300 238"), "batuque": (picapau, "-156 -286 268 300")}

def svg_vivo():
    """O Termite em voo, para ganhar vida no jogo: sem atributo style (a CSP não deixa) e com classes nos olhos."""
    import re
    return re.sub(r' style="[^"]*"', "", svg(436, 262, alado("vivo"), BICHOS["termite"][1]))

def arte_bicho(n):
    f, vb = BICHOS[n]; x, y, w, h = map(int, vb.split())
    return svg(w, h, f("b"), vb)

def arte_maquina(no, k="q"):
    return svg(300, 270, defs(k) + sombra(k, 150, 196, 92, 34, .5) + f'<g transform="translate(150 {196 if no not in ("06", "03", "14") else 176}) scale(1.05)">{MAQUINAS[no](k)}</g>')

MODULOS = {"montagem": "04", "teste": "05", "porta": "08", "estante": "09", "painel": "11", "cofre": "13", "desvio": "03", "mesa": "06"}
def arte_modulo(n, k="md"):
    if n == "pacote": c = f'<g transform="translate(150 170) scale(1.7)">{met(k, conteiner(-32, -16, 0, "#2f7f86"))}</g>'
    elif n == "publicar": c = f'<g transform="translate(150 168) scale(2.1)">{alada(0, 0, 1, 0, k)}</g>'
    else: c = f'<g transform="translate(150 190) scale(1.05)">{MAQUINAS[MODULOS[n]](k)}</g>'
    return svg(144, 120, defs(k) + c, "20 28 260 216")

def arte_andaime(k="an"):
    """A prancha de obra pendurada por cabos, onde o Termite pousa na tela inicial."""
    cabo = lambda x: f'<path d="M{x} -10V318" stroke="#141c1f" stroke-width="7"/><path d="M{x} -10V318" stroke="#9fb0b4" stroke-width="3" stroke-dasharray="7 3"/>'
    olhal = lambda x: f'<rect x="{x - 15}" y="298" width="30" height="44" rx="4" fill="{AMAR}"/><circle cx="{x}" cy="312" r="7" fill="#2b1a13"/><circle cx="{x}" cy="330" r="3.4" fill="#fff3c4"/>'
    zebra = "".join(f'<path d="M{x} 352l18 -22h16l-18 22Z" fill="#2b1a13"/>' for x in range(14, 500, 34))
    s = defs(k) + cabo(46) + cabo(474) + met(k, f'<path d="M26 318L46 304H474L494 318Z" fill="#b98a5a"/><rect x="26" y="318" width="468" height="12" fill="#8a5c36"/><rect x="26" y="330" width="468" height="22" fill="{AMAR}"/>')
    s += f'<clipPath id="{k}-z"><rect x="26" y="330" width="468" height="22"/></clipPath><g clip-path="url(#{k}-z)">{zebra}</g>' + "".join(f'<path d="M{x} 318V330" stroke="#4d2f18" stroke-width="2"/>' for x in range(74, 490, 52)) + met(k, olhal(46) + olhal(474))
    return svg(520, 360, s)

def arte_caderno(k="cd"):
    """A figura do caderno da fábrica: o caderno aberto na bancada de tábuas, iluminado pela Lume."""
    def folha(x0, x1, linhas, vira=1):
        c = poli([(x0, -74, 13), (x1, -74, 13), (x1, 74, 13), (x0, 74, 13)], "#f3dfbd" if vira > 0 else "#ead2a8")
        for i, t in enumerate(linhas):
            y = -56 + i * 16; a, b = P(x0 + 12, y, 13.4), P(x0 + 12 + (x1 - x0 - 24) * t, y, 13.4)
            c += f'<path d="M{a[0]:.1f} {a[1]:.1f}L{b[0]:.1f} {b[1]:.1f}" stroke="#6d4a30" stroke-width="2.6" stroke-linecap="round" opacity=".75"/>'
        return c
    tabuas = "".join(caixa(-150, -100 + i * 50, -14, 300, 47, 14, co) for i, co in enumerate(["#a8743f", "#b98a5a", "#9c6a3a", "#b07c48"]))
    livro = caixa(-104, -80, 0, 208, 160, 7, "#7c2f1c") + caixa(-100, -76, 7, 200, 152, 5, "#d8bd8c")
    livro += folha(-100, 0, [.95, .8, .9, .6, .86, .7, .4]) + folha(0, 100, [.9, .7, .95, .8], -1)
    a, b = P(0, -76, 13.6), P(0, 76, 13.6)
    livro += f'<path d="M{a[0]:.1f} {a[1]:.1f}L{b[0]:.1f} {b[1]:.1f}" stroke="#8a5c36" stroke-width="4" opacity=".7"/>'
    for i in range(11):   # espiral de arame: cada volta entra num furo da folha e sai no da outra
        y = -68 + i * 13.6; (a, b), (c, d) = P(-9, y, 13.6), P(9, y, 13.6)
        livro += f'<ellipse cx="{a:.1f}" cy="{b:.1f}" rx="2.8" ry="1.8" fill="#2b1a13"/><ellipse cx="{c:.1f}" cy="{d:.1f}" rx="2.8" ry="1.8" fill="#2b1a13"/>' + "".join(f'<path d="M{a:.1f} {b:.1f}C{a - 1:.1f} {b - z:.1f} {c + 1:.1f} {d - z - 3:.1f} {c:.1f} {d:.1f}" stroke="{co}" stroke-width="{w}" fill="none" stroke-linecap="round"/>' for z, co, w in ((12, "#3b474b", 4), (12.6, "#c4d2d5", 2)))
    q = P(60, 40, 13.6)   # carimbo de conferido
    livro += f'<g transform="translate({q[0]:.1f} {q[1]:.1f}) scale(1.1)" fill="none" stroke="#2f6b1e" stroke-width="4.4"><ellipse rx="25" ry="15"/><path d="M-11 -1L-3 7L14 -13" stroke-linecap="round" stroke-linejoin="round"/></g>'
    q = P(-24, 91, 4)
    lapis = f'<g transform="translate({q[0]:.1f} {q[1]:.1f}) rotate(30)"><path d="M-52 -5H40V5H-52Z" fill="{AMAR}"/><path d="M-52 0H40V5H-52Z" fill="{tom(AMAR, .75)}"/><path d="M-52 -5L-70 0L-52 5Z" fill="#f3dfbd"/><path d="M-63 -2L-70 0L-63 2Z" fill="#2b1a13"/><path d="M40 -5H50V5H40Z" fill="#9fb0b4"/><path d="M50 -5H58C61 -5 61 5 58 5H50Z" fill="#c4622f"/></g>'
    # um só chão de barro: a tábua assenta nele e a Lume sai do monte, com a terra passando na frente dos dois
    chao = barro(k, '<path d="M8 176 C-2 128 60 98 116 68 C160 38 196 16 226 18 C268 20 330 62 400 86 C500 104 690 140 716 216 C730 280 650 318 540 326 C440 340 330 326 260 332 C160 336 60 290 28 240 C14 220 10 200 8 176Z" fill="#a84c26"/>')
    chao = f'<g transform="translate(0 13)">{chao.replace("#a84c26", "#5e2512")}</g>' + chao
    pes = "".join(f"{a:.0f} {b:.0f} " for a, b in (P(-156, -106, -26), P(156, -106, -26), P(156, 106, -26), P(-156, 106, -26)))
    s = defs(k) + chao + f'<g transform="translate(262 164)"><polygon points="{pes}" fill="#120803" opacity=".6" filter="url(#{k}-sombra)"/>{met(k, tabuas)}{met(k, livro)}{lapis}</g>'
    s += f'<radialGradient id="{k}-pag"><stop offset="0" stop-color="{VERDE}" stop-opacity=".5"/><stop offset=".5" stop-color="{VERDE}" stop-opacity=".2"/><stop offset="1" stop-color="{VERDE}" stop-opacity="0"/></radialGradient><ellipse cx="352" cy="140" rx="190" ry="96" fill="url(#{k}-pag)"/>'
    frente = barro(k, '<path d="M400 300 C420 270 440 266 470 262 C520 254 560 262 600 254 C640 246 668 212 694 212 C722 230 716 282 660 306 C590 330 408 332 400 300Z" fill="#a84c26"/>')
    return svg(732, 356, s + f'<g transform="translate(556 262) scale(.96)">{larva(k)}</g>' + frente)

def arte_caixote(k="cx"): return svg(72, 72, defs(k) + sombra(k, 36, 47, 30, 15, .5) + f'<g transform="translate(36 45)">{met(k, engradado(-16, -16, 0, 32))}</g>')

def fotografar(itens):
    """itens: [(svg, destino, escala, qualidade)]"""
    from PIL import Image
    tmp = Path(tempfile.mkdtemp()); lista = []
    for i, (s, dest, esc, _) in enumerate(itens):
        (tmp / f"{i}.html").write_text(f'<body style="margin:0;background:transparent">{s}</body>', encoding="utf-8"); lista.append([f"file://{tmp}/{i}.html", f"{tmp}/{i}.png", esc])
    (tmp / "l.json").write_text(json.dumps(lista))
    js = "const{chromium}=require('playwright');const l=require(process.argv[1]);(async()=>{const b=await chromium.launch();await Promise.all([0,1,2].map(async n=>{for(let i=n;i<l.length;i+=3){const c=await b.newContext({deviceScaleFactor:l[i][2],reducedMotion:'reduce'});const p=await c.newPage();await p.goto(l[i][0]);await p.locator('body>svg').screenshot({path:l[i][1],omitBackground:true,animations:'disabled'});await c.close()}}));await b.close()})()"
    subprocess.run(["node", "-e", js, str(tmp / "l.json")], check=True)
    for i, (_, dest, _, q) in enumerate(itens):
        dest.parent.mkdir(parents=True, exist_ok=True); Image.open(tmp / f"{i}.png").save(dest, "WEBP", quality=q, method=5)
        print(dest.relative_to(RAIZ), dest.stat().st_size // 1024, "KB")

def main():
    quer = sys.argv[1:]; it = []
    for n in MAQUINAS: it.append((f"camara-{n}", arte_camara(n), IMG / f"camaras/{n}.webp", 2, 82))
    it += [("mapa-largo", arte_mapa("largo"), IMG / "mapa-largo.webp", 1.6, 72), ("mapa-alto", arte_mapa("alto"), IMG / "mapa-alto.webp", 2, 70),
           ("parede", arte_parede(), IMG / "sala/parede.webp", 1, 68), ("chao", arte_chao(), IMG / "sala/chao.webp", 1, 66), ("tinta", arte_tinta(), IMG / "tinta.webp", 1, 70)]
    it += [(f"maquina-{n}", arte_maquina(n), IMG / f"maquinas/{n}.webp", 2, 84) for n in MAQUINAS] + [(f"modulo-{n}", arte_modulo(n), IMG / f"modulos/{n}.webp", 2, 84) for n in [*MODULOS, "pacote", "publicar"]] + [("andaime", arte_andaime(), IMG / "andaime.webp", 1.6, 84), ("caixote", arte_caixote(), IMG / "caixote.webp", 2, 88), ("caderno", arte_caderno(), IMG / "caderno.webp", 2, 84)]
    it += [(f"bicho-{n}", arte_bicho(n), IMG / f"bichos/{n}.webp", 2, 86) for n in BICHOS]
    fotografar([x[1:] for x in it if not quer or any(x[0].startswith(q) for q in quer)])
    (IMG / "bichos/termite.svg").write_text(svg_vivo(), encoding="utf-8")
    pos = {}
    for m in ("largo", "alto"):
        W, H, f = pontos(m); pos[m] = {"w": W, "h": H, "pontos": [[round(x / W * 100, 2), round(y / H * 100, 2)] for l in f for x, y in l],
                                                 "atos": [[round((sum(p[0] for p in l) / len(l) if m == "largo" else W / 2) / W * 100, 2), round((min(p[1] for p in l) - (138 if m == "largo" else 82)) / H * 100, 2)] for l in f]}
    pos["largo"]["atos"][0], pos["alto"]["atos"][0] = [27, 8.6], [50, 2.4]   # o Ato I fica no céu, sem cobrir a chaminé
    (RAIZ / "conteudo/mapa.json").write_text(json.dumps(pos, indent=1) + "\n")

if __name__ == "__main__":
    main()
