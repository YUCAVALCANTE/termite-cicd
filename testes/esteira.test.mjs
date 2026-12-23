// Regras do simulador da esteira, sem navegador: node testes/esteira.test.mjs
import assert from 'node:assert/strict';
import * as S from '../js/jogo/esteira.js';

let n = 0;
const caso = (nome, fn) => { fn(); n++; console.log('✓', nome); };
const def = {
  destino: 'publicar', limite: 12,
  pecas: [
    { id: 'montar', minutos: 4, produz: ['pacote'], comando: 'make pacote' },
    { id: 'unidade', minutos: 2, usa: ['pacote'], barra: ['calculo'], comando: 'make unidade' },
    { id: 'integracao', minutos: 5, usa: ['pacote'], barra: ['contrato'], comando: 'make integracao' },
    { id: 'publicar', minutos: 1, usa: ['pacote'], comando: 'make publicar' },
  ],
  mudancas: [{ id: 'boa', defeitos: [], esperado: 'chega' }, { id: 'ruim', defeitos: ['contrato'], esperado: 'barrada' }],
};
const todas = def.pecas.map(p => p.id);
const paralelo = { ligadas: todas, needs: { unidade: ['montar'], integracao: ['montar'], publicar: ['unidade', 'integracao'] } };

caso('em paralelo, o tempo é o do caminho mais longo', () => assert.equal(S.simular(def, paralelo, def.mudancas[0]).minutos, 10));
caso('com um executor só, os tempos se somam', () => assert.equal(S.simular(def, paralelo, def.mudancas[0], { executores: 1 }).minutos, 12));
caso('defeito barrado: a peça falha e a publicação é pulada', () => {
  const r = S.simular(def, paralelo, def.mudancas[1]);
  const p = Object.fromEntries(r.passos.map(x => [x.id, x]));
  assert.equal(p.integracao.estado, 'falhou'); assert.equal(p.publicar.estado, 'pulado'); assert.equal(r.chegou, false);
  assert.equal(S.avaliarEsteira(def, paralelo).ok, true);
});
caso('teste desligado deixa o defeito passar e a esteira é reprovada', () => {
  const e = { ligadas: ['montar', 'unidade', 'publicar'], needs: { unidade: ['montar'], publicar: ['unidade'] } };
  const a = S.avaliarEsteira(def, e);
  assert.equal(a.corridas[1].chegou, true); assert.equal(a.ok, false);
});
caso('teste ligado, mas sem ninguém esperar por ele, também não protege', () => {
  const e = { ligadas: todas, needs: { ...paralelo.needs, publicar: ['unidade'] } };
  const r = S.simular(def, e, def.mudancas[1]);
  assert.equal(r.chegou, true);
  assert.equal(r.passos.find(x => x.id === 'integracao').estado, 'falhou');
});
caso('sem esperar a montagem, falta o artefato', () => {
  const e = { ligadas: todas, needs: { ...paralelo.needs, unidade: [] } };
  assert.equal(S.simular(def, e, def.mudancas[0]).passos.find(x => x.id === 'unidade').motivo, 'artefato');
});
caso('ciclo é recusado sem travar', () => {
  const e = { ligadas: ['montar', 'unidade'], needs: { montar: ['unidade'], unidade: ['montar'] } };
  assert.equal(S.avaliarEsteira(def, e).ciclo, true); assert.equal(S.niveis(e), null); assert.equal(S.configGitLab(def, e), null);
});
caso('esteira certa porém lenta não passa', () => assert.equal(S.avaliarEsteira({ ...def, limite: 9 }, paralelo).lenta, true));
caso('as três configurações descrevem as mesmas peças', () => {
  assert.match(S.configGitHub(def, paralelo), /publicar:\n {4}runs-on: ubuntu-latest\n {4}needs: \[unidade, integracao\]/);
  assert.match(S.configGitLab(def, paralelo), /publicar:\n {2}stage: fase-3/);
  assert.match(S.configJenkins(def, paralelo), /parallel \{\n {8}stage\('unidade'\)/);
});
console.log(`${n} casos certos`);
