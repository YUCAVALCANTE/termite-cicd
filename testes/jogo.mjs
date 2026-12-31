// Termite.cicd · ponta a ponta: um navegador joga as 26 missões e o projeto final, com as respostas tiradas do próprio conteúdo,
// e confere caderno, certificado, revisão, diagnóstico, inglês, teclado, ausência de erros no console e de envios em localhost.
// Uso, com o repositório servido (python3 -m http.server 8765): node testes/jogo.mjs http://localhost:8765/
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as M from '../js/jogo/logica.js';
import { resolverRegular, resolverEsteira } from './solucoes.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/');
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const ler = f => JSON.parse(readFileSync(join(RAIZ, 'conteudo', f), 'utf8'));
const MUNDOS = ler('mundos.json').mundos, IDS = MUNDOS.flatMap(m => m.missoes), PROJ = ler('projeto.json');
const DEF = Object.fromEntries(IDS.map(id => [id, ler(`missoes/${id}.json`)]));
const CHAVE = 'termite-cicd:v1';

let falhas = 0, oks = 0;
const ok = (cond, msg) => { if (cond) oks++; else { falhas++; console.log('  FALHOU:', msg); } };

async function resolverBancada(corpo, b, nome) {
  const conferir = corpo.locator('[data-conferir]');
  if (b.tipo === 'classificar') {
    for (let i = 0; i < b.itens.length; i++) await corpo.locator('.cl-item').nth(i).locator(`input[value="${b.itens[i].certa}"]`).check();
  } else if (b.tipo === 'ordenar') {
    await conferir.click(); // primeiro na ordem errada, para exercitar o retorno
    for (let i = 0; i < b.ordem.length; i++) for (let k = 0; k < b.ordem.length; k++) {
      const ids = await corpo.locator('.ord-item').evaluateAll(els => els.map(e => e.dataset.id));
      if (ids.indexOf(b.ordem[i]) <= i) break;
      await corpo.locator(`.ord-item[data-id="${b.ordem[i]}"] .ord-sobe`).click();
    }
  } else if (b.tipo === 'matriz') {
    await conferir.click();
    ok(await corpo.locator('.lista-alertas li').count() > 0, `${nome}: matriz explica o que sobra`);
    for (const p of b.papeis) for (const a of b.acoes) await corpo.locator(`input[data-papel="${p.id}"][data-acao="${a.id}"]`).setChecked((b.precisa[p.id] || []).includes(a.id));
  } else if (b.tipo === 'marcar') {
    for (let i = 0; i < b.itens.length; i++) await corpo.locator('input[type=checkbox]').nth(i).setChecked(!!b.itens[i].certo);
  } else if (b.tipo === 'controles') {
    for (const c of b.controles) await corpo.locator(`input[value="${c.id}"]`).setChecked(b.solucao.includes(c.id));
  } else if (b.tipo === 'regular') {
    await conferir.click();
    ok(await corpo.locator('.lista-alertas li').count() > 0, `${nome}: regulagem inicial explica o que está fora`);
    for (const [c, o] of Object.entries(resolverRegular(b))) await corpo.locator(`input[data-ctl="${c}"][value="${o}"]`).check();
  } else if (b.tipo === 'gitops') {
    for (const c of b.campos) if (c.repo !== c.real) await corpo.locator(`input[data-campo="${c.id}"][value="${c.certo === c.repo ? 'repo' : 'real'}"]`).check();
  } else if (b.tipo === 'esteira') {
    if (b.fixa) { if (await conferir.count()) await conferir.click(); return; }
    await conferir.click();
    const est = resolverEsteira(b);
    for (const p of b.pecas) if (p.id !== b.destino) await corpo.locator(`[data-liga="${p.id}"]`).setChecked(est.ligadas.includes(p.id));
    for (const id of est.ligadas) for (const o of b.pecas) {
      const cx = corpo.locator(`[data-de="${id}"][data-por="${o.id}"]`);
      if (await cx.count()) await cx.setChecked(est.needs[id].includes(o.id));
    }
  } else return; // tabela e gráficos são só leitura
  await conferir.click();
}

async function responder(p, r, nome) {
  if (!r || r.tipo === 'meta') return;
  const bloco = p.locator('.resposta');
  if (r.tipo === 'escolha') {
    await bloco.locator('.opcao').nth(r.opcoes.findIndex(o => !o.ok)).click();
    ok(await p.locator('.retorno-nao').count() > 0, `${nome}: erro tem retorno`);
    await bloco.locator('.opcao').nth(r.opcoes.findIndex(o => o.ok)).click();
  } else {
    await bloco.locator('input').fill('abc');
    await bloco.locator('button').click();
    ok(await p.locator('.retorno-aviso').count() > 0, `${nome}: número inválido avisa`);
    await bloco.locator('input').fill(M.fmt(M.valorEsperado(r), Math.max(2, r.casas ?? 2)));
    await bloco.locator('input').press('Enter');
  }
}

async function jogar(p, id) {
  const def = DEF[id], prox = p.locator('.foco-rodape .btn.primario');
  await p.goto(`${BASE}#/licao/${id}`);
  await p.waitForSelector('.licao h1');
  await prox.click(); // a primeira pergunta chega logo depois da ideia
  await p.waitForSelector('.licao-confira');
  ok(await prox.isDisabled(), `${id}: a lição só segue depois da primeira pergunta`);
  await p.locator('.licao-confira .opcao').nth(def.licao.confira.opcoes.findIndex(o => o.ok)).click();
  for (let k = 0; k < def.licao.termos.length + 2; k++) await prox.click(); // palavras, exemplo e começar
  await p.waitForSelector('.missao h1');
  const etapas = [...def.etapas, def.transferencia];
  for (let i = 0; i < etapas.length; i++) {
    const et = etapas[i], nome = `${id}.${i + 1}`;
    ok(await prox.isHidden(), `${nome}: “Seguir” só aparece depois de resolver`);
    if (et.previsao) {
      ok(await p.locator('.bancada-bloco').isHidden(), `${nome}: bancada espera a previsão`);
      await p.locator('.previsao .opcao').nth(et.previsao.certa === 0 ? 1 : 0).click();
      await p.locator('.previsao .chip').nth(1).click();
      await p.locator('.previsao .btn').last().click();
    }
    if (et.bancada) await resolverBancada(p.locator('.bancada-bloco .bancada-corpo').last(), et.bancada, nome);
    await responder(p, et.resposta, nome);
    const pronto = await prox.waitFor({ state: 'visible', timeout: 4000 }).then(() => true, () => false);
    ok(pronto, `${nome}: etapa resolvida`);
    if (!pronto) { console.log((await p.locator('.bancada-area').innerText()).slice(-900)); return false; }
    if (et.regra) ok(await p.locator('.regra').count() >= 1, `${nome}: regra para o caderno`);
    await prox.click();
  }
  ok(await p.locator('.resultado h2').count() === 1, `${id}: tela de resultado`);
  return true;
}

async function projeto(p) {
  await p.goto(`${BASE}#/projeto`);
  await p.waitForSelector('.proj-pergunta');
  ok(await p.locator('.proj-falha').isHidden(), 'projeto: a falha não é anunciada antes da hora');
  // primeira entrega com um erro crítico: reprova mesmo com nota alta
  const responderQ = async (q, critica) => {
    const bloco = p.locator(`.proj-pergunta[data-q="${q.id}"]`);
    if (q.resposta.tipo === 'escolha') await bloco.locator(`.proj-op-${q.resposta.opcoes.findIndex(o => (critica ? o.critico : o.ok))}`).click();
    else if (q.resposta.tipo === 'bancada') await resolverBancada(bloco.locator('.bancada-corpo'), q.bancada, `projeto.${q.id}`);
    else await bloco.locator('input').fill(String(q.resposta.valor));
  };
  const comCritico = PROJ.perguntas.filter(q => q.resposta.opcoes?.some(o => o.critico)).pop();
  for (const q of PROJ.perguntas) {
    if (q.criterio === 'incidente' && q.id === 'resposta') ok(await p.locator('.proj-falha').isVisible(), 'projeto: a falha abre depois das primeiras respostas');
    await responderQ(q, q === comCritico);
  }
  await p.locator('.proj-enviar').click();
  ok(/Ainda não/.test(await p.locator('.proj-nota h2').innerText()), 'projeto: erro crítico reprova');
  await responderQ(comCritico, false);
  await p.reload();
  await p.waitForSelector('.proj-pergunta');
  await p.locator('.proj-enviar').click();
  const nota = await p.locator('.proj-nota h2').innerText();
  ok(/Aprovado: 100 de 100/.test(nota), `projeto aprovado e respostas guardadas ao recarregar (${nota})`);
  const [arq] = await Promise.all([p.waitForEvent('download'), p.locator('[data-pacote]').click()]);
  const md = readFileSync(await arq.path(), 'utf8');
  ok(arq.suggestedFilename() === 'fabrica-completa.md' && /```mermaid/.test(md) && /runs-on|jobs:/.test(md) && !/undefined|\[object/.test(md), 'projeto: pacote baixado com configuração, diagrama e decisões');
}

const b = await chromium.launch();
const ctx = await b.newContext({ locale: 'pt-BR', viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
const p = await ctx.newPage();
p.setDefaultTimeout(8000);
const erros = [], envios = [];
p.on('pageerror', e => erros.push(e.message));
p.on('console', m => { if (m.type() === 'error' && !/medicao/.test(m.location().url)) erros.push(`${m.text()} ${m.location().url}`); });
p.on('request', r => { if (/supabase\.co/.test(r.url())) envios.push(r.url()); });

await p.goto(BASE);
await p.waitForSelector('.painel-jornada');
ok(await p.locator('.btn-jornada').getAttribute('href') === `#/licao/${IDS[0]}`, 'a jornada começa pela primeira lição');
ok(await p.locator('.camara').count() === 14, 'mapa com as 14 câmaras');
await p.goto(`${BASE}#/missao/${IDS[1]}`);
await p.waitForSelector('.painel-jornada');
ok(true, 'missão travada volta ao início');
for (const id of IDS) { console.log('·', id); if (!(await jogar(p, id).catch(e => { falhas++; console.log('  FALHOU:', id, e.message.split('\n')[0]); return false; }))) break; }
const st = await p.evaluate(k => JSON.parse(localStorage.getItem(k)), CHAVE);
ok(IDS.every(id => st.missoes[id]?.concluida), 'todas as missões concluídas');
console.log('· projeto final');
await projeto(p);

await p.goto(BASE); await p.waitForSelector('.painel-jornada');
ok(await p.locator('.btn-jornada').getAttribute('href') === '#/certificado', 'jornada concluída leva ao certificado');
ok(await p.locator('.camara.acesa').count() === 14, 'as 14 câmaras ficam acesas');
await p.goto(`${BASE}#/diario`);
await p.waitForSelector('.diario-regra');
ok(await p.locator('.diario-regra').count() === IDS.length, 'caderno com uma regra por missão');
await p.goto(`${BASE}#/certificado`);
await p.waitForSelector('.certificado');
ok(/26 missões/.test(await p.locator('.certificado').innerText()) && /projeto final/i.test(await p.locator('.certificado').innerText()), 'certificado cita as missões e o projeto');
await p.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); for (const r of Object.values(s.missoes)) r.concluidaEm -= 2 * 86400000; localStorage.setItem(k, JSON.stringify(s)); }, CHAVE);
await p.goto(`${BASE}?r=1#/revisao`);
await p.waitForSelector('.rev-item');
ok(/Revisão do dia/.test(await p.locator('h1').innerText()), 'revisão espaçada abre com perguntas vencidas');
await p.goto(`${BASE}?lang=en#/`); await p.waitForSelector('.painel-jornada');
ok(await p.locator('html').getAttribute('lang') === 'en' && /factory/i.test(await p.locator('#app').innerText()), 'tela em inglês');

// diagnóstico: acertando tudo libera; errando o Ato I para nele
for (const acerta of [true, false]) {
  const c2 = await b.newContext({ viewport: { width: 375, height: 800 }, locale: 'pt-BR', reducedMotion: 'reduce' });
  const d = await c2.newPage();
  await d.goto(`${BASE}#/diagnostico`);
  let feitas = 0;
  for (const id of IDS) {
    if (await d.locator('.resultado-diag').count()) break;
    await d.waitForSelector('.pergunta-diag');
    const rv = (DEF[id].revisao || []).find(r => r.resposta?.tipo === 'escolha'), ops = rv ? rv.resposta.opcoes : DEF[id].licao.confira.opcoes;
    await d.locator('.foco .opcao').nth(ops.findIndex(o => !!o.ok === acerta)).click();
    await d.locator('.foco-rodape .btn').click(); await d.locator('.foco-rodape .btn').click(); feitas++;
  }
  await d.waitForSelector('.resultado-diag');
  ok(acerta ? feitas === IDS.length : feitas < 8, `diagnóstico ${acerta ? 'percorre tudo' : 'para cedo'} (${feitas} perguntas)`);
  await c2.close();
}

ok(!envios.length, `nada enviado ao Supabase em localhost (${envios.length})`);
ok(!erros.length, `sem erros no console: ${erros.slice(0, 3).join(' | ')}`);
await b.close();
console.log(`${oks} verificações ok, ${falhas} falharam`);
process.exit(falhas ? 1 : 0);
