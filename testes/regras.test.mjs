// Testes das regras puras e do conteúdo, sem navegador: node testes/regras.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as R from '../js/jogo/regras.js';
import * as M from '../js/jogo/logica.js';
import { resolverRegular, resolverEsteira } from './solucoes.mjs';

const ler = f => JSON.parse(readFileSync(new URL(`../conteudo/${f}`, import.meta.url), 'utf8'));
let n = 0, ruins = 0;
const caso = (nome, fn) => { try { fn(); n++; console.log('✓', nome); } catch (e) { ruins++; console.log('✗', nome, '\n   ', e.message); } };

caso('matriz: falta e sobra', () => {
  const r = R.conferirMatriz({ testar: ['ler', 'gravar'] }, { testar: ['ler'], implantar: ['producao'] });
  assert.deepEqual(r.sobra, [{ papel: 'testar', acao: 'gravar' }]);
  assert.deepEqual(r.falta, [{ papel: 'implantar', acao: 'producao' }]);
  assert.equal(R.conferirMatriz({ a: ['x'] }, { a: ['x'] }).ok, true);
});
caso('controles: exagero quebra o trabalho, proporcional passa', () => {
  const def = { maximo: 2, ataques: [{ id: 'a1' }, { id: 'a2' }], tarefas: [{ id: 't1' }], controles: [{ id: 'c1', bloqueia: ['a1'] }, { id: 'c2', bloqueia: ['a2'] }, { id: 'c3', bloqueia: ['a1', 'a2'], quebra: ['t1'] }] };
  assert.deepEqual(R.simularControles(def, ['c3']).quebram, ['t1']);
  assert.deepEqual(R.simularControles(def, ['c1']).passam, ['a2']);
  assert.equal(R.simularControles(def, ['c1', 'c2', 'c3']).excesso, true);
  assert.equal(R.simularControles(def, ['c1', 'c2']).ok, true);
});
caso('marcar e ordenar', () => {
  const itens = [{ certo: true }, { certo: false }, { certo: true }];
  assert.equal(R.conferirMarcas(itens, [0, 2]).ok, true);
  assert.deepEqual(R.conferirMarcas(itens, [0, 1]).sobrou, [1]);
  assert.equal(R.conferirOrdem(['b', 'a'], ['a', 'b']).noLugar, 0);
});
caso('regular: soma antes, multiplica depois, alerta reprova', () => {
  const def = { medidas: [{ id: 'm', base: 2, efeitos: { 'a.x': 3, 'b.y': '*2' }, max: 10 }], alertas: [{ se: ['a.x', 'b.y'], texto: '' }] };
  assert.equal(R.medir(def, { a: 'x', b: 'y' }).medidas[0].valor, 10);
  assert.equal(R.medir(def, { a: 'x', b: 'y' }).ok, false);
  assert.equal(R.medir(def, { a: 'x', b: 'z' }).ok, true);
});
caso('digest: muda com o conteúdo e repete com o mesmo', () => {
  assert.equal(R.digest('avisos'), R.digest('avisos'));
  assert.notEqual(R.digest('avisos'), R.digest('aviso'));
});
caso('GitOps: sincronizado não garante saudável', () => {
  const c = [{ id: 'copias', repo: '3', real: '1', certo: '3' }];
  assert.equal(R.reconciliar(c, {}).sincronizado, false);
  assert.deepEqual([R.reconciliar(c, { copias: 'real' }).sincronizado, R.reconciliar(c, { copias: 'real' }).saudavel], [true, false]);
  assert.equal(R.reconciliar(c, { copias: 'repo' }).saudavel, true);
});

// ---------- conteúdo ----------
const mundos = ler('mundos.json').mundos, ids = mundos.flatMap(m => m.missoes), P = ler('projeto.json');
const blocos = [...ids.flatMap(id => { const d = ler(`missoes/${id}.json`); return [...d.etapas, d.transferencia].map((e, i) => [`${id}.${i + 1}`, e]); }), ...P.perguntas.map(q => [`projeto.${q.id}`, q])];

caso(`14 mundos, 2 missões em cada um dos 13 primeiros e o projeto no último (${ids.length} missões)`, () => {
  assert.equal(mundos.length, 14);
  assert.ok(mundos.slice(0, 13).every(m => m.missoes.length === 2) && mundos[13].projeto);
});
// a resposta certa não pode se entregar pela letra nem pelo tamanho: vale para toda pergunta de escolha do jogo
const escolhas = [];
const juntar = (nome, o) => {
  if (Array.isArray(o)) o.forEach((x, i) => juntar(`${nome}.${i}`, x));
  else if (o && typeof o === 'object') {
    if (Array.isArray(o.opcoes)) {
      const certa = Number.isInteger(o.certa) ? o.certa : o.opcoes.findIndex(x => x.ok);
      if (certa >= 0) escolhas.push({ nome, certa, textos: o.opcoes.map(x => x.texto || x) });
    }
    for (const [k, v] of Object.entries(o)) juntar(`${nome}.${k}`, v);
  }
};
ids.forEach(id => juntar(id, ler(`missoes/${id}.json`))); juntar('projeto', P);
caso(`a certa se espalha pelas letras (${escolhas.length} perguntas)`, () => {
  assert.ok(escolhas.length > 100);
  for (const letra of [0, 1, 2]) {
    const n = escolhas.filter(e => e.certa === letra).length;
    assert.ok(n > escolhas.length * 0.22 && n < escolhas.length * 0.45, `${'ABC'[letra]}: ${n} de ${escolhas.length}`);
  }
});
for (const lingua of ['pt', 'en']) caso(`o tamanho não entrega a certa (${lingua})`, () => {
  let maior = 0, menor = 0;
  for (const e of escolhas) {
    const t = e.textos.map(x => (typeof x === 'string' ? x : x[lingua]).length), c = t[e.certa], outras = t.filter((_, i) => i !== e.certa);
    if (c > Math.max(...outras)) maior++;
    if (c < Math.min(...outras)) menor++;
    assert.ok(c <= 25 || c <= Math.max(...outras) * 1.4, `${e.nome}: a certa tem ${c} letras e a maior errada, ${Math.max(...outras)}`);
  }
  assert.ok(maior <= escolhas.length * 0.4, `a certa é a mais longa em ${maior} de ${escolhas.length}`);
  assert.ok(menor <= escolhas.length * 0.4, `a certa é a mais curta em ${menor} de ${escolhas.length}`);
});
caso('toda pergunta de escolha tem exatamente uma certa e retorno em cada opção', () => {
  for (const [nome, e] of blocos) if (e.resposta?.tipo === 'escolha') {
    assert.equal(e.resposta.opcoes.filter(o => o.ok).length, 1, nome);
    assert.ok(e.resposta.opcoes.every(o => o.fb), nome);
  }
});
caso('toda resposta numérica aceita o valor certo e recusa os erros conhecidos', () => {
  for (const [nome, e] of blocos) if (e.resposta?.tipo === 'numero') {
    const v = M.valorEsperado(e.resposta);
    assert.equal(M.conferirNumero(String(v).replace('.', ','), e.resposta).ok, true, nome);
    for (const er of e.resposta.erros || []) { const c = M.conferirNumero(String(er.valor).replace('.', ','), e.resposta); assert.equal(c.ok, false, `${nome}: ${er.valor}`); assert.ok(c.erro, `${nome}: erro ${er.valor} sem retorno próprio`); }
  }
});
caso('toda bancada começa errada e tem solução', () => {
  for (const [nome, e] of blocos) {
    const b = e.bancada;
    if (!b) continue;
    if (b.tipo === 'controles') assert.ok(R.simularControles(b, b.solucao).ok && !R.simularControles(b, []).ok, nome);
    if (b.tipo === 'regular') { assert.ok(resolverRegular(b), `${nome}: sem solução`); assert.equal(R.medir(b, b.inicial).ok, false, `${nome}: já começa certa`); }
    if (b.tipo === 'esteira' && !b.fixa) assert.ok(resolverEsteira(b), `${nome}: sem solução`);
    if (b.tipo === 'ordenar') { assert.deepEqual([...b.ordem].sort(), b.itens.map(i => i.id).sort(), nome); assert.notDeepEqual(b.ordem, b.itens.map(i => i.id), `${nome}: já começa em ordem`); }
    if (b.tipo === 'matriz') { const a = new Set(b.acoes.map(x => x.id)); assert.ok(Object.values(b.precisa).flat().every(x => a.has(x)), nome); assert.equal(R.conferirMatriz(b.inicial || {}, b.precisa).ok, false, nome); }
    if (b.tipo === 'marcar') assert.ok(b.itens.some(i => i.certo) && b.itens.some(i => !i.certo) && b.itens.every(i => i.certo || i.fb), nome);
    if (b.tipo === 'classificar') { const c = new Set(b.categorias.map(x => x.id)); assert.ok(b.itens.every(i => c.has(i.certa)), nome); }
    if (b.tipo === 'gitops') assert.ok(b.campos.every(c => [c.repo, c.real].includes(c.certo)), nome);
  }
});
caso('projeto: rubrica 30/25/25/20, mínimo 75 e erros críticos previstos', () => {
  assert.deepEqual(P.criterios.map(c => c.pontos), [30, 25, 25, 20]);
  assert.equal(P.minimo, 75);
  assert.ok(P.perguntas.flatMap(q => q.resposta.opcoes || []).filter(o => o.critico).length >= 3);
});
caso('mínimo do certificado no banco = missões + projeto', () => {
  let sql; try { sql = readFileSync(new URL('../supabase/esquema.sql', import.meta.url), 'utf8'); } catch { throw new Error('supabase/esquema.sql ainda não existe'); }
  assert.ok(sql.includes(`'missoes', 'concluida', ${ids.length + 1})`));
});
console.log(`${n} ok, ${ruins} com problema`);
process.exit(ruins ? 1 : 0);
