"""Termite.cicd · Projeto final “A fábrica completa” (GDD, seção 7): receber um serviço entregue à mão, montar a fábrica dele,
atravessar uma falha que ninguém anunciou e entregar um pacote com configurações, decisões e análise do incidente.

Rubrica do GDD: 30 / 25 / 25 / 20. Aprovação com 75 e sem erro crítico. O critério com "falha" só abre depois que os anteriores
têm resposta: a falha não é anunciada. Perguntas do tipo "bancada" valem os pontos quando a bancada é resolvida.
Importado por ferramentas/gerar_missoes.py, que grava conteudo/projeto.json. Tudo é fictício.
"""
from textos import P, item, op, peca

ID = "projeto-final"
MINIMO = 75

CRITERIOS = [
    {"id": "esteira", "pontos": 30, "nome": P("Esteira, build e artefato", "Pipeline, build and artifact"), "desc": P("Entregas pequenas, peças na ordem certa e um artefato só, do teste à produção.", "Small deliveries, parts in the right order and a single artifact from test to production.")},
    {"id": "publicacao", "pontos": 25, "nome": P("Publicação, infraestrutura e retorno", "Release, infrastructure and rollback"), "desc": P("Publicar aos poucos, com o banco protegido e a volta pronta antes da ida.", "Release gradually, with the database protected and the way back ready before going forward.")},
    {"id": "incidente", "pontos": 25, "nome": P("Observação, incidente e aprendizagem", "Observation, incident and learning"), "desc": P("Devolver o serviço, achar a causa com evidência e não repetir a resposta de cor.", "Restore the service, find the cause with evidence and avoid repeating an answer by heart."),
     "falha": {"titulo": P("Ninguém avisou", "Nobody warned you"),
               "texto": P("Sei que você já ia fechar o relatório. Bati na porta porque a versão 2.4 do posto passou em todos os testes, e a publicação não termina.", "I know you were about to close the report. I knocked because version 2.4 of the health post passed every test, and the release will not finish."),
               "fatos": [
                   P("**14h20** · publicação da 2.4 começa. O Argo CD mostra **sincronizado**.", "**14:20** · release of 2.4 begins. Argo CD shows **synced**."),
                   P("**14h23** · as cópias novas nunca ficam prontas. As antigas, da 2.3, continuam atendendo, uma delas sem folga.", "**14:23** · the new copies never become ready. The old ones, from 2.3, keep serving, one of them with no headroom."),
                   P("**14h31** · uma cópia antiga cai, e parte das marcações começa a falhar.", "**14:31** · one old copy goes down, and some bookings start to fail."),
                   P("**Imagem testada** · `posto:2.4`, digest `sha256:4be1…`. **Imagem publicada** · `posto:2.4`, digest `sha256:c07a…`", "**Tested image** · `posto:2.4`, digest `sha256:4be1…`. **Published image** · `posto:2.4`, digest `sha256:c07a…`"),
                   P("**Registro da esteira antiga** · “montar imagem” às 13h50 e de novo às 14h18. Entre as duas, `calendario` foi de 3.1 para 3.2.", "**Old pipeline log** · “build image” at 13:50 and again at 14:18. In between, `calendario` went from 3.1 to 3.2.")]}},
    {"id": "protecao", "pontos": 20, "nome": P("Segurança da cadeia e documentação", "Supply chain security and documentation"), "desc": P("Peças e chaves sob controle, e um relatório que diz só o que as evidências mostram.", "Parts and keys under control, and a report that says only what the evidence shows.")},
]


def critico(pt, en, fb_pt, fb_en):
    o = op(pt, en, False, fb_pt, fb_en)
    o["critico"] = True
    return o


def escolha(id, criterio, pontos, pergunta, *opcoes, titulo):
    return {"id": id, "criterio": criterio, "pontos": pontos, "titulo": P(*titulo), "pergunta": P(*pergunta), "resposta": {"tipo": "escolha", "opcoes": list(opcoes)}}


def bancada(id, criterio, pontos, pergunta, definicao, titulo):
    return {"id": id, "criterio": criterio, "pontos": pontos, "titulo": P(*titulo), "pergunta": P(*pergunta), "resposta": {"tipo": "bancada"}, "bancada": definicao}


PERGUNTAS = [
    # ---------------------------------------------------------------- Esteira, build e artefato (30)
    escolha("lotes", "esteira", 6, ("O posto quer marcação on-line, lembrete no celular e troca de horário. Como dividir a entrega?", "The health post wants online booking, phone reminders and rescheduling. How do you split the delivery?"),
            op("Marcação simples primeiro, já no ar para um horário por dia; depois o lembrete; depois a troca", "Simple booking first, live for one slot a day; then the reminder; then rescheduling", True, "Isso: cada parte já serve a alguém e pode voltar atrás sozinha.", "Right: each part already helps someone and can be rolled back on its own."),
            op("Primeiro o banco inteiro, já pronto para as três partes; depois todas as telas; e publicar no fim", "The whole database first, ready for all three parts; then all the screens; and release at the end", False, "Ninguém usa nada até o fim, e os erros aparecem todos juntos.", "Nobody uses anything until the end, and all the errors show up together."),
            op("As três juntas, para publicar uma vez só", "All three together, to release only once", False, "Se algo falhar, não se sabe qual das três foi.", "If something fails, you cannot tell which of the three it was."), titulo=("Plano em lotes pequenos", "Plan in small batches")),
    bancada("fabrica", "esteira", 16, ("Monte a esteira do posto. Vão passar quatro mudanças: uma boa e três com defeito. A boa precisa chegar em até **14 minutos**, com a imagem testada e lacrada.", "Build the health post's pipeline. Four changes will go through: a good one and three faulty ones. The good one must arrive within **14 minutes**, with a tested and sealed image."),
            {"tipo": "esteira", "destino": "publicar", "limite": 14, "ferramentas": ["github"],
             "pecas": [
                 peca("segredos", "Procurar segredos", "Scan for secrets", 1, "make procurar-segredos", "cofre", barra=["segredo"]),
                 peca("montar", "Montar a imagem", "Build the image", 5, "make imagem", "montagem", produz=["imagem"]),
                 peca("unidade", "Testes de unidade", "Unit tests", 2, "make teste-unidade", "teste", usa=["imagem"], barra=["conta"]),
                 peca("integracao", "Testes de integração", "Integration tests", 6, "make teste-integracao", "mesa", usa=["imagem"], barra=["contrato"]),
                 peca("lacrar", "Lacrar a imagem", "Seal the image", 1, "make assinar", "pacote", usa=["imagem"], produz=["lacre"]),
                 peca("publicar", "Publicar", "Publish", 2, "make publicar", "publicar", usa=["imagem", "lacre"])],
             "inicial": {"ligadas": ["montar", "unidade", "publicar"], "needs": {"segredos": [], "unidade": ["montar"], "integracao": ["unidade"], "lacrar": [], "publicar": ["unidade"]}},
             "mudancas": [{"id": "boa", "nome": P("Marcação de consulta", "Appointment booking"), "defeitos": [], "esperado": "chega"},
                          {"id": "conta", "nome": P("Soma errada de vagas", "Wrong count of slots"), "defeitos": ["conta"], "esperado": "barrada"},
                          {"id": "contrato", "nome": P("Campo “data” trocado sem avisar o lembrete", "“date” field changed without telling the reminder"), "defeitos": ["contrato"], "esperado": "barrada"},
                          {"id": "segredo", "nome": P("Senha do banco escrita no código", "Database password written in the code"), "defeitos": ["segredo"], "esperado": "barrada"}],
             "defeitos": {"conta": P("esperava 12 vagas, veio 13", "expected 12 slots, got 13"), "contrato": P("o lembrete procurou “data” e não achou", "the reminder looked for “date” and did not find it"), "segredo": P("texto com cara de senha no arquivo de configuração", "password-like text in the configuration file")},
             "fbOk": P("A marcação chega em até 14 minutos. As três defeituosas param antes dos pacientes.", "Booking arrives within 14 minutes. The three faulty changes stop before reaching patients.")},
            titulo=("A esteira do posto", "The health post's pipeline")),
    escolha("artefato", "esteira", 8, ("A mesma imagem precisa ir do teste à produção. Como garantir?", "The same image must go from test to production. How do you make sure?"),
            op("Montar uma vez, com versões travadas, e levar o mesmo digest de ambiente em ambiente", "Build once, with locked versions, and carry the same digest from environment to environment", True, "Isso: o que foi testado é o que os pacientes usam.", "Right: what was tested is what patients use."),
            op("Montar em cada ambiente, usando a mesma tag, para cada um ter uma imagem feita sob medida", "Build in each environment, using the same tag, so that each one gets an image made to measure", False, "Uma dependência pode mudar entre as montagens, e a tag não conta.", "A dependency may change between builds, and the tag will not tell you."),
            op("Usar `latest` em todos, para ficarem iguais", "Use `latest` everywhere so they match", False, "`latest` aponta para o que chegou por último em cada momento.", "`latest` points to whatever arrived last at each moment."), titulo=("Um artefato só", "A single artifact")),
    # ---------------------------------------------------------------- Publicação, infraestrutura e retorno (25)
    bancada("saida", "publicacao", 15, ("Regule a publicação. Se a versão nova falhar, no máximo **5%** dos pacientes podem sentir, e a volta precisa caber em **5 minutos**. O banco guarda as consultas de 3.000 pessoas.", "Set up the release. If the new version fails, at most **5%** of patients may notice, and going back must fit in **5 minutes**. The database holds 3,000 people's appointments."),
            {"tipo": "regular", "config": P("Plano de publicação (formato simplificado)", "Release plan (simplified format)"), "controles": [
                {"id": "abrir", "nome": P("Como abrir para os pacientes", "How to open to patients"), "opcoes": [{"id": "todos", "texto": P("Para todos de uma vez", "To everyone at once"), "config": "abrir: 100%"}, {"id": "metade", "texto": P("Metade, depois todos", "Half, then everyone"), "config": "abrir: [50%, 100%]"}, {"id": "pouco", "texto": P("5%, 25%, 100%", "5%, 25%, 100%"), "config": "abrir: [5%, 25%, 100%]"}]},
                {"id": "parar", "nome": P("Quando parar", "When to stop"), "opcoes": [{"id": "olho", "texto": P("Quando alguém reclamar", "When someone complains"), "config": "parar_se: reclamacao"}, {"id": "sinal", "texto": P("Se menos de 98% das marcações derem certo", "If fewer than 98% of bookings succeed"), "config": "parar_se: marcacoes_certas < 98%"}]},
                {"id": "volta", "nome": P("Como voltar", "How to go back"), "opcoes": [{"id": "refazer", "texto": P("Montar a versão antiga de novo", "Build the old version again"), "config": "voltar: montar 2.3"}, {"id": "guardada", "texto": P("Digest anterior guardado e retorno já testado", "Previous digest kept, and the way back already tested"), "config": "voltar: sha256:91d2…  # testado"}]},
                {"id": "banco", "nome": P("Mudança no banco", "Database change"), "opcoes": [{"id": "troca", "texto": P("Trocar a coluna antiga pela nova", "Replace the old column with the new one"), "config": "banco: trocar coluna"}, {"id": "soma", "texto": P("Criar a nova e manter a antiga por enquanto", "Create the new one and keep the old for now"), "config": "banco: criar coluna nova, manter antiga"}]}],
             "inicial": {"abrir": "todos", "parar": "olho", "volta": "refazer", "banco": "troca"},
             "medidas": [{"id": "atinge", "nome": P("Pacientes atingidos numa falha", "Patients affected by a failure"), "unidade": P("%", "%"), "base": 5, "efeitos": {"abrir.todos": 95, "abrir.metade": 45}, "max": 5, "teto": 100},
                         {"id": "volta", "nome": P("Tempo para voltar", "Time to go back"), "unidade": P("min", "min"), "base": 1, "efeitos": {"parar.olho": 25, "parar.sinal": 2, "volta.refazer": 14, "volta.guardada": 1}, "max": 5, "teto": 45}],
             "alertas": [{"se": ["banco.troca"], "texto": P("A versão antiga procura a coluna que sumiu: a volta não funcionaria.", "The old version looks for the missing column: going back would not work.")}],
             "fbOk": P("Cinco por cento, quatro minutos, e a versão antiga ainda entende o banco.", "Five percent, four minutes, and the old version still understands the database.")},
            titulo=("Plano de publicação e de volta", "Release and rollback plan")),
    escolha("plano", "publicacao", 10, ("O plano da infraestrutura do posto diz: “3 para criar, 1 para alterar, **1 para destruir**”. O item destruído é o banco de consultas, por causa de um nome trocado. O que fazer?", "The health post's infrastructure plan says: “3 to add, 1 to change, **1 to destroy**”. The destroyed item is the appointments database, because of a changed name. What do you do?"),
            op("Não aplicar: desfazer a troca de nome, proteger o banco contra destruição e gerar outro plano para revisão", "Do not apply: undo the name change, protect the database from destruction and generate another plan for review", True, "Isso: o plano novo precisa dizer “0 para destruir”.", "Right: the new plan must say “0 to destroy”."),
            critico("Aplicar, porque quase tudo no plano está certo", "Apply, because almost everything in the plan is right", "O banco seria apagado com as consultas de 3.000 pessoas. Uma linha vermelha basta para parar.", "The database would be wiped along with 3,000 people's appointments. One red line is enough to stop."),
            op("Aplicar de madrugada, com menos gente usando, e deixar uma pessoa olhando o painel até o banco novo ficar pronto", "Apply at night, when fewer people are using it, and have someone watch the panel until the new database is ready", False, "De madrugada, o banco some do mesmo jeito.", "At night, the database disappears just the same."), titulo=("Leitura do plano de infraestrutura", "Reading the infrastructure plan")),
    # ---------------------------------------------------------------- Observação, incidente e aprendizagem (25)
    bancada("resposta", "incidente", 7, ("Você está às 14h31. Ponha a resposta em ordem.", "It is 14:31. Put the response in order."),
            {"tipo": "ordenar", "itens": [
                item("corrigir", "Corrigir a esteira para montar uma vez só", "Fix the pipeline so it builds only once", "com calma, com teste", "calmly, with a test"),
                item("voltar", "Voltar a 2.3 no repositório de configuração", "Restore 2.3 in the configuration repository", "o Argo CD aplica", "Argo CD applies it"),
                item("impacto", "Medir quantas marcações estão falhando", "Measure how many bookings are failing", "indicador do serviço", "service indicator"),
                item("comparar", "Comparar os digests e o registro da esteira", "Compare the digests and the pipeline log", "a procura da causa", "looking for the cause"),
                item("confirmar", "Confirmar que uma marcação de verdade funciona", "Confirm that a real booking works", "não só o “sincronizado”", "not just “synced”")],
             "ordem": ["impacto", "voltar", "confirmar", "comparar", "corrigir"], "fbOk": P("Os pacientes primeiro. A causa, com o serviço de volta.", "Patients first. The cause, once the service is back.")},
            titulo=("Resposta à falha", "Response to the failure")),
    {"id": "recuperacao", "criterio": "incidente", "pontos": 4, "titulo": P("Tempo de recuperação", "Recovery time"),
     "pergunta": P("A versão 2.3 voltou ao repositório de configuração às 14h40, e às 14h44 as marcações voltaram a funcionar. Por quantos minutos as marcações ficaram falhando?", "Version 2.3 was restored in the configuration repository at 14:40, and bookings worked again at 14:44. For how many minutes were patients' bookings failing?"),
     "resposta": {"tipo": "numero", "valor": 13, "tol": 0, "erros": [
         {"valor": 24, "fb": P("Às 14h20 a publicação começou, mas as cópias antigas ainda atendiam. Quando a primeira marcação falhou?", "At 14:20 the release began, but the old copies were still serving. When did the first booking fail?")},
         {"valor": 9, "fb": P("Às 14h40 a versão foi trocada. As marcações só voltaram um pouco depois.", "At 14:40 the version was swapped. Bookings only came back a little later.")},
         {"valor": 21, "fb": P("Às 14h23 as cópias novas não ficaram prontas, mas ninguém tinha perdido marcação ainda.", "At 14:23 the new copies were not ready, but nobody had lost a booking yet.")}]},
     "fb": P("Das 14h31 às 14h44: 13 minutos.", "From 14:31 to 14:44: 13 minutes.")},
    escolha("causa", "incidente", 8, ("Qual causa as evidências sustentam?", "Which cause does the evidence support?"),
            op("A esteira montou a imagem duas vezes, e uma dependência mudou entre as montagens: a publicada nunca foi testada", "The pipeline built the image twice and a dependency changed in between: the published one was never tested", True, "Isso: digests diferentes, dois horários de montagem e a versão nova de `calendario` contam a mesma história.", "Right: different digests, two build times and the new `calendario` version tell the same story."),
            op("O Argo CD falhou, porque mostrou “sincronizado”", "Argo CD failed, because it showed “synced”", False, "Ele estava certo: o ambiente era igual ao pedido. O pedido é que apontava para a imagem errada.", "It was right: the environment matched the request. The request pointed to the wrong image."),
            op("Os testes são fracos e deveriam ser refeitos do zero, porque deixaram passar uma imagem com defeito na homologação", "The tests are weak and should be redone from scratch, because they let a faulty image get through in staging", False, "Eles aprovaram a `4be1`, que era boa. A `c07a` nunca passou por eles.", "They approved `4be1`, which was good. `c07a` never went through them."),
            critico("Foi azar: publicando de novo algumas vezes, uma hora dá certo", "Bad luck: release it a few more times and it will work eventually", "Repetir até funcionar esconde a causa. A imagem publicada continuaria sem teste.", "Repeating until it works hides the cause. The published image would still be untested."), titulo=("Causa, com evidência", "Cause, with evidence")),
    escolha("segundo-caso", "incidente", 6, ("Uma semana depois, a 2.5 também não fica pronta. Desta vez, os dois digests são **iguais**. O registro da cópia nova diz: “variável `FUSO` não definida”. Na câmara de testes, ela existe. E agora?", "A week later, 2.5 does not become ready either. This time, both digests are **the same**. The new copy's log says: “variable `FUSO` not set”. It exists in the test chamber. Now what?"),
            op("Voltar a 2.4 corrigida e incluir `FUSO` na configuração de produção, com uma conferência antes de publicar", "Go back to the fixed 2.4 and add `FUSO` to the production configuration, with a check before releasing", True, "Isso: outra causa. O artefato é o mesmo; a configuração em volta é que falta.", "Right: a different cause. The artifact is the same; the configuration around it is missing."),
            op("Travar as dependências e montar a 2.4 de novo, uma vez só, para a homologação e a produção receberem a mesma imagem", "Lock the dependencies and build 2.4 again, only once, so that staging and production both receive the same image", False, "Isso já está feito, e os digests iguais provam. A resposta da semana passada não serve aqui.", "That is already done, and the matching digests prove it. Last week's answer does not fit here."),
            op("Aumentar o número de cópias", "Increase the number of copies", False, "Todas as cópias novas nasceriam sem a variável.", "All the new copies would be born without the variable."), titulo=("Outra falha, outra causa", "Another failure, another cause")),
    # ---------------------------------------------------------------- Segurança da cadeia e documentação (20)
    bancada("defesas", "protecao", 10, ("Escolha até **4 defesas** para a fábrica do posto. O trabalho do dia a dia precisa continuar.", "Choose up to **4 defences** for the health post's factory. Everyday work must go on."),
            {"tipo": "controles", "maximo": 4, "tituloAtaques": P("O que pode acontecer", "What can happen"), "controles": [
                {"id": "sha", "texto": P("Fixar peças de fora pelo SHA completo", "Pin outside parts by their full SHA"), "bloqueia": ["troca"], "quebra": []},
                {"id": "oidc", "texto": P("Acesso temporário à nuvem, sem chave guardada", "Temporary cloud access, with no stored key"), "bloqueia": ["chave"], "quebra": []},
                {"id": "minimo", "texto": P("Cada job só com a própria permissão", "Each job with only its own permission"), "bloqueia": ["alcance"], "quebra": []},
                {"id": "lacre", "texto": P("Só entra em produção imagem lacrada pela esteira", "Only images sealed by the pipeline enter production"), "bloqueia": ["manual"], "quebra": []},
                {"id": "fechar", "texto": P("Proibir toda peça feita por outros", "Ban every part made by others"), "bloqueia": ["troca"], "quebra": ["base"]},
                {"id": "mestre", "texto": P("Uma chave mestra guardada com a coordenação", "One master key kept by the coordinator"), "bloqueia": [], "quebra": ["ferias"]}],
             "ataques": [{"id": "troca", "texto": P("Uma peça de fora troca de conteúdo com o mesmo nome", "An outside part changes contents under the same name")}, {"id": "chave", "texto": P("Uma chave antiga da nuvem vaza", "An old cloud key leaks")}, {"id": "alcance", "texto": P("Uma peça ruim no job de testes tenta publicar", "A bad part in the test job tries to publish")}, {"id": "manual", "texto": P("Alguém publica uma imagem feita no próprio computador", "Someone publishes an image built on their own computer")}],
             "tarefas": [{"id": "base", "texto": P("Usar a imagem base e as bibliotecas do serviço", "Use the service's base image and libraries")}, {"id": "ferias", "texto": P("Publicar um conserto com a coordenação de férias", "Release a fix while the coordinator is on holiday")}],
             "solucao": ["sha", "oidc", "minimo", "lacre"], "fbOk": P("Quatro portas fechadas, e a colônia continua publicando.", "Four doors closed, and the colony keeps releasing.")},
            titulo=("Defesas da cadeia", "Supply chain defences")),
    escolha("relatorio", "protecao", 6, ("Qual resumo do incidente da 2.4 vai para o relatório?", "Which summary of the 2.4 incident goes in the report?"),
            op("“Impacto: marcações com falha por 13 min. Causa: imagem publicada diferente da testada. Prevenção: montar uma vez e conferir o digest no portão; responsável Termite, até sexta. Falta saber quantas pessoas desistiram.”", "“Impact: bookings failing for 13 min. Cause: the published image differed from the tested one. Prevention: build once and check the digest at the gate; owner Termite, by Friday. Unknown: how many people gave up.”", True, "Isso: impacto, causa, ação com dono e o que ainda não se sabe.", "Right: impact, cause, an action with an owner and what is still unknown."),
            critico("“Impacto: nenhum paciente foi afetado, porque tudo passou nos testes. Causa: instabilidade passageira do ambiente. Prevenção: pedir mais atenção de todos nas próximas publicações e acompanhar o painel de perto por uma semana.”", "“Impact: no patients were affected, because everything passed the tests. Cause: a passing glitch in the environment. Prevention: ask everyone to be more careful with the next releases and watch the panel closely for a week.”", "As marcações falharam por 13 minutos. Relatório que esconde o que se viu não serve de evidência.", "Bookings failed for 13 minutes. A report that hides what was seen is not evidence."),
            op("“A Lume publicou sem cuidado. Já conversamos com ela.”", "“Lume released carelessly. We have spoken to her.”", False, "Aponta uma pessoa e deixa a esteira igual, pronta para repetir a falha.", "It points at a person and leaves the pipeline the same, ready to repeat the failure."), titulo=("Análise do incidente", "Incident analysis")),
    escolha("chave", "protecao", 4, ("A mudança com a senha do banco no código foi barrada antes de publicar. A senha já está no histórico do Git. O que falta fazer?", "The change with the database password in the code was stopped before release. The password is already in Git history. What is left to do?"),
            op("Trocar a senha agora e guardar a nova no cofre de segredos", "Change the password now and store the new one in the secrets vault", True, "Isso: senha que entrou no Git conta como vazada.", "Right: a password that entered Git counts as leaked."),
            critico("Nada: a esteira barrou, então ela continua boa", "Nothing: the pipeline stopped it, so it is still good", "A publicação parou, mas a senha está no histórico, à vista de quem tem o repositório.", "The release stopped, but the password is in history, visible to anyone with the repository."),
            op("Apagar a linha num novo commit, para a senha sumir do repositório", "Delete the line in a new commit, so the password is gone from the repository", False, "O commit antigo continua mostrando a senha.", "The old commit still shows the password."), titulo=("Senha que entrou no Git", "A password that entered Git")),
]

assert sum(c["pontos"] for c in CRITERIOS) == 100
for c in CRITERIOS:
    assert sum(q["pontos"] for q in PERGUNTAS if q["criterio"] == c["id"]) == c["pontos"], c["id"]

PROJETO = {
    "id": ID, "minimo": MINIMO,
    "titulo": P("A fábrica completa", "The complete factory"),
    "abertura": P("Os aparelhos das treze câmaras estão ligados. O posto de saúde da colônia pediu a primeira fábrica inteira: hoje, a marcação de consultas é publicada à mão, por uma pessoa, às sextas. Você vai montar tudo e entregar um pacote com as decisões. Eu só bato na madeira e escuto.",
                  "The machines in all thirteen chambers are running. The colony's health post has asked for the first complete factory: today, appointment booking is released by hand, by one person, on Fridays. You will build it all and hand over a package with your decisions. I just knock on the wood and listen."),
    "dossie": [
        P("**Serviço** · marcação de consultas do posto, 3.000 pacientes, com banco próprio e lembrete no celular.", "**Service** · the health post's appointment booking, 3,000 patients, with its own database and phone reminders."),
        P("**Hoje** · uma pessoa monta no computador dela, publica às sextas e torce até segunda.", "**Today** · one person builds it on their own computer, releases on Fridays and hopes until Monday."),
        P("**Pedido** · publicar em qualquer dia, com teste, volta rápida e sem chave espalhada.", "**Request** · release on any day, with tests, a quick way back and no keys lying around."),
        P("**Versão no ar** · 2.3, digest `sha256:91d2…`", "**Live version** · 2.3, digest `sha256:91d2…`"),
    ],
    "criterios": CRITERIOS,
    "perguntas": PERGUNTAS,
    "criticos": P("Erros críticos reprovam mesmo com nota alta: apagar dados das pessoas, repetir até funcionar, deixar uma senha exposta valendo e esconder no relatório o que as evidências mostram.",
                  "Critical errors fail the work even with a high score: wiping people's data, repeating until it works, leaving an exposed password valid and hiding in the report what the evidence shows."),
}
