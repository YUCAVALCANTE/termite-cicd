// Encontra uma solução para cada tipo de bancada a partir do próprio conteúdo. Usado pelos testes de regras e do navegador:
// se uma bancada ficar impossível depois de uma mudança no texto ou nos números, o teste cai antes de alguém jogar.
import * as R from '../js/jogo/regras.js';
import * as S from '../js/jogo/esteira.js';

export function resolverRegular(b) {
  let achou = null;
  const tentar = (i, esc) => {
    if (achou) return;
    if (i === b.controles.length) { if (R.medir(b, esc).ok) achou = esc; return; }
    for (const o of b.controles[i].opcoes) tentar(i + 1, { ...esc, [b.controles[i].id]: o.id });
  };
  tentar(0, {});
  return achou;
}

// Liga peças em todas as combinações; cada uma espera por quem entrega o que ela usa, e o destino também por quem barra defeito.
export function resolverEsteira(b) {
  const outras = b.pecas.filter(p => p.id !== b.destino).map(p => p.id);
  const faz = Object.fromEntries(b.pecas.map(p => [p.id, p]));
  for (let bits = 2 ** outras.length - 1; bits >= 0; bits--) {
    const ligadas = b.pecas.map(p => p.id).filter(id => id === b.destino || bits & (1 << outras.indexOf(id)));
    const needs = {};
    for (const id of ligadas) {
      const usa = faz[id].usa || [];
      needs[id] = ligadas.filter(o => o !== id && o !== b.destino && ((faz[o].produz || []).some(a => usa.includes(a)) || (id === b.destino && (faz[o].barra || []).length)));
    }
    if (S.temCiclo(needs)) continue;
    const est = { ligadas, needs };
    if (S.avaliarEsteira(b, est).ok) return est;
  }
  return null;
}
