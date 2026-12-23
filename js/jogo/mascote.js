// Termite.cicd: o cupim alado Termite com vida. No início e no fim da missão ele é o desenho inteiro em SVG
// (img/bichos/termite.svg): bate as asas, respira, pisca, mexe as antenas e acompanha o ponteiro com os olhos.
// Nas conversas e nos retornos entra a mesma arte em imagem, com movimento só de CSS, para não pesar no celular.
// Tudo é decorativo (aria-hidden) e para com "reduzir movimento" ou com as animações desligadas.
import { h } from './ui.js';

const ARTE = n => new URL(`../../img/bichos/${n}`, import.meta.url).href;
let desenho = null;
const buscar = () => (desenho = desenho || fetch(ARTE('termite.svg')).then(r => r.text()).then(x => new DOMParser().parseFromString(x, 'image/svg+xml').documentElement));
const vivos = new Set();
const parado = () => document.documentElement.classList.contains('sem-movimento') || matchMedia('(prefers-reduced-motion: reduce)').matches;

export const figura = (quem, classe = '') => h('img', { class: `bicho bicho-${quem} ${classe}`, src: ARTE(`${quem}.webp`), alt: '', decoding: 'async' });

// pose: 'acerto' (corpo e caixote erguidos) ou 'erro' (examina o caixote tombado com a lanterna); vale para o tamanho mini
export function termiteAnimado({ tamanho = 'medio', chegar = false, pose = null } = {}) {
  const el = h('div', { class: `termite-vivo termite-${tamanho}`, 'aria-hidden': 'true' });
  const api = {
    el, olhos: [],
    reagir(estado, ms = 1300) {
      if (!el.isConnected) return;
      el.classList.remove('m-feliz', 'm-pensa', 'm-chega');
      void el.offsetWidth; // reinicia a animação se a mesma reação vier duas vezes
      el.classList.add(`m-${estado}`);
      clearTimeout(api._t);
      api._t = setTimeout(() => el.classList.remove(`m-${estado}`), ms);
    },
    falar() { api.reagir('feliz', 900); },
  };
  if (chegar) el.classList.add('m-chega');
  if (tamanho === 'mini') { el.append(figura(pose ? `termite-${pose}` : 'termite')); return api; }
  el.append(figura('termite')); // enquanto o SVG não chega (ou sem rede), a imagem já está no lugar
  buscar().then(d => {
    const svg = document.importNode(d, true);
    svg.setAttribute('focusable', 'false');
    el.replaceChildren(svg);
    api.olhos = [...svg.querySelectorAll('.m-pupila')];
    vivos.add(api);
  }).catch(() => {});
  return api;
}

let quadro = 0, px = 0, py = 0;
function olhar() {
  quadro = 0;
  if (parado()) return;
  for (const a of [...vivos]) {
    if (!a.el.isConnected) { vivos.delete(a); continue; }
    const r = a.el.getBoundingClientRect();
    const dx = px - (r.left + r.width * .24), dy = py - (r.top + r.height * .6), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260) * 5;
    a.olhos.forEach(o => o.setAttribute('transform', `translate(${(dx / d * k).toFixed(1)} ${(dy / d * k).toFixed(1)})`));
  }
}
addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; if (!quadro) quadro = requestAnimationFrame(olhar); }, { passive: true });
