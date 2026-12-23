// Termite.cicd: o simulador da esteira. Regras puras (sem tela), determinísticas e testadas em testes/esteira.test.mjs.
//
// Modelo: uma esteira é um conjunto de peças (jobs). Cada peça pode estar ligada ou não e espera por outras (needs).
//   peca = { id, minutos, usa: [artefatos], produz: [artefatos], barra: [defeitos], comando }
//   estado = { ligadas: [ids], needs: { id: [ids] } }
//   mudanca = { id, defeitos: [defeitos], esperado: 'chega' | 'barrada' }
// Uma peça começa quando todas as que ela espera terminaram bem. Se uma delas falhou, a peça é pulada.
// Uma peça falha quando encontra um defeito que sabe barrar ou quando falta um artefato que ela usa.
// O subconjunto simulado cobre jobs, needs e artefatos; não há condições, matrizes nem reexecução automática.

export function temCiclo(needs) {
  const cor = {};
  const visita = id => {
    if (cor[id] === 1) return true;
    if (cor[id] === 2) return false;
    cor[id] = 1;
    const achou = (needs[id] || []).some(visita);
    cor[id] = 2;
    return achou;
  };
  return Object.keys(needs).some(visita);
}

// Só contam as peças ligadas: esperar por uma peça desligada não vale nada.
export function needsAtivos(estado) {
  const on = new Set(estado.ligadas);
  return Object.fromEntries(estado.ligadas.map(id => [id, (estado.needs[id] || []).filter(n => on.has(n))]));
}

export function antecessores(needs, id, visto = new Set()) {
  for (const n of needs[id] || []) if (!visto.has(n)) { visto.add(n); antecessores(needs, n, visto); }
  return visto;
}

export function simular(def, estado, mudanca, { executores = def.executores || 99 } = {}) {
  const needs = needsAtivos(estado);
  if (temCiclo(needs)) return { ciclo: true, passos: [], chegou: false, minutos: 0 };
  const peca = Object.fromEntries(def.pecas.map(p => [p.id, p]));
  const ordem = def.pecas.map(p => p.id).filter(id => estado.ligadas.includes(id));
  const feito = {}, rodando = [], passos = [];
  let agora = 0;
  const resultado = id => {
    const antes = antecessores(needs, id);
    const tem = new Set([...antes].flatMap(a => peca[a].produz || []));
    const falta = (peca[id].usa || []).filter(a => !tem.has(a));
    if (falta.length) return { estado: 'falhou', motivo: 'artefato', detalhe: falta[0] };
    const defeito = (mudanca.defeitos || []).find(d => (peca[id].barra || []).includes(d));
    return defeito ? { estado: 'falhou', motivo: 'defeito', detalhe: defeito } : { estado: 'ok' };
  };
  while (Object.keys(feito).length < ordem.length) {
    let mudou = true;
    while (mudou) { // pular também libera quem depende da peça pulada
      mudou = false;
      for (const id of ordem) {
        if (feito[id] || rodando.some(r => r.id === id)) continue;
        if (!needs[id].every(n => feito[n])) continue;
        if (needs[id].some(n => feito[n].estado !== 'ok')) {
          feito[id] = { id, inicio: agora, fim: agora, estado: 'pulado', motivo: 'anterior', detalhe: needs[id].find(n => feito[n].estado !== 'ok') };
          passos.push(feito[id]); mudou = true; continue;
        }
        if (rodando.length < executores) rodando.push({ id, inicio: agora, fim: agora + (peca[id].minutos || 0), ...resultado(id) });
      }
    }
    if (!rodando.length) break;
    agora = Math.min(...rodando.map(r => r.fim));
    for (const r of rodando.filter(x => x.fim === agora)) { feito[r.id] = r; passos.push(r); }
    for (let i = rodando.length - 1; i >= 0; i--) if (rodando[i].fim === agora) rodando.splice(i, 1);
  }
  const fim = feito[def.destino];
  return { ciclo: false, passos, chegou: fim?.estado === 'ok', minutos: Math.max(0, ...passos.map(p => p.fim)) };
}

// Confere a esteira contra todas as mudanças da missão. "Tudo verde" não basta: defeito que chega é falha da esteira.
export function avaliarEsteira(def, estado) {
  const corridas = def.mudancas.map(m => {
    const r = simular(def, estado, m);
    return { mudanca: m.id, ...r, certo: !r.ciclo && r.chegou === (m.esperado === 'chega') };
  });
  const minutos = Math.max(0, ...def.mudancas.map((m, i) => (m.esperado === 'chega' ? corridas[i].minutos : 0)));
  const lenta = def.limite != null && minutos > def.limite;
  return { corridas, minutos, lenta, ciclo: corridas.some(c => c.ciclo), ok: corridas.every(c => c.certo) && !lenta };
}

// Níveis (0, 1, 2…) para desenhar os trilhos e para as ferramentas que trabalham por estágio
export function niveis(estado) {
  const needs = needsAtivos(estado);
  if (temCiclo(needs)) return null;
  const n = {};
  const nivel = id => n[id] ?? (n[id] = needs[id].length ? 1 + Math.max(...needs[id].map(nivel)) : 0);
  estado.ligadas.forEach(nivel);
  return n;
}

// ---------- a outra face das peças: o trecho de configuração ----------
const emOrdem = (def, estado) => def.pecas.filter(p => estado.ligadas.includes(p.id));

export function configGitHub(def, estado) {
  const needs = needsAtivos(estado), L = [`name: ${def.nome || 'revoada'}`, 'on:', '  push:', '    branches: [main]', '  pull_request:', '', 'jobs:'];
  for (const p of emOrdem(def, estado)) {
    L.push(`  ${p.id}:`, '    runs-on: ubuntu-latest');
    if (needs[p.id].length) L.push(`    needs: [${needs[p.id].join(', ')}]`);
    L.push('    steps:', `      - run: ${p.comando}`);
  }
  return L.join('\n');
}
export function configGitLab(def, estado) {
  const n = niveis(estado);
  if (!n) return null;
  const needs = needsAtivos(estado), max = Math.max(-1, ...Object.values(n));
  const L = ['stages:', ...Array.from({ length: max + 1 }, (_, i) => `  - fase-${i + 1}`)];
  for (const p of emOrdem(def, estado)) {
    L.push('', `${p.id}:`, `  stage: fase-${n[p.id] + 1}`);
    if (needs[p.id].length) L.push(`  needs: [${needs[p.id].join(', ')}]`);
    L.push('  script:', `    - ${p.comando}`);
  }
  return L.join('\n');
}
export function configJenkins(def, estado) {
  const n = niveis(estado);
  if (!n) return null;
  const pecas = emOrdem(def, estado), max = Math.max(-1, ...Object.values(n));
  const L = ['pipeline {', '  agent any', '  stages {'];
  const estagio = (p, r) => [`${r}stage('${p.id}') {`, `${r}  steps { sh '${p.comando.replace(/'/g, "\\'")}' }`, `${r}}`];
  for (let i = 0; i <= max; i++) {
    const g = pecas.filter(p => n[p.id] === i);
    if (g.length === 1) L.push(...estagio(g[0], '    '));
    else L.push(`    stage('fase-${i + 1}') {`, '      parallel {', ...g.flatMap(p => estagio(p, '        ')), '      }', '    }');
  }
  return [...L, '  }', '}'].join('\n');
}
