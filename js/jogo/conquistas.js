// Termite.cicd: insígnias. Celebram competências que o próprio jogo consegue observar (concluir um mundo,
// prever bem com certeza, resolver casos novos sem ajuda, revisar). Não liberam nada (GDD: XP não substitui domínio).
import { L } from './i18n.js';
import { h, icone } from './ui.js';

const doMundo = (no, nome, desc) => ({
  id: `mundo-${no}`, maquina: no, nome, desc,
  medir: (C, st) => {
    const m = C.mundos.find(x => x.numero === no);
    const ids = m?.missoes || [];
    return { feitos: ids.filter(id => st.missoes[id]?.concluida).length, total: ids.length };
  },
});
const previsoes = st => Object.values(st.missoes).flatMap(r => Object.values(r.previsoes || {})).filter(p => p && typeof p === 'object');

export const CONQUISTAS = [
  doMundo('01', { pt: 'Caminho mapeado', en: 'Path mapped' }, { pt: 'Concluiu o Mundo 01: fluxo, espera e medidas de entrega.', en: 'Completed World 01: flow, waiting and delivery metrics.' }),
  doMundo('02', { pt: 'Lotes pequenos', en: 'Small batches' }, { pt: 'Concluiu o Mundo 02: lotes, dependências e limite de trabalho.', en: 'Completed World 02: batches, dependencies and work limits.' }),
  doMundo('03', { pt: 'Um trilho só', en: 'One single track' }, { pt: 'Concluiu o Mundo 03: integração frequente, revisão e versões.', en: 'Completed World 03: frequent integration, review and versions.' }),
  doMundo('04', { pt: 'Mesma peça, sempre', en: 'Same part, always' }, { pt: 'Concluiu o Mundo 04: build reproduzível, cache e artefato.', en: 'Completed World 04: reproducible builds, cache and artifacts.' }),
  doMundo('05', { pt: 'Falhar cedo', en: 'Fail early' }, { pt: 'Concluiu o Mundo 05: ordem dos testes e critérios de qualidade.', en: 'Completed World 05: test order and quality gates.' }),
  doMundo('06', { pt: 'Esteira montada', en: 'Line assembled' }, { pt: 'Concluiu o Mundo 06: gatilhos, dependências e paralelismo.', en: 'Completed World 06: triggers, dependencies and parallelism.' }),
  doMundo('07', { pt: 'Bem embalado', en: 'Well packed' }, { pt: 'Concluiu o Mundo 07: imagens, camadas e digests.', en: 'Completed World 07: images, layers and digests.' }),
  doMundo('08', { pt: 'Porta controlada', en: 'Controlled gate' }, { pt: 'Concluiu o Mundo 08: entrega, implantação e liberação gradual.', en: 'Completed World 08: delivery, deployment and gradual release.' }),
  doMundo('09', { pt: 'Estado desejado', en: 'Desired state' }, { pt: 'Concluiu o Mundo 09: Kubernetes, probes e GitOps.', en: 'Completed World 09: Kubernetes, probes and GitOps.' }),
  doMundo('10', { pt: 'Planta aprovada', en: 'Blueprint approved' }, { pt: 'Concluiu o Mundo 10: plano, estado e divergência.', en: 'Completed World 10: plan, state and drift.' }),
  doMundo('11', { pt: 'Sinais combinados', en: 'Combined signals' }, { pt: 'Concluiu o Mundo 11: métricas, logs, traces e alertas.', en: 'Completed World 11: metrics, logs, traces and alerts.' }),
  doMundo('12', { pt: 'De volta ao ar', en: 'Back on air' }, { pt: 'Concluiu o Mundo 12: rollback, orçamento de erro e aprendizado.', en: 'Completed World 12: rollback, error budget and learning.' }),
  doMundo('13', { pt: 'Lacre intacto', en: 'Seal intact' }, { pt: 'Concluiu o Mundo 13: segredos, dependências e proveniência.', en: 'Completed World 13: secrets, dependencies and provenance.' }),
  {
    id: 'calibrado', icone: 'relogio',
    nome: { pt: 'Intuição calibrada', en: 'Calibrated instinct' },
    desc: { pt: 'Acertou 8 previsões antes de ver o resultado.', en: 'Got 8 predictions right before seeing the result.' },
    fazer: { pt: 'Acerte 8 previsões antes de ver o resultado.', en: 'Get 8 predictions right before seeing the result.' },
    medir: (C, st) => ({ feitos: Math.min(previsoes(st).filter(p => p.certa).length, 8), total: 8 }),
  },
  {
    id: 'surpresa', icone: 'volta',
    nome: { pt: 'Mudou de ideia', en: 'Changed your mind' },
    desc: { pt: 'Teve certeza, viu que não era bem assim e seguiu até o fim da missão. Duas vezes.', en: 'Was sure, saw it was not quite so, and carried on to the end of the mission. Twice.' },
    fazer: { pt: 'Tenha certeza, descubra que não era bem assim e siga até o fim da missão. Duas vezes.', en: 'Be sure, find out it was not quite so, and carry on to the end of the mission. Twice.' },
    medir: (C, st) => ({ feitos: Math.min(Object.values(st.missoes).filter(r => r.concluida && Object.values(r.previsoes || {}).some(p => p?.conf === 3 && !p.certa)).length, 2), total: 2 }),
  },
  {
    id: 'autonomia', icone: 'engrenagem',
    nome: { pt: 'Por conta própria', en: 'On your own' },
    desc: { pt: 'Resolveu 3 casos novos sem abrir nenhuma pista.', en: 'Solved 3 new cases without opening any hint.' },
    fazer: { pt: 'Resolva 3 casos novos sem abrir nenhuma pista.', en: 'Solve 3 new cases without opening any hint.' },
    medir: (C, st) => ({ feitos: Math.min(Object.values(st.missoes).filter(r => r.transf && !r.transf.pista).length, 3), total: 3 }),
  },
  {
    id: 'memoria', icone: 'lanterna',
    nome: { pt: 'Lanterna acesa', en: 'Lantern lit' },
    desc: { pt: 'Fez a revisão em 3 dias diferentes.', en: 'Did the review on 3 different days.' },
    fazer: { pt: 'Faça a revisão em 3 dias diferentes.', en: 'Do the review on 3 different days.' },
    medir: (C, st) => ({ feitos: Math.min((st.revisoes || []).length, 3), total: 3 }),
  },
];

export function calcularConquistas(C, st) {
  return CONQUISTAS.map(c => {
    const { feitos, total } = c.medir(C, st);
    return { ...c, feitos, total, ganha: total > 0 && feitos >= total };
  }).filter(c => c.total > 0); // mundos que ainda não estão no jogo não mostram insígnia
}
export const idsGanhas = (C, st) => new Set(calcularConquistas(C, st).filter(c => c.ganha).map(c => c.id));
export const novasDesde = (C, st, antes) => calcularConquistas(C, st).filter(c => c.ganha && !antes.has(c.id));

// Selo: uma medalha de chapa com a máquina do mundo (ou o ícone da competência) cravada no meio
export function seloSVG(c, ganha = true) {
  return h('span', { class: `selo-chapa${ganha ? ' ganha' : ''}`, 'aria-hidden': 'true' }, c.maquina ? h('img', { src: new URL(`../../img/maquinas/${c.maquina}.webp`, import.meta.url).href, alt: '', width: 300, height: 270, loading: 'lazy' }) : icone(c.icone));
}

// Enquanto não foi ganha, a descrição diz o que falta fazer, e não o que já foi feito
const pendente = c => c.maquina
  ? L(c.desc.pt.replace(/^Concluiu/, 'Conclua'), c.desc.en.replace(/^Completed/, 'Complete'))
  : L(c.fazer.pt, c.fazer.en);

const rotuloProgresso = c => c.ganha ? L('Conquistada', 'Earned') : L(`${c.feitos} de ${c.total}`, `${c.feitos} of ${c.total}`);

// Seção do mapa com todas as conquistas e quanto falta para cada uma
export function secaoConquistas(C, st) {
  const lista = calcularConquistas(C, st);
  const n = lista.filter(c => c.ganha).length;
  return h('section', { class: 'conquistas', 'aria-labelledby': 'conq-t' },
    h('div', { class: 'conq-cab' }, h('h2', { id: 'conq-t' }, L('Conquistas', 'Achievements')),
      h('p', { class: 'small' }, L(`${n} de ${lista.length}. Marcam o caminho; não liberam nada.`, `${n} of ${lista.length}. They mark the path; they don't unlock anything.`))),
    h('ul', { class: 'conq-lista' }, lista.map(c => h('li', { class: `conq ${c.ganha ? 'ganha' : ''}` },
      seloSVG(c, c.ganha),
      h('div', {}, h('b', {}, L(c.nome.pt, c.nome.en)), h('p', {}, c.ganha ? L(c.desc.pt, c.desc.en) : pendente(c)),
        h('p', { class: 'conq-prog' }, rotuloProgresso(c),
          c.ganha ? null : h('progress', { class: 'barra', max: c.total, value: c.feitos, 'aria-hidden': 'true' })))))));
}

// Cartão que aparece quando uma conquista nova chega (fim de missão ou de revisão)
export function avisoNovas(novas) {
  if (!novas.length) return null;
  return h('div', { class: 'conq-nova', role: 'status' },
    ...novas.map(c => h('div', { class: 'conq-nova-item' }, seloSVG(c, true),
      h('div', {}, h('p', { class: 'kicker' }, L('Nova conquista', 'New achievement')), h('b', {}, L(c.nome.pt, c.nome.en)), h('p', {}, L(c.desc.pt, c.desc.en))))));
}
