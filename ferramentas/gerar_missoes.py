#!/usr/bin/env python3
"""Termite.cicd · gera o conteúdo do jogo: conteudo/mundos.json, conteudo/projeto.json e conteudo/missoes/<id>.json.

    python3 ferramentas/gerar_missoes.py            # grava os arquivos
    python3 ferramentas/gerar_missoes.py --conferir # só confere se estão em dia (usado no CI)

As missões moram em ferramentas/missoes_*.py. Formato de uma etapa (lido por js/jogo/motor.js):
    quem       termite | muralha | lume | batuque
    pergunta   falas da personagem (podem ter **destaque** e `código`)
    dados      tabela mostrada junto (opcional)
    previsao   { pergunta, opcoes, certa, explica }: escolher e dizer a certeza ANTES de ver a bancada
    bancada    { tipo, ... } uma das bancadas de js/jogo/bancadas.js
    resposta   { tipo: 'meta' } | { tipo: 'escolha', opcoes } | { tipo: 'numero', valor, tol, erros }
    pistas     degraus; o último é sempre um exemplo resolvido
    regra      frase para o caderno da fábrica
As opções são embaralhadas aqui, sempre do mesmo jeito, para a certa não ficar no mesmo lugar.
Tudo é fictício: a colônia, o serviço Revoada, os registries .exemplo e as chaves DEMO.
"""
import importlib
import json
import random
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DEST = RAIZ / "conteudo"
sys.path.insert(0, str(RAIZ / "ferramentas"))

from textos import P  # noqa: E402

MODULOS = ["missoes_fundacao", "missoes_build_test", "missoes_integrate", "missoes_package", "missoes_release_deploy", "missoes_infra_observe", "missoes_recover_shield"]
MISSOES = []
for nome in MODULOS:
    if (RAIZ / "ferramentas" / f"{nome}.py").exists():
        MISSOES += importlib.import_module(nome).MISSOES
MISSOES.sort(key=lambda m: m["mundo"])
PROJETO = importlib.import_module("projeto_final").PROJETO if (RAIZ / "ferramentas" / "projeto_final.py").exists() else None

# Os 14 mundos do GDD, em quatro atos. (número, nome, quem recebe, tema, história)
MUNDOS = [
    ("01", "Culture", "batuque", P("Fluxo, espera e medidas de entrega", "Flow, waiting and delivery metrics"),
     P("Aqui se desenha o caminho de cada mudança. O mapa mostra trabalho; o Mestre Batuque quer saber da espera.", "This is where the path of every change is drawn. The map shows work; Master Batuque wants to know about the waiting.")),
    ("02", "Plan", "lume", P("Lotes pequenos, dependências e limite de trabalho", "Small batches, dependencies and work limits"),
     P("A balança range com uma entrega enorme. A Lume prometeu levar tudo de uma vez.", "The scale creaks under one enormous delivery. Lume promised to carry it all at once.")),
    ("03", "Code", "termite", P("Integração frequente, revisão e versões", "Frequent integration, review and versions"),
     P("Três túneis cavados em segredo precisam se encontrar no mesmo ponto. Quanto mais fundo, mais torto.", "Three tunnels dug in secret have to meet at the same spot. The deeper they go, the more crooked they get.")),
    ("04", "Build", "termite", P("Build reproduzível, cache e artefato", "Reproducible builds, cache and artifacts"),
     P("Duas prensas recebem a mesma argila e soltam tijolos diferentes. Alguma coisa entra sem ser anotada.", "Two presses receive the same clay and turn out different bricks. Something is getting in without being written down.")),
    ("05", "Test", "muralha", P("Ordem dos testes, critérios e testes instáveis", "Test order, quality gates and flaky tests"),
     P("O Muralha confere cada peça antes da porta. Ele sempre explica por que barrou.", "Muralha checks every part before the gate. He always explains why he stopped it.")),
    ("06", "Integrate", "termite", P("Jobs, dependências, gatilhos e paralelismo", "Jobs, dependencies, triggers and parallelism"),
     P("Os trilhos estão no chão e as peças, na caixa. Falta dizer quem espera por quem.", "The tracks are on the floor and the parts are in the box. All that is missing is who waits for whom.")),
    ("07", "Package", "lume", P("Imagens, camadas, tags e digests", "Images, layers, tags and digests"),
     P("O serviço viaja dentro de um caixote fechado. O de hoje pesa demais e leva coisa que não devia.", "The service travels inside a sealed crate. Today's weighs too much and carries things it should not.")),
    ("08", "Release", "muralha", P("Entrega, implantação e liberação gradual", "Delivery, deployment and gradual release"),
     P("A comporta abre aos poucos. Abrir de uma vez é fácil; fechar depois é que dói.", "The floodgate opens little by little. Opening it all at once is easy; closing it afterwards is what hurts.")),
    ("09", "Deploy", "termite", P("Kubernetes, probes e GitOps", "Kubernetes, probes and GitOps"),
     P("Um braço de guindaste olha a planta e arruma as cópias do serviço até ficarem iguais ao desenho.", "A crane arm looks at the plan and rearranges the copies of the service until they match the drawing.")),
    ("10", "Infrastructure", "batuque", P("Terraform: plano, estado e divergência", "Terraform: plan, state and drift"),
     P("A planta da próxima câmara chegou com um risco vermelho no meio. O Mestre Batuque pede para ler antes de cavar.", "The blueprint for the next chamber arrived with a red line across it. Master Batuque asks you to read before digging.")),
    ("11", "Observe", "lume", P("Métricas, logs, traces e alertas", "Metrics, logs, traces and alerts"),
     P("Todos os ponteiros estão no verde e os avisos chegam tarde. A luz da Lume pisca fora do ritmo.", "Every needle is in the green and the alerts arrive late. Lume's light is blinking out of rhythm.")),
    ("12", "Recover", "muralha", P("Incidentes, rollback e orçamento de erro", "Incidents, rollback and error budgets"),
     P("O tamanduá passou por aqui. Primeiro a colônia volta a funcionar; depois a gente conversa sobre o buraco.", "The anteater has been here. First the colony gets back on its feet; then we talk about the hole.")),
    ("13", "Shield", "muralha", P("Segredos, dependências, assinatura e proveniência", "Secrets, dependencies, signing and provenance"),
     P("Cada caixote chega com um lacre. O Muralha achou um que parece certo e não é.", "Every crate arrives with a seal. Muralha found one that looks right and is not.")),
    ("14", "Factory", "termite", P("Projeto final: a fábrica completa", "Final project: the complete factory"),
     P("As treze máquinas estão ligadas. Falta uma entrega de verdade, do pedido até os moradores, e a falha que ninguém anunciou.", "All thirteen machines are running. What is left is a real delivery, from request to residents, and the failure nobody announced.")),
]
ATOS = [
    {"no": P("Ato I", "Act I"), "nome": P("Fundação", "Foundation"), "sub": P("entender o trabalho", "understand the work"), "mundos": ["01", "02", "03"]},
    {"no": P("Ato II", "Act II"), "nome": P("Esteira", "Line"), "sub": P("construir e verificar", "build and check"), "mundos": ["04", "05", "06", "07"]},
    {"no": P("Ato III", "Act III"), "nome": P("Superfície", "Surface"), "sub": P("publicar e observar", "publish and observe"), "mundos": ["08", "09", "10", "11"]},
    {"no": P("Ato IV", "Act IV"), "nome": P("Resiliência", "Resilience"), "sub": P("recuperar, proteger e integrar", "recover, protect and integrate"), "mundos": ["12", "13", "14"]},
]

# Nada com cara de segredo real ou de endereço do banco de verdade pode entrar no conteúdo (pedido da coleção).
PROIBIDO = [r"sb_(secret|publishable)_[A-Za-z0-9_-]{6,}", r"[a-z0-9]{20}\.supabase\.co", r"eyJ[A-Za-z0-9_-]{10,}\.", r"gh[pousr]_[A-Za-z0-9]{20,}",
            r"AKIA[0-9A-Z]{16}", r"(?<![A-Za-z0-9_-])sk-[A-Za-z0-9_-]{20,}", r"yucavalcante\.com", "\u2014"]


def misturar(lista, chave):
    ordem = list(range(len(lista)))
    random.Random(chave).shuffle(ordem)
    return ordem


def lugares(chave):
    """Lugares da resposta certa (0, 1, 2) em blocos embaralhados: cada um aparece o mesmo número de vezes."""
    r = random.Random(chave)
    while True:
        bloco = [0, 1, 2]
        r.shuffle(bloco)
        yield from bloco


LUGAR = lugares("termite:etapas")


def por_no_lugar(l):
    """Troca a certa de lugar nas perguntas das etapas, para nenhuma letra ser a mais provável."""
    certa, alvo = next(i for i, o in enumerate(l) if o.get("ok")), next(LUGAR)
    if alvo < len(l):
        l[certa], l[alvo] = l[alvo], l[certa]


def embaralhar(m):
    """Embaralha as opções de cada pergunta com semente fixa (o mesmo arquivo sai sempre igual)."""
    def opcoes(l, k):
        l[:] = [l[i] for i in misturar(l, k)]
    c = m["licao"]["confira"]
    opcoes(c["opcoes"], m["id"] + ":confira")
    for i, et in enumerate(m["etapas"] + [m["transferencia"]] + m["revisao"]):
        r = et["resposta"]
        if r["tipo"] == "escolha":
            opcoes(r["opcoes"], f"{m['id']}:{i}")
            if i < len(m["etapas"]) + 1:
                por_no_lugar(r["opcoes"])
        p = et.get("previsao")
        if p:
            o = misturar(p["opcoes"], f"{m['id']}:{i}:p")
            p["opcoes"], p["certa"] = [p["opcoes"][j] for j in o], o.index(p["certa"])


def pares(v):
    """Todos os textos bilíngues dentro de um objeto."""
    if isinstance(v, dict):
        if "pt" in v and "en" in v:
            yield v
        else:
            for x in v.values():
                yield from pares(x)
    elif isinstance(v, list):
        for x in v:
            yield from pares(x)


def conferir_conteudo():
    ruins = []
    ids = [m["id"] for m in MISSOES]
    if len(ids) != len(set(ids)):
        ruins.append("ids de missão repetidos")
    slugs = [m["seo"]["slug"] for m in MISSOES]
    if len(slugs) != len(set(slugs)):
        ruins.append("slugs repetidos")
    for m in MISSOES + ([PROJETO] if PROJETO else []):
        txt = json.dumps(m, ensure_ascii=False)
        for p in PROIBIDO:
            if re.search(p, txt):
                ruins.append(f"{m['id']}: conteúdo com padrão proibido ({p})")
        for t in pares(m):
            if not t["pt"] or not t["en"]:
                ruins.append(f"{m['id']}: texto vazio ({t})")
            if t["pt"].count("**") % 2 or t["en"].count("**") % 2 or t["pt"].count("`") != t["en"].count("`"):
                ruins.append(f"{m['id']}: destaque ou código desigual ({t['pt'][:60]})")
    for m in MISSOES:
        if len(m["etapas"]) != 3 or not m["revisao"]:
            ruins.append(f"{m['id']}: precisa de 3 etapas e de pergunta de revisão")
        if len(m["seo"]["descricao"]) > 175:
            ruins.append(f"{m['id']}: descrição de busca longa ({len(m['seo']['descricao'])})")
        escolhas = [m["licao"]["confira"]] + [et["resposta"] for et in m["etapas"] + [m["transferencia"]] + m["revisao"]]
        for e in escolhas:
            if "opcoes" in e and sum(1 for o in e["opcoes"] if o.get("ok")) != 1:
                ruins.append(f"{m['id']}: escolha sem exatamente uma certa")
        for et in m["etapas"] + [m["transferencia"]]:
            if len(et.get("pistas", [])) < 2:
                ruins.append(f"{m['id']}: etapa com menos de 2 pistas")
            b = et.get("bancada")
            if et["resposta"]["tipo"] == "meta" and not b:
                ruins.append(f"{m['id']}: meta sem bancada")
            if b and b["tipo"] == "ordenar" and sorted(b["ordem"]) != sorted(i["id"] for i in b["itens"]):
                ruins.append(f"{m['id']}: ordenar com ordem incompleta")
            if b and b["tipo"] == "controles":
                problemas = {a["id"] for a in b["ataques"]}
                sol = [c for c in b["controles"] if c["id"] in b.get("solucao", [])]
                if not sol or {x for c in sol for x in c["bloqueia"]} != problemas or any(c["quebra"] for c in sol) or len(sol) > b.get("maximo", 99):
                    ruins.append(f"{m['id']}: controles sem solução válida")
    return ruins


def arquivos():
    ids = lambda no: [m["id"] for m in MISSOES if m["mundo"] == no]
    mundos = [{"numero": n, "nome": nome, "quem": q, "tema": tema, "historia": hist, "missoes": ids(n), **({"projeto": True} if n == "14" else {})} for n, nome, q, tema, hist in MUNDOS]
    out = {DEST / "mundos.json": {"versao": 1, "projeto": bool(PROJETO), "mundos": mundos, "atos": ATOS}}
    for m in MISSOES:
        out[DEST / "missoes" / f"{m['id']}.json"] = m
    if PROJETO:
        out[DEST / "projeto.json"] = PROJETO
    return {p: json.dumps(d, ensure_ascii=False, separators=(",", ":")) + "\n" for p, d in out.items()}


for _m in MISSOES:
    embaralhar(_m)
if PROJETO:
    for _q in PROJETO["perguntas"]:
        if _q["resposta"]["tipo"] == "escolha":
            _l = _q["resposta"]["opcoes"]
            _l[:] = [_l[i] for i in misturar(_l, "projeto:" + _q["id"])]


def main():
    conferir = "--conferir" in sys.argv
    ruins = conferir_conteudo()
    novos = arquivos()
    for p, txt in novos.items():
        if conferir:
            if not p.exists() or p.read_text(encoding="utf-8") != txt:
                ruins.append(str(p.relative_to(RAIZ)))
        else:
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(txt, encoding="utf-8")
    for p in (DEST / "missoes").glob("*.json"):
        if p not in novos:
            if conferir:
                ruins.append(f"{p.relative_to(RAIZ)} sobrou")
            else:
                p.unlink()
    esquema = RAIZ / "supabase" / "esquema.sql"
    minimo = len(MISSOES) + (1 if PROJETO else 0)
    if esquema.exists() and f"'missoes', 'concluida', {minimo})" not in esquema.read_text(encoding="utf-8"):
        ruins.append(f"supabase/esquema.sql (o mínimo do certificado deve ser {minimo})")
    if ruins:
        print("Conteúdo com problema ou desatualizado (rode python3 ferramentas/gerar_missoes.py):", *ruins, sep="\n  ")
        sys.exit(1)
    print("conteúdo do jogo em dia" if conferir else f"{len(MISSOES)} missões gravadas em conteudo/")


if __name__ == "__main__":
    main()
