# Termite.cicd

**Build. Test. Deploy. Repeat.**
Jogo educacional gratuito e open source da [Code Fauna](https://yucavalcante.com/code-fauna/): DevOps e CI/CD do zero, em português e inglês.

**Jogar:** <https://yucavalcante.com/termite-cicd/> · **Ementa:** <https://yucavalcante.com/termite-cicd/ementa/>

Dentro de um cupinzeiro do Cerrado funciona uma fábrica de software, mas toda entrega ainda é feita à mão. Com o cupim Termite, a soldado Muralha, a vaga-lume Lume e o pica-pau Mestre Batuque, você constrói, câmara por câmara, a esteira que leva cada mudança até as pessoas e sabe voltar atrás quando algo falha.

## O que dá para jogar

O curso inteiro: os 14 mundos do GDD, com 26 missões e o projeto final (cerca de 10 horas).

| Mundo | Missões |
| --- | --- |
| 01 · Culture | Onde a mudança espera · Rápido e firme ao mesmo tempo |
| 02 · Plan | Fatiar a entrega gigante · Menos coisas ao mesmo tempo |
| 03 · Code | Três túneis, um trilho só · A versão que conta a história |
| 04 · Build | Mesma argila, tijolos diferentes · Cache fresco, cache mofado |
| 05 · Test | Falhar cedo, falhar barato · O teste que pisca |
| 06 · Integrate | A esteira que se monta sozinha · Três sotaques, a mesma esteira |
| 07 · Package | O caixote enxuto · O nome ou a digital |
| 08 · Release | Quem abre a comporta · Abrir a comporta aos poucos |
| 09 · Deploy | Pronta não é só ligada · Igual ao desenho, e ainda quebrado |
| 10 · Infrastructure | Ler antes de cavar · O caderno da obra |
| 11 · Observe | Máquinas bem, avisos tarde · O alerta que importa |
| 12 · Recover | A visita do tamanduá · Quanto pode falhar |
| 13 · Shield | O lacre trocado · Chaves curtas e lacre |
| 14 · Factory | Projeto final: A fábrica completa |

Cada missão tem uma lição curta, três etapas e um caso novo. Antes de mexer na bancada, a pessoa faz uma previsão e diz o quanto tem certeza. As pistas vêm em degraus e a última é um exemplo resolvido. Há revisão espaçada, conquistas, caderno da fábrica, diagnóstico para quem já sabe um pouco e certificado com código de validação.

A esteira é um simulador de verdade (`js/jogo/esteira.js`): gatilhos, dependências, paralelismo, cache, artefatos e falhas têm resultado calculado, e não respostas prontas. Tudo acontece em ambiente simulado: nenhum comando toca um serviço real, e senhas e chaves nos textos são fictícias.

## Como está organizado

- `index.html`: o jogo. Código em `js/jogo/`, estilos em `css/jogo.css`.
- `conteudo/`: missões, mapa e projeto em JSON, **gerados** por `ferramentas/gerar_missoes.py` a partir de `ferramentas/missoes_*.py` e `ferramentas/projeto_final.py`.
- `aulas/<slug>/`: uma aula estática por missão, para busca, **gerada** por `ferramentas/gerar_aulas.py`.
- `ementa/`: a ementa, **gerada** por `ementa/scripts/gerar.py` a partir de `ementa/conteudo/`.
- `img/`: arte **gerada** em código por `ferramentas/arte/gerar_arte.py` (barro, metal e papel em SVG, fotografados em WebP).
- `supabase/esquema.sql`: tabela de progresso, certificado e métricas anônimas.
- `docs/gdd/`: o documento conceitual, com o original em Word.

## Rodar e testar

```sh
python3 -m http.server 8765
npm i --no-save playwright axe-core
node testes/regras.test.mjs && node testes/esteira.test.mjs   # funções puras e simulador
node testes/jogo.mjs http://localhost:8765/                   # joga as 26 missões e o projeto
node testes/conta.mjs http://localhost:8765/                  # conta opcional, com o Supabase simulado
node testes/acessibilidade.mjs http://localhost:8765/         # axe (WCAG 2.2 AA) em 3 larguras
```

Os geradores têm `--conferir`, usado no CI para garantir que os arquivos gerados estão em dia. Veja também [ACESSIBILIDADE.md](ACESSIBILIDADE.md), [AUDITORIA-UIUX.md](AUDITORIA-UIUX.md), [CONTRIBUTING.md](CONTRIBUTING.md) e [SECURITY.md](SECURITY.md).

## Licenças

- Código: [GNU AGPL-3.0](LICENSE).
- Conteúdo, textos e arte: [CC BY-NC-SA 4.0](LICENSE-CONTEUDO).
- Fontes Saira Stencil One, Barlow e IBM Plex Mono: SIL Open Font License (em `fontes/`).
- supabase-js 2.119.2 (só para a conta opcional): MIT, em `js/vendor/`.
- Nomes e logos seguem a [política de marca](https://github.com/YUCAVALCANTE/code-fauna/blob/main/MARCA.md) da Code Fauna.
