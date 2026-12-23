// Termite.cicd: projeto final, o Mundo 14 (GDD: rubrica de 100 pontos, 30/25/25/20, aprovação com 75 e sem erro crítico;
// pode revisar e reenviar). Abre depois das missões. Aprovado, entra no progresso como missoes["projeto-final"]
// = { concluida: true, nota }, e é assim que o banco confere o certificado (mínimo = missões + 1).
// Um critério com "falha" só abre quando os anteriores têm resposta. Perguntas do tipo "bancada" guardam { feito, texto }.
// No fim, o pacote da fábrica (configurações, diagrama, decisões e análise) pode ser baixado em Markdown.
import { tx, L, t } from './i18n.js';
import { h, limpar, rico, anunciar, retorno, fala, icone } from './ui.js';
import { conferirNumero } from './logica.js';
import { criarBancada } from './bancadas.js';
import { montarPacote } from './pacote.js';
import * as E from './estado.js';

export const ID_PROJETO = 'projeto-final';
export const projetoAprovado = () => !!E.estado().missoes[ID_PROJETO]?.concluida;
export const missoesFeitas = C => C.ordem.every(id => E.estado().missoes[id]?.concluida);

export async function carregarProjeto() {
  return (await fetch(new URL('../../conteudo/projeto.json', import.meta.url))).json();
}

// Nota de um conjunto de respostas: pontos por critério e erros críticos
export function avaliar(P, resp) {
  const porCrit = Object.fromEntries(P.criterios.map(c => [c.id, 0]));
  const criticos = [], erradas = [];
  for (const q of P.perguntas) {
    const r = resp[q.id];
    let ok = false;
    if (q.resposta.tipo === 'escolha') {
      const o = q.resposta.opcoes[r];
      ok = !!o?.ok;
      if (o?.critico) criticos.push(q.id);
    } else if (q.resposta.tipo === 'bancada') ok = !!r?.feito;
    else ok = r != null && conferirNumero(r, q.resposta).ok;
    if (ok) porCrit[q.criterio] += q.pontos; else erradas.push(q.id);
  }
  const nota = Object.values(porCrit).reduce((a, b) => a + b, 0);
  return { nota, porCrit, criticos, erradas, aprovado: nota >= P.minimo && !criticos.length };
}

export const respondida = (q, r) => (q.resposta.tipo === 'escolha' ? Number.isInteger(r) : q.resposta.tipo === 'bancada' ? !!r?.feito : String(r ?? '').trim() !== '');

export function telaProjeto(C, P, raiz) {
  const st = E.estado();
  const voltar = h('a', { class: 'voltar', href: '#/' }, icone('volta'), ' ', t('voltarMapa'));
  if (!missoesFeitas(C)) {
    const feitas = C.ordem.filter(id => st.missoes[id]?.concluida).length;
    limpar(raiz).append(h('article', { class: 'pagina-projeto envelope' }, voltar,
      h('p', { class: 'sobre' }, L('Projeto final', 'Final project')), h('h1', { tabindex: '-1' }, tx(P.titulo)),
      h('p', { class: 'lead' }, L(`O projeto final abre quando as ${C.ordem.length} missões estiverem concluídas. Você já concluiu ${feitas}.`, `The final project opens once all ${C.ordem.length} missions are complete. You've completed ${feitas}.`)),
      h('div', { class: 'acoes esq' }, h('a', { class: 'btn primario', href: '#/' }, L('Seguir a jornada', 'Continue the journey')))));
    return;
  }
  const reg = st.missoes[ID_PROJETO] || {};
  const resp = { ...(reg.respostas || {}) };
  const resultado = h('div', { class: 'projeto-resultado', 'aria-live': 'polite' });
  const retornos = {};

  const guardar = () => {
    const atual = E.estado().missoes[ID_PROJETO] || { etapas: {}, transf: null, previsoes: {}, erros: [], passo: 0 };
    atual.respostas = { ...resp };
    E.estado().missoes[ID_PROJETO] = atual;
    E.salvar();
    const aviso = abertos.map(f => f()).filter(Boolean).join('. ');
    if (aviso) anunciar(L(`${aviso}. Um trecho novo abriu mais abaixo.`, `${aviso}. A new section has opened below.`));
  };
  // O que a bancada montou, em texto, para o pacote: a configuração escrita ou a lista na ordem escolhida
  const textoBancada = el => {
    const cod = el.querySelector('pre code')?.textContent;
    if (cod) return cod.slice(0, 2400);
    const marcados = [...el.querySelectorAll('input:checked')].map(i => i.closest('label')?.querySelector('b, span')?.textContent.trim());
    const itens = marcados.length ? marcados : [...el.querySelectorAll('li b')].map(b => b.textContent.trim());
    return itens.filter(Boolean).map((x, i) => `${i + 1}. ${x}`).join('\n').slice(0, 2400);
  };
  const baixar = () => {
    const url = URL.createObjectURL(new Blob([montarPacote(P, resp, avaliar(P, resp))], { type: 'text/markdown;charset=utf-8' }));
    const a = h('a', { href: url, download: L('fabrica-completa.md', 'complete-factory.md') });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    anunciar(L('Pacote baixado.', 'Package downloaded.'));
  };
  const botaoPacote = () => h('button', { class: 'btn', type: 'button', 'data-pacote': '', onclick: baixar }, L('Baixar o pacote da fábrica', 'Download the factory package'));

  const blocoPergunta = (q, n) => {
    const ret = h('div', { class: 'proj-retorno' });
    retornos[q.id] = ret;
    const idTit = `pq-${q.id}`;
    let corpo;
    if (q.resposta.tipo === 'escolha') {
      const grupo = h('div', { class: 'opcoes', role: 'radiogroup', 'aria-labelledby': idTit });
      const botoes = q.resposta.opcoes.map((o, k) => h('button', { class: `opcao proj-op-${k}`, type: 'button', role: 'radio', 'aria-checked': String(resp[q.id] === k), onclick: () => {
        resp[q.id] = k; botoes.forEach((x, j) => x.setAttribute('aria-checked', String(j === k))); limpar(ret); guardar();
      } }, h('span', { class: 'opcao-letra', 'aria-hidden': 'true' }, 'ABCDE'[k]), rico(o.texto, 'span')));
      grupo.append(...botoes);
      corpo = grupo;
    } else if (q.resposta.tipo === 'bancada') {
      const nota = h('div', { class: 'proj-feita' });
      const pintarNota = () => limpar(nota).append(resp[q.id]?.feito ? h('p', { class: 'small' }, icone('certo'), ' ', L('Resolvida e guardada no pacote. Pode refazer, se quiser.', 'Solved and saved in the package. You can redo it if you like.')) : '');
      const jaFeita = !!resp[q.id]?.feito;
      const b = criarBancada(q.bancada, { aoMeta: () => { resp[q.id] = { feito: true, texto: textoBancada(b.el) }; pintarNota(); limpar(ret); guardar(); } });
      if (jaFeita) pintarNota();
      corpo = h('div', { class: 'proj-bancada', role: 'group', 'aria-labelledby': idTit }, b.el, nota);
    } else {
      const inp = h('input', { id: `pn-${q.id}`, type: 'text', inputmode: 'decimal', autocomplete: 'off', class: 'campo-num', value: resp[q.id] ?? '' });
      inp.addEventListener('input', () => { resp[q.id] = inp.value; limpar(ret); guardar(); });
      corpo = h('p', { class: 'campo' }, h('label', { for: inp.id }, t('suaResposta')), inp);
    }
    return h('div', { class: 'proj-pergunta', 'data-q': q.id },
      h('p', { class: 'proj-pontos' }, L(`Pergunta ${n} · vale ${q.pontos} pontos`, `Question ${n} · worth ${q.pontos} points`)),
      rico(q.pergunta, 'p', { class: 'pergunta-final', id: idTit }),
      corpo, ret);
  };

  let n = 0;
  const abertos = [];
  const secoes = P.criterios.map((c, i) => {
    const antes = P.perguntas.filter(q => P.criterios.findIndex(x => x.id === q.criterio) < i);
    const conteudo = h('div', { class: 'proj-dentro' }, c.falha ? h('div', { class: 'proj-falha' }, fala('muralha', h('p', {}, h('b', {}, tx(c.falha.titulo), '. '), tx(c.falha.texto))), h('ul', { class: 'proj-fatos' }, c.falha.fatos.map(f => rico(f, 'li')))) : null,
      P.perguntas.filter(q => q.criterio === c.id).map(q => blocoPergunta(q, ++n)));
    const espera = h('p', { class: 'proj-espera' }, L('Este trecho abre quando as perguntas anteriores tiverem resposta.', 'This section opens once the earlier questions have an answer.'));
    const trava = P.criterios.slice(0, i + 1).some(x => x.falha);
    abertos.push(() => { const ok = !trava || antes.every(q => respondida(q, resp[q.id])); const mudou = conteudo.hidden && ok; conteudo.hidden = !ok; espera.hidden = ok; return mudou && c.falha ? tx(c.falha.titulo) : ''; });
    return h('section', { class: 'cartao proj-criterio', 'aria-labelledby': `pc-${c.id}` },
      h('h2', { id: `pc-${c.id}` }, tx(c.nome), h('span', { class: 'proj-peso' }, ` · ${c.pontos} ${L('pontos', 'points')}`)),
      h('p', { class: 'small' }, tx(c.desc)), espera, conteudo);
  });
  abertos.forEach(f => f());

  const mostrarResultado = (av, anunciarJa) => {
    const linhas = P.criterios.map(c => h('tr', {}, h('th', { scope: 'row' }, tx(c.nome)), h('td', { class: 'num' }, `${av.porCrit[c.id]} / ${c.pontos}`)));
    const titulo = av.aprovado ? L(`Aprovado: ${av.nota} de 100`, `Passed: ${av.nota} out of 100`) : L(`Ainda não: ${av.nota} de 100`, `Not yet: ${av.nota} out of 100`);
    const motivo = av.aprovado
      ? L('A fábrica está completa e a versão saiu na revoada. O certificado já pode ser emitido.', 'The factory is complete and the version left with the swarm. The certificate can now be issued.')
      : av.criticos.length
        ? L('Há um erro crítico: ele reprova mesmo com nota alta. Leia o retorno nas perguntas marcadas, revise e envie de novo.', 'There\'s a critical error: it fails the project even with a high score. Read the feedback on the marked questions, revise and resubmit.')
        : L(`Para aprovar são ${P.minimo} pontos. Leia o retorno nas perguntas marcadas, revise e envie de novo.`, `You need ${P.minimo} points to pass. Read the feedback on the marked questions, revise and resubmit.`);
    limpar(resultado).append(h('section', { class: `cartao proj-nota ${av.aprovado ? 'aprovado' : 'revisar'}`, 'aria-labelledby': 'proj-nota-t' },
      av.aprovado ? fala('batuque', h('p', {}, motivo)) : null,
      h('h2', { id: 'proj-nota-t', tabindex: '-1' }, titulo),
      av.aprovado ? null : h('p', {}, motivo),
      h('table', { class: 'tab-dados proj-rubrica' }, h('caption', {}, L('Rubrica', 'Rubric')), h('tbody', {}, linhas)),
      av.aprovado ? h('div', { class: 'acoes esq' }, h('a', { class: 'btn primario', href: '#/certificado' }, L('Ver o certificado', 'See the certificate')), botaoPacote()) : null));
    for (const q of P.perguntas) {
      const ret = retornos[q.id];
      limpar(ret);
      if (!av.erradas.includes(q.id)) continue;
      let fb;
      if (q.resposta.tipo === 'escolha') fb = q.resposta.opcoes[resp[q.id]]?.fb || L('Escolha uma das opções.', 'Choose one of the options.');
      else if (q.resposta.tipo === 'bancada') fb = L('A bancada ainda não foi resolvida. Siga as notas dela e confira de novo.', 'The bench has not been solved yet. Follow its notes and check again.');
      else {
        const c = resp[q.id] != null ? conferirNumero(resp[q.id], q.resposta) : { motivo: 'invalido' };
        fb = c.motivo === 'invalido' ? t('numeroInvalido') : (c.erro?.fb || L('Refaça a conta com os números do dossiê.', 'Redo the calculation with the dossier\'s numbers.'));
      }
      ret.append(retorno(av.criticos.includes(q.id) ? 'nao' : 'aviso', av.criticos.includes(q.id) ? L('Erro crítico', 'Critical error') : L('Revise', 'Revise'), fb));
    }
    if (anunciarJa) { anunciar(`${titulo}. ${motivo}`); resultado.querySelector('h2')?.focus(); }
  };

  const enviar = h('button', { class: 'btn primario btn-largo proj-enviar', type: 'button', onclick: () => {
    const av = avaliar(P, resp);
    const atual = E.estado().missoes[ID_PROJETO] || { etapas: {}, transf: null, previsoes: {}, erros: [], passo: 0 };
    atual.respostas = { ...resp };
    atual.tentativas = (atual.tentativas || 0) + 1;
    atual.nota = Math.max(atual.nota || 0, av.nota);
    if (av.aprovado && !atual.concluida) { atual.concluida = true; atual.concluidaEm = Date.now(); }
    E.estado().missoes[ID_PROJETO] = atual;
    E.registrarAtividade();
    E.salvar();
    mostrarResultado(av, true);
  } }, reg.tentativas ? L('Enviar de novo', 'Resubmit') : L('Entregar a fábrica', 'Hand in the factory'));

  limpar(raiz).append(h('article', { class: 'pagina-projeto envelope' }, voltar,
    h('p', { class: 'sobre' }, L('Mundo 14 · Projeto final', 'World 14 · Final project')),
    h('h1', { tabindex: '-1' }, tx(P.titulo)),
    fala('batuque', rico(P.abertura)),
    h('section', { class: 'cartao dossie', 'aria-labelledby': 'dossie-t' },
      h('h2', { id: 'dossie-t' }, L('Dossiê do caso', 'Case dossier')),
      h('ul', {}, P.dossie.map(d => rico(d, 'li')))),
    h('section', { class: 'cartao proj-regras', 'aria-labelledby': 'regras-t' },
      h('h2', { id: 'regras-t' }, L('Como o projeto é avaliado', 'How the project is marked')),
      h('p', {}, L(`São ${P.perguntas.length} perguntas em ${P.criterios.length} critérios, somando 100 pontos. Aprovação com ${P.minimo} pontos ou mais.`, `There are ${P.perguntas.length} questions across ${P.criterios.length} criteria, adding up to 100 points. You pass with ${P.minimo} points or more.`)),
      rico(P.criticos),
      h('p', { class: 'small' }, L('Pode revisar e enviar de novo quantas vezes quiser; vale a melhor nota.', 'You can revise and resubmit as many times as you like; the best score counts.'))),
    ...secoes,
    h('div', { class: 'acoes' }, enviar),
    resultado));
  if (reg.tentativas) mostrarResultado(avaliar(P, resp), false);
}
