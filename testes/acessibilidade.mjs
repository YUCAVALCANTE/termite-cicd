// Auditoria automática de acessibilidade do Termite.cicd com axe-core (WCAG 2.0, 2.1 e 2.2 A/AA e boas práticas).
// Passa por todas as telas do jogo, por todas as etapas das 26 missões (com o retorno de erro aberto), pelo projeto final, pelas
// aulas, pela ementa e pela 404, no computador, no celular emulado e em 320 px. Em 320 px as missões rodam em inglês, para as duas
// línguas passarem pela tela mais apertada. Confere também rolagem lateral, um h1 por tela, alvos de toque (24 px no computador;
// 44 px no celular para o que não está no meio do texto), foco visível no teclado e "reduzir movimento".
// Não substitui teste com leitor de tela nem com pessoas. Detalhes em ACESSIBILIDADE.md.
//
// Uso, com o repositório servido: node testes/acessibilidade.mjs [http://localhost:8000/] [computador|celular|320] [telas|paginas|missoes]
// Sem os dois últimos, tudo roda, com as larguras em paralelo. PRINTS=pasta guarda uma imagem de cada tela.
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const AXE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const BASE = (process.argv[2] || 'http://localhost:8000/').replace(/\/?$/, '/');
const SO_MODO = process.argv[3], PARTE = process.argv[4];
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const CHAVE = 'termite-cicd:v1';
const ler = f => JSON.parse(readFileSync(join(RAIZ, 'conteudo', f), 'utf8'));
const MUNDOS = ler('mundos.json').mundos, IDS = MUNDOS.flatMap(m => m.missoes);
const DEF = Object.fromEntries(IDS.map(id => [id, ler(`missoes/${id}.json`)]));
const PROJ = ler('projeto.json');
let problemas = 0, telas = 0;

async function auditar(p, modo, nome, h1 = true) {
  await p.waitForTimeout(120);
  if (!(await p.evaluate(() => !!window.axe))) await p.addScriptTag({ content: AXE });
  // o topo e o rodapé fixos cobrem pedaços de campos que a pessoa alcança rolando; para medir alvos, eles entram no fluxo da página
  await p.evaluate(() => { document.querySelectorAll('.foco-topo, .foco-barra, .foco-rodape').forEach(r => { r.style.position = 'static'; }); });
  const v = await p.evaluate(async tags => (await axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] })).violations.map(x => `${x.impact} ${x.id}: ${x.nodes.slice(0, 3).map(n => n.target.join(' ')).join(', ')}`), TAGS);
  const minimo = modo === 'computador' ? 24 : 44;
  const extra = await p.evaluate(([minimo, h1]) => {
    const out = [], sobra = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    if (sobra > 0) out.push(`rolagem horizontal de ${sobra}px`);
    const n = [...document.querySelectorAll('h1')].filter(e => e.getClientRects().length).length;
    if (h1 && n !== 1) out.push(`${n} títulos h1 visíveis`);
    for (const e of document.querySelectorAll('button,a,summary,input,select,[role=button]')) {
      const alvo = e.tagName === 'INPUT' && e.closest('label') ? e.closest('label') : e, r = alvo.getBoundingClientRect(), s = getComputedStyle(e);
      if (!r.width || s.visibility === 'hidden' || r.bottom < 0 || e.closest('[inert]') || (e.tagName === 'A' && e.closest('p, dd, figcaption, li') && s.display === 'inline')) continue;
      if (r.width < minimo - .5 && e.closest('td') === null && r.width < 24 || r.height < minimo - .5) out.push(`alvo de ${Math.round(r.width)}×${Math.round(r.height)}: ${(e.textContent || e.getAttribute('aria-label') || e.className || e.tagName).trim().slice(0, 40)}`);
    }
    return [...new Set(out)].slice(0, 8);
  }, [minimo, h1]);
  const erros = [...v, ...extra];
  problemas += erros.length; telas++;
  if (erros.length) console.log(`✗ [${modo}] ${nome}\n${erros.map(e => `    ${e}`).join('\n')}`);
  if (process.env.PRINTS) await p.screenshot({ path: `${process.env.PRINTS}/${modo}-${nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').toLowerCase()}.png`, fullPage: true });
}

async function focoVisivel(p, nome, passos = 14) {
  for (let i = 0; i < passos; i++) {
    await p.keyboard.press('Tab');
    const r = await p.evaluate(() => {
      const e = document.activeElement; if (!e || e === document.body) return null;
      const alvo = [e, e.closest('label')].filter(Boolean);
      return alvo.some(x => { const st = getComputedStyle(x); return (st.outlineStyle !== 'none' && parseFloat(st.outlineWidth) >= 2) || st.boxShadow !== 'none'; }) ? null : (e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 30);
    });
    if (r) { problemas++; console.log(`✗ teclado, ${nome}: sem foco visível em “${r}”`); }
  }
}

const feita = () => ({ etapas: {}, transf: null, concluida: true, concluidaEm: Date.now() - 2 * 86400000, passo: 0, previsoes: { 0: { op: 0, conf: 2, certa: false } }, erros: [] });
const TUDO = { v: 1, missoes: Object.fromEntries([...IDS, 'projeto-final'].map(id => [id, feita()])), licoes: Object.fromEntries(IDS.map(id => [id, true])), dias: [], meta: { porSemana: 0 }, revisao: {}, revisoes: [], antesVisto: true, diagnostico: false };
const copia = x => JSON.parse(JSON.stringify(x));
const etapasDe = id => [...DEF[id].etapas, DEF[id].transferencia];
function naEtapa(id, passo) {
  const s = copia(TUDO), prev = {};
  etapasDe(id).forEach((e, i) => { if (e.previsao) prev[i] = { op: 0, conf: 2, certa: false }; });
  s.missoes[id] = { etapas: {}, transf: null, concluida: false, passo, previsoes: prev, erros: [] };
  return s;
}

const b = await chromium.launch();
async function pagina(opts, modo) {
  const ctx = await b.newContext({ ...opts, locale: 'pt-BR', bypassCSP: true, reducedMotion: 'reduce' });
  await ctx.route(u => !u.href.startsWith(new URL(BASE).origin), r => r.abort()); // sem rede de terceiros, como quem joga sem conta
  const p = await ctx.newPage();
  p.setDefaultTimeout(10000);
  p.on('pageerror', e => { problemas++; console.log(`✗ [${modo}] erro de JavaScript: ${e.message}`); });
  let k = 0;
  const abrir = async (rota, sel, estado, lang = 'pt') => {
    if (estado !== undefined) await p.evaluate(([c, s]) => (s ? localStorage.setItem(c, JSON.stringify(s)) : localStorage.removeItem(c)), [CHAVE, estado]);
    await p.goto(`${BASE}?lang=${lang}&t=${++k}${rota}`); await p.waitForSelector(sel);
  };
  await p.goto(BASE); await p.waitForSelector('.painel-jornada');
  return { ctx, p, abrir };
}

async function telasDoJogo(modo, opts) {
  const { ctx, p, abrir } = await pagina(opts, modo), ver = (n, h1) => auditar(p, modo, n, h1);
  await ver('início, primeira visita');
  if (modo === 'computador') await focoVisivel(p, 'início');
  await abrir('#/', '.camara', TUDO); await ver('início com tudo concluído');
  await abrir('#/', '.camara', undefined, 'en'); await ver('início em inglês');
  const meio = copia(TUDO); IDS.slice(9).forEach(id => { delete meio.missoes[id]; delete meio.licoes[id]; }); delete meio.missoes['projeto-final'];
  await abrir('#/', '.camara', meio); await ver('início no meio da jornada');
  for (const m of MUNDOS) { await abrir(`#/mundo/${m.numero}`, '.pagina-mundo'); await ver(`mundo ${m.numero}`); }
  await abrir('#/projeto', '.pagina-projeto'); await ver('projeto ainda fechado');
  await abrir('#/certificado', 'h1'); await ver('certificado ainda fechado');

  const id0 = IDS[0], L0 = DEF[id0].licao, sem = copia(TUDO); delete sem.licoes[id0]; delete sem.missoes[id0];
  const seguir = () => p.click('.foco-rodape .btn.primario');
  await abrir(`#/licao/${id0}`, '.licao-ideia', sem); await ver('lição: ideia');
  if (modo === 'computador') await focoVisivel(p, 'lição', 4);
  await seguir(); await p.waitForSelector('.licao-termo'); await ver('lição: palavra nova');
  for (let k = 0; k < L0.termos.length; k++) await seguir();
  await p.waitForSelector('.licao-exemplo'); await ver('lição: exemplo resolvido');
  await seguir(); await p.waitForSelector('.licao-confira');
  await p.locator('.licao-confira .opcao').nth(L0.confira.opcoes.findIndex(o => !o.ok)).click(); await ver('lição: conferência com erro');
  await p.locator('.licao-confira .opcao').nth(L0.confira.opcoes.findIndex(o => o.ok)).click(); await ver('lição: conferência certa');

  const comPrev = IDS.find(id => DEF[id].etapas.some(e => e.previsao)), sp = naEtapa(comPrev, DEF[comPrev].etapas.findIndex(e => e.previsao)); sp.missoes[comPrev].previsoes = {};
  await abrir(`#/missao/${comPrev}`, '.previsao', sp); await ver('missão: previsão com grau de certeza');

  await abrir('#/diagnostico', '.pergunta-diag', null); await ver('diagnóstico: pergunta');
  for (let k = 0; k < IDS.length && !(await p.locator('.resultado-diag').count()); k++) {
    await p.locator('.foco .opcao').first().click(); await p.locator('.foco-rodape .btn').click();
    if (k === 0) await ver('diagnóstico: retorno');
    await p.locator('.foco-rodape .btn').click();
  }
  await p.waitForSelector('.resultado-diag'); await ver('diagnóstico: resultado');
  await abrir('#/diario', '.calibracao', TUDO); await ver('caderno');
  await abrir('#/revisao', '.rev-item'); await ver('revisão espaçada');
  await abrir('#/certificado', '.certificado'); await ver('certificado');
  await abrir('#/certificado', '.certificado', undefined, 'en'); await ver('certificado em inglês');

  const sj = copia(TUDO); delete sj.missoes['projeto-final'];
  await abrir('#/projeto', '.proj-pergunta', sj); await ver('projeto final: começo');
  const cheio = copia(TUDO); cheio.missoes['projeto-final'] = { ...feita(), concluida: false, tentativas: 1, respostas: Object.fromEntries(PROJ.perguntas.map(q => [q.id, q.resposta.tipo === 'escolha' ? q.resposta.opcoes.findIndex(o => o.critico || !o.ok) : q.resposta.tipo === 'bancada' ? { feito: true, texto: 'x' } : '1'])) };
  await abrir('#/projeto', '.proj-nota', cheio); await ver('projeto final: falha aberta, nota e retornos');

  await abrir('#/', '.painel-jornada');
  await p.locator('.topo .botao-icone', { hasText: /Ajustes/ }).click(); await p.waitForSelector('dialog[open]'); await ver('ajustes', false);
  for (const c of await p.locator('dialog .ajuste input').all()) if (/Texto maior|contraste/i.test(await c.locator('xpath=..').innerText())) await c.check();
  await p.keyboard.press('Escape'); await ver('início com texto maior e alto contraste');
  await abrir(`#/mundo/12`, '.pagina-mundo'); await ver('mundo com texto maior e alto contraste');
  await abrir('#/', '.painel-jornada', null);

  await ctx.close();
}

// páginas fora do jogo: ementa, aulas e 404
async function paginas(modo, opts) {
  const { ctx, p } = await pagina(opts, modo), ver = (n, h1) => auditar(p, modo, n, h1);
  await p.route(u => u.pathname.startsWith('/termite-cicd/') && !BASE.includes('/termite-cicd/'), rt => rt.continue({ url: BASE + new URL(rt.request().url()).pathname.slice('/termite-cicd/'.length) }));
  for (const l of ['pt', 'en']) {
    await p.goto(`${BASE}ementa/?lang=${l}`); await p.waitForTimeout(400);
    await p.evaluate(() => { document.querySelectorAll('details').forEach(d => { d.open = true; }); document.querySelectorAll('.revela').forEach(e => e.classList.add('visivel')); });
    await p.waitForTimeout(700); await ver(`ementa (${l})`);
  }
  const aulas = readdirSync(join(RAIZ, 'aulas'), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name);
  for (const a of modo === 'computador' ? aulas : aulas.slice(0, 6)) { await p.goto(`${BASE}aulas/${a}/`); await p.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; })); await ver(`aula ${a}`); }
  await p.goto(`${BASE}404.html`); await ver('página 404');
  await ctx.close();
}

async function missoes(modo, opts, ids) {
  const { ctx, p, abrir } = await pagina(opts, modo), lang = modo === '320' ? 'en' : 'pt';
  for (const id of ids) for (let i = 0; i < etapasDe(id).length; i++) {
    const et = etapasDe(id)[i];
    await abrir(`#/missao/${id}`, '.etapa-rotulo', naEtapa(id, i), lang);
    const conferir = p.locator('.bancada-corpo [data-conferir]');
    if (await conferir.count()) await conferir.first().click();
    else if (et.resposta?.tipo === 'escolha') await p.locator('.resposta .opcao').nth(et.resposta.opcoes.findIndex(o => !o.ok)).click();
    await p.evaluate(() => document.querySelectorAll('.missao details').forEach(d => { d.open = true; }));
    await auditar(p, modo, `${id}, etapa ${i + 1}${et.bancada ? ` (${et.bancada.tipo})` : ''}`);
  }
  await ctx.close();
}

const MODOS = { computador: { viewport: { width: 1280, height: 900 } }, celular: devices['iPhone 13'], 320: { viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true } };
const partes = [];
for (const [modo, opts] of Object.entries(MODOS)) {
  if (SO_MODO && SO_MODO !== modo) continue;
  if (!PARTE || PARTE === 'telas') partes.push(telasDoJogo(modo, opts));
  if (!PARTE || PARTE === 'paginas') partes.push(paginas(modo, opts));
  if (!PARTE || PARTE === 'missoes') partes.push(missoes(modo, opts, IDS.slice(0, 13)), missoes(modo, opts, IDS.slice(13)));
}
await Promise.all(partes);

if (!PARTE || PARTE === 'telas') { // com "reduzir movimento", nada se mexe
  const p = await (await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-BR', reducedMotion: 'reduce' })).newPage();
  await p.goto(BASE); await p.waitForSelector('.painel-jornada');
  const n = await p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length);
  if (n) { problemas++; console.log(`✗ reduzir movimento: ${n} animações rodando`); }
}
await b.close();
console.log(problemas ? `\n${problemas} problema(s) em ${telas} telas.` : `\nNenhum problema em ${telas} telas.`);
process.exit(problemas ? 1 : 0);
