// Termite.cicd: as bancadas interativas das missões. Cada uma devolve { el, pronta() }:
// - pronta(): a meta da bancada foi cumprida (a tabela só serve para observar e já nasce pronta);
// - ctx.aoMeta() é chamado quando a meta é cumprida pela primeira vez; ctx.aoErro(detalhe) a cada tentativa errada.
// Tudo funciona com teclado e leitor de tela, com controles nativos (checkbox, rádio, botão) e retorno em texto.
// Os sistemas são fictícios: empresas, pessoas, endereços e chaves foram inventados para ensinar.
import { t, tx, L } from './i18n.js';
import { h, s, limpar, rico, tabelaDados, anunciar, icone } from './ui.js';
import * as R from './regras.js';
import * as S from './esteira.js';
import { som } from './som.js';

let serial = 0;
const novoId = p => `${p}${++serial}`;
const areaRetorno = () => h('div', { class: 'retorno-area', 'aria-live': 'polite' });
const botaoConferir = (aoClicar, rotulo) => h('button', { class: 'btn alt', type: 'button', 'data-conferir': '', onclick: aoClicar }, rotulo || t('conferir'));
const okMsg = txt => h('p', { class: 'ok' }, icone('certo'), ' ', txt);

// =====================================================================
// 1. Tabela (só leitura): inventários, logs, listas de acesso
// =====================================================================
function tabela(def) {
  return { el: h('div', { class: 'bancada-tabela' }, tabelaDados(def)), pronta: () => true };
}

// =====================================================================
// 2. Classificar: cada item recebe uma categoria (rádios nativos)
// =====================================================================
function classificar(def, ctx) {
  const id = novoId('cl');
  let feita = false;
  const linhas = def.itens.map((it, i) => {
    const nome = `${id}-${i}`;
    const fb = h('p', { class: 'cl-fb', 'aria-live': 'polite' });
    const fs = h('fieldset', { class: 'cl-item' },
      h('legend', {}, rico(it.texto, 'span')),
      h('div', { class: 'cl-opcoes' }, def.categorias.map(c => h('label', { class: 'cl-op' },
        h('input', { type: 'radio', name: nome, value: c.id, 'data-certa': c.id === it.certa ? '1' : null }), h('span', {}, tx(c.texto))))),
      fb);
    return { it, fs, fb, nome };
  });
  const ret = areaRetorno();
  const conferir = botaoConferir(() => {
    let certas = 0, vazias = 0;
    linhas.forEach(({ it, fs, fb, nome }) => {
      const v = fs.querySelector(`input[name="${nome}"]:checked`)?.value;
      fs.classList.remove('certo', 'errado');
      fb.textContent = '';
      if (!v) { vazias++; return; }
      if (v === it.certa) { certas++; fs.classList.add('certo'); }
      else { fs.classList.add('errado'); limpar(fb).append(rico(it.fb || L('Releia o que cada categoria quer dizer no caderno.', 'Reread what each category means in the notebook.'), 'span')); }
    });
    const total = linhas.length;
    if (certas === total) {
      limpar(ret).append(okMsg(L(`Todas as ${total} certas.`, `All ${total} correct.`)));
      if (!feita) { feita = true; ctx.aoMeta(); }
    } else {
      limpar(ret).append(h('p', {}, vazias ? L(`${certas} de ${total} certas; faltam ${vazias} sem resposta.`, `${certas} of ${total} correct; ${vazias} still unanswered.`)
        : L(`${certas} de ${total} certas. As marcadas em vermelho têm uma explicação embaixo.`, `${certas} of ${total} correct. The ones marked in red have an explanation underneath.`)));
      ctx.aoErro?.(`classificar:${certas}/${total}`);
    }
  });
  return { el: h('div', { class: 'bancada-classificar' }, def.legenda ? rico(def.legenda, 'p', { class: 'small' }) : null, ...linhas.map(l => l.fs), h('div', { class: 'acoes esq' }, conferir), ret), pronta: () => feita };
}

// =====================================================================
// 3. Ordenar: prioridades, etapas de resposta, linha do tempo (botões subir/descer)
// =====================================================================
function ordenar(def, ctx) {
  let feita = false;
  let ordem = def.inicial ? [...def.inicial] : [...def.itens.map(i => i.id)];
  const porId = Object.fromEntries(def.itens.map(i => [i.id, i]));
  const lista = h('ol', { class: 'ord-lista' });
  const ret = areaRetorno();
  const mover = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= ordem.length) return;
    [ordem[i], ordem[j]] = [ordem[j], ordem[i]];
    desenhar();
    const alvo = lista.children[j]?.querySelector(d < 0 ? '.ord-sobe' : '.ord-desce') || lista.children[j]?.querySelector('button');
    alvo?.focus();
    anunciar(L(`${tx(porId[ordem[j]].texto)}: posição ${j + 1} de ${ordem.length}`, `${tx(porId[ordem[j]].texto)}: position ${j + 1} of ${ordem.length}`));
  };
  function desenhar() {
    limpar(lista).append(...ordem.map((id, i) => {
      const it = porId[id];
      return h('li', { class: 'ord-item', 'data-id': id },
        h('span', { class: 'ord-pos', 'aria-hidden': 'true' }, String(i + 1).padStart(2, '0')),
        h('span', { class: 'ord-texto' }, rico(it.texto, 'b'), it.detalhe ? rico(it.detalhe, 'small') : null),
        h('span', { class: 'ord-botoes' },
          h('button', { class: 'botao-icone ord-sobe', type: 'button', disabled: i === 0, 'aria-label': L(`Subir: ${tx(it.texto)}`, `Move up: ${tx(it.texto)}`), onclick: () => mover(i, -1) }, icone('subir')),
          h('button', { class: 'botao-icone ord-desce', type: 'button', disabled: i === ordem.length - 1, 'aria-label': L(`Descer: ${tx(it.texto)}`, `Move down: ${tx(it.texto)}`), onclick: () => mover(i, 1) }, icone('descer'))));
    }));
  }
  desenhar();
  const conferir = botaoConferir(() => {
    const r = R.conferirOrdem(ordem, def.ordem);
    [...lista.children].forEach((li, i) => { li.classList.toggle('certo', def.ordem[i] === ordem[i]); li.classList.toggle('errado', def.ordem[i] !== ordem[i]); });
    if (r.ok) {
      limpar(ret).append(okMsg(def.fbOk ? tx(def.fbOk) : L('Ordem certa.', 'Right order.')));
      if (!feita) { feita = true; ctx.aoMeta(); }
    } else {
      limpar(ret).append(h('p', {}, L(`${r.noLugar} de ${r.total} no lugar certo.`, `${r.noLugar} of ${r.total} in the right place.`), def.dica ? h('br') : null, def.dica ? tx(def.dica) : null));
      ctx.aoErro?.(`ordenar:${r.noLugar}/${r.total}`);
    }
  });
  return { el: h('div', { class: 'bancada-ordenar' }, def.legenda ? rico(def.legenda, 'p', { class: 'small' }) : null,
    h('p', { class: 'ord-eixo' }, h('span', {}, tx(def.topo || { pt: 'Primeiro', en: 'First' })), h('span', { 'aria-hidden': 'true' }, ' ⟶ '), h('span', {}, tx(def.fim || { pt: 'Por último', en: 'Last' }))),
    lista, h('div', { class: 'acoes esq' }, conferir), ret), pronta: () => feita, ordem: () => [...ordem] };
}

// =====================================================================
// 4. Matriz de permissões: papéis × ações. Meta: cada tarefa funciona e nada sobra (menor privilégio).
// =====================================================================
function matriz(def, ctx) {
  let feita = false;
  const id = novoId('mx');
  const concedido = Object.fromEntries(def.papeis.map(p => [p.id, [...(def.inicial?.[p.id] || [])]]));
  const nomePapel = Object.fromEntries(def.papeis.map(p => [p.id, tx(p.nome)]));
  const nomeAcao = Object.fromEntries(def.acoes.map(a => [a.id, tx(a.texto)]));
  const ret = areaRetorno();
  const tab = h('table', { class: `tab-dados tab-matriz mx-${def.papeis.length}`, role: 'table' },
    h('caption', {}, tx(def.legendaTabela || { pt: 'Quem pode fazer o quê', en: 'Who can do what' })),
    h('thead', { role: 'rowgroup' }, h('tr', { role: 'row' }, h('th', { scope: 'col', role: 'columnheader' }, L('Ação', 'Action')), def.papeis.map(p => h('th', { scope: 'col', role: 'columnheader' }, tx(p.nome))))),
    h('tbody', { role: 'rowgroup' }, def.acoes.map(a => h('tr', { role: 'row', class: a.sensivel ? 'sensivel' : null },
      h('th', { scope: 'row', role: 'rowheader' }, tx(a.texto), a.sensivel ? h('span', { class: 'tag-sensivel' }, L(' · sensível', ' · sensitive')) : null),
      def.papeis.map(p => h('td', { class: 'mx-cel', role: 'cell' }, h('input', {
        type: 'checkbox', id: `${id}-${p.id}-${a.id}`, 'data-papel': p.id, 'data-acao': a.id, checked: concedido[p.id].includes(a.id),
        'aria-label': `${tx(p.nome)}: ${tx(a.texto)}`,
        onchange: e => {
          const l = concedido[p.id];
          if (e.target.checked && !l.includes(a.id)) l.push(a.id);
          if (!e.target.checked) concedido[p.id] = l.filter(x => x !== a.id);
        },
      })))))));
  const conferir = botaoConferir(() => {
    const r = R.conferirMatriz(concedido, def.precisa);
    tab.querySelectorAll('input').forEach(i => {
      const p = i.dataset.papel, a = i.dataset.acao;
      i.closest('td').classList.toggle('falta', r.falta.some(x => x.papel === p && x.acao === a));
      i.closest('td').classList.toggle('sobra', r.sobra.some(x => x.papel === p && x.acao === a));
    });
    if (r.ok) {
      limpar(ret).append(okMsg(def.fbOk ? tx(def.fbOk) : L('Cada perfil faz o próprio trabalho e nada além disso.', 'Each role does its own job and nothing more.')));
      if (!feita) { feita = true; ctx.aoMeta(); }
      return;
    }
    const itens = [
      ...r.falta.map(x => h('li', { class: 'falta' }, icone('alerta'), L(`Tarefa quebrada: ${nomePapel[x.papel]} precisa de “${nomeAcao[x.acao]}”.`, `Broken task: ${nomePapel[x.papel]} needs “${nomeAcao[x.acao]}”.`))),
      ...(def.mostrarSobra === false ? [] : r.sobra.map(x => h('li', { class: 'sobra' }, icone('alerta'), L(`Acesso sobrando: ${nomePapel[x.papel]} pode “${nomeAcao[x.acao]}” sem precisar.`, `Extra access: ${nomePapel[x.papel]} can “${nomeAcao[x.acao]}” without needing to.`)))),
    ];
    limpar(ret).append(h('p', {}, L(`Tarefas quebradas: ${r.falta.length}. Acessos sobrando: ${r.sobra.length}.`, `Broken tasks: ${r.falta.length}. Extra permissions: ${r.sobra.length}.`)), h('ul', { class: 'lista-alertas' }, itens),
      h('p', { class: 'mx-legenda small' }, r.falta.length ? h('span', { class: 'falta' }, L('falta', 'missing')) : null, r.sobra.length && def.mostrarSobra !== false ? h('span', { class: 'sobra' }, L('sobra', 'extra')) : null));
    ctx.aoErro?.(`matriz:falta${r.falta.length}:sobra${r.sobra.length}`);
  });
  const tarefas = def.tarefas ? h('ul', { class: 'mx-tarefas' }, def.tarefas.map(tf => h('li', {}, h('b', {}, nomePapel[tf.papel]), ': ', rico(tf.texto, 'span')))) : null;
  return { el: h('div', { class: 'bancada-matriz' }, tarefas, h('div', { class: 'tab-rolagem', tabindex: '0', role: 'region', 'aria-label': L('Matriz de permissões', 'Permission matrix') }, tab), h('div', { class: 'acoes esq' }, conferir), ret), pronta: () => feita };
}

// =====================================================================
// 5. Marcar: escolher as linhas certas (logs suspeitos, sinais numa mensagem, campos desnecessários)
// =====================================================================
function marcar(def, ctx) {
  let feita = false;
  const id = novoId('mk');
  const ret = areaRetorno();
  const caixas = def.itens.map((it, i) => h('input', { type: 'checkbox', id: `${id}-${i}`, 'data-certo': it.certo ? '1' : null }));
  let corpo;
  if (def.estilo === 'logs') {
    corpo = h('div', { class: 'tab-rolagem', tabindex: '0', role: 'region', 'aria-label': tx(def.legendaTabela || { pt: 'Registros', en: 'Log' }) },
      h('table', { class: 'tab-dados tab-logs' },
        h('caption', {}, tx(def.legendaTabela || { pt: 'Registros', en: 'Log' })),
        h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, L('Marcar', 'Flag')), def.colunas.map(c => h('th', { scope: 'col' }, tx(c))))),
        h('tbody', {}, def.itens.map((it, i) => h('tr', { class: `nivel-${it.nivel || 'info'}` },
          h('td', {}, h('label', { class: 'mk-rotulo', for: caixas[i].id }, caixas[i], h('span', { class: 'visualmente-oculto' }, L(`Linha ${i + 1}`, `Row ${i + 1}`)))),
          it.celulas.map(c => h('td', {}, tx(c))))))));
  } else if (def.estilo === 'mensagem') {
    corpo = h('div', { class: 'mk-mensagem' },
      h('dl', { class: 'mk-cab' }, (def.cabecalho || []).map(([k, v]) => h('div', {}, h('dt', {}, tx(k)), h('dd', {}, tx(v))))),
      h('ul', { class: 'mk-trechos' }, def.itens.map((it, i) => h('li', {}, h('label', { for: caixas[i].id }, caixas[i], rico(it.texto, 'span'))))));
  } else {
    corpo = h('ul', { class: `mk-lista mk-${def.estilo || 'lista'}` }, def.itens.map((it, i) => h('li', {},
      h('label', { for: caixas[i].id }, caixas[i], h('span', {}, rico(it.texto, 'b'), it.detalhe ? rico(it.detalhe, 'small') : null)))));
  }
  const conferir = botaoConferir(() => {
    const marcados = caixas.map((c, i) => c.checked ? i : -1).filter(i => i >= 0);
    const r = R.conferirMarcas(def.itens, marcados);
    caixas.forEach((c, i) => {
      const alvo = c.closest('tr, li');
      alvo.classList.toggle('certo', c.checked && !!def.itens[i].certo);
      alvo.classList.toggle('errado', r.sobrou.includes(i));
    });
    if (r.ok) {
      limpar(ret).append(okMsg(def.fbOk ? tx(def.fbOk) : L(`Isso: são ${r.certos}.`, `Yes: there are ${r.certos}.`)));
      if (!feita) { feita = true; ctx.aoMeta(); }
      return;
    }
    const explic = r.sobrou.map(i => def.itens[i].fb).filter(Boolean).slice(0, 2).map(fb => h('li', {}, tx(fb)));
    limpar(ret).append(h('p', {},
      r.faltou.length ? L(`Ainda falta marcar ${r.faltou.length}.`, `${r.faltou.length} still to flag.`) : '',
      r.faltou.length && r.sobrou.length ? ' ' : '',
      r.sobrou.length ? L(`Marcadas sem motivo, em vermelho: ${r.sobrou.length}.`, `Ticked without reason, in red: ${r.sobrou.length}.`) : ''),
    explic.length ? h('ul', { class: 'lista-alertas' }, explic) : null);
    ctx.aoErro?.(`marcar:falta${r.faltou.length}:sobra${r.sobrou.length}`);
  });
  return { el: h('div', { class: `bancada-marcar marcar-${def.estilo || 'lista'}` }, def.legenda ? rico(def.legenda, 'p', { class: 'small' }) : null, corpo, h('div', { class: 'acoes esq' }, conferir), ret), pronta: () => feita };
}

// =====================================================================
// 6. Controles proporcionais: ligar medidas até barrar todo problema sem quebrar o trabalho legítimo
// =====================================================================
function controles(def, ctx) {
  let feita = false;
  const id = novoId('ct');
  const ret = areaRetorno();
  const caixas = def.controles.map(c => h('input', { type: 'checkbox', id: `${id}-${c.id}`, value: c.id }));
  const nomeAtaque = Object.fromEntries(def.ataques.map(a => [a.id, tx(a.texto)]));
  const nomeTarefa = Object.fromEntries(def.tarefas.map(x => [x.id, tx(x.texto)]));
  const painel = h('div', { class: 'ct-painel' });
  const simular = botaoConferir(() => {
    const escolhidos = caixas.filter(c => c.checked).map(c => c.value);
    const r = R.simularControles(def, escolhidos);
    limpar(painel).append(
      h('div', { class: 'ct-col' }, h('h3', {}, tx(def.tituloAtaques) || L('Problemas simulados', 'Simulated problems')),
        h('ul', {}, def.ataques.map(a => { const passa = r.passam.includes(a.id); return h('li', { class: passa ? 'errado' : 'certo' }, icone(passa ? 'errado' : 'certo'), nomeAtaque[a.id], h('small', {}, passa ? L(' · passou', ' · got through') : L(' · bloqueado', ' · blocked'))); }))),
      h('div', { class: 'ct-col' }, h('h3', {}, L('Trabalho legítimo', 'Legitimate work')),
        h('ul', {}, def.tarefas.map(x => { const q = r.quebram.includes(x.id); return h('li', { class: q ? 'errado' : 'certo' }, icone(q ? 'errado' : 'certo'), nomeTarefa[x.id], h('small', {}, q ? L(' · quebrou', ' · broken') : L(' · funciona', ' · works'))); }))));
    if (r.ok) {
      limpar(ret).append(okMsg(def.fbOk ? tx(def.fbOk) : L('Todo problema barrado e nenhum trabalho quebrado: medida proporcional.', 'Every problem blocked and no work broken: a proportional measure.')));
      if (!feita) { feita = true; ctx.aoMeta(); }
      return;
    }
    const partes = [];
    if (r.passam.length) partes.push(L(`Problemas que ainda passam: ${r.passam.length}.`, `Problems still getting through: ${r.passam.length}.`));
    if (r.quebram.length) partes.push(L(`Trabalho do dia a dia que quebrou: ${r.quebram.length}. Trava exagerada também é falha.`, `Everyday work that broke: ${r.quebram.length}. An over-the-top lock is a failure too.`));
    if (r.excesso) partes.push(L(`Use no máximo ${def.maximo} medidas: cada uma custa manutenção.`, `Use at most ${def.maximo} measures: each one costs upkeep.`));
    limpar(ret).append(h('p', {}, partes.join(' ')));
    ctx.aoErro?.(`controles:passam${r.passam.length}:quebram${r.quebram.length}${r.excesso ? ':excesso' : ''}`);
  }, L('Simular', 'Simulate'));
  return {
    el: h('div', { class: 'bancada-controles' }, 
      def.legenda ? rico(def.legenda, 'p', { class: 'small' }) : null,
      h('fieldset', { class: 'ct-lista' }, h('legend', {}, L('Medidas disponíveis', 'Available measures') + (def.maximo ? L(` (até ${def.maximo})`, ` (up to ${def.maximo})`) : '')),
        def.controles.map((c, i) => h('label', { class: 'ct-op', for: caixas[i].id }, caixas[i], h('span', {}, rico(c.texto, 'b'), c.detalhe ? rico(c.detalhe, 'small') : null)))),
      h('div', { class: 'acoes esq' }, simular), painel, ret),
    pronta: () => feita,
  };
}

// =====================================================================
// 7. Esteira: a bancada central. Liga peças, diz quem espera por quem, envia as mudanças e lê o registro.
//    Cada peça tem duas faces: o módulo da maquete e o trecho de configuração, sempre iguais.
// =====================================================================
const MODULO = n => new URL(`../../img/modulos/${n}.webp`, import.meta.url).href;
function esteira(def, ctx) {
  let feita = false, ferramenta = 'github', ultima = null;
  const id = novoId('es');
  const peca = Object.fromEntries(def.pecas.map(p => [p.id, p]));
  const est = { ligadas: [...(def.inicial?.ligadas || def.pecas.map(p => p.id))], needs: structuredClone(def.inicial?.needs || {}) };
  const nome = p => tx(peca[p].nome);
  const trilhos = h('div', { class: 'es-trilhos' });
  const linhas = s('svg', { class: 'es-linhas', 'aria-hidden': 'true', focusable: 'false' });
  const ret = areaRetorno();
  const registro = h('div', { class: 'es-registro' });
  const cod = h('pre', { class: 'es-codigo', tabindex: '0', role: 'region' }, h('code', {}));
  const abas = h('div', { class: 'es-abas', role: 'group', 'aria-label': L('Mesma esteira em outra ferramenta', 'Same pipeline in another tool') });

  function mostrarCodigo() {
    const f = { github: S.configGitHub, gitlab: S.configGitLab, jenkins: S.configJenkins }[ferramenta];
    cod.firstChild.textContent = f(def, est) ?? L('As peças esperam umas pelas outras em círculo: não há por onde começar.', 'The parts wait for each other in a circle: there is nowhere to start.');
    cod.setAttribute('aria-label', L('Configuração', 'Configuration') + ` ${NOMES[ferramenta]}`);
    abas.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === ferramenta)));
  }
  const NOMES = { github: 'GitHub Actions', gitlab: 'GitLab CI', jenkins: 'Jenkins' };
  (def.ferramentas || ['github']).forEach(f => abas.append(h('button', { type: 'button', 'data-f': f, 'aria-pressed': 'false', onclick: () => { ferramenta = f; mostrarCodigo(); } }, NOMES[f])));

  // os trilhos são medidos depois de desenhar: servem para qualquer largura
  function ligar() {
    if (!trilhos.isConnected) return;
    const r0 = trilhos.getBoundingClientRect(), needs = S.needsAtivos(est);
    linhas.setAttribute('viewBox', `0 0 ${r0.width} ${r0.height}`);
    limpar(linhas);
    const passo = Object.fromEntries((ultima?.passos || []).map(p => [p.id, p]));
    const fase = S.niveis(est) || {};
    for (const para of est.ligadas) for (const de of needs[para]) {
      const a = trilhos.querySelector(`[data-peca="${de}"]`)?.getBoundingClientRect(), b = trilhos.querySelector(`[data-peca="${para}"]`)?.getBoundingClientRect();
      if (!a || !b) continue;
      const deitado = b.left > a.right - 4;
      const [x1, y1, x2, y2] = deitado ? [a.right, a.top + a.height / 2, b.left, b.top + b.height / 2] : [a.left + a.width / 2, a.bottom, b.left + b.width / 2, b.top];
      const m = deitado ? (x1 + x2) / 2 : (y1 + y2) / 2, q = v => v.toFixed(1);
      const [X1, Y1, X2, Y2] = [x1 - r0.left, y1 - r0.top, x2 - r0.left, y2 - r0.top].map(Number);
      const direto = deitado ? `M${q(X1)} ${q(Y1)}C${q(m - r0.left)} ${q(Y1)} ${q(m - r0.left)} ${q(Y2)} ${q(X2)} ${q(Y2)}` : `M${q(X1)} ${q(Y1)}C${q(X1)} ${q(m - r0.top)} ${q(X2)} ${q(m - r0.top)} ${q(X2)} ${q(Y2)}`;
      let d2 = null;
      if (fase[para] - fase[de] > 1) { // pula uma fase: o trilho contorna os cartões por fora, em vez de passar entre eles
        if (deitado) { const xa = a.left + a.width / 2 - r0.left, xb = b.left + b.width / 2 - r0.left, alto = 14; d2 = `M${q(xa)} ${q(a.top - r0.top)}Q${q(xa)} ${alto} ${q(xa + 40)} ${alto}H${q(xb - 40)}Q${q(xb)} ${alto} ${q(xb)} ${q(b.top - r0.top)}`; }
        else { const ya = a.top + a.height / 2 - r0.top, yb = b.top + b.height / 2 - r0.top, fora = r0.width - 10; d2 = `M${q(a.right - r0.left)} ${q(ya)}Q${q(fora)} ${q(ya)} ${q(fora)} ${q(ya + 40)}V${q(yb - 40)}Q${q(fora)} ${q(yb)} ${q(b.right - r0.left)} ${q(yb)}`; }
      }
      const andou = passo[de]?.estado === 'ok' && passo[para] && passo[para].estado !== 'pulado';
      const d = d2 || direto;
      linhas.append(s('path', { d, class: 'es-leito' }), s('path', { d, class: 'es-dorm' }), s('path', { d, class: `es-ferro${andou ? ' andou' : ''}` }));
    }
  }
  const medidor = typeof ResizeObserver === 'function' ? new ResizeObserver(() => ligar()) : null;
  medidor?.observe(trilhos);

  const ESTADO = { ok: () => [icone('certo'), L('passou', 'passed')], falhou: () => [icone('errado'), L('parou aqui', 'stopped here')], pulado: () => [icone('pular'), L('nem começou', 'never started')] };
  function desenhar() {
    const needs = S.needsAtivos(est), n = S.niveis(est) || Object.fromEntries(est.ligadas.map(p => [p, 0]));
    const max = Math.max(0, ...Object.values(n));
    const passo = Object.fromEntries((ultima?.passos || []).map(p => [p.id, p]));
    trilhos.classList.toggle('com-contorno', est.ligadas.some(p => needs[p].some(d => n[p] - n[d] > 1)));
    limpar(trilhos).append(linhas, ...Array.from({ length: max + 1 }, (_, i) => h('ol', { class: 'es-fase', 'aria-label': L(`Fase ${i + 1}`, `Phase ${i + 1}`) },
      def.pecas.filter(p => est.ligadas.includes(p.id) && n[p.id] === i).map(p => {
        const r = passo[p.id];
        return h('li', { class: `es-peca ${r ? `foi-${r.estado}` : ''}`, 'data-peca': p.id },
          h('img', { src: MODULO(p.arte || 'montagem'), alt: '', width: 72, height: 60 }),
          h('b', {}, tx(p.nome)), h('small', {}, `${p.minutos} min`),
          h('span', { class: 'visualmente-oculto' }, needs[p.id].length ? L(`, espera por ${needs[p.id].map(nome).join(', ')}`, `, waits for ${needs[p.id].map(nome).join(', ')}`) : L(', começa sozinha', ', starts right away')),
          r ? h('span', { class: 'es-estado' }, ...ESTADO[r.estado]()) : null);
      }))));
    mostrarCodigo();
    requestAnimationFrame(ligar);
  }

  const ajustes = def.fixa ? null : h('fieldset', { class: 'es-ajustes' }, h('legend', {}, L('Regulagem das peças', 'Part settings')),
    def.pecas.map(p => {
      const espera = h('div', { class: 'es-espera' });
      const pintar = () => limpar(espera).append(h('span', {}, L('espera por', 'waits for')), ...def.pecas.filter(o => o.id !== p.id && o.id !== def.destino).map(o => h('label', { class: 'es-op' },
        h('input', { type: 'checkbox', 'data-de': p.id, 'data-por': o.id, checked: (est.needs[p.id] || []).includes(o.id), 'aria-label': L(`${tx(p.nome)} espera por ${tx(o.nome)}`, `${tx(p.nome)} waits for ${tx(o.nome)}`),
          onchange: e => { const l = new Set(est.needs[p.id] || []); e.target.checked ? l.add(o.id) : l.delete(o.id); est.needs[p.id] = [...l]; som.trava(); mudou(); } }), h('span', {}, tx(o.nome)))));
      pintar();
      return h('div', { class: 'es-linha' },
        h('label', { class: 'es-liga' }, h('input', { type: 'checkbox', role: 'switch', 'data-liga': p.id, checked: est.ligadas.includes(p.id), disabled: p.id === def.destino,
          onchange: e => { est.ligadas = def.pecas.map(x => x.id).filter(x => (x === p.id ? e.target.checked : est.ligadas.includes(x))); espera.hidden = !e.target.checked; som.trava(); mudou(); } }), h('b', {}, tx(p.nome))),
        espera);
    }));
  const mudou = () => { ultima = null; limpar(registro); limpar(ret); desenhar(); };

  const motivo = p => ({
    defeito: () => tx(def.defeitos?.[p.detalhe]) || p.detalhe,
    artefato: () => L(`arquivo “${p.detalhe}” não encontrado: nenhuma peça que ela espera entregou isso`, `file “${p.detalhe}” not found: no part it waits for delivered it`),
    anterior: () => L(`“${nome(p.detalhe)}” não passou`, `“${nome(p.detalhe)}” did not pass`),
  }[p.motivo]?.() || '');
  const enviar = h('button', { class: 'btn alt', type: 'button', 'data-conferir': '', onclick: () => {
    som.esteira();
    const a = S.avaliarEsteira(def, est);
    if (a.ciclo) { limpar(registro); limpar(ret).append(h('p', { class: 'erro' }, L('A esteira não anda: há peças esperando umas pelas outras em círculo.', 'The line will not move: some parts wait for each other in a circle.'))); ctx.aoErro?.('esteira:ciclo'); return; }
    ultima = a.corridas.find(c => !c.certo) || a.corridas[a.corridas.length - 1];
    desenhar();
    limpar(registro).append(...a.corridas.map((c, i) => {
      const m = def.mudancas[i];
      return h('section', { class: `es-corrida ${c.certo ? 'certo' : 'errado'}` },
        h('h3', {}, tx(m.nome), h('span', { class: 'es-fim' }, icone(c.certo ? 'certo' : 'errado'), c.chegou ? L('chegou aos moradores', 'reached the residents') : m.esperado === 'barrada' ? L('barrada antes dos moradores', 'stopped before the residents') : L('não chegou aos moradores', 'did not reach the residents'))),
        h('ol', { class: 'es-log' }, c.passos.map(p => h('li', { class: `log-${p.estado}` }, p.estado === 'pulado' ? null : h('span', { class: 'log-min' }, `${String(p.inicio).padStart(2, '0')}–${String(p.fim).padStart(2, '0')} min`), h('b', {}, nome(p.id)), h('span', {}, ({ ok: L('passou', 'passed'), falhou: L('parou', 'stopped'), pulado: L('nem começou', 'never started') })[p.estado], p.estado === 'ok' ? '' : `: ${motivo(p)}`)))),
        c.certo ? null : h('p', { class: 'es-nota' }, m.esperado === 'barrada' ? L('Esta mudança tem um defeito e passou mesmo assim. Tudo verde não basta: a esteira falhou em proteger os moradores.', 'This change has a defect and got through anyway. All green is not enough: the line failed to protect the residents.') : L('Esta mudança é boa e ficou presa. Leia no registro qual peça parou primeiro.', 'This change is good and got stuck. Read in the log which part stopped first.')));
    }));
    if (a.ok) {
      limpar(ret).append(okMsg(def.fbOk ? tx(def.fbOk) : L(`A mudança boa chega em ${a.minutos} min e a defeituosa é barrada.`, `The good change arrives in ${a.minutos} min and the faulty one is stopped.`)));
      if (!feita) { feita = true; ctx.aoMeta(); }
      return;
    }
    const partes = [];
    if (a.lenta) partes.push(L(`A mudança boa levou ${a.minutos} min; o combinado é até ${def.limite}. O que pode andar ao mesmo tempo?`, `The good change took ${a.minutos} min; the agreement is up to ${def.limite}. What could run at the same time?`));
    if (a.corridas.some(c => !c.certo)) partes.push(L('Ainda há mudança com destino errado. O registro mostra onde.', 'Some change still ends up in the wrong place. The log shows where.'));
    limpar(ret).append(h('p', {}, partes.join(' ')));
    ctx.aoErro?.(`esteira:${a.corridas.map(c => (c.certo ? 1 : 0)).join('')}${a.lenta ? ':lenta' : ''}`);
  } }, L('Enviar as mudanças', 'Send the changes'));
  if (def.fixa && !def.enviar) feita = true;
  desenhar();
  return { el: h('div', { class: 'bancada-esteira', id }, def.legenda ? rico(def.legenda, 'p', { class: 'small' }) : null, trilhos, ajustes,
    h('details', { class: 'es-config', open: def.config === 'aberta' }, h('summary', {}, L('A outra face: a configuração', 'The other face: the configuration')), abas, cod),
    def.fixa && !def.enviar ? null : h('div', { class: 'acoes esq' }, enviar), registro, ret), pronta: () => feita };
}

// =====================================================================
// 8. Regular: cada chave tem opções, os mostradores respondem na hora e a configuração é escrita junto
// =====================================================================
function regular(def, ctx) {
  let feita = false;
  const id = novoId('rg');
  const esc = { ...def.inicial };
  const painel = h('div', { class: 'rg-mostradores' });
  const cod = def.config ? h('pre', { class: 'es-codigo', tabindex: '0', role: 'region', 'aria-label': tx(def.config) }, h('code', {})) : null;
  const ret = areaRetorno();
  const n = v => String(v).replace('.', L(',', '.'));
  function pintar(conferindo = false) {
    const r = R.medir(def, esc);
    limpar(painel).append(...def.medidas.map((m, i) => {
      const v = r.medidas[i], alvo = m.max != null ? L(`até ${n(m.max)}`, `up to ${n(m.max)}`) : m.min != null ? L(`pelo menos ${n(m.min)}`, `at least ${n(m.min)}`) : '';
      const teto = m.teto || Math.max(m.max ?? 0, m.min ?? 0, v.valor) * 1.25 || 1;
      return h('div', { class: `rg-mostrador ${v.ok ? 'certo' : 'errado'}` }, h('span', { class: 'rg-nome' }, tx(m.nome)), h('b', {}, `${n(v.valor)} ${tx(m.unidade) || ''}`),
        h('div', { class: 'rg-barra' }, h('meter', { min: 0, max: teto, value: Math.min(v.valor, teto), 'aria-label': tx(m.nome) }), h('i', { class: 'rg-limite', 'data-em': (((m.max ?? m.min ?? 0) / teto) * 100).toFixed(1) })), alvo ? h('small', {}, icone(v.ok ? 'certo' : 'alerta'), ` ${L('combinado', 'agreed')}: ${alvo}`) : null);
    }), ...(r.digests ? [h('div', { class: `rg-digests ${r.iguais ? 'certo' : 'errado'}` }, def.digests.camaras.map((c, i) => h('p', {}, h('span', {}, tx(c)), h('code', {}, `sha256:${r.digests[i]}…`))), h('small', {}, icone(r.iguais ? 'certo' : 'errado'), r.iguais ? L(' O mesmo artefato nas duas.', ' The same artifact in both.') : L(' Artefatos diferentes.', ' Different artifacts.')))] : []));
    painel.querySelectorAll('.rg-limite').forEach(i => { i.style.left = `${i.dataset.em}%`; }); // pelo CSSOM, por causa da CSP
    if (cod) cod.firstChild.textContent = def.controles.map(c => c.opcoes.find(o => o.id === esc[c.id])?.config).filter(x => x != null && x !== '').join('\n');
    return r;
  }
  const chaves = def.controles.map(c => h('fieldset', { class: 'rg-chave' }, h('legend', {}, tx(c.nome)), h('div', { class: 'cl-opcoes' }, c.opcoes.map(o => h('label', { class: 'cl-op' },
    h('input', { type: 'radio', name: `${id}-${c.id}`, value: o.id, 'data-ctl': c.id, checked: esc[c.id] === o.id, onchange: () => { esc[c.id] = o.id; som.trava(); limpar(ret); pintar(); } }), h('span', {}, tx(o.texto)))))));
  const conferir = botaoConferir(() => {
    const r = pintar(true);
    if (r.ok) {
      limpar(ret).append(okMsg(def.fbOk ? tx(def.fbOk) : L('Tudo dentro do combinado.', 'Everything within the agreement.')));
      if (!feita) { feita = true; ctx.aoMeta(); }
      return;
    }
    const foras = r.medidas.filter(m => !m.ok).map(m => tx(def.medidas.find(x => x.id === m.id).nome));
    limpar(ret).append(h('ul', { class: 'lista-alertas' }, foras.length ? h('li', {}, L(`Fora do combinado: ${foras.join(', ')}.`, `Outside the agreement: ${foras.join(', ')}.`)) : null,
      r.iguais ? null : h('li', {}, L('As duas câmaras ainda montam artefatos diferentes. O que entra na montagem sem estar escrito?', 'The two chambers still build different artifacts. What goes into the build without being written down?')),
      ...r.alertas.map(i => h('li', { class: 'falta' }, tx(def.alertas[i].texto)))));
    ctx.aoErro?.(`regular:${Object.values(esc).join('-')}`.slice(0, 90));
  }, def.botao ? tx(def.botao) : L('Testar a regulagem', 'Test the settings'));
  pintar();
  return { el: h('div', { class: 'bancada-regular' }, def.legenda ? rico(def.legenda, 'p', { class: 'small' }) : null, ...chaves, painel, cod, h('div', { class: 'acoes esq' }, conferir), ret), pronta: () => feita };
}

// =====================================================================
// 9. Gráficos: sinais do serviço no mesmo relógio, cada um com a sua tabela (só leitura)
// =====================================================================
function graficos(def) {
  const W = 320, H = 96, P0 = 8;
  const quadro = g => {
    const max = g.max || Math.max(...g.valores) * 1.15 || 1, n = g.valores.length;
    const pt = g.valores.map((v, i) => [P0 + (W - 2 * P0) * i / (n - 1), H - P0 - (H - 2 * P0) * Math.min(v / max, 1)]);
    const mk = def.marca != null ? P0 + (W - 2 * P0) * def.marca / (n - 1) : null;
    const u = tx(g.unidade) || '';
    return h('figure', { class: 'gr-quadro' }, h('figcaption', {}, h('b', {}, tx(g.nome)), h('span', {}, L(`de ${g.valores[0]} a ${g.valores[n - 1]} ${u}`, `from ${g.valores[0]} to ${g.valores[n - 1]} ${u}`))),
      s('svg', { viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true', focusable: 'false' },
        [.25, .5, .75].map(f => s('path', { d: `M${P0} ${H * f}H${W - P0}`, class: 'gr-grade' })),
        g.limite != null ? s('path', { d: `M${P0} ${H - P0 - (H - 2 * P0) * g.limite / max}H${W - P0}`, class: 'gr-limite' }) : null,
        mk != null ? s('path', { d: `M${mk} 2V${H - 2}`, class: 'gr-marca' }) : null,
        s('path', { d: `M${pt.map(p => p.map(x => x.toFixed(1)).join(' ')).join('L')}`, class: 'gr-linha' })));
  };
  return { el: h('div', { class: 'bancada-graficos' }, def.legenda ? rico(def.legenda, 'p', { class: 'small' }) : null, h('div', { class: 'gr-grade-quadros' }, def.series.map(quadro)),
    h('details', { class: 'gr-tabela' }, h('summary', {}, L('Ver os números em tabela', 'See the numbers in a table')),
      tabelaDados({ legenda: def.titulo || { pt: 'Sinais do serviço', en: 'Service signals' }, colunas: [{ pt: 'Hora', en: 'Time' }, ...def.series.map(g => ({ pt: `${g.nome.pt} (${tx(g.unidade)})`, en: `${g.nome.en} (${tx(g.unidade)})` }))], linhas: def.horas.map((hr, i) => [hr, ...def.series.map(g => g.valores[i])]) }))), pronta: () => true };
}

// =====================================================================
// 10. GitOps: comparar o repositório de configuração com o ambiente e decidir, campo a campo, qual lado vale
// =====================================================================
function gitops(def, ctx) {
  let feita = false;
  const id = novoId('go'), esc = {};
  const ret = areaRetorno();
  const linhas = def.campos.map(c => {
    const difere = c.repo !== c.real;
    return h('fieldset', { class: `go-campo${difere ? ' difere' : ''}` }, h('legend', {}, h('code', {}, c.id)),
      h('p', { class: 'go-lados' }, h('span', {}, L('no repositório ', 'in the repository '), h('code', {}, c.repo)), h('span', {}, L('no ambiente ', 'in the environment '), h('code', {}, c.real))),
      difere ? h('div', { class: 'cl-opcoes' }, [['repo', L('vale o repositório', 'the repository wins')], ['real', L('registrar no repositório', 'record it in the repository')]].map(([v, r]) => h('label', { class: 'cl-op' },
        h('input', { type: 'radio', name: `${id}-${c.id}`, value: v, 'data-campo': c.id, onchange: () => { esc[c.id] = v; som.trava(); limpar(ret); } }), h('span', {}, r))))
        : h('p', { class: 'small go-igual' }, icone('certo'), L(' iguais', ' the same')));
  });
  const conferir = botaoConferir(() => {
    const r = R.reconciliar(def.campos, esc);
    if (!r.sincronizado) { limpar(ret).append(h('p', {}, L('Fora de sincronia: ainda há campo sem decisão.', 'Out of sync: some field still has no decision.'))); return; }
    const placa = (ok, a, b) => h('span', { class: `go-placa ${ok ? 'certo' : 'errado'}` }, icone(ok ? 'certo' : 'errado'), ` ${a} · `, h('span', { lang: 'en' }, b));
    limpar(ret).append(h('p', { class: 'go-placas' }, placa(true, L('sincronizado', 'in sync'), 'Synced'), placa(r.saudavel, r.saudavel ? L('saudável', 'healthy') : L('com defeito', 'degraded'), r.saudavel ? 'Healthy' : 'Degraded')));
    if (r.saudavel) { ret.append(okMsg(tx(def.fbOk))); if (!feita) { feita = true; ctx.aoMeta(); } return; }
    ret.append(h('ul', { class: 'lista-alertas' }, r.linhas.filter(l => !l.certo).map(l => h('li', { class: 'falta' }, h('code', {}, l.id), ': ', tx(def.campos.find(c => c.id === l.id).fb)))));
    ctx.aoErro?.(`gitops:${r.linhas.filter(l => !l.certo).map(l => l.id).join(',')}`);
  }, L('Sincronizar', 'Sync'));
  return { el: h('div', { class: 'bancada-gitops' }, def.legenda ? rico(def.legenda, 'p', { class: 'small' }) : null, ...linhas, h('div', { class: 'acoes esq' }, conferir), ret), pronta: () => feita };
}

const TIPOS = { tabela, classificar, ordenar, matriz, marcar, controles, esteira, regular, graficos, gitops };
export const tiposBancada = Object.keys(TIPOS);

export function criarBancada(def, ctx = {}) {
  const fn = TIPOS[def.tipo];
  if (!fn) throw new Error(`bancada desconhecida: ${def.tipo}`);
  const b = fn(def, { aoMeta: () => {}, ...ctx });
  b.el.classList.add('bancada-corpo');
  return b;
}
