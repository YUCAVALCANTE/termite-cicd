# Acessibilidade do Termite.cicd

Meta: WCAG 2.2 nível AA em todas as páginas (jogo, aulas, ementa e 404).

## O que é conferido a cada mudança

`testes/acessibilidade.mjs` roda no CI com o axe-core (regras WCAG 2.0, 2.1 e 2.2 A/AA e boas práticas), no computador (1280 px), no celular (390 px) e em 320 px, em português e inglês. Ele passa por todas as telas, por todas as etapas das 26 missões, pelo projeto final, pelo certificado, pelas aulas e pela ementa, e também mede rolagem lateral, tamanho dos alvos de toque e foco.

## Como o jogo funciona sem mouse, sem som e sem ver a tela

- **Teclado:** tudo é botão, link, caixa de seleção ou opção de rádio nativos. Nada depende de arrastar: ordenar tem botões de subir e descer, e a esteira é montada com chaves e caixas.
- **Leitor de tela:** cada bancada tem o resultado em texto. O diagrama da esteira é decorativo, porque a lista de peças, esperas e estados já diz tudo. Acertos, erros e metas são anunciados.
- **Cor:** certo, errado, falta e sobra vêm sempre com ícone e palavra. Os medidores dizem o valor e o combinado por escrito.
- **Movimento:** o jogo respeita "reduzir movimento" do sistema e tem o próprio ajuste. Nada pisca mais de três vezes por segundo.
- **Som:** desligável e nunca a única pista.
- **Leitura:** ajustes de texto maior e alto contraste; corpo a partir de 16 px; linguagem simples, com cada termo explicado antes do uso.
- **Tempo:** nenhuma etapa tem limite de tempo.
- **Toque:** botões principais com 44 px ou mais; a matriz de permissões se reorganiza no celular para caber sem rolagem lateral.

## Limites conhecidos

- Os testes automáticos não substituem pessoas. Ainda faltam testes com usuários de leitores de tela e em celular de verdade.
- O nome dos mundos fica em inglês, marcado com `lang="en"`, como no GDD.

Encontrou uma barreira? Abra uma issue contando o que aconteceu, o navegador e a tecnologia que você usa.
