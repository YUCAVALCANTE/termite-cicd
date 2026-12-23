from maq import *
import math

def antena(x, y, ang, n, r0, curva, cor, cls=""):
    """Antena moniliforme (contas), como a dos cupins."""
    s = ""; a = math.radians(ang)
    for i in range(n):
        r = r0 * (1 - i * .028)
        s += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r:.1f}" ry="{r * .84:.1f}" transform="rotate({math.degrees(a):.0f} {x:.1f} {y:.1f})" fill="{cor}"/>'
        x += math.cos(a) * r * 1.72; y += math.sin(a) * r * 1.72; a += math.radians(curva)
    return f'<g class="{cls}">{s}</g>'

def perna(pts, cor, w):
    (a, b), (c, d), (e, f), (g, h) = pts
    return (f'<path d="M{a} {b} L{c} {d}" stroke="{cor}" stroke-width="{w}" stroke-linecap="round"/><path d="M{c} {d} L{e} {f}" stroke="{cor}" stroke-width="{w * .72:.1f}" stroke-linecap="round"/>'
            f'<path d="M{e} {f} L{g} {h}" stroke="{cor}" stroke-width="{w * .5:.1f}" stroke-linecap="round"/>')

def abdome(cor, faixa, tripa=True):
    s = f'<path d="M28 -84 C44 -112 86 -124 124 -112 C158 -100 176 -72 166 -48 C156 -26 116 -18 80 -24 C48 -30 24 -54 28 -84Z" fill="{cor}"/>'
    if tripa: s += '<path d="M66 -92 C92 -106 134 -100 150 -76 C158 -58 138 -40 108 -40 C80 -40 58 -58 58 -74 C58 -82 60 -88 66 -92Z" fill="#6b4630" opacity=".62"/><path d="M80 -82 C100 -92 128 -88 138 -72 C134 -58 104 -52 84 -60Z" fill="#3d2418" opacity=".55"/>'
    return s

ABD = "M28 -84 C44 -112 86 -124 124 -112 C158 -100 176 -72 166 -48 C156 -26 116 -18 80 -24 C48 -30 24 -54 28 -84Z"
def aneis(cor, k):
    s = f'<clipPath id="{k}-abd"><path d="{ABD}"/></clipPath><g clip-path="url(#{k}-abd)"><g filter="url(#{k}-sombra)"><path d="M62 -86 C88 -104 134 -98 150 -74 C152 -54 128 -38 98 -40 C70 -44 52 -66 62 -86Z" fill="#4a2a1a" opacity=".62"/></g>'
    for i, (x, t, b) in enumerate([(48, -105, -37), (68, -115, -27), (89, -119, -22), (110, -117, -20), (131, -109, -23), (149, -97, -31)]):
        s += f'<path d="M{x} {t} C{x + 15} {t + 24} {x + 15} {b - 24} {x - 1} {b}" stroke="{cor}" stroke-width="2.6" fill="none" opacity=".75"/><path d="M{x + 3} {t + 2} C{x + 18} {t + 26} {x + 18} {b - 24} {x + 2} {b}" stroke="#fff6e4" stroke-width="1.4" fill="none" opacity=".6"/>'
    return s + '</g>'

ASA = "M0 0 C34 -34 104 -62 176 -58 C214 -56 236 -40 232 -24 C226 -6 176 4 118 6 C64 8 18 10 0 0Z"
def asa(k, id_, cor):
    """Asa membranosa do cupim alado: quatro iguais, mais compridas que o corpo, com a nervura grossa na borda da frente."""
    v = "".join(f'<path d="M{18 + i * 26} {-12 - i * 4.6:.0f} C{60 + i * 24} {-10 - i * 4} {90 + i * 20} {2 - i * 5} {104 + i * 20} {8 - i * 5}" stroke="#8a5a2c" stroke-width="1.6" fill="none" opacity=".6"/>' for i in range(6))
    return (f'<clipPath id="{k}-{id_}"><path d="{ASA}"/></clipPath><path d="{ASA}" fill="{cor}" opacity=".78"/><g clip-path="url(#{k}-{id_})">{v}<path d="M10 -14 C60 -52 130 -56 214 -46" stroke="#fffdf2" stroke-width="7" fill="none" opacity=".5"/></g>'
            f'<path d="{ASA}" fill="none" stroke="#9a6430" stroke-width="1.5" opacity=".75"/><path d="M0 0 C34 -34 104 -62 176 -58 C200 -57 220 -50 229 -39 C220 -47 200 -53 176 -54 C104 -58 36 -31 0 2Z" fill="#9a6430" stroke="#9a6430" stroke-width="1.2" stroke-linejoin="round"/><path d="M6 -4 C60 -38 130 -44 226 -32" stroke="#9a6430" stroke-width="2.2" fill="none"/>')

def olho(x, y, r):
    """Olho composto escuro com anel claro e reflexo."""
    return (f'<g class="m-olho"><ellipse cx="{x}" cy="{y}" rx="{r * 1.2:.1f}" ry="{r * 1.28:.1f}" fill="#f7dca6"/><ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r * 1.08:.1f}" fill="#1b0d08"/>'
            f'<path d="M{x - r * .62:.1f} {y + r * .5:.1f} A{r * .8:.1f} {r * .86:.1f} 0 0 0 {x + r * .7:.1f} {y + r * .36:.1f}" stroke="#9a5a2c" stroke-width="{r * .2:.1f}" fill="none" stroke-linecap="round"/>'
            f'<g class="m-pupila"><ellipse cx="{x - r * .34:.1f}" cy="{y - r * .4:.1f}" rx="{r * .32:.1f}" ry="{r * .36:.1f}" fill="#fff"/><circle cx="{x + r * .36:.1f}" cy="{y + r * .1:.1f}" r="{r * .12:.1f}" fill="#fff" opacity=".8"/></g></g>')

# Três poses do Termite, para o acerto e o erro se distinguirem pela silhueta, mesmo parados e pequenos:
#   normal  anda com o caixote à frente
#   acerto  ergue o corpo e o caixote, asas abertas para cima, antenas para trás
#   erro    abaixa a cabeça e examina com a lanterna o caixote tombado, asas recolhidas sobre as costas
# corpo e cabeca = (giro, x, y) · asas = giro de cada uma, de trás para a frente · pernas = as três de trás e as duas da frente
POSES = {
    "normal": {"corpo": (0, 0, 0), "cabeca": (0, 0, 0), "asas": (-17, -9, 4, 14), "ant": (214, 7, 200, 8),
               "tras": [[(2, -56), (24, -78), (30, -36), (18, -2)], [(26, -52), (60, -66), (78, -30), (92, -2)]], "frente": [[(-4, -56), (-20, -76), (-34, -36), (-52, -2)], [(18, -54), (40, -74), (52, -34), (46, -2)]],
               "braco2": [(-28, -62), (-50, -52), (-78, -46), (-104, -44)], "braco": [(-26, -62), (-54, -72), (-86, -52), (-116, -40)]},
    "acerto": {"corpo": (17, 0, -30), "cabeca": (4, 0, 0), "asas": (-62, -47, -33, -20), "ant": (244, 6, 228, 6),
               "tras": [[(8, -82), (32, -92), (34, -44), (20, -2)], [(14, -76), (36, -54), (52, -30), (66, -2)]], "frente": [[(-2, -84), (-26, -88), (-34, -42), (-50, -2)], [(20, -76), (46, -86), (56, -40), (50, -2)]],
               "braco2": [(-30, -98), (-92, -80), (-160, -104), (-192, -156)], "braco": [(-24, -92), (-82, -66), (-138, -94), (-156, -164)]},
    "erro": {"corpo": (-5, 0, 2), "cabeca": (-12, 2, 5), "asas": (13, 17, 21, 25), "ant": (232, 5, 216, 5),
             "tras": [[(2, -56), (24, -78), (30, -36), (18, -2)], [(14, -56), (36, -46), (54, -28), (70, -2)]], "frente": [[(0, -62), (-8, -76), (-14, -36), (-24, -2)], [(24, -62), (42, -74), (54, -34), (48, -2)]],
             "braco2": [(-32, -54), (-60, -42), (-84, -24), (-104, -2)], "braco": [(-28, -54), (-52, -42), (-66, -22), (-80, -2)]},
}

def alado(k="al", carga=True, pose="normal"):
    """Cupim alado de Cornitermes cumulans (a aleluia da revoada), de perfil para a esquerda: corpo castanho-mel, olho composto escuro,
    antenas em contas, três pares de pernas e quatro asas iguais, mais compridas que o corpo. Capacete com lanterna."""
    C1, C2, PE = "#c97a34", "#a95d26", "#8f4e20"
    q = POSES[pose]; a1, a2, a3, a4 = q["asas"]
    s = defs(k) + '<g class="m-corpo">' + sombra(k, 30, 4, 150, 11)
    tras = cer(k, perna(q["tras"][0], PE, 9) + perna(q["tras"][1], PE, 9) + perna(q["braco2"], PE, 15 if pose == "acerto" else 9))
    if pose != "normal": s += tras
    if pose != "normal": s += '<g transform="translate({1} {2}) rotate({0} 20 -60)">'.format(*q["corpo"])
    s += f'<g transform="translate(4 -98) rotate({a1})">{asa(k, "a1", "#e9cf9c")}</g><g transform="translate(22 -96) rotate({a2})">{asa(k, "a2", "#e9cf9c")}</g>'
    if pose == "normal": s += tras
    s += '<g class="m-cauda">' + cer(k, abdome("#bd7030", "", False)) + aneis("#6d3614", k) + '</g>'
    s += cer(k, f'<path d="M-2 -100 C16 -110 42 -104 46 -84 C48 -62 34 -44 14 -46 C0 -50 -8 -84 -2 -100Z" fill="{C2}"/>')
    s += cer(k, f'<path d="M-22 -102 C-8 -112 14 -108 18 -88 C22 -66 10 -48 -8 -50 C-22 -54 -30 -86 -22 -102Z" fill="{C1}"/>')
    s += cer(k, f'<path d="M-42 -100 C-30 -112 -8 -108 -4 -90 C-2 -72 -12 -56 -28 -58 C-42 -62 -48 -86 -42 -100Z" fill="{C2}"/>')
    s += f'<g transform="translate(-4 -100) rotate({a3})">{asa(k, "a3", "#fbeac2")}</g><g transform="translate(16 -94) rotate({a4}) scale(.94)">{asa(k, "a4", "#fbeac2")}</g>'
    cab = cer(k, antena(-104, -96, q["ant"][0], 13, 6.2, q["ant"][1], "#a7662e", "tm-ant tm-ant2"))
    cab += cer(k, '<path d="M-112 -66 C-126 -66 -138 -58 -140 -48 C-130 -46 -122 -48 -116 -52 L-104 -58Z" fill="#7c3c16"/>')
    cab += '<path d="M-140 -48 C-134 -52 -128 -53 -122 -54 L-126 -48 L-130 -51 L-134 -46Z" fill="#2b1409"/>'
    cab += cer(k, f'<path d="M-36 -92 C-34 -120 -58 -134 -82 -130 C-108 -126 -122 -106 -120 -84 C-118 -62 -100 -50 -78 -50 C-54 -50 -38 -66 -36 -92Z" fill="#d58a40"/><path d="M-118 -80 C-124 -76 -124 -66 -114 -60 C-106 -56 -98 -58 -97 -64 C-100 -72 -108 -78 -118 -80Z" fill="#b46a2c"/>')
    cab += olho(-80, -82, 15)
    # capacete
    cab += met(k, f'<path d="M-122 -108 C-120 -148 -92 -162 -68 -158 C-42 -154 -28 -134 -28 -106 C-56 -114 -92 -116 -122 -108Z" fill="{AMAR}"/><path d="M-88 -160 C-80 -164 -66 -164 -58 -158 C-52 -146 -50 -130 -50 -111 L-66 -113 C-68 -132 -76 -150 -88 -160Z" fill="{tom(AMAR, .84)}"/><path d="M-132 -100 C-104 -114 -58 -116 -22 -102 C-20 -98 -22 -95 -26 -96 C-60 -108 -98 -106 -128 -94 C-134 -94 -135 -98 -132 -100Z" fill="{tom(AMAR, .7)}"/>')
    cab += '<path d="M-114 -122 C-110 -138 -100 -148 -90 -152" stroke="#fff3c4" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/>'
    cab += f'<circle cx="-118" cy="-124" r="26" fill="#ffe9a0" opacity=".5" filter="url(#{k}-brilho)" class="st-pisca"/>' + met(k, f'<circle cx="-112" cy="-124" r="13" fill="{ACO}"/>') + '<ellipse cx="-117" cy="-125" rx="9" ry="10" fill="#fff6cf"/><ellipse cx="-119" cy="-128" rx="3.4" ry="4" fill="#fff"/>'
    cab += cer(k, antena(-101, -90, q["ant"][2], 14, 6.8, q["ant"][3], "#d08a44", "tm-ant"))
    if pose != "normal": cab = '<g transform="translate({1} {2}) rotate({0} -30 -84)">'.format(*q["cabeca"]) + cab + '</g>'
    s += f'<g class="m-cabeca">{cab}</g>'
    if pose != "normal": s += '</g>'
    s += cer(k, perna(q["frente"][0], C2, 11) + perna(q["frente"][1], C2, 11))
    if carga:
        cx = {"normal": '<g transform="translate(-140 -8)">', "acerto": '<g transform="translate(-176 -164)">', "erro": '<g transform="translate(-204 -14) rotate(-30)">'}[pose] + met(k, engradado(-21, -21, 0, 42))
        if pose == "erro":   # o defeito que ele procura: a face da frente rachada, com um pedaço solto no chão
            z = [P(-6, 21, 34), P(-12, 21, 24), P(-1, 21, 17), P(-9, 21, 9), P(-4, 21, 0)]; w = [P(9, 21, 34), P(0, 21, 25), P(11, 21, 16), P(1, 21, 9), P(4, 21, 0)]
            cx += '<path d="M' + "L".join(f"{a:.1f} {b:.1f}" for a, b in z + w[::-1]) + 'Z" fill="#1d0b06"/><path d="M{:.1f} {:.1f}L{:.1f} {:.1f}L{:.1f} {:.1f}" stroke="#1d0b06" stroke-width="3.4" fill="none"/>'.format(*P(-12, 21, 24), *P(-17, 21, 20), *P(-21, 21, 24))
        cx += '</g>'
        luz = ""
        if pose == "erro":
            luz = sombra(k, -202, 5, 42, 7, .6) + f'<radialGradient id="{k}-luz" gradientUnits="userSpaceOnUse" cx="-126" cy="-84" r="132"><stop offset="0" stop-color="#fff0b8" stop-opacity=".75"/><stop offset=".55" stop-color="#ffe9a0" stop-opacity=".32"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>'
            luz += f'<path d="M-124 -92 L-262 -70 L-240 6 L-172 8 L-120 -78Z" fill="url(#{k}-luz)" filter="url(#{k}-sombra)"/>'
            cx += met(k, '<path d="M-166 5 l12 -15 l19 5 l-6 13Z" fill="#e0a052"/><path d="M-166 5 l25 3 l6 -13 l2 4 l-6 13 l-27 -3Z" fill="#7a4a1c"/>')
        s += f'<g class="m-braco">{luz}{cx}' + cer(k, perna(q["braco"], C2, 17 if pose == "acerto" else 11)) + '</g>'
    return s + '</g>'

def soldado(k="so"):
    """Soldado da mesma espécie: cabeça grande, castanho-avermelhada e dura, mandíbulas compridas em sabre e um tubo curto na testa."""
    R, CO = "#a8441c", "#e6c08a"
    s = defs(k) + '<g class="m-corpo">' + sombra(k, 14, 4, 150, 11)
    s += cer(k, perna([(14, -58), (34, -84), (44, -38), (34, -2)], "#a96f38", 9) + perna([(36, -54), (72, -70), (92, -32), (108, -2)], "#a96f38", 9) + perna([(-14, -60), (-30, -86), (-52, -40), (-76, -2)], "#a96f38", 9))
    s += '<g class="m-cauda" transform="translate(14 -4) scale(.9)">' + cer(k, abdome(CO, "", False)) + aneis("#a87440", k) + '</g>'
    s += cer(k, '<path d="M10 -102 C28 -112 52 -104 54 -84 C54 -62 40 -48 22 -50 C8 -54 2 -86 10 -102Z" fill="#cf9550"/>')
    s += cer(k, '<path d="M-12 -108 C6 -118 28 -110 30 -88 C32 -66 18 -50 0 -52 C-14 -58 -20 -92 -12 -108Z" fill="#c07c3a"/>')
    cab = cer(k, antena(-104, -98, 236, 12, 6.4, 6, "#a5622c", "tm-ant tm-ant2"))
    cab += cer(k, f'<path d="M-104 -70 C-132 -78 -166 -74 -190 -54 C-196 -48 -194 -42 -188 -44 C-168 -54 -142 -54 -108 -48Z" fill="#3a1a10"/>')
    cab += cer(k, f'<path d="M8 -90 C10 -122 -18 -142 -58 -140 C-92 -138 -116 -122 -122 -100 L-134 -108 C-139 -110 -141 -104 -137 -101 L-124 -88 C-124 -62 -104 -46 -66 -44 C-22 -42 6 -60 8 -90Z" fill="{R}"/>')
    cab += cer(k, f'<path d="M-104 -60 C-128 -62 -156 -54 -176 -34 C-182 -26 -178 -20 -172 -24 C-154 -38 -132 -42 -106 -38 C-98 -40 -96 -54 -104 -60Z" fill="#2a120b"/>')
    cab += '<path d="M-150 -46 l-3 8 M-136 -46 l-1 7" stroke="#6a3420" stroke-width="3" stroke-linecap="round"/><path d="M-60 -138 C-62 -118 -76 -100 -108 -90 M-60 -118 C-40 -108 -20 -100 4 -100" stroke="#6d2710" stroke-width="2.4" fill="none" opacity=".7"/>'
    # óculos de proteção: soldado de cupim não tem olhos, e a lente dá o olhar
    cab += '<path d="M-62 -98 C-36 -106 -12 -106 7 -98 L8 -84 C-12 -92 -36 -92 -62 -84Z" fill="#2b1a13"/>'
    cab += met(k, f'<ellipse cx="-74" cy="-92" rx="25" ry="23" fill="{AMAR}"/>') + '<ellipse cx="-75" cy="-92" rx="18.5" ry="17" fill="#fff3d6"/>' + olho(-79, -91, 10.5)
    cab += '<path d="M-68 -106 L-60 -98 M-62 -108 L-57 -103" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>'
    cab += cer(k, antena(-104, -76, 204, 13, 7, 7, "#d08a44", "tm-ant"))
    s += f'<g class="m-cabeca">{cab}</g>'
    # colete de sinalização no pronoto
    s += met(k, f'<path d="M-8 -112 C10 -120 28 -112 31 -92 L20 -58 C12 -50 0 -50 -6 -56 C-4 -76 -4 -96 -8 -112Z" fill="{AMAR}"/><path d="M4 -116 L15 -115 C19 -96 17 -74 9 -52 L-1 -53 C6 -74 8 -96 4 -116Z" fill="#fff3d6"/>')
    s += cer(k, perna([(-6, -58), (-22, -82), (-32, -38), (-46, -2)], "#c98c4c", 11) + perna([(6, -56), (20, -80), (24, -38), (12, -2)], "#c98c4c", 11) + perna([(30, -54), (56, -76), (70, -36), (72, -2)], "#c98c4c", 11))
    return s + '</g>'

def larva(k="la"):
    """Larva do vaga-lume tec-tec (Pyrearinus termitilluminans) na boca do túnel: corpo comprido e segmentado, castanho e lustroso,
    cabeça escura e achatada com mandíbulas, três pares de pernas curtas e o protórax aceso em verde."""
    s = defs(k) + '<g class="m-corpo">' + sombra(k, 20, 2, 130, 10)
    s += barro(k, '<path d="M-110 4 C-104 -40 -70 -66 -20 -72 C10 -110 80 -120 118 -80 C142 -52 146 -20 144 4Z" fill="#a84c26"/>')
    s += barro(k, '<ellipse cx="54" cy="-60" rx="52" ry="31" fill="#c4622f"/><ellipse cx="54" cy="-58" rx="45" ry="25" fill="#1d0e08"/>')
    # segmentos do corpo num arco: do túnel para cima e para a esquerda
    pts = [(56, -34), (58, -58), (56, -78), (49, -98), (38, -117), (23, -134), (5, -147), (-15, -155)]
    seg = ""
    for i, (x, y) in enumerate(pts):
        nx, ny = pts[i + 1] if i < len(pts) - 1 else (-38, -160)
        a = math.degrees(math.atan2(ny - y, nx - x)); r = 24 - i * .7
        seg += f'<g transform="translate({x} {y}) rotate({a:.0f})"><rect x="-15" y="{-r}" width="31" height="{2 * r}" rx="11" fill="{["#c27a3c", "#e0a35e"][i % 2]}"/></g>'
    s += '<g class="m-cabeca">' + cer(k, seg)
    for i, (x, y) in enumerate(pts[1:], 1):
        s += f'<path d="M{x - 6} {y + 20} l-3 5" stroke="#c98a50" stroke-width="1.4" stroke-linecap="round"/>'
    s += f'<radialGradient id="{k}-halo"><stop offset="0" stop-color="{VERDE}" stop-opacity=".62"/><stop offset=".45" stop-color="{VERDE}" stop-opacity=".3"/><stop offset="1" stop-color="{VERDE}" stop-opacity="0"/></radialGradient><ellipse cx="-42" cy="-158" rx="96" ry="66" fill="url(#{k}-halo)" class="st-pisca"/>'
    s += cer(k, perna([(-30, -146), (-36, -134), (-42, -128), (-46, -120)], "#7a3e1a", 7) + perna([(-10, -138), (-14, -126), (-20, -120), (-24, -112)], "#7a3e1a", 7) + perna([(-50, -148), (-56, -136), (-62, -132), (-66, -124)], "#7a3e1a", 7))
    s += cer(k, f'<g transform="translate(-42 -161) rotate(188)"><rect x="-20" y="-24" width="42" height="48" rx="15" fill="{VERDE}"/></g>') + '<ellipse cx="-44" cy="-172" rx="13" ry="7" fill="#f6ffd8" opacity=".9"/>'
    s += cer(k, '<path d="M-62 -182 C-78 -186 -96 -178 -102 -164 C-104 -152 -92 -142 -76 -142 C-66 -142 -58 -148 -58 -160Z" fill="#8a4a22"/>')
    s += cer(k, '<path d="M-98 -170 C-110 -172 -118 -164 -118 -156 C-112 -158 -106 -158 -100 -156Z M-98 -156 C-108 -154 -114 -148 -112 -140 C-106 -144 -100 -146 -94 -146Z" fill="#23100a"/>')
    s += '<path d="M-90 -176 q-8 -10 -18 -12 M-84 -179 q-4 -10 -12 -16" stroke="#8a4a20" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="-85" cy="-166" r="6.4" fill="#f6e2b8"/><circle cx="-86" cy="-166" r="4.4" fill="#120704"/><circle cx="-87.6" cy="-167.8" r="1.6" fill="#fff"/>'
    # o corpo escurece ao entrar no túnel, e a borda da frente do buraco passa por cima dele
    s += f'</g><linearGradient id="{k}-fundo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d0e08" stop-opacity="0"/><stop offset=".62" stop-color="#1d0e08" stop-opacity=".96"/></linearGradient><path d="M28 -66H86V-20H28Z" fill="url(#{k}-fundo)"/>'
    return s + barro(k, '<path d="M3 -58 C10 -26 98 -26 105 -58 C122 -46 118 -10 54 -6 C-10 -10 -14 -46 3 -58Z" fill="#b4532a"/>') + '</g>'

def picapau(k="pp"):
    """Pica-pau-do-campo (Colaptes campestris) de perfil para a esquerda, sobre o cupinzeiro: coroa e garganta pretas, face, pescoço e peito
    amarelo-ouro, bigode vermelho do macho, dorso e asas barrados de preto e creme, barriga clara escamada, bico comprido, cauda rígida."""
    s = defs(k) + '<g class="m-corpo">' + sombra(k, 0, 2, 100, 10)
    s += barro(k, '<path d="M-92 4 C-88 -30 -66 -52 -30 -58 C4 -64 46 -58 70 -38 C90 -24 102 -10 108 4Z" fill="#a84c26"/>')
    s += '<g class="m-cauda">' + cer(k, '<path d="M44 -112 C62 -90 84 -50 92 -14 C84 -14 76 -20 72 -28 C58 -54 40 -78 28 -96Z" fill="#241710"/>') + '<path d="M54 -78 l8 -5 M62 -62 l9 -5 M69 -46 l9 -5" stroke="#e6cfa0" stroke-width="2.6" stroke-linecap="round"/></g>'
    s += cer(k, '<path d="M-10 -86 L-16 -60 M12 -84 L10 -60" stroke="#8d8478" stroke-width="7" stroke-linecap="round"/><path d="M-34 -56 C-26 -62 -18 -62 -12 -57 M-24 -50 L-14 -58 M-4 -57 C2 -62 10 -62 18 -57" stroke="#8d8478" stroke-width="5.5" fill="none" stroke-linecap="round"/>')
    s += cer(k, '<path d="M-44 -196 C-58 -172 -56 -124 -34 -96 C-14 -74 26 -78 44 -100 C56 -122 44 -164 14 -196 C-4 -212 -32 -212 -44 -196Z" fill="#efe0bf"/>')
    s += "".join(f'<path d="M{x} {y} q5 6 10 0" stroke="#3a2618" stroke-width="2.2" fill="none" stroke-linecap="round"/>' for x, y in [(-44, -138), (-32, -128), (-42, -120), (-26, -114), (-34, -106), (-16, -104), (-20, -92), (-4, -96), (-6, -84), (8, -88)])
    # pescoço e peito dourados
    s += cer(k, '<path d="M-50 -226 C-30 -240 4 -232 14 -206 C20 -188 12 -172 -2 -160 C-18 -148 -44 -146 -53 -156 C-60 -176 -60 -206 -50 -226Z" fill="#eab22c"/>')
    # asa barrada
    s += '<g class="m-braco">' + cer(k, '<path d="M-6 -178 C14 -186 40 -164 54 -132 C64 -108 68 -84 64 -70 C48 -74 22 -94 8 -118 C-6 -140 -14 -166 -6 -178Z" fill="#33221a"/>')
    s += f'<clipPath id="{k}-asa"><path d="M-6 -178 C14 -186 40 -164 54 -132 C64 -108 68 -84 64 -70 C48 -74 22 -94 8 -118 C-6 -140 -14 -166 -6 -178Z"/></clipPath><g clip-path="url(#{k}-asa)">' + "".join(f'<path d="M{-24 + i * 6} {-160 + i * 11} q12 5 22 -2 t24 -6 t26 -4" stroke="#ecd9ad" stroke-width="3.6" fill="none"/>' for i in range(9)) + '</g></g>'
    cab = cer(k, '<path d="M-74 -240 C-96 -238 -122 -230 -142 -220 C-122 -218 -98 -218 -72 -222Z" fill="#3a332e"/>')
    cab += cer(k, '<path d="M-78 -232 C-76 -256 -54 -268 -30 -264 C-6 -260 8 -240 6 -220 C2 -202 -20 -192 -44 -196 C-66 -200 -78 -214 -78 -232Z" fill="#f0bd38"/>')
    cab += cer(k, '<path d="M-78 -238 C-74 -258 -54 -270 -30 -266 C-8 -262 6 -248 10 -226 C2 -236 -10 -244 -26 -246 C-44 -248 -62 -244 -78 -238Z" fill="#1c1310"/>')
    cab += cer(k, '<path d="M-74 -222 C-66 -212 -54 -202 -38 -194 C-38 -184 -44 -176 -52 -174 C-64 -184 -74 -204 -74 -222Z" fill="#1c1310"/>')
    cab += '<path d="M-74 -223 C-68 -210 -56 -198 -42 -192 C-38 -194 -37 -198 -40 -201 C-54 -206 -64 -214 -70 -224Z" fill="#c8321e"/>'
    cab += '<circle cx="-50" cy="-231" r="8" fill="#fbf0d4"/><circle cx="-51" cy="-231" r="5.4" fill="#160c08"/><circle cx="-53" cy="-233" r="1.8" fill="#fff"/><path d="M-140 -220 C-118 -224 -96 -227 -76 -229" stroke="#80766c" stroke-width="1.8" fill="none"/>'
    return s + f'<g class="m-cabeca tm-bica">{cab}</g></g>'
