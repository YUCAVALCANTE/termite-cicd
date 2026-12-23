"""As 14 máquinas da fábrica, uma por mundo, em metal pintado sobre o chão de barro. Origem (0,0) = centro do piso."""
import math
from maq import *
from cena import prensa, raioX, patio, painel, elevador, conteiner, lugar

VERM, PETR, VERDEM = "#c4452a", "#2f7f86", "#4f8a4a"

def linha(pts, cor, w, extra=""):
    return '<path d="M' + " L".join("%.1f %.1f" % P(*p) for p in pts) + f'" fill="none" stroke="{cor}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'

def trilho(pts, w=9):
    """Dois trilhos paralelos com dormentes, no chão."""
    s = ""
    for (x0, y0, z0), (x1, y1, z1) in zip(pts, pts[1:]):
        c = math.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0) / c, (y1 - y0) / c; nx, ny = -uy * w / 2, ux * w / 2
        for i in range(int(c / 9) + 1):
            a = i * 9
            s += linha([(x0 + ux * a + nx * 1.7, y0 + uy * a + ny * 1.7, z0), (x0 + ux * a - nx * 1.7, y0 + uy * a - ny * 1.7, z0)], "#4a2a18", 4)
        s += linha([(x0 + nx, y0 + ny, z0 + 2), (x1 + nx, y1 + ny, z1 + 2)], "#c9d2d2", 2.4) + linha([(x0 - nx, y0 - ny, z0 + 2), (x1 - nx, y1 - ny, z1 + 2)], "#c9d2d2", 2.4)
    return s

def vagao(x, y, t=17, c="#d08a3e"):
    return caixa(x - 2, y - 2, 3, t + 4, t + 4, 5, "#3f4c50") + engradado(x, y, 8, t, c)

def ampulheta(x, y, z, e=1):
    q = P(x, y, z)
    return (f'<g transform="translate({q[0]:.0f} {q[1]:.0f}) scale({e})"><path d="M-13 -46 H13 C13 -32 3 -28 3 -23 C3 -18 13 -14 13 0 H-13 C-13 -14 -3 -18 -3 -23 C-3 -28 -13 -32 -13 -46Z" fill="#fff3d6" opacity=".55"/>'
            f'<path d="M-9 -38 H9 C7 -31 2 -28 0 -24 C-2 -28 -7 -31 -9 -38Z M-11 -1 C-9 -11 -3 -14 0 -15 C3 -14 9 -11 11 -1Z" fill="{AMAR}"/><path d="M0 -24 V-14" stroke="{AMAR}" stroke-width="1.6"/>'
            f'<rect x="-17" y="-51" width="34" height="6" rx="2" fill="#8a4a20"/><rect x="-17" y="-1" width="34" height="6" rx="2" fill="#8a4a20"/><path d="M-14 -46 V0 M14 -46 V0" stroke="#6d3614" stroke-width="2.6"/></g>')

def m01(k):  # Culture: a mesa com a maquete do caminho e as ampulhetas onde a peça espera
    s = caixa(-66, -44, 0, 10, 10, 26, tom(ACO, .7)) + caixa(56, -44, 0, 10, 10, 26, tom(ACO, .7)) + caixa(-66, 34, 0, 10, 10, 26, tom(ACO, .7)) + caixa(56, 34, 0, 10, 10, 26, tom(ACO, .7))
    s += caixa(-72, -50, 26, 144, 100, 9, "#7a5a3a", rebites=True)
    s += trilho([(-60, 26, 36), (-20, 26, 36), (-20, -26, 36), (24, -26, 36), (24, 20, 36), (62, 20, 36)], 7)
    s += engradado(-58, 18, 37, 14) + engradado(-29, -34, 37, 14) + engradado(-27, -14, 37, 14) + engradado(-27, 4, 37, 14) + engradado(46, 12, 37, 14)
    return met(k, s) + ampulheta(-46, -22, 36, .95) + ampulheta(48, -26, 36, .7)

def m02(k):  # Plan: a serra que divide o caixote enorme em lotes pequenos
    s = caixa(-70, -26, 0, 140, 52, 16, ACO, rebites=True) + engradado(-66, -22, 16, 46)
    s += caixa(8, -30, 16, 8, 8, 62, AMAR) + caixa(8, 22, 16, 8, 8, 62, AMAR, (.1, .9)) + caixa(4, -32, 78, 16, 64, 10, AMAR)
    q = P(12, 0, 44)
    s += f'<g transform="translate({q[0]:.0f} {q[1]:.0f})"><ellipse rx="19" ry="25" fill="#d8dedd"/>' + "".join(f'<path d="M{17 * math.cos(a):.1f} {23 * math.sin(a):.1f} L{23 * math.cos(a + .12):.1f} {30 * math.sin(a + .12):.1f} L{17 * math.cos(a + .3):.1f} {23 * math.sin(a + .3):.1f}Z" fill="#d8dedd"/>' for a in [i * math.pi / 8 for i in range(16)]) + f'<ellipse rx="7" ry="9" fill="{VERM}"/></g>'
    for x, y in ((26, -20), (26, 2), (48, -20), (48, 2)): s += engradado(x, y, 16, 15)
    return met(k, s)

def m03(k):  # Code: três trilhos que se juntam num só, com a chave do desvio
    s = trilho([(-86, -40, 0), (-30, -40, 0), (6, 0, 0)]) + trilho([(-86, 0, 0), (84, 0, 0)]) + trilho([(-86, 40, 0), (-30, 40, 0), (6, 0, 0)])
    s += vagao(-76, -49, 17, VERM) + vagao(-48, -9, 17, PETR) + vagao(-76, 31, 17, VERDEM) + vagao(50, -9, 18)
    s += caixa(8, 24, 0, 20, 16, 9, ACO) + caixa(15, 29, 9, 6, 6, 34, AMAR, (0, 1))
    q = P(18, 32, 46)
    return met(k, s) + f'<circle cx="{q[0]:.0f}" cy="{q[1]:.0f}" r="8" fill="{VERM}"/><circle cx="{q[0] - 2.5:.0f}" cy="{q[1] - 3:.0f}" r="2.4" fill="#ffd9c8"/>'

def m06(k):  # Integrate: a mesa giratória que distribui a peça para três linhas
    s = esteira(-92, -13, 14, 60)
    a = P(0, 0, 0)
    s += f'<ellipse cx="{a[0]}" cy="{a[1]}" rx="50" ry="29" fill="{tom(ACO, .6)}"/><path d="M-50 0 V-20 H50 V0Z" fill="{tom(ACO, .75)}"/><ellipse cx="0" cy="-20" rx="50" ry="29" fill="{ACO}"/><ellipse cx="0" cy="-22" rx="42" ry="24" fill="{AMAR}"/>'
    s += "".join(f'<path d="M0 -22 L{42 * math.cos(t):.0f} {-22 + 24 * math.sin(t):.0f} A42 24 0 0 1 {42 * math.cos(t + .3):.0f} {-22 + 24 * math.sin(t + .3):.0f}Z" fill="{CARV}"/>' for t in [i * math.pi / 4 for i in range(8)])
    s += '<ellipse cx="0" cy="-22" rx="27" ry="15" fill="#c9d2d2"/>' + engradado(-10, -10, 24, 20)
    s2 = "".join(esteira(34, y, 14, 60, 20) + engradado(68, y + 3, 23, 13, c) for y, c in ((-52, VERM), (-10, PETR), (32, VERDEM)))
    return met(k, s + s2)

def m08(k):  # Release: a comporta com duas portas (azul e verde) e a alavanca que divide a passagem
    s = caixa(-60, -40, 0, 120, 22, 84, "#7a4a30", rebites=True)
    for x, c, z in ((-50, PETR, 0), (8, VERDEM, 30)):
        s += poli([(x, -18, 0), (x + 42, -18, 0), (x + 42, -18, 66), (x, -18, 66)], "#170b07") + poli([(x, -17.5, z), (x + 42, -17.5, z), (x + 42, -17.5, 66), (x, -17.5, 66)], c)
        for i in range(1, 6): s += linha([(x, -17, z + (66 - z) * i / 6), (x + 42, -17, z + (66 - z) * i / 6)], tom(c, .65), 1.8)
    s += trilho([(-29, -12, 0), (-29, 60, 0)], 12) + trilho([(29, -12, 0), (29, 60, 0)], 12) + vagao(20, 14, 18) + caixa(-64, -44, 84, 128, 30, 9, AMAR, (.1, .9))
    a, b = P(0, -16, 96), P(14, -16, 124)
    s += caixa(-8, -26, 93, 16, 14, 8, ACO) + f'<path d="M{a[0]:.0f} {a[1]:.0f} L{b[0]:.0f} {b[1]:.0f}" stroke="#d8dedd" stroke-width="5" stroke-linecap="round"/><circle cx="{b[0]:.0f}" cy="{b[1]:.0f}" r="7" fill="{VERM}"/>'
    return met(k, s)

def m09(k):  # Deploy: a estante de cápsulas iguais; uma está apagada e o braço traz a que falta
    s = caixa(-56, -26, 0, 112, 26, 8, ACO)
    luz = ""
    for l in range(3):
        for c in range(4):
            x, z = -52 + c * 26, 10 + l * 28
            off = (l, c) == (1, 2)
            s += poli([(x, 0, z), (x + 23, 0, z), (x + 23, 0, z + 24), (x, 0, z + 24)], "#1a0d08")
            q = P(x + 11.5, 0, z + 12); cor = "#4a4038" if off else VERDE
            luz += f'<ellipse cx="{q[0]:.1f}" cy="{q[1]:.1f}" rx="8" ry="9.6" fill="{tom(cor, .55)}"/><ellipse cx="{q[0] - 1:.1f}" cy="{q[1] - 1.4:.1f}" rx="6" ry="7" fill="{cor}"/>' + ("" if off else f'<circle cx="{q[0] - 3:.1f}" cy="{q[1] - 4:.1f}" r="1.8" fill="#fff"/>')
    m = caixa(-56, -26, 8, 112, 26, 88, PETR, rebites=True)
    base = caixa(30, 26, 0, 30, 30, 12, AMAR, (.1, .9)); a, b, c = P(45, 41, 12), P(45, 34, 62), P(18, 20, 56)
    braco = f'<path d="M{a[0]:.0f} {a[1]:.0f} L{b[0]:.0f} {b[1]:.0f} L{c[0]:.0f} {c[1]:.0f}" stroke="{tom(AMAR, .7)}" stroke-width="13" fill="none" stroke-linejoin="round"/><path d="M{a[0]:.0f} {a[1]:.0f} L{b[0]:.0f} {b[1]:.0f} L{c[0]:.0f} {c[1]:.0f}" stroke="{AMAR}" stroke-width="8" fill="none" stroke-linejoin="round"/>' + "".join(f'<circle cx="{p[0]:.0f}" cy="{p[1]:.0f}" r="6" fill="{ACO}"/>' for p in (a, b, c))
    pod = f'<ellipse cx="{c[0]:.0f}" cy="{c[1] + 13:.0f}" rx="8" ry="9.6" fill="{tom(VERDE, .55)}"/><ellipse cx="{c[0] - 1:.0f}" cy="{c[1] + 11.6:.0f}" rx="6" ry="7" fill="{VERDE}"/>'
    return met(k, m + s) + luz + met(k, base + braco) + pod

def m10(k):  # Infrastructure: a planta azul no chão e as paredes que sobem a partir dela
    pl = poli([(-72, -46, 1), (72, -46, 1), (72, 52, 1), (-72, 52, 1)], "#1f4f66")
    for i in range(1, 9): pl += linha([(-72 + i * 16, -46, 1.5), (-72 + i * 16, 52, 1.5)], "#5f9bb0", .9)
    for i in range(1, 6): pl += linha([(-72, -46 + i * 16.4, 1.5), (72, -46 + i * 16.4, 1.5)], "#5f9bb0", .9)
    for x, y, w, d in ((-60, -36, 50, 34), (6, -36, 52, 34), (-60, 14, 50, 28), (6, 14, 52, 28)):
        pl += linha([(x, y, 2), (x + w, y, 2), (x + w, y + d, 2), (x, y + d, 2), (x, y, 2)], "#eaf6f4", 2.2)
    s = pl + caixa(-60, -36, 2, 50, 34, 40, "#b86a3a", rebites=True) + caixa(-52, -28, 42, 34, 18, 8, ACO)
    s += caixa(6, -36, 2, 52, 34, 22, PETR, rebites=True)
    for x, y in ((6, -2), (52, -2), (52, -36)): s += caixa(x, y, 2, 5, 5, 56, AMAR)
    s += caixa(2, -8, 56, 60, 8, 5, AMAR, (0, 1)) + caixa(-60, 14, 2, 50, 28, 9, "#b86a3a")
    q = P(24, 24, 3); s += f'<g transform="translate({q[0]:.0f} {q[1]:.0f})"><path d="M-20 4 L10 -12 L15 -9 L-15 7Z" fill="{AMAR}"/><path d="M-15 7 L15 -9 V-6 L-15 10Z" fill="{tom(AMAR, .6)}"/></g>'
    return met(k, s)

def m12(k):  # Recover: o sino de alarme e o trilho de volta com o freio
    s = caixa(-68, -54, 0, 32, 32, 9, ACO, rebites=True) + caixa(-58, -44, 9, 12, 12, 87, AMAR, (0, 1)) + caixa(-58, -44, 96, 58, 12, 9, AMAR)
    q = P(-14, -38, 94)
    sino = f'<g transform="translate({q[0]:.0f} {q[1]:.0f})"><g class="tm-sino"><path d="M0 0 V10" stroke="#1d0f09" stroke-width="3"/><path d="M-22 44 C-15 36 -17 10 0 10 C17 10 15 36 22 44Z" fill="{VERM}"/><path d="M-9 34 C-9 22 -7 16 -2 13" stroke="#ffb49c" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="45" rx="22" ry="5.4" fill="{tom(VERM, .6)}"/><circle cx="0" cy="50" r="5" fill="#1d0f09"/></g></g>'
    t = trilho([(-72, 24, 0), (78, 24, 0)], 13) + caixa(-74, 12, 0, 8, 24, 22, VERM) + vagao(-18, 13, 24)
    a, b = P(44, 34, 3), P(4, 34, 3)
    seta = "".join(linha([(66 - i * 17, 48, 2), (58 - i * 17, 54, 2), (66 - i * 17, 60, 2)], VERDE, 4) for i in range(4))
    return met(k, s) + sino + met(k, t) + seta

def m13(k):  # Shield: a porta-cofre com volante e a mesa do lacre
    s = caixa(-62, -40, 0, 84, 30, 98, "#4a5a60", rebites=True)
    q = P(-20, -10, 50); m = "matrix(.866 .5 0 1 %.0f %.0f)" % q
    s += f'<g transform="{m}"><circle r="37" fill="#26343a"/><circle r="32" fill="#8d9a9c"/><circle r="26" fill="#6b7a7e"/>' + "".join(f'<circle cx="{29 * math.cos(t):.1f}" cy="{29 * math.sin(t):.1f}" r="2.4" fill="#26343a"/>' for t in [i * math.pi / 6 for i in range(12)])
    s += "".join(f'<path d="M0 0 L{19 * math.cos(t):.1f} {19 * math.sin(t):.1f}" stroke="{AMAR}" stroke-width="5" stroke-linecap="round"/>' for t in [i * math.pi / 3 for i in range(6)]) + f'<circle r="19" fill="none" stroke="{AMAR}" stroke-width="4.4"/><circle r="6" fill="{VERM}"/></g>'
    s += caixa(26, 2, 0, 46, 40, 24, "#7a5a3a", rebites=True) + engradado(34, 8, 24, 22)
    c = P(45, 19, 42)
    selo = f'<ellipse cx="{c[0]:.0f}" cy="{c[1]:.0f}" rx="9" ry="5.6" fill="{VERM}"/><ellipse cx="{c[0]:.0f}" cy="{c[1] - .8:.0f}" rx="5.4" ry="3.2" fill="none" stroke="#ffc2ae" stroke-width="1.3"/>'
    return met(k, s) + selo

def m14(k):  # Factory: a linha inteira em miniatura
    s = esteira(-100, -10, 12, 200, 24)
    s += engradado(-94, -7, 21, 15) + caixa(-66, -18, 0, 8, 8, 50, AMAR) + caixa(-66, 16, 0, 8, 8, 50, AMAR) + caixa(-70, -20, 50, 34, 48, 12, AMAR, (.1, .9))
    s += engradado(-28, -7, 21, 15) + caixa(-2, -22, 0, 22, 9, 46, PETR) + caixa(-2, 16, 0, 22, 9, 46, PETR, rebites=True) + caixa(-2, -22, 46, 22, 47, 10, PETR)
    s += engradado(34, -7, 21, 15) + caixa(60, -20, 0, 30, 9, 40, VERM) + caixa(60, 18, 0, 30, 9, 40, VERM, rebites=True) + caixa(60, -20, 40, 30, 47, 12, VERM) + caixa(68, -8, 52, 15, 15, 34, ACO)
    q = P(75, 0, 100)
    f = "".join(f'<circle cx="{q[0] + dx}" cy="{q[1] + dy}" r="{r}" fill="#fff3d6" opacity="{o}"/>' for dx, dy, r, o in ((0, 0, 8, .5), (9, -12, 10, .35), (3, -27, 12, .22)))
    return met(k, s) + f

def _esc(f, e, dy=0): return lambda k: f'<g transform="translate(0 {dy}) scale({e})">{f(k)}</g>'
MAQUINAS = {"01": m01, "02": m02, "03": m03, "04": _esc(prensa, 1.05), "05": raioX, "06": m06, "07": patio, "08": m08, "09": m09, "10": m10,
            "11": _esc(painel, 1.1), "12": m12, "13": m13, "14": m14}
