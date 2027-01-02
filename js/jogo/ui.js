// Termite.cicd: peças de tela.
import { t, tx, L } from './i18n.js';
import { termiteAnimado, figura } from './mascote.js';
import { icone } from './icones.js';
import { som } from './som.js';

// Texto com `código` vira <code>; nos atributos (rótulos de leitor de tela) os acentos graves saem.
const comCodigo = txt => String(txt).split(/(`[^`]+`)/).filter(Boolean).map(p => {
  if (!/^`[^`]+`$/.test(p)) return document.createTextNode(p);
  const c = document.createElement('code'); c.textContent = p.slice(1, -1); return c;
});

export function h(tag, attrs = {}, ...filhos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else el.setAttribute(k, v === true ? '' : k === 'aria-label' ? String(v).replace(/`/g, '') : v);
  }
  for (const f of filhos.flat(Infinity)) if (f != null && f !== false) el.append(...(f instanceof Node ? [f] : comCodigo(f)));
  return el;
}

// Elementos SVG (h() cria HTML)
const NS = 'http://www.w3.org/2000/svg';
export function s(tag, attrs = {}, ...filhos) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const f of filhos.flat(Infinity)) if (f != null && f !== false) el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  return el;
}

let vivo;
export function anunciar(msg) {
  vivo = vivo || document.getElementById('anuncio');
  if (!vivo) return;
  vivo.textContent = '';
  setTimeout(() => { vivo.textContent = msg; }, 50);
}

// Ação sem volta: o primeiro clique só pergunta e quem confirma é outro clique, separado.
// Duplo clique, toque duplo e tecla segurada contam como um clique só.
export function cliqueSeparado() {
  let ultimo = -1e9;
  return e => { const colado = e.detail > 1 || e.timeStamp - ultimo < 600; ultimo = e.timeStamp; return !colado; };
}

// Esvazia o elemento e devolve um append que ignora null/false (o append nativo escreveria "null")
export const limpar = el => {
  el.replaceChildren();
  return { append: (...k) => { el.append(...k.flat(Infinity).filter(x => x != null && x !== false)); return el; } };
};

export function svgUso(simbolo, viewBox, classe) {
  return s('svg', { viewBox, 'aria-hidden': 'true', class: classe }, s('use', { href: `#${simbolo}` }));
}

const QUEM = { termite: 'quemTermite', muralha: 'quemMuralha', lume: 'quemLume', batuque: 'quemBatuque' };
export const nomeQuem = q => t(QUEM[q] || 'quemTermite');

export function fala(quem, ...conteudo) {
  // a personagem fica no piso da câmara e segura a ficha de papel do pedido
  return h('div', { class: `fala fala-${quem}` }, h('div', { class: 'fala-bicho', 'aria-hidden': 'true' }, figura(QUEM[quem] ? quem : 'termite')),
    h('div', { class: 'ficha' }, h('p', { class: 'fala-quem' }, nomeQuem(quem)), ...conteudo));
}

// Texto do conteúdo com **destaque** (só negrito; nada de HTML vindo do JSON)
export function rico(o, tag = 'p', attrs = {}) {
  const el = h(tag, attrs);
  String(tx(o)).split(/(\*\*[^*]+\*\*)/).forEach(p => {
    if (/^\*\*[^*]+\*\*$/.test(p)) el.append(h('strong', {}, p.slice(2, -2)));
    else if (p) el.append(...comCodigo(p));
  });
  return el;
}

// A explicação nunca fica escondida atrás do rodapé: se nasceu fora da vista, a página rola só o necessário
function aparecer(el) {
  requestAnimationFrame(() => requestAnimationFrame(() => el.scrollIntoView({ block: 'nearest' })));
  return el;
}

export function retorno(tipo, titulo, ...texto) {
  const corpo = [h('p', { class: 'retorno-titulo' }, tipo === 'ok' ? icone('certo') : tipo === 'nao' ? icone('errado') : icone('alerta'), titulo), ...texto.filter(Boolean).map(x => typeof x === 'string' || (x && !(x instanceof Node)) ? rico(x) : x)];
  if (tipo !== 'ok' && tipo !== 'nao') return aparecer(h('div', { class: `retorno retorno-${tipo}`, role: 'status' }, ...corpo));
  // O Termite reage junto: ergue o caixote no acerto e examina com a lanterna o caixote tombado no erro.
  som[tipo === 'ok' ? 'certo' : 'errado']();
  const ave = termiteAnimado({ tamanho: 'mini', pose: tipo === 'ok' ? 'acerto' : 'erro' });
  requestAnimationFrame(() => requestAnimationFrame(() => ave.reagir(tipo === 'ok' ? 'feliz' : 'pensa')));
  return aparecer(h('div', { class: `retorno retorno-${tipo} retorno-com-ave`, role: tipo === 'nao' ? 'alert' : 'status' }, ave.el, h('div', { class: 'retorno-corpo' }, ...corpo)));
}

// Escolha acessível: um grupo de botões; cada um mostra o retorno da alternativa.
export function escolha(opcoes, aoEscolher, rotulo) {
  const grupo = h('div', { class: 'opcoes', role: 'group', 'aria-label': rotulo || null });
  opcoes.forEach((o, i) => {
    const b = h('button', { class: 'opcao', type: 'button', onclick: () => aoEscolher(o, i, b) }, h('span', { class: 'opcao-letra', 'aria-hidden': 'true' }, 'ABCDE'[i]), rico(o.texto, 'span'));
    grupo.append(b);
  });
  return grupo;
}

// Tabela simples de dados (logs, inventários). Valor null aparece como "sem registro".
export function tabelaDados({ colunas, linhas, legenda }) {
  return h('div', { class: 'tab-rolagem', tabindex: '0', role: 'region', 'aria-label': tx(legenda) || L('Tabela de dados', 'Data table') },
    h('table', { class: 'tab-dados' },
      legenda ? h('caption', {}, tx(legenda)) : null,
      h('thead', {}, h('tr', {}, colunas.map(c => h('th', { scope: 'col' }, tx(c))))),
      h('tbody', {}, linhas.map(l => h('tr', {}, l.map(v => v == null
        ? h('td', { class: 'nulo' }, h('span', { 'aria-hidden': 'true' }, '—'), h('span', { class: 'visualmente-oculto' }, L('sem registro', 'no record')))
        : h('td', { class: typeof v === 'number' ? 'num' : null }, typeof v === 'number' ? String(v).replace('.', L(',', '.')) : tx(v))))))));
}
export { L, icone };
