*Build. Test. Deploy. Repeat.*

Game Design Document (GDD) conceitual — 22 de dezembro de 2026

# 1. Visão e proposta de valor

Dentro de um cupinzeiro do Cerrado funciona uma fábrica de software. O jogador entra para a equipe da colônia e recebe uma entrega que ainda é feita à mão, lenta e cheia de surpresas. Câmara por câmara, ele constrói a esteira que leva cada mudança do pedido até as pessoas, com testes, registro e caminho de volta.

Compreender e praticar o ciclo completo de entrega de software: planejar em lotes pequenos, automatizar verificações, publicar com segurança, observar o resultado e recuperar o serviço quando algo falha.

**Área —** DevOps, CI/CD e automação da entrega de software

**Posicionamento —** Core — aprofundamento do Raven.sh e projeto integrador da trilha de engenharia de software

**Mascote e direção de arte —** Cupim-de-montículo (Cornitermes cumulans). Diorama industrial isométrico: maquete de um cupinzeiro cortado ao meio, em barro cozido e metal pintado, com uma etapa da entrega em cada câmara.

**Público —** Pessoas que já escrevem ou publicam pequenos programas, estudantes de computação e profissionais de desenvolvimento, testes, dados ou infraestrutura que querem entender a entrega de ponta a ponta.

**Entrada —** Teste curto de arquivos, terminal, commit, branch e pull request. Quando houver lacunas, indicar Weaver.hub (colaboração) ou Raven.sh (terminal e Git), sem impedir a exploração. Não exige conta em nuvem, cartão ou instalação.

**Formato —** Jogo educacional individual, gratuito, online, em português e inglês; 14 mundos, missões progressivas, dicas graduais, revisão e projeto final. Proposta em concepção, sem data de lançamento.

## Limites de escopo

Não forma administradores de Kubernetes nem especialistas em uma nuvem ou ferramenta. Não ensina comandos de Git, técnicas de desenho de testes ou arquitetura de nuvem, que pertencem a outros jogos. Nenhuma esteira do jogo executa código em servidores reais, usa credenciais verdadeiras ou publica fora da simulação.

# 2. Objetivos, narrativa e pilares

## Competências ao concluir

- Mapear o caminho de uma mudança, localizar esperas e retrabalho e escolher melhorias com base em medidas de entrega.

- Construir uma esteira com build reproduzível, testes, critérios de qualidade e artefato único promovido entre ambientes.

- Diferenciar integração contínua, entrega contínua e implantação contínua; escolher estratégia de publicação e de retorno conforme o risco.

- Ler e ajustar configurações de contêineres, Kubernetes, GitOps e infraestrutura como código em cenários delimitados.

- Observar um serviço, conduzir um incidente sem buscar culpados e proteger a cadeia de software, da dependência ao artefato publicado.

## Universo narrativo

A colônia mantém o Revoada, um serviço fictício que avisa os moradores do Cerrado sobre a chegada das chuvas, época em que os cupins alados deixam o ninho. O mesmo serviço atravessa os 14 mundos. No começo, cada versão é carregada à mão por túneis diferentes; no fim, a colônia entrega mudanças pequenas todos os dias e sabe voltar atrás.

A história avança em quatro atos: Fundação (01–03), entender o trabalho; Esteira (04–07), construir e verificar; Superfície (08–11), publicar e observar; Resiliência (12–14), recuperar, proteger e integrar.

## Personagens

**Termite, mascote e guia —** Cupim-de-montículo alado, a aleluia que sai na revoada das primeiras chuvas: corpo castanho-mel, olhos grandes, antenas em contas e quatro asas iguais. Usa capacete com lanterna e se expressa pelo olhar e pelas antenas. Orienta a construção, mas não resolve o desafio.

**Soldado, guarda dos portões —** Mesma espécie, com cabeça robusta, mandíbulas fortes e óculos de proteção. Cuida dos critérios de qualidade e do mundo Shield; sempre explica por que barrou uma peça.

**Aprendiz —** Larva do vaga-lume tec-tec (Pyrearinus termitilluminans), besouro que vive em cupinzeiros do Cerrado e brilha em verde na superfície. Traz hipóteses incompletas e, em Observe, sua luz acompanha os sinais do serviço.

**Mentor —** Pica-pau-do-campo (Colaptes campestris), ave que escava cupinzeiros para fazer o ninho. Bate na parede para achar pontos fracos e pergunta: “como você sabe?”.

**Visita inesperada —** Tamanduá-bandeira (Myrmecophaga tridactyla), que se alimenta de cupins e formigas. Representa a falha que chega de fora: não é vilão, é o motivo para ter alerta, plano e reconstrução.

## Direção de arte

A técnica é a maquete física vista em projeção isométrica fixa. A casca do cupinzeiro é grossa, dura e avermelhada; o miolo, escuro e cheio de galerias, abriga trilhos, elevadores, prensas e painéis em escala de cupim. A textura de barro, a tinta gasta, os parafusos e a luz de oficina devem parecer feitos à mão.

A maquete cresce com o jogador: cada mundo concluído acende uma câmara, e a esteira passa a ligar uma à outra. Paleta de partida: terracota, barro escuro, creme, amarelo de sinalização e verde de vaga-lume, usado com moderação.

**Diferença para os vizinhos —** Silk.web é uma cidade vetorial lisa em tons pastel; Hermit.rs é 3D low-poly; Beaver.flow e Otter.ops também usam dioramas, o primeiro com rio, madeira e vegetação. Termite.cicd se passa dentro da terra, em corte, com máquinas e barro. Uma amostra aprovada vem antes de qualquer produção em série.

## Pilares da experiência

**Aprender fazendo —** O conceito é apresentado como problema concreto. A interação gera uma consequência legível e exige correção ou defesa da decisão.

**Domínio e autonomia —** O percurso começa com interação guiada, avança para decisões independentes e termina com projeto cuja avaliação admite soluções alternativas válidas.

**Aprendizagem sem punição —** Erros são evidências de aprendizagem; não há vidas perdidas, cobrança, prazo compulsório ou bloqueio permanente. A revisão permanece disponível.

## Integração e fronteiras no ecossistema

**Raven.sh —** Ensina Linux, terminal e Git e apresenta CI, release, Docker e Kubernetes em uma missão cada. Termite.cicd parte desse primeiro contato e trata a esteira inteira, a promoção de artefatos, GitOps e operação. Não repete comandos de terminal nem conflitos de Git.

**Weaver.hub —** Ensina GitHub e colaboração, inclusive ler uma verificação automática. Aqui o jogador escreve a verificação que lá aparece pronta.

**Gecko.test —** Ensina a desenhar bons testes. Aqui os testes já existem: decide-se quando rodar, em que ordem e o que impede o avanço.

**Falcon.cloud —** Ensina arquitetura de nuvem, regiões, escala, custo e recuperação de desastres. Aqui a infraestrutura aparece como código que passa por revisão e esteira.

**Mantis.sec —** Ensina defesa, identidade, investigação e resposta a incidentes de segurança. Aqui a segurança se limita à cadeia de software: segredos, dependências, artefatos e permissões da esteira.

**Outras ligações —** Beaver.flow (pipelines de dados), Orca.ml (operação de modelos) e Heron.arch (decisões de arquitetura) usam ideias parecidas sobre objetos diferentes.

# 3. Mecânicas e ciclo de jogo

## Interação central

Bancada de montagem da esteira: o jogador encaixa etapas, liga dependências, define gatilhos e critérios de passagem e envia uma mudança pelos trilhos. Cada peça tem duas faces sincronizadas, o módulo da maquete e o trecho de configuração correspondente. Nos primeiros mundos, ajustam-se peças; depois, edita-se a configuração.

Ao lado ficam o registro de execução, o inventário de artefatos com sua identificação única, os ambientes (teste, homologação e produção) e o painel do serviço. O jogador constrói, automatiza, monitora e corrige.

## Ciclo de uma missão

**1.** Receber o pedido e inspecionar o estado da esteira, dos ambientes e do serviço.

**2.** Prever onde a mudança pode parar ou causar dano e registrar a hipótese.

**3.** Montar ou alterar a esteira em um passo pequeno.

**4.** Executar, ler o registro, localizar a causa e corrigir na origem, não no sintoma.

**5.** Confirmar o efeito no serviço, justificar a decisão e repetir com uma mudança diferente.

## Feedback e recomeço

O retorno aponta a etapa, a evidência no registro e a consequência para quem usa o serviço. Uma esteira toda verde não basta: enviar uma mudança defeituosa e vê-la passar também conta como falha da esteira. Desligar um teste para avançar é possível, mas o problema reaparece adiante. Toda execução pode ser refeita a partir de um estado salvo.

## Progressão

Cada mundo combina introdução contextual, treino assistido, desafio independente e verificação de recuperação. A conclusão da missão atualiza o mapa da experiência; o jogador pode rever qualquer missão. A primeira tentativa não determina a nota final.

**Dicas em três degraus —** Pergunta de orientação; pista sobre o conceito; exemplo ou solução explicada. Depois da solução, apresentar um novo caso equivalente para confirmar autonomia.

**Revisão —** Reapresentar conceitos errados em contextos diferentes. Distinguir erro conceitual, erro operacional e necessidade de acessibilidade.

**Recompensas —** Câmaras acesas, peças de maquete e selos por competência demonstrada. XP sinaliza atividade, não domínio. As medidas de entrega do cenário servem para aprender, nunca como ranking entre jogadores.

# 4. Currículo e mundos 01–05

## 01. Culture

**Conteúdo —** Cultura DevOps, ciclo de desenvolvimento, fluxo, feedback e medidas de entrega.

**Missão —** Mapear o caminho de uma mudança no Revoada e descobrir onde ela espera.

**Aceite —** Gargalo apontado com dados, sem culpar pessoas; velocidade e estabilidade lidas em conjunto.

## 02. Plan

**Conteúdo —** Backlog, lotes pequenos, dependências, limite de trabalho em andamento e definição de pronto.

**Missão —** Dividir uma entrega enorme em partes que possam ser publicadas separadamente.

**Aceite —** Cada parte tem valor, critério de aceite e ordem justificada.

## 03. Code

**Conteúdo —** Estratégias de branch, integração frequente, revisão, versionamento semântico e histórico rastreável.

**Missão —** Escolher como a colônia integra o trabalho de três equipes sem acumular divergência.

**Aceite —** Estratégia defendida; cada versão leva à mudança e ao pedido de origem.

## 04. Build

**Conteúdo —** Compilação, dependências travadas, cache, artefatos e build reproduzível.

**Missão —** Descobrir por que a mesma versão gera resultados diferentes em duas câmaras.

**Aceite —** Mesma entrada, mesmo artefato; dependências fixadas e artefato identificado.

## 05. Test

**Conteúdo —** Ordem dos testes, critérios de qualidade, cobertura e testes instáveis.

**Missão —** Organizar as verificações para falhar cedo e barrar um defeito real.

**Aceite —** Defeito barrado, mudança boa liberada; teste instável tratado, não ignorado.

# 5. Currículo e mundos 06–10

## 06. Integrate

**Conteúdo —** Gatilhos, jobs, dependências, executores e paralelismo no GitHub Actions, GitLab CI e Jenkins.

**Missão —** Montar uma esteira e reconhecer a mesma lógica nas três ferramentas.

**Aceite —** Etapas na ordem correta; conceito comum separado da sintaxe de cada ferramenta.

## 07. Package

**Conteúdo —** Docker, camadas, build em múltiplos estágios, registries, tags e digests.

**Missão —** Reduzir e publicar a imagem do Revoada em um registry simulado.

**Aceite —** Imagem enxuta, sem segredo e sem usuário administrador; referência por digest.

## 08. Release

**Conteúdo —** Continuous Delivery, Continuous Deployment, aprovação, canary, blue-green e feature flags.

**Missão —** Escolher como liberar uma mudança arriscada para parte dos moradores.

**Aceite —** Entrega e implantação contínuas distinguidas; estratégia com critério de parada.

## 09. Deploy

**Conteúdo —** Kubernetes (Deployment, Service, probes e atualização gradual), GitOps e Argo CD.

**Missão —** Publicar pelo repositório de configuração e corrigir um ambiente que divergiu dele.

**Aceite —** Estado desejado e real reconciliados; “sincronizado” não confundido com “saudável”.

## 10. Infrastructure

**Conteúdo —** Terraform, infraestrutura declarativa, plano, estado, módulos e divergência.

**Missão —** Revisar um plano que, além de criar um ambiente, apagaria um banco fictício.

**Aceite —** Plano lido antes de aplicar; destruição evitada e estado protegido.

# 6. Currículo e mundos 11–14

## 11. Observe

**Conteúdo —** Prometheus, Grafana, métricas, logs, traces, indicadores de serviço e alertas.

**Missão —** Descobrir por que os avisos atrasam, embora todas as máquinas pareçam bem.

**Aceite —** Causa sustentada por sinais combinados; alerta ligado ao que o usuário sente.

## 12. Recover

**Conteúdo —** SRE, objetivos de serviço, orçamento de erro, incidentes, rollback e análise sem culpados.

**Missão —** Conduzir a visita do tamanduá: estabilizar o serviço e só depois investigar a fundo.

**Aceite —** Serviço recuperado, linha do tempo registrada e melhoria com responsável.

## 13. Shield

**Conteúdo —** DevSecOps: segredos, credenciais temporárias, dependências, SBOM, assinatura e proveniência.

**Missão —** Encontrar por onde uma dependência fictícia adulterada entrou na esteira.

**Aceite —** Origem verificada, menor privilégio aplicado e segredo exposto revogado.

## 14. Factory

**Conteúdo —** Projeto final de CI/CD de ponta a ponta.

**Missão —** Entregar uma mudança do pedido à produção simulada e recuperar uma falha inédita.

**Aceite —** Esteira, evidências, retorno testado e decisões documentadas.

# 7. Missão de referência e projeto final

## A versão que passou em tudo

A versão 2.4 do Revoada passou em todos os testes, mas a publicação não termina: as cópias novas nunca ficam prontas, enquanto as antigas continuam atendendo. O Argo CD mostra o ambiente sincronizado. A causa está na esteira, que testa uma imagem e monta outra na hora de publicar, com uma dependência que mudou de versão entre as duas montagens.

**1.** Verificar o impacto: confirmar que as cópias antigas atendem e que a verificação de prontidão segurou o tráfego.

**2.** Comparar o digest da imagem testada com o da publicada e perceber que são artefatos diferentes, apesar da mesma tag.

**3.** Restaurar o estado anterior revertendo a mudança no repositório de configuração e confirmar a saúde do serviço, não só a sincronização.

**4.** Corrigir a origem: travar a dependência, montar a imagem uma única vez e promover o mesmo digest entre os ambientes.

**5.** Enviar de novo uma versão defeituosa e mostrar que a esteira agora a detecta antes da produção.

**Critério de conclusão —** A imagem testada é idêntica à publicada, o serviço está saudável e o relatório separa impacto, causa e prevenção. Repetir a publicação até funcionar não conclui a missão.

**Transferência —** Em um segundo caso, a imagem é a mesma nos dois ambientes e a falha vem de uma configuração ausente. Travar dependências não resolve; o jogador precisa investigar de novo.

## Projeto final: A fábrica completa

Receber um serviço fictício entregue à mão e construir sua fábrica: plano em lotes pequenos, esteira, critérios de qualidade, imagem, ambiente descrito em código, publicação gradual, painel, alerta e plano de retorno. Durante a entrega ocorre uma falha não anunciada. O resultado é um pacote exportável com configurações, diagrama, registro de decisões e análise do incidente.

Como projeto integrador da trilha, a fábrica pode receber um pequeno projeto criado em outro jogo, como uma página do Silk.web, um programa do Coral.py ou uma API do Ant.api. Quem não jogou os outros usa o serviço pronto, sem perda de avaliação.

## Rubrica de avaliação (proposta)

- Esteira, build e artefato reproduzível (30%).

- Publicação, infraestrutura e retorno (25%).

- Observação, incidente e aprendizagem (25%).

- Segurança da cadeia e documentação (20%).

# 8. Experiência, interface e avaliação

## Fluxo de navegação

Início → mapa dos mundos → briefing → estação de trabalho → verificação → revisão → registro de progresso. A área de aprendizagem distingue material de referência, feedback do desafio e evidência produzida.

## Estações e telas

O mapa é o próprio cupinzeiro em corte, da câmara mais funda até a superfície. As estações são a bancada da esteira, o editor de configuração, o registro de execução, o depósito de artefatos, o quadro de ambientes, o painel do serviço e a sala de incidente. A maquete ocupa a página inteira e reage às execuções; texto e código ficam em superfícies limpas e legíveis.

## Acessibilidade e localização

Esteira também em lista ordenada, com etapas, dependências e estados em texto; montagem por teclado, sem exigir arrastar; estado indicado por palavra e ícone, não só por verde e vermelho; gráficos acompanhados de tabela e resumo; registro legível por leitor de tela; máquinas e luzes paradas no modo de movimento reduzido. Incidentes não têm cronômetro nem alarme estridente.

Oferecer português brasileiro e inglês, com glossário bilíngue e termos técnicos preservados quando apropriado. Não exigir áudio, cor isolada ou velocidade para completar missões.

## Avaliação e certificação

Proposta: concluir as missões essenciais dos 14 mundos e o projeto integrador com pelo menos 75% na rubrica, sem falhas críticas de segurança, honestidade da evidência ou validade conceitual. Permitir revisão e nova tentativa. O certificado é de conclusão do produto educacional, não acreditação profissional.

**Indicadores para validar o design —** Conclusão por mundo, mudança entre diagnóstico e desafio final, erros recorrentes e recuperação, uso de dicas, acessibilidade e abandono. Coletar apenas métricas necessárias, com opção de privacidade e sem rastreamento intrusivo.

# 9. Escopo de desenvolvimento e validação

## Execução conceitual

Simulador determinístico no navegador, com modelo próprio de esteira, artefatos, ambientes, cluster e serviço. As configurações usam um subconjunto documentado da sintaxe real, e o jogo avisa quando algo existe na ferramenta, mas não na simulação. Não há Docker, Kubernetes, Terraform ou executores reais por trás. O modo opcional exporta os arquivos com instruções para um repositório do próprio aluno, sem pedir tokens ou permissões.

## Etapas do produto

**MVP —** Mundos 1–6, bancada da esteira, editor sincronizado, registro de execução e defeitos reproduzíveis; GitHub Actions como sintaxe principal e as outras duas ferramentas em comparação guiada.

**Expansão —** Mundos 7–11, com imagens, publicação, cluster, infraestrutura e painel; depois, mundos 12–14, com incidentes, segurança da cadeia, projeto final e exportação. Cada lote só avança após piloto do anterior.

## Critérios de pronto

- Cada mundo possui objetivo de aprendizagem, missão, estados de sucesso e erro, dicas e teste independente.

- Cada esteira é avaliada com mudanças boas e defeituosas, aceitando soluções diferentes que cumpram o objetivo.

- Validação dos cenários, regressão de respostas, navegação por teclado, legibilidade mobile/desktop e paridade PT-BR/EN.

- Dados, exemplos e arte possuem origem e direitos registrados; o jogo é distinguível de interfaces proprietárias.

- Piloto com pessoas do público-alvo, revisão pedagógica e correção das falhas que prejudiquem a conclusão.

## Riscos e mitigação

Escopo amplo demais, repetição do Raven.sh, ensino de sintaxe no lugar de conceito, ferramentas que mudam rápido e simulação que parece mais simples que a realidade. Entregar em lotes, revisar a fronteira com o Raven.sh a cada mundo, avaliar decisões, isolar a sintaxe em arquivos versionados e declarar os limites do simulador. Marcas de terceiros aparecem só como referência textual.

# 10. Pesquisa contínua e governança

Obrigação Code Fauna: realizar um ciclo de pesquisa e atualização de conhecimento (CKU) pelo menos a cada dois meses, inclusive após a publicação. O objetivo é manter o conteúdo confiável, os exemplos reproduzíveis e o currículo relevante, não simplesmente adicionar assuntos.

## Fontes e frentes de pesquisa

Documentação oficial de GitHub Actions, GitLab CI, Jenkins, Docker, Kubernetes, Argo CD, Terraform, Prometheus e Grafana; pesquisa DORA para medidas de entrega; princípios OpenGitOps; especificação SLSA para a cadeia de software; livros de SRE publicados pelo Google. Acompanhar o OpenTofu, alternativa aberta surgida após a mudança de licença do Terraform. Para a arte, literatura sobre Cornitermes cumulans e a fauna dos cupinzeiros.

Pontos já conferidos em 22/12/2026: a DORA trabalha com cinco medidas, incluindo tempo de recuperação de implantação com falha e taxa de retrabalho; a SLSA 1.2 tem trilhas de build e de código-fonte.

## Ciclo bimestral

**1.** Inventariar fontes, dependências, dados, exemplos, links e questões relatadas por alunos; registrar data e responsável.

**2.** Conferir documentação primária, alterações relevantes e evidências; classificar por impacto pedagógico, segurança e urgência.

**3.** Propor mudanças em ementa, missões, textos, traduções ou testes sem romper objetivos já estabelecidos.

**4.** Validar a mudança em ambiente isolado, executar testes de regressão e revisão de acessibilidade.

**5.** Registrar decisões, versão de conteúdo, changelog, evidências e próxima data de revisão. Publicar apenas conteúdo verificado.

**Revisão extraordinária —** Não esperar o próximo ciclo diante de falhas de segurança, mudanças materiais de política/uso, dados revogados, incompatibilidade crítica ou erro que comprometa avaliação.

**Artefatos mínimos —** Registro CKU com fonte, data de acesso, licença, item afetado, impacto, decisão, teste, versão e responsável; backlog de hipóteses ainda não confirmadas.

**Status e decisões abertas —** GDD conceitual derivado da proposta de 22/12/2026. O jogo foi aprovado pelo autor em 22/12/2026 como o 40º da coleção. Trilha, espécie e personagens, serviço Revoada, rubrica, MVP e condições de certificação são propostas para validação pelo autor. O nome requer pesquisa de marca: há um emulador de terminal chamado Termite. Este documento não representa produto implementado.
