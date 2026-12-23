"""Arte do Termite.cicd: diorama industrial isométrico. Três materiais de maquete:
barro cozido (casca e paredes do cupinzeiro), cerâmica esmaltada (os bichos) e metal pintado com tinta gasta (as máquinas)."""
import random
CARV, TERRA, CREME, AMAR, VERDE, ACO = "#2b1a13", "#b4532a", "#f3dfbd", "#efb02e", "#b9f25a", "#5b6b70"

def defs(k):
    return f'''<defs>
<filter id="{k}-barro" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="7" result="n"/>
 <feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" result="d"/>
 <feTurbulence type="fractalNoise" baseFrequency=".09 .13" numOctaves="4" seed="3" result="g"/>
 <feDiffuseLighting in="g" surfaceScale="3.2" diffuseConstant="1.15" lighting-color="#ffe9cf" result="l"><feDistantLight azimuth="225" elevation="52"/></feDiffuseLighting>
 <feComposite in="d" in2="l" operator="arithmetic" k1="1" k2=".12" k3="0" k4="0" result="t"/>
 <feComposite in="t" in2="d" operator="in"/></filter>
<filter id="{k}-cer" x="-12%" y="-12%" width="124%" height="124%" color-interpolation-filters="sRGB">
 <feGaussianBlur in="SourceAlpha" stdDeviation="5" result="b"/>
 <feDiffuseLighting in="b" surfaceScale="6" diffuseConstant="1.05" lighting-color="#fff4e2" result="df"><feDistantLight azimuth="235" elevation="50"/></feDiffuseLighting>
 <feSpecularLighting in="b" surfaceScale="6" specularConstant=".8" specularExponent="30" lighting-color="#fff" result="sp"><feDistantLight azimuth="235" elevation="48"/></feSpecularLighting>
 <feComposite in="SourceGraphic" in2="df" operator="arithmetic" k1=".95" k2=".22" k3="0" k4="0" result="c"/>
 <feComposite in="c" in2="SourceAlpha" operator="in" result="c2"/><feComposite in="sp" in2="SourceAlpha" operator="in" result="s2"/>
 <feMerge><feMergeNode in="c2"/><feMergeNode in="s2"/></feMerge></filter>
<filter id="{k}-met" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".28" numOctaves="3" seed="12" result="n"/>
 <feColorMatrix in="n" type="matrix" values="0 0 0 0 .2  0 0 0 0 .13  0 0 0 0 .1  0 0 0 -17 4.55" result="m"/>
 <feComposite in="m" in2="SourceAlpha" operator="in" result="ch"/>
 <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="ch"/></feMerge></filter>
<filter id="{k}-brilho" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="9"/></filter>
<filter id="{k}-sombra" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
</defs>'''

barro = lambda k, s: f'<g filter="url(#{k}-barro)">{s}</g>'
cer = lambda k, s: f'<g filter="url(#{k}-cer)">{s}</g>'
met = lambda k, s: f'<g filter="url(#{k}-met)">{s}</g>'
sombra = lambda k, x, y, rx, ry, o=.45: f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#120803" opacity="{o}" filter="url(#{k}-sombra)"/>'

def tom(c, f):
    r, g, b = (int(c[i:i + 2], 16) for i in (1, 3, 5))
    m = (lambda v: v * f) if f <= 1 else (lambda v: v + (255 - v) * (f - 1))
    return "#" + "".join(f"{max(0, min(255, round(m(v)))):02x}" for v in (r, g, b))

def P(x, y, z=0):
    """Ponto isométrico → tela (x para a direita-baixo, y para a esquerda-baixo, z para cima)."""
    return (x - y) * .866, (x + y) * .5 - z

def poli(pts, cor, extra=""):
    return '<path d="M' + " L".join(f"{a:.1f} {b:.1f}" for a, b in (P(*p) for p in pts)) + f'Z" fill="{cor}" {extra}/>'

def caixa(x, y, z, w, d, h, c, faixa=None, rebites=False):
    """Bloco isométrico de metal pintado: topo claro, face esquerda média, face direita escura, quina iluminada."""
    s = poli([(x, y, z + h), (x + w, y, z + h), (x + w, y + d, z + h), (x, y + d, z + h)], tom(c, 1.22))
    s += poli([(x, y + d, z + h), (x + w, y + d, z + h), (x + w, y + d, z), (x, y + d, z)], c)
    s += poli([(x + w, y, z + h), (x + w, y + d, z + h), (x + w, y + d, z), (x + w, y, z)], tom(c, .66))
    if faixa:   # faixa zebrada de sinalização na face esquerda
        z0, z1 = z + h * faixa[0], z + h * faixa[1]; n = max(2, int(w / 9)); p = w / n
        for i in range(n):
            s += poli([(x + i * p, y + d, z0), (x + i * p + p / 2, y + d, z0), (x + (i + 1) * p, y + d, z1), (x + i * p + p / 2, y + d, z1)], CARV)
    a, b, e = P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y, z + h)
    s += f'<path d="M{a[0]:.1f} {a[1]:.1f} L{b[0]:.1f} {b[1]:.1f} L{e[0]:.1f} {e[1]:.1f}" fill="none" stroke="{tom(c, 1.6)}" stroke-width="1.3" stroke-linejoin="round"/>'
    if rebites:
        for i, j in ((.12, .15), (.88, .15), (.12, .85), (.88, .85)):
            q = P(x + w * i, y + d, z + h * j); s += f'<circle cx="{q[0]:.1f}" cy="{q[1]:.1f}" r="1.7" fill="{tom(c, 1.5)}" stroke="{tom(c, .5)}" stroke-width=".7"/>'
    return s

def engradado(x, y, z, t, c="#d08a3e"):
    """A peça que anda na esteira: caixote com cinta e etiqueta."""
    s = caixa(x, y, z, t, t, t * .8, c)
    s += poli([(x, y + t, z + t * .52), (x + t, y + t, z + t * .52), (x + t, y + t, z + t * .3), (x, y + t, z + t * .3)], tom(c, .7))
    s += poli([(x + t, y, z + t * .52), (x + t, y + t, z + t * .52), (x + t, y + t, z + t * .3), (x + t, y, z + t * .3)], tom(c, .48))
    return s + poli([(x + t * .28, y + t * .25, z + t * .8), (x + t * .72, y + t * .25, z + t * .8), (x + t * .72, y + t * .7, z + t * .8), (x + t * .28, y + t * .7, z + t * .8)], CREME)

def esteira(x, y, z, comp, larg=26, c=ACO, pes=True):
    s = ""
    if pes:
        for px in (x + 6, x + comp - 12): s += caixa(px, y + larg - 6, 0, 6, 6, z, tom(c, .7))
    s += caixa(x, y, z, comp, larg, 8, c)
    s += poli([(x + 3, y + 4, z + 8.5), (x + comp - 3, y + 4, z + 8.5), (x + comp - 3, y + larg - 4, z + 8.5), (x + 3, y + larg - 4, z + 8.5)], "#33261f")
    for i in range(int(comp / 11)):
        a, b = P(x + 8 + i * 11, y + 4, z + 8.6), P(x + 8 + i * 11, y + larg - 4, z + 8.6)
        s += f'<path d="M{a[0]:.1f} {a[1]:.1f} L{b[0]:.1f} {b[1]:.1f}" stroke="#6a564a" stroke-width="1.4"/>'
    return s
