// Termite.cicd: o pacote do projeto final em Markdown (GDD: configurações, diagrama, registro de decisões e análise do incidente).
// Função pura: recebe o projeto, as respostas e a avaliação, e devolve o texto. Nada sai do navegador.
import { tx, L } from './i18n.js';

const limpo = t => String(t ?? '').replace(/\*\*/g, '');

export function montarPacote(P, resp, av) {
  const linhas = [`# ${tx(P.titulo)}`, '', L(`Projeto final do Termite.cicd · ${av.nota} de 100 pontos`, `Termite.cicd final project · ${av.nota} out of 100 points`), '',
    `## ${L('O serviço recebido', 'The service received')}`, '', ...P.dossie.map(d => `- ${limpo(tx(d))}`), ''];
  for (const c of P.criterios) {
    linhas.push(`## ${tx(c.nome)} (${av.porCrit[c.id]} / ${c.pontos})`, '');
    if (c.falha) linhas.push(`### ${L('A falha', 'The failure')}`, '', tx(c.falha.texto), '', ...c.falha.fatos.map(f => `- ${limpo(tx(f))}`), '');
    for (const q of P.perguntas.filter(x => x.criterio === c.id)) {
      const r = resp[q.id];
      linhas.push(`### ${tx(q.titulo)}`, '', limpo(tx(q.pergunta)), '');
      if (q.resposta.tipo === 'bancada') linhas.push(r?.feito ? `\`\`\`\n${r.texto || L('resolvida', 'solved')}\n\`\`\`` : L('_Não resolvida._', '_Not solved._'));
      else if (q.resposta.tipo === 'escolha') linhas.push(`${L('**Decisão:**', '**Decision:**')} ${limpo(tx(q.resposta.opcoes[r]?.texto) || L('sem resposta', 'no answer'))}`);
      else linhas.push(`${L('**Resposta:**', '**Answer:**')} ${r ?? L('sem resposta', 'no answer')}`);
      linhas.push('');
    }
  }
  linhas.push(`## ${L('Diagrama', 'Diagram')}`, '', '```mermaid', 'flowchart LR',
    ...L('A[Mudança] --> B[Montar uma vez]|B --> C[Testes]|A --> D[Procurar segredos]|B --> E[Lacrar]|C --> F{Portão}|D --> F|E --> F|F --> G[5% dos pacientes]|G --> H[Todos]|G -. falhou .-> I[Versão anterior]',
      'A[Change] --> B[Build once]|B --> C[Tests]|A --> D[Scan for secrets]|B --> E[Seal]|C --> F{Gate}|D --> F|E --> F|F --> G[5% of patients]|G --> H[Everyone]|G -. failed .-> I[Previous version]').split('|').map(x => `  ${x}`),
    '```', '', L('Serviço, pessoas e dados fictícios, criados para o jogo.', 'Fictional service, people and data, created for the game.'), '');
  return linhas.join('\n');
}
