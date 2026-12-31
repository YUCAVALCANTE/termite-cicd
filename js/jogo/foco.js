// Termite.cicd: tela focada das lições, missões e do diagnóstico (o mesmo jeito do Coral.py e do Silk.web):
// topo com "fechar", trilha e contador; barra de progresso; conteúdo no centro; botão principal fixo embaixo.
import { oiDaTela } from './espera.js';
import { L } from './i18n.js';
import { h, limpar, icone } from './ui.js';

export const maquinaNoPiso = n => h('div', { class: 'piso-maquina', 'aria-hidden': 'true' }, h('img', { src: MAQUINA(n), alt: '', width: 300, height: 270 }));
const MAQUINA = n => new URL(`../../img/maquinas/${n}.webp`, import.meta.url).href;

// mundo: número do mundo; a máquina dele fica no piso, à esquerda, e os caixotes prontos se empilham à direita.
export function abrirFoco(raiz, { trilha, contador, fechar = '#/', mundo = null }) {
  document.body.classList.add('em-foco');
  const barra = h('div', { class: 'foco-barra-int' });
  const corpo = h('div', { class: 'foco-corpo' });
  const rodape = h('div', { class: 'foco-rodape-int' });
  const pilha = h('div', { class: 'piso-pilha', 'aria-hidden': 'true' });
  const cont = h('p', { class: 'foco-contador' }, ...[].concat(contador || ''));
  limpar(raiz).append(h('div', { class: 'foco' },
    h('header', { class: 'foco-topo' },
      h('a', { class: 'foco-fechar', href: fechar, 'aria-label': L('Fechar e voltar ao início', 'Close and go back home') }, icone('fechar')),
      h('a', { class: 'voltar-cf foco-cf', href: '/code-fauna/', 'aria-label': L('Voltar para a Code Fauna', 'Back to Code Fauna') }, h('span', { 'aria-hidden': 'true' }, '<'), h('span', { class: 'vt', 'aria-hidden': 'true' }, ' Code Fauna')),
      h('p', { class: 'foco-trilha' }, h('b', {}, 'Termite.cicd'), h('span', { class: 'barra', 'aria-hidden': 'true' }, ' / '), h('span', { class: 'visualmente-oculto' }, ' · '), trilha || ''),
      cont),
    h('div', { class: 'foco-barra', role: 'progressbar', 'aria-label': L('Progresso', 'Progress'), 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0' }, barra),
    h('div', { class: 'foco-conteudo' },
      mundo ? maquinaNoPiso(mundo) : null,
      corpo, pilha),
    h('footer', { class: 'foco-rodape' }, rodape)));
  oiDaTela(raiz.firstChild, () => [...corpo.querySelectorAll('.fala-bicho')], () => {});
  const caixaBarra = barra.parentElement;
  return {
    corpo, rodape,
    progresso(frac) {
      const p = Math.max(0, Math.min(1, frac));
      barra.style.width = `${(p * 100).toFixed(1)}%`;
      caixaBarra.setAttribute('aria-valuenow', String(Math.round(p * 100)));
    },
    contador(txt) { cont.textContent = txt; },
    pilha(n) { limpar(pilha).append(...Array.from({ length: Math.min(n, 6) }, () => h('i', { class: 'caixote' }))); },
  };
}

export function fecharFoco() { document.body.classList.remove('em-foco'); }
