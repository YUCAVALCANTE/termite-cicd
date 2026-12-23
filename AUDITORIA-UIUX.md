# Auditoria de UI/UX do Termite.cicd

Feita em 23/12/2026, com o jogo montado. Complementa o teste automático descrito em [ACESSIBILIDADE.md](ACESSIBILIDADE.md): aqui as telas foram olhadas uma a uma, por quem não as desenhou, no computador (1440 × 900) e no celular (390 px).

## Heurísticas de Nielsen

| Heurística | Como o jogo responde |
|---|---|
| 1. Estado do sistema | Caixote que anda no trilho do topo, "Etapa 2 de 3", missão 11/26, lâmpadas de cada câmara, medidores com valor e limite. |
| 2. Mundo real | Cada termo aparece com um exemplo do dia a dia e outro da fábrica antes de ser usado. |
| 3. Controle e liberdade | Fechar em toda missão, retomar de onde parou, jogar de novo, rever a lição, pular o que já sabe pelo diagnóstico. |
| 4. Consistência | Três materiais com papel fixo: barro é parede e chão, metal é o que se aperta, papel é o que se lê. Um botão amarelo por tela. |
| 5. Prevenção de erros | Botão desligado diz o que falta; o projeto guarda as respostas enquanto a pessoa escreve. |
| 6. Reconhecer em vez de lembrar | Caderno com as palavras da missão sempre à mão; dados da pergunta na mesma tela. |
| 7. Eficiência | "Já sei isso, pular a lição", diagnóstico por ato e teclado em tudo. |
| 8. Estética enxuta | Uma pergunta por vez; a máquina da câmara no piso, sem cobrir o texto. |
| 9. Ajuda com erros | Cada alternativa errada tem explicação própria; erros de conta conhecidos são reconhecidos. |
| 10. Ajuda | Pistas em degraus, com exemplo resolvido no fim, e "Como funciona" no início. |

## Problemas encontrados e situação

| Gravidade | Problema | Situação |
|---|---|---|
| Alta | No celular, a explicação do erro nascia atrás do rodapé fixo. | Corrigido: a página rola o necessário para mostrá-la. |
| Alta | No celular, a terceira coluna da matriz de permissões ficava fora da tela, sem aviso. | Corrigido: a ação fica em cima e os papéis, lado a lado, embaixo. |
| Média | Personagens flutuavam na parede de barro. | Corrigido: pousam na borda da ficha de papel. |
| Média | A revisão mostrava a pergunta sobre fundo liso. | Corrigido: ganhou parede, piso e a máquina da câmara de onde a pergunta veio. |
| Média | Medidor estourado aparecia em verde. | Corrigido: laranja fora do combinado, com a marca do limite. |
| Média | O botão de pista continuava depois do acerto. | Corrigido. |
| Média | A linha do tempo do incidente entregava a resposta da pergunta seguinte. | Corrigido: a hora da volta só aparece na pergunta sobre a duração. |
| Média | Trilho direto do diagrama passava rente aos cartões. | Corrigido: contorna os cartões por fora. |
| Baixa | Caixote com a ponta de cima cortada; braço e sino por cima da borda da câmara; degrau no chão do mapa. | Corrigido. |
| Baixa | Conquista pendente descrita como já feita; leitura das previsões sem sentido com um só grau de certeza. | Corrigido. |
| Baixa | O Termite usava a mesma pose no acerto e no erro. | Corrigido: ergue o caixote no acerto e examina o caixote rachado no erro. |
| Baixa | O caderno da fábrica não tinha figura no topo. | Corrigido: a Lume ilumina o caderno aberto. |
| Baixa | Os sinais de certo e errado ficavam abaixo do centro da chapinha. | Corrigido. |
| Baixa | O pé do cupinzeiro terminava numa linha reta. | Corrigido: terra solta, torrões e capim no computador e no celular. |

Sem pendência alta ou média.

## O que falta

Teste com pessoas, em celular de verdade e com leitor de tela no uso diário.
