#!/usr/bin/env python3
"""Grava no index.html o texto que existe antes do JavaScript (busca e leitura sem script) e os dados estruturados Course.

O jogo troca esse bloco quando carrega. Tudo sai de conteudo/mundos.json e das missões, para não ficar diferente do jogo.
    python3 ferramentas/gerar_pagina.py            # grava
    python3 ferramentas/gerar_pagina.py --conferir # falha se estiver desatualizado (CI)
"""
import html
import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
URL = "https://yucavalcante.com/termite-cicd/"
TITULO = "Curso de DevOps e CI/CD grátis, jogando · Termite.cicd"
DESC = "Aprenda DevOps e CI/CD do zero, de graça e jogando: monte esteiras, publique contêineres, use GitOps e Terraform e recupere falhas."
HORAS = 10  # a mesma carga do certificado (docs/certificados.md do hub)
e = lambda s: html.escape(str(s), quote=False)
plano = lambda s: s.replace("**", "").replace("`", "")


def montar():
    J = json.loads((RAIZ / "conteudo/mundos.json").read_text(encoding="utf-8"))
    ler = lambda i: json.loads((RAIZ / f"conteudo/missoes/{i}.json").read_text(encoding="utf-8"))
    proj = json.loads((RAIZ / "conteudo/projeto.json").read_text(encoding="utf-8"))
    itens, secoes = [], []
    for m in J["mundos"]:
        ms = [ler(i) for i in m["missoes"]]
        aulas = ", ".join(f'<a href="aulas/{d["seo"]["slug"]}/">{e(d["titulo"]["pt"])}</a>' for d in ms) or e(proj["titulo"]["pt"])
        itens.append(f'      <li><b lang="en">{e(m["nome"])}</b>: {e(m["tema"]["pt"])}. {aulas}.</li>')
        secoes.append({"@type": "Syllabus", "name": f'Mundo {int(m["numero"])}: {m["nome"]}', "description": m["tema"]["pt"]})
    curso = {"@context": "https://schema.org", "@type": "Course", "name": "Curso de DevOps e CI/CD grátis · Termite.cicd", "description": DESC, "url": URL,
             "inLanguage": ["pt-BR", "en"], "isAccessibleForFree": True, "educationalLevel": "Iniciante",
             "teaches": ["DevOps", "CI/CD", "GitHub Actions", "GitLab CI", "Jenkins", "Docker", "Kubernetes", "GitOps", "Terraform", "Observabilidade", "SRE", "DevSecOps"],
             "image": URL + "img/capa.png", "provider": {"@type": "Organization", "name": "Code Fauna", "url": "https://yucavalcante.com/code-fauna/"},
             "author": {"@type": "Person", "name": "Yury Cavalcante", "url": "https://yucavalcante.com/"},
             "offers": {"@type": "Offer", "price": 0, "priceCurrency": "BRL", "category": "Free"},
             "hasCourseInstance": {"@type": "CourseInstance", "courseMode": "Online", "courseWorkload": f"PT{HORAS}H"}, "syllabusSections": secoes}
    corpo = f'''<main id="app" tabindex="-1">
  <div class="envelope carregando">
    <h1>Curso de DevOps e CI/CD grátis, jogando</h1>
    <p>No Termite.cicd você monta a fábrica de software de um cupinzeiro: planeja entregas pequenas, constrói e testa a versão, publica aos poucos, observa o serviço e volta atrás quando algo falha. Começa do zero, funciona no navegador, em português e inglês, e termina com um projeto final e certificado gratuito.</p>
    <noscript><p>O jogo precisa de JavaScript ligado, mas as aulas abaixo podem ser lidas sem ele. / The game needs JavaScript; the lessons below can be read without it.</p></noscript>
    <h2>Os 14 mundos</h2>
    <ol>
{chr(10).join(itens)}
    </ol>
    <p>Para quem é: iniciantes em DevOps, pessoas que programam e querem publicar com segurança, e quem estuda para trabalhar com infraestrutura. <a href="ementa/">Ver a ementa completa</a>.</p>
  </div>
</main>'''
    p = (RAIZ / "index.html").read_text(encoding="utf-8")
    p = re.sub(r"<title>.*?</title>", f"<title>{e(TITULO)}</title>", p)
    p = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + DESC, p)
    p = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + TITULO, p)
    p = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + DESC, p)
    p = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda _: '<script type="application/ld+json">' + json.dumps(curso, ensure_ascii=False).replace("</", "<\\/") + "</script>", p, flags=re.S)
    return re.sub(r'<main id="app".*?</main>', lambda _: corpo, p, flags=re.S)


if __name__ == "__main__":
    assert len(DESC) <= 155, len(DESC)
    novo, arq = montar(), RAIZ / "index.html"
    if "--conferir" in sys.argv:
        if arq.read_text(encoding="utf-8") != novo:
            sys.exit("index.html desatualizado: rode python3 ferramentas/gerar_pagina.py")
        print("index.html em dia")
    else:
        arq.write_text(novo, encoding="utf-8")
        print("index.html gravado")
