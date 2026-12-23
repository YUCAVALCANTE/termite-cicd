"""Cena do Termite.cicd: noite no Cerrado, um cupinzeiro cortado ao meio como maquete, com uma etapa da entrega em cada câmara."""
import math, random
from maq import *
from bichos import alado

def lugar(x, y, s, e=1): return f'<g transform="translate({x} {y}) scale({e})">{s}</g>'

def camara(k, i, cx, cy, rx, ry, luz="#ffcf7a"):
    r = random.Random(i * 7); pts = []
    for a in range(0, 360, 24):
        f = 1 + r.uniform(-.045, .045); q = math.radians(a)
        pts.append((cx + rx * f * abs(math.cos(q)) ** .72 * (1 if math.cos(q) >= 0 else -1), cy + ry * f * abs(math.sin(q)) ** .72 * (1 if math.sin(q) >= 0 else -1)))
    n = len(pts); d = f"M{(pts[0][0] + pts[-1][0]) / 2:.0f} {(pts[0][1] + pts[-1][1]) / 2:.0f}"
    for j in range(n):
        p, q = pts[j], pts[(j + 1) % n]; d += f" Q{p[0]:.0f} {p[1]:.0f} {(p[0] + q[0]) / 2:.0f} {(p[1] + q[1]) / 2:.0f}"
    s = (f'<radialGradient id="{k}-l{i}" cx=".5" cy=".18" r=".95"><stop offset="0" stop-color="{luz}"/><stop offset=".35" stop-color="#c9702f"/><stop offset="1" stop-color="#3a170b"/></radialGradient>')
    return s, d + "Z"

def lampada(x, y, k, atr=0):
    return (f'<path d="M{x} {y - 26} V{y - 8}" stroke="#1d0f09" stroke-width="2.4"/><path d="M{x - 12} {y} C{x - 11} {y - 10} {x + 11} {y - 10} {x + 12} {y}Z" fill="{ACO}"/>'
            f'<circle cx="{x}" cy="{y + 3}" r="17" fill="#ffe28a" opacity=".6" filter="url(#{k}-brilho)" class="st-pisca" style="animation-delay:-{atr}s"/><circle cx="{x}" cy="{y + 2}" r="5.4" fill="#fff6cf"/>')

def prensa(k):
    s = caixa(-46, -34, 0, 92, 68, 12, ACO, rebites=True)
    s += caixa(-34, -26, 12, 9, 9, 78, tom(AMAR, .8)) + caixa(26, -26, 12, 9, 9, 78, tom(AMAR, .8))
    s += engradado(-15, -12, 12, 26)
    s += '<g class="tm-prensa">' + caixa(-6, -4, 56, 9, 9, 34, "#c9d2d2") + caixa(-22, -18, 48, 42, 38, 9, "#8d9a9c") + '</g>'
    s += caixa(-40, -32, 90, 82, 66, 16, AMAR, (.15, .85))
    s += caixa(-28, -20, 106, 18, 18, 14, "#c4452a")
    return met(k, s)

def raioX(k):
    s = esteira(-76, -13, 14, 152)
    s += engradado(-66, -9, 23, 19) + engradado(44, -9, 23, 19)
    s += caixa(-16, -34, 0, 32, 14, 62, "#2f7f86") + caixa(-16, 20, 0, 32, 14, 62, "#2f7f86", rebites=True)
    s += caixa(-16, -34, 62, 32, 68, 15, "#2f7f86")
    a, b = P(16, -20, 62), P(16, 20, 62); c, d = P(16, 20, 23), P(16, -20, 23)
    luz = f'<path class="st-pisca" d="M{a[0]:.0f} {a[1]:.0f} L{b[0]:.0f} {b[1]:.0f} L{c[0]:.0f} {c[1]:.0f} L{d[0]:.0f} {d[1]:.0f}Z" fill="{VERDE}" opacity=".5"/>'
    q = P(0, 34, 70)
    return met(k, s) + luz + f'<circle cx="{q[0] - 7:.0f}" cy="{q[1] - 3:.0f}" r="4.4" fill="{VERDE}"/><circle cx="{q[0] + 5:.0f}" cy="{q[1] + 4:.0f}" r="4.4" fill="#5c2418"/>'

def conteiner(x, y, z, c, w=58, d=26, h=24):
    s = caixa(x, y, z, w, d, h, c)
    for i in range(1, 9):
        a, b = P(x + w * i / 9, y + d, z + h - 2), P(x + w * i / 9, y + d, z + 2)
        s += f'<path d="M{a[0]:.1f} {a[1]:.1f} L{b[0]:.1f} {b[1]:.1f}" stroke="{tom(c, .68)}" stroke-width="2"/>'
    for i in (1, 2):
        a, b = P(x + w, y + d * i / 3, z + h - 3), P(x + w, y + d * i / 3, z + 2)
        s += f'<path d="M{a[0]:.1f} {a[1]:.1f} L{b[0]:.1f} {b[1]:.1f}" stroke="{tom(c, .42)}" stroke-width="1.8"/>'
    return s

def patio(k):
    s = conteiner(-46, -36, 0, "#2f7f86") + conteiner(-46, -36, 24, AMAR) + conteiner(-34, 4, 0, "#c4452a")
    g = '<g class="tm-guincho">' + f'<path d="M-6 -118 V-62" stroke="#d8dcd8" stroke-width="2"/>' + lugar(-6, -44, met(k, conteiner(-22, -13, 0, "#4f8a4a", 44, 24, 20))) + '<path d="M-6 -66 L-32 -60 M-6 -66 L20 -56" stroke="#d8dcd8" stroke-width="1.6"/></g>'
    v = met(k, caixa(-60, -4, 116, 120, 9, 8, AMAR, (.1, .9)))
    return v + met(k, s) + g

def painel(k):
    s = caixa(-54, -10, 0, 108, 18, 74, "#33474c", rebites=True) + caixa(-50, 14, 0, 100, 22, 22, ACO)
    f = ""
    def face(u, v): return P(-54 + 108 * u, 8, 74 * v)
    def L(pts, cor, w, extra=""): return '<path d="M' + " L".join("%.1f %.1f" % face(*p) for p in pts) + f'" fill="none" stroke="{cor}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" {extra}/>'
    f += '<path d="M' + " L".join("%.1f %.1f" % face(*p) for p in [(.08, .92), (.62, .92), (.62, .42), (.08, .42)]) + 'Z" fill="#10201f"/>'
    f += L([(.11, .55), (.2, .62), (.28, .56), (.36, .74), (.44, .66), (.52, .84), (.59, .78)], VERDE, 2.8, 'class="tm-graf" pathLength="1"')
    for u, v, ang in [(.78, .76, -40), (.78, .5, 30)]:
        q = face(u, v); a = math.radians(ang - 90)
        f += f'<ellipse cx="{q[0]:.1f}" cy="{q[1]:.1f}" rx="10" ry="11.4" fill="{CREME}" stroke="#1d0f09" stroke-width="2"/><path d="M{q[0]:.1f} {q[1]:.1f} l{8 * math.cos(a):.1f} {8 * math.sin(a):.1f}" stroke="#c4452a" stroke-width="2.4" stroke-linecap="round"/>'
    for i, c in enumerate(["#c4452a", AMAR, VERDE, CREME, CREME]):
        q = P(-38 + i * 19, 25, 22); f += f'<ellipse cx="{q[0]:.1f}" cy="{q[1]:.1f}" rx="5" ry="3" fill="{c}" stroke="#1d0f09" stroke-width="1"/>'
    return met(k, s) + f

def elevador(k):
    s = caixa(-34, -34, 0, 68, 68, 10, ACO, rebites=True)
    for x, y in ((-30, -30), (24, -30), (-30, 24)): s += caixa(x, y, 10, 6, 6, 92, AMAR)
    s2 = caixa(24, 24, 10, 6, 6, 92, AMAR) + caixa(-34, -34, 102, 68, 68, 8, AMAR, (.1, .9))
    return met(k, s) + '<g class="tm-elev">' + met(k, caixa(-22, -22, 26, 44, 44, 5, "#c9d2d2") + engradado(-13, -13, 31, 26)) + '</g>' + met(k, s2)

def alada(x, y, e, atr, k):
    """Caixote com asas de cupim alado: a versão publicada saindo na revoada."""
    asa = lambda sx: f'<path d="M{sx * 4} -12 C{sx * 14} -40 {sx * 44} -58 {sx * 58} -48 C{sx * 62} -34 {sx * 34} -14 {sx * 4} -8Z" fill="#fff3d6" opacity=".82"/><path d="M{sx * 6} -12 C{sx * 22} -28 {sx * 40} -42 {sx * 54} -46 M{sx * 8} -11 C{sx * 24} -20 {sx * 38} -28 {sx * 50} -38" stroke="#b98a50" stroke-width="1.4" fill="none"/>'
    return (f'<g transform="translate({x} {y}) scale({e})"><g class="st-flutua" style="animation-delay:-{atr}s"><circle cx="0" cy="-6" r="26" fill="#ffd98a" opacity=".45" filter="url(#{k}-brilho)"/>'
            f'<g class="tm-asa">{asa(-1)}{asa(1)}</g>{engradado(-10, -10, -8, 20)}</g></g>')

def cena(k="tm"):
    r = random.Random(11)
    s = (f'<svg viewBox="0 0 1440 860" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" role="img" aria-labelledby="{k}-t">'
         f'<title id="{k}-t">Noite no Cerrado: um cupinzeiro cortado ao meio mostra uma fábrica iluminada, com prensa, esteira de testes, pátio de contêineres, painel e elevador; o cupim Termite chega com um caixote e versões prontas saem voando pelo topo</title>' + defs(k))
    s += f'<defs><linearGradient id="{k}-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141a33"/><stop offset=".5" stop-color="#3b2f55"/><stop offset=".8" stop-color="#a8523f"/><stop offset="1" stop-color="#e2904a"/></linearGradient></defs>'
    s += f'<rect width="1440" height="680" fill="url(#{k}-ceu)"/>'
    s += '<g fill="#fff3d6">' + "".join(f'<circle cx="{r.randint(0, 1440)}" cy="{r.randint(0, 360)}" r="{r.choice([1.2, 1.7, 2.4])}" opacity="{r.uniform(.4, .95):.2f}"{" class=" + chr(34) + "st-pisca" + chr(34) + f" style={chr(34)}animation-delay:-{r.uniform(0, 3):.1f}s{chr(34)}" if i % 4 == 0 else ""}/>' for i in range(90)) + '</g>'
    # chapada ao fundo, cupinzeiros com larvas acesas e o tamanduá-bandeira passando longe
    s += '<path d="M0 560 L120 548 L170 500 L420 496 L470 540 L700 552 L860 520 L1240 516 L1290 552 L1440 546 V700 H0Z" fill="#4a2a3c"/>'
    s += '<path d="M0 620 C240 596 520 612 760 600 C1000 590 1240 606 1440 594 V760 H0Z" fill="#2f1820"/>'
    for x, y, e in [(60, 640, .8), (300, 622, .55), (560, 630, .7), (690, 618, .42), (1395, 624, .7)]:
        s += f'<g transform="translate({x} {y}) scale({e})"><path d="M-62 10 C-58 -40 -44 -92 -16 -116 C-4 -126 14 -122 24 -106 C46 -78 56 -34 62 10Z" fill="#3a1c1c"/>' + "".join(f'<circle cx="{a}" cy="{b}" r="{c}" fill="{VERDE}" class="st-pisca" style="animation-delay:-{d}s"/>' for a, b, c, d in [(-28, -40, 3.4, 0), (4, -84, 3, 1), (26, -50, 3.6, 2), (-6, -18, 3, 1.6), (34, -12, 3, .7), (-42, -8, 2.6, 2.4)]) + '</g>'
    s += ('<g transform="translate(410 650) scale(.8)"><path d="M-46 -52 C-84 -74 -128 -66 -156 -34 C-168 -18 -172 -4 -164 2 C-150 -2 -138 2 -124 -2 C-110 2 -98 -4 -86 -6 C-66 -12 -50 -24 -40 -34Z" fill="#160a12"/>'
          '<path d="M-52 -50 C-30 -66 10 -72 44 -66 C62 -66 76 -62 88 -56 C104 -52 122 -42 158 -16 C162 -12 158 -8 152 -10 C126 -20 104 -28 86 -30 C78 -26 70 -22 66 -16 L66 -4 C70 0 74 2 74 4 L52 4 L48 -18 L40 -20 L36 4 L16 4 L22 -18 C2 -14 -14 -14 -22 -16 L-22 4 L-40 4 L-38 -16 L-46 4 L-62 4 L-56 -28Z" fill="#160a12"/>'
          '<path d="M82 -58 C82 -66 88 -68 92 -62 L90 -54Z" fill="#160a12"/><path d="M78 -36 C60 -44 40 -56 26 -66 L38 -67 C54 -58 70 -48 84 -44Z" fill="#8a6a74"/><circle cx="104" cy="-43" r="1.8" fill="#e8c8b0"/></g>')
    # chão
    s += barro(k, '<path d="M-20 690 C240 664 520 684 760 672 C1000 662 1240 676 1460 664 V900 H-20Z" fill="#7d3a20"/>')
    s += "".join(f'<path d="M{x} {y} q-4 -16 -12 -26 M{x} {y} q1 -20 2 -34 M{x} {y} q5 -14 14 -22" stroke="{c}" stroke-width="2.4" fill="none" stroke-linecap="round"/>' for x, y, c in [(r.randint(0, 1440), r.randint(700, 850), r.choice(["#d9a85a", "#a8763a", "#e8c67e"])) for _ in range(34)])
    # cupinzeiro: casca grossa e dura por fora, miolo escuro com galerias
    CASCA = "M742 764 C752 690 776 640 792 560 C806 470 822 380 866 300 C896 236 946 186 1010 156 C1050 136 1078 118 1104 118 C1140 118 1160 144 1202 162 C1270 194 1316 250 1342 330 C1372 420 1384 520 1400 600 C1412 660 1428 710 1436 764 C1300 806 880 806 742 764Z"
    MIOLO = "M792 754 C802 690 822 640 836 566 C850 480 866 398 904 324 C932 268 974 226 1030 200 C1062 184 1084 168 1104 168 C1132 168 1150 188 1184 204 C1240 230 1280 278 1302 346 C1330 430 1342 524 1356 602 C1366 660 1380 708 1388 752 C1260 786 920 786 792 754Z"
    s += sombra(k, 1090, 776, 390, 26, .6)
    s += barro(k, f'<path d="{CASCA}" fill="{TERRA}"/>')
    s += f'<path d="{MIOLO}" fill="#4a2012"/>' + f'<clipPath id="{k}-mi"><path d="{MIOLO}"/></clipPath><g clip-path="url(#{k}-mi)">'
    g = random.Random(3)
    s += "".join(f'<ellipse cx="{g.randint(800, 1380)}" cy="{g.randint(180, 760)}" rx="{g.randint(7, 17)}" ry="{g.randint(4, 8)}" transform="rotate({g.randint(-14, 14)} 1090 480)" fill="{g.choice(["#2c1009", "#351409", "#602c18"])}"/>' for _ in range(330)) + '</g>'
    s += f'<path d="{MIOLO}" fill="none" stroke="#e08a52" stroke-width="3.4" opacity=".75"/>'
    CAM = [(944, 630, 110, 86), (964, 440, 110, 86), (1222, 440, 104, 90), (1104, 262, 78, 78), (1236, 650, 112, 86)]
    # galerias que ligam as câmaras, com trilho e caixotes andando
    TUB = "M936 630 C862 584 850 500 950 440 C1040 400 1130 470 1222 440 C1300 400 1230 330 1104 262 V110"
    s += f'<path d="{TUB}" fill="none" stroke="#1d0b06" stroke-width="40" stroke-linecap="round"/><path d="{TUB}" fill="none" stroke="#7a3a1e" stroke-width="30" stroke-linecap="round"/><path d="{TUB}" fill="none" stroke="#d9a33a" stroke-width="3" stroke-dasharray="10 9" class="tm-trilho"/>'
    s += '<path d="M1236 560 V500" stroke="#1d0b06" stroke-width="26"/><path d="M1236 570 V500" stroke="#5e2c18" stroke-width="18"/>'
    ds = []
    for i, (x, y, a, b) in enumerate(CAM):
        gr, d = camara(k, i, x, y, a, b); ds.append(d)
        s += gr + barro(k, f'<path d="{d}" fill="#c4622f" stroke="#c4622f" stroke-width="15"/>') + f'<path d="{d}" fill="url(#{k}-l{i})"/>'
        s += f'<path d="M{x - a * .92:.0f} {y + b * .42:.0f} L{x} {y + b * .02 + 6:.0f} L{x + a * .92:.0f} {y + b * .42:.0f} L{x + 6} {y + b * .97:.0f} L{x - 6} {y + b * .97:.0f}Z" fill="#8a4522" opacity=".8"/>'
    for x, y, at in [(894, 584, 0), (912, 392, .8), (1276, 392, 1.5), (1150, 218, 2.2), (1300, 604, 1.1)]: s += lampada(x, y, k, at)
    s += lugar(948, 672, prensa(k), .96) + lugar(964, 466, raioX(k), 1.06) + lugar(1226, 476, patio(k), .92) + lugar(1104, 296, elevador(k), .78) + lugar(1236, 680, painel(k), 1.08)
    # chaminé: por onde a versão sai
    s += met(k, caixa(0, 0, 0, 0, 0, 0, ACO)) + lugar(1104, 128, met(k, caixa(-20, -20, 0, 40, 40, 22, ACO, rebites=True)) + '<path d="M-24 -22 L0 -34 L24 -22 L0 -10Z" fill="#1d0b06"/>')
    # larvas acesas na casca
    for x, y, d in [(792, 648, 0), (822, 486, 1.1), (862, 342, 2), (944, 214, .5), (1262, 214, 1.7), (1338, 380, .9), (1376, 520, 2.4), (1402, 668, .2), (806, 742, 1.5)]:
        s += f'<circle cx="{x}" cy="{y}" r="6.5" fill="#1d0b06"/><circle cx="{x}" cy="{y}" r="14" fill="{VERDE}" opacity=".6" filter="url(#{k}-brilho)" class="st-pisca" style="animation-delay:-{d}s"/><circle cx="{x}" cy="{y}" r="3.8" fill="#eaffb8"/>'
    for x, y, e, a in [(1030, 74, .8, 0), (1190, 62, .95, 2), (1296, 118, .7, 4), (940, 128, .62, 1), (1376, 60, .5, 3), (850, 66, .5, 5)]: s += alada(x, y, e, a, k)
    s += f'<g transform="translate(884 822) scale(.92)">{alado(k + "m")}</g>'
    return s + '</svg>'

if __name__ == "__main__":
    open('/tmp/c.html', 'w').write('<body style="margin:0">' + cena().replace("<svg ", '<svg width="1440" height="860" ', 1))
