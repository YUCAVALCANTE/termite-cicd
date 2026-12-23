// Termite.cicd: ícones da fábrica, desenhados como peças estampadas em chapa (nada de emoji).
import { s } from './ui.js';
const D = {
  cadeado: ['M5 11h14v10H5z', 'M8 11V8a4 4 0 0 1 8 0v3', 'M12 15v3'],
  play: ['M7 4l13 8-13 8z'],
  certo: ['M4 13l5 5L20 6'],
  errado: ['M6 6l12 12M18 6L6 18'],
  lanterna: ['M8 9h8l1 9H7z', 'M9 9V6h6v3M12 3v3M6 21h12', 'M12 12v3'],      // sequência de dias
  volta: ['M9 6L3 12l6 6', 'M3 12h12a6 6 0 0 1 6 6'],
  pular: ['M4 5l8 7-8 7zM13 5l8 7-8 7z'],
  subir: ['M12 20V5M5 12l7-7 7 7'], descer: ['M12 4v15M5 12l7 7 7-7'],
  engrenagem: ['M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3'],
  fechar: ['M5 5l14 14M19 5L5 19'],
  relogio: ['M7 3h10M7 21h10M8 3c0 5 8 6 8 9s-8 4-8 9M16 3c0 5-8 6-8 9s8 4 8 9'],
  alerta: ['M12 3l10 18H2z', 'M12 10v5M12 18v.5'],
};
export const icone = (nome, classe = '') => s('svg', { viewBox: '0 0 24 24', class: `ic ic-${nome} ${classe}`, 'aria-hidden': 'true', focusable: 'false', fill: ['play', 'pular'].includes(nome) ? 'currentColor' : 'none', stroke: 'currentColor', 'stroke-width': 2.6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, (D[nome] || []).map(d => s('path', { d })));
