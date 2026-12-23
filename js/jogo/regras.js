// Termite.cicd: regras puras das bancadas (sem tela), testadas em testes/regras.test.mjs.
// O simulador da esteira tem arquivo próprio: js/jogo/esteira.js.

export function conferirMatriz(concedido, precisa) {
  const falta = [], sobra = [];
  const papeis = new Set([...Object.keys(concedido || {}), ...Object.keys(precisa || {})]);
  for (const p of papeis) {
    const tem = new Set(concedido?.[p] || []), quer = new Set(precisa?.[p] || []);
    for (const a of quer) if (!tem.has(a)) falta.push({ papel: p, acao: a });
    for (const a of tem) if (!quer.has(a)) sobra.push({ papel: p, acao: a });
  }
  return { falta, sobra, ok: !falta.length && !sobra.length };
}

// ---------- controles proporcionais ----------
// controles: [{ id, bloqueia: [ataques], quebra: [tarefas] }]; escolhidos: [ids].
// Devolve quais ataques passam e quais tarefas legítimas quebram com essa combinação.
export function simularControles(def, escolhidos) {
  const ativos = def.controles.filter(c => escolhidos.includes(c.id));
  const bloqueados = new Set(ativos.flatMap(c => c.bloqueia || []));
  const quebradas = new Set(ativos.flatMap(c => c.quebra || []));
  const passam = def.ataques.filter(a => !bloqueados.has(a.id)).map(a => a.id);
  const quebram = def.tarefas.filter(t => quebradas.has(t.id)).map(t => t.id);
  const excesso = def.maximo != null && ativos.length > def.maximo;
  return { passam, quebram, excesso, ok: !passam.length && !quebram.length && !excesso };
}

// ---------- marcar (logs, mensagens, campos) ----------
export function conferirMarcas(itens, marcados) {
  const sel = new Set(marcados);
  const faltou = [], sobrou = [];
  itens.forEach((it, i) => {
    if (it.certo && !sel.has(i)) faltou.push(i);
    if (!it.certo && sel.has(i)) sobrou.push(i);
  });
  return { faltou, sobrou, ok: !faltou.length && !sobrou.length, certos: itens.filter(i => i.certo).length };
}

// ---------- ordenar ----------
export function conferirOrdem(atual, correta) {
  const noLugar = atual.filter((id, i) => correta[i] === id).length;
  return { noLugar, total: correta.length, ok: noLugar === correta.length };
}

// ---------- riscos (probabilidade × impacto) ----------

// ---------- bancada de regulagem ----------
// Cada controle tem opções; cada medida parte de uma base e soma (ou multiplica) o efeito das opções escolhidas.
//   medida = { id, base, efeitos: { 'controle.opcao': +n | '*n' }, max?, min? }
//   alerta = { se: ['controle.opcao', …], texto }: vale quando todas as opções da lista estão escolhidas; sempre reprova
export function medir(def, esc) {
  const on = new Set(Object.entries(esc).map(([c, o]) => `${c}.${o}`));
  const medidas = (def.medidas || []).map(m => {
    let v = m.base || 0;
    for (const [k, e] of Object.entries(m.efeitos || {})) if (on.has(k) && typeof e === 'number') v += e;
    for (const [k, e] of Object.entries(m.efeitos || {})) if (on.has(k) && typeof e === 'string') v *= Number(e.slice(1));
    v = Math.round(v * 100) / 100;
    return { id: m.id, valor: v, ok: (m.max == null || v <= m.max) && (m.min == null || v >= m.min) };
  });
  const alertas = (def.alertas || []).map((a, i) => (a.se.every(x => on.has(x)) ? i : -1)).filter(i => i >= 0);
  const digests = def.digests ? digestsDe(def, on) : null;
  const iguais = !digests || digests.every(d => d === digests[0]);
  return { medidas, alertas, digests, iguais, ok: medidas.every(m => m.ok) && !alertas.length && iguais };
}

// Impressão digital curta para a simulação (FNV-1a de 32 bits em hexadecimal; não é um hash criptográfico).
export function digest(txt) {
  let x = 0x811c9dc5;
  for (const c of new TextEncoder().encode(txt)) { x ^= c; x = Math.imul(x, 0x01000193) >>> 0; }
  return x.toString(16).padStart(8, '0');
}
// Build reproduzível: toda opção listada em `soltas` deixa entrar algo próprio de cada câmara, e o digest muda com ela.
function digestsDe(def, on) {
  const { camaras, soltas, fonte } = def.digests;
  const entra = soltas.filter(k => on.has(k));
  const comum = [...on].filter(k => !soltas.includes(k)).sort().join('|');
  return camaras.map((_, i) => digest(`${fonte}|${comum}|${entra.map(k => `${k}@${i}`).join('|')}`));
}

// ---------- GitOps: repositório de configuração x ambiente ----------
// campo = { id, repo, real, certo }. Escolha 'repo' (o ambiente volta ao que está escrito) ou 'real' (o repositório passa a
// registrar o que está rodando). Depois da sincronização, os dois lados ficam iguais; a saúde depende do valor.
export function reconciliar(campos, esc) {
  const linhas = campos.map(c => {
    const difere = c.repo !== c.real, lado = difere ? esc[c.id] : 'repo';
    const valor = lado ? c[lado] : null;
    return { id: c.id, difere, valor, certo: valor === c.certo };
  });
  const sincronizado = linhas.every(l => l.valor != null);
  return { linhas, sincronizado, saudavel: sincronizado && linhas.every(l => l.certo) };
}
