"""Termite.cicd · ajudantes de texto bilíngue usados pelos geradores de conteúdo."""


def P(pt, en):
    return {"pt": pt, "en": en}


def op(pt, en, ok=False, fb_pt="", fb_en=""):
    o = {"texto": P(pt, en), "ok": ok}
    if fb_pt:
        o["fb"] = P(fb_pt, fb_en)
    return o


def termo(t_pt, t_en, d_pt, d_en, dia_pt="", dia_en="", fab_pt="", fab_en=""):
    tm = {"termo": P(t_pt, t_en), "def": P(d_pt, d_en)}
    if dia_pt:
        tm["dia"] = P(dia_pt, dia_en)
    if fab_pt:
        tm["fabrica"] = P(fab_pt, fab_en)
    return tm


def item(id_, pt, en, det_pt="", det_en=""):
    i = {"id": id_, "texto": P(pt, en)}
    if det_pt:
        i["detalhe"] = P(det_pt, det_en)
    return i


def T(*linhas):
    """Fala com vários parágrafos: T(('pt','en'), ...)."""
    return [P(a, b) for a, b in linhas]


def esc(*opcoes, pergunta=None):
    """Resposta de escolha: cada opção é op(...)."""
    r = {"tipo": "escolha", "opcoes": list(opcoes)}
    if pergunta:
        r["pergunta"] = P(*pergunta)
    return r


def num(valor, tol=0, erros=(), fb=None, unidade=None, pergunta=None, casas=None):
    r = {"tipo": "numero", "valor": valor, "tol": tol, "erros": [{"valor": v, "fb": P(a, b)} for v, a, b in erros]}
    if fb:
        r["fb"] = P(*fb)
    if unidade:
        r["unidade"] = P(*unidade)
    if pergunta:
        r["pergunta"] = P(*pergunta)
    if casas is not None:
        r["casas"] = casas
    return r


META = {"tipo": "meta"}


def peca(id_, pt, en, minutos, comando, arte, usa=(), produz=(), barra=()):
    d = {"id": id_, "nome": P(pt, en), "minutos": minutos, "comando": comando, "arte": arte}
    for k, v in (("usa", usa), ("produz", produz), ("barra", barra)):
        if v:
            d[k] = list(v)
    return d


def missao(id_, mundo, quem, titulo, seo, abertura, ideia, termos, exemplo, confira, etapas, transferencia, diario, revisao=()):
    """seo = (slug, titulo_pt, descricao_pt); exemplo = (contexto, passos, conclusao[, bancada]); confira = (pergunta, *opcoes)."""
    ex = {"contexto": P(*exemplo[0]), "passos": T(*exemplo[1]), "conclusao": P(*exemplo[2])}
    if len(exemplo) > 3:
        ex["bancada"] = exemplo[3]
    return {"id": id_, "mundo": mundo, "quem": quem, "titulo": P(*titulo), "seo": {"slug": seo[0], "titulo": seo[1], "descricao": seo[2]},
            "abertura": P(*abertura),
            "licao": {"ideia": T(*ideia), "termos": list(termos), "exemplo": ex, "confira": {"pergunta": P(*confira[0]), "opcoes": list(confira[1:])}},
            "etapas": list(etapas), "transferencia": transferencia, "diario": P(*diario),
            "revisao": [{"pergunta": P(*p), "resposta": esc(*o)} for p, *o in revisao]}


def etapa(pergunta, resposta, pistas, *, quem=None, dados=None, previsao=None, bancada=None, regra=None, concluir=None):
    """previsao = (pergunta, [opções], índice certo, explica)."""
    e = {"pergunta": T(*pergunta), "resposta": resposta, "pistas": T(*pistas)}
    if quem:
        e["quem"] = quem
    if dados:
        e["dados"] = dados
    if previsao:
        e["previsao"] = {"pergunta": P(*previsao[0]), "opcoes": T(*previsao[1]), "certa": previsao[2], "explica": P(*previsao[3])}
    if bancada:
        e["bancada"] = bancada
        if resposta["tipo"] != "meta" and bancada["tipo"] not in ("tabela", "graficos") and not bancada.get("fixa"):
            e["esperarMeta"] = True
    if regra:
        e["regra"] = P(*regra)
    if concluir:
        e["concluir"] = P(*concluir)
    return e


def tab(legenda, colunas, linhas):
    """Tabela: colunas e células em (pt, en), texto igual nas duas línguas, ou número."""
    c = lambda v: P(*v) if isinstance(v, tuple) else v
    return {"legenda": P(*legenda), "colunas": [c(x) for x in colunas], "linhas": [[c(v) for v in linha] for linha in linhas]}
