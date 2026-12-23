# Como contribuir

1. Abra uma issue contando o que quer mudar (erro de conteúdo, tradução, acessibilidade, ideia de missão).
2. Faça um fork, crie uma branch com nome descritivo e mande um pull request para a `main`.
3. Missões ficam em `ferramentas/missoes_*.py` e o projeto em `ferramentas/projeto_final.py`. Depois de mudar, rode `python3 ferramentas/gerar_missoes.py`, `python3 ferramentas/gerar_aulas.py` e `python3 ferramentas/gerar_pagina.py`. A ementa fica em `ementa/conteudo/` (rode `python3 ementa/scripts/gerar.py`). Não edite os arquivos gerados à mão.
4. Com o site servido localmente, rode os testes do [README](README.md). O check `conteudo` do CI precisa passar.

Regras de conteúdo: todo texto em português e inglês; resultado de bancada calculado, nunca fixo no texto; nada de senha, chave ou endereço real; tudo jogável só com teclado; cor nunca como único sinal; linguagem simples, para quem nunca publicou um sistema. O currículo segue o [GDD](docs/gdd/termite-cicd.md): mudanças de currículo começam lá, e a cópia do hub muda junto.

Ao contribuir, você concorda em licenciar o código sob AGPL-3.0 e o conteúdo sob CC BY-NC-SA 4.0.
