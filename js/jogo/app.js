// Termite.cicd: entrada do jogo. Carrega o conteúdo, aplica os ajustes e troca de tela pelo endereço:
// #/ (início: o cupinzeiro com as 14 câmaras), #/mundo/<nn> (dentro da câmara), #/diagnostico, #/diario, #/revisao, #/certificado,
// #/projeto (projeto final), #/licao/<missao> e #/missao/<missao> (tela focada).
import { nomeCurto, nomeDoMundo } from './nomes.js';
import { t, tx, L, setLang, getLang } from './i18n.js';
import { h, anunciar, limpar, rico, retorno, fala, icone, cliqueSeparado } from './ui.js';
import { termiteAnimado, figura } from './mascote.js';
import { configurarSom } from './som.js';
import { vozDoBicho, ligarVoz, vozLigada } from './voz.js';
import { andarNoMapa } from './caminho.js';
import { abrirFoco, fecharFoco } from './foco.js';
import { xpTotal, nivelAtual, sequencia, liberada, proxima, feita } from './jornada.js';
import * as E from './estado.js';
import { mostrarLicao, abrirMissao } from './motor.js';
import { nivel, xp, calibracao } from './logica.js';
import { cartaoRevisao, telaRevisao } from './revisao.js';
import { secaoConquistas } from './conquistas.js';
import { iniciarConta, botaoConta, usuario, telaDeConsulta } from './conta.js';
import { iniciarMetricas } from './metricas.js';
import { telaCertificado, cursoCompleto } from './certificado.js';
import { telaProjeto, carregarProjeto, projetoAprovado } from './projeto.js';

const raiz = document.getElementById('app');
const CHAVE_IDIOMA = 'code-fauna-idioma'; // a mesma da ementa e do hub: o idioma acompanha a pessoa
let C = null, encerrarTela = null;

async function carregarConteudo() {
  const base = new URL('../../conteudo/', import.meta.url);
  const j = await (await fetch(new URL('mundos.json', base))).json();
  const ids = j.mundos.flatMap(m => m.missoes);
  const missoes = Object.fromEntries(await Promise.all(ids.map(async id => [id, await (await fetch(new URL(`missoes/${id}.json`, base))).json()])));
  const mapa = await (await fetch(new URL('mapa.json', base))).json();
  const projeto = j.projeto ? await carregarProjeto().catch(() => null) : null; // o projeto final entra quando existir
  return { mundos: j.mundos, missoes, ordem: ids, atos: j.atos, mapa, projeto };
}

// clicar no bicho, em qualquer tela, faz ele falar
document.addEventListener('click', e => { if (e.target.closest?.('.termite-vivo, .bicho-termite')) vozDoBicho(); });
function aplicarAjustes() {
  const a = E.estado().ajustes;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  configurarSom(a.som !== false);
  ligarVoz(a.somBicho ?? a.som !== false); // quem já jogava sem som continua sem som
  document.documentElement.classList.toggle('texto-maior', !!a.textoMaior);
  document.documentElement.classList.toggle('alto-contraste', !!a.contraste);
  document.documentElement.classList.toggle('sem-movimento', a.animacoes === false || (a.animacoes == null && reduz));
}

function idiomaInicial() {
  const url = new URLSearchParams(location.search).get('lang');
  if (url === 'pt' || url === 'en') return url;
  const a = E.estado().ajustes.idioma;
  if (a) return a;
  try { const v = localStorage.getItem(CHAVE_IDIOMA); if (v === 'pt' || v === 'en') return v; } catch { /* sem armazenamento */ }
  return /^pt/i.test(navigator.language || '') ? 'pt' : 'en';
}

function trocarIdioma(l) {
  setLang(l);
  E.ajustar('idioma', l);
  try { localStorage.setItem(CHAVE_IDIOMA, l); } catch { /* sem armazenamento */ }
  montarTopo();
  rota();
}

// ---------- topo ----------
function montarTopo() {
  const topo = document.getElementById('topo');
  limpar(topo).append(h('div', { class: 'envelope topo-linha' },
    h('a', { class: 'voltar-cf', href: '/code-fauna/', 'aria-label': L('Voltar para a Code Fauna', 'Back to Code Fauna') }, h('span', { 'aria-hidden': 'true' }, '<'), h('span', { class: 'vt', 'aria-hidden': 'true' }, ' Code Fauna')),
    h('a', { class: 'marca', href: '#/' }, h('img', { class: 'marca-icone', src: new URL('../../img/favicon.svg', import.meta.url).href, alt: '', width: 40, height: 40 }), h('span', {}, 'Termite', h('b', {}, '.cicd'))),
    h('nav', { class: 'menu', 'aria-label': L('Jogo', 'Game') },
      h('a', { href: '#/' }, L('Início', 'Home')), h('a', { href: '#/diario' }, t('diario')), h('a', { href: '#/revisao' }, L('Revisão', 'Review'))),
    h('div', { class: 'controles' },
      botaoConta(),
      h('button', { class: 'botao-icone', type: 'button', onclick: abrirAjustes }, t('ajustes')),
      h('div', { class: 'idioma', role: 'group', 'aria-label': 'Idioma / Language' },
        ['pt', 'en'].map(l => h('button', { type: 'button', 'aria-pressed': String(getLang() === l), onclick: () => trocarIdioma(l) }, l.toUpperCase()))))));
  marcarMenu();
}
function marcarMenu() {
  const tela = (location.hash.match(/^#\/([\w-]+)/) || [])[1] || '';
  const alvo = ['', 'inicio', 'mundo'].includes(tela) ? '#/' : `#/${tela}`;
  document.querySelectorAll('.menu a').forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === alvo));
}

function abrirAjustes() {
  const a = E.estado().ajustes;
  const voltar = document.activeElement;
  const caixa = (rotulo, valor, aoMudar) => h('label', { class: 'ajuste' },
    h('input', { type: 'checkbox', checked: valor, onchange: e => { aoMudar(e.target.checked); aplicarAjustes(); } }), h('span', {}, rotulo));
  let confirmar = false; const separado = cliqueSeparado();
  const apagar = h('button', { class: 'btn perigo mini', type: 'button', onclick: e => {
    if (!separado(e)) return;
    if (!confirmar) { confirmar = true; apagar.textContent = t('apagarQ'); return; }
    E.limparProgresso(usuario()?.id); anunciar(t('apagado')); fechar(); rota();
  } }, usuario() ? L('Apagar meu progresso neste aparelho e na conta', 'Delete my progress on this device and in the account') : t('apagarProgresso'));
  const fechar = () => { dlg.close(); dlg.remove(); voltar?.focus?.(); };
  const dlg = h('dialog', { class: 'ajustes', 'aria-labelledby': 'aj-t' },
    h('div', { class: 'aj-cab' }, h('h2', { id: 'aj-t' }, t('ajustes')), h('button', { class: 'botao-icone', type: 'button', 'aria-label': t('fechar'), onclick: () => fechar() }, icone('fechar'))),
    caixa(t('textoMaior'), !!a.textoMaior, v => E.ajustar('textoMaior', v)),
    caixa(t('contraste'), !!a.contraste, v => E.ajustar('contraste', v)),
    caixa(t('animacoes'), !document.documentElement.classList.contains('sem-movimento'), v => E.ajustar('animacoes', v)),
    caixa(L('Sons do jogo', 'Game sounds'), a.som !== false, v => { E.ajustar('somBicho', vozLigada()); E.ajustar('som', v); }),
    caixa(L('Som do bicho', 'Animal sounds'), vozLigada(), v => { E.ajustar('somBicho', v); ligarVoz(v); vozDoBicho(); }),
    caixa(L('Métricas anônimas', 'Anonymous metrics'), a.metricas !== false, v => E.ajustar('metricas', v)),
    h('p', { class: 'small aj-nota' }, L('Contam, sem nome nem conta, em que etapa as pessoas param e que erro mais confunde, para melhorar as missões. Nada do que você digita é enviado. Com “Não rastrear” ligado no navegador, nada sai.', 'They count, with no name or account, where people stop and which mistake confuses most, to improve the missions. Nothing you type is sent. With “Do Not Track” on in your browser, nothing is sent.')),
    h('hr'), apagar);
  dlg.addEventListener('cancel', e => { e.preventDefault(); fechar(); });
  document.body.append(dlg);
  dlg.showModal();
}

// ---------- telas ----------
const EMENTA = new URL('../../ementa/', import.meta.url).href;
const IMG = n => new URL(`../../img/${n}`, import.meta.url).href;

function destinoMissao(id) {
  const st = E.estado();
  return st.licoes[id] || st.missoes[id] ? `#/missao/${id}` : `#/licao/${id}`;
}

function statusMissao(id) {
  const st = E.estado();
  const r = st.missoes[id];
  const total = C.missoes[id].etapas.length;
  if (r?.concluida) return { classe: 'concluida', texto: `${t('concluida')} · ${L('domínio', 'mastery')}: ${t(`nivel${nivel(r, total) || 1}`)}`, icone: 'certo' };
  if (!liberada(C, st, id)) return { classe: 'travada', texto: L('Abre depois da missão anterior', 'Opens after the previous mission'), icone: 'cadeado' };
  if (r?.pulada && !(r.passo > 0)) return { classe: 'pulada', texto: L('Você já sabe, mas pode jogar', 'You already know it, but you can play'), icone: 'pular' };
  if (r && (r.passo > 0 || Object.keys(r.etapas || {}).length)) return { classe: 'andamento', texto: t('emAndamento'), icone: 'play' };
  return { classe: 'nova', texto: t('nova'), icone: 'play' };
}

const minutos = def => 6 + def.etapas.length * 4 + 4; // lição curta + etapas + caso novo
const ehProjeto = m => !!m.projeto;
const mundoFeito = m => (ehProjeto(m) ? projetoAprovado() : m.missoes.every(x => E.estado().missoes[x]?.concluida));

function telaInicio() {
  const st = E.estado();
  const id = proxima(C, st);
  const total = xpTotal(st), nv = nivelAtual(total), seq = sequencia(st.dias, E.hoje());
  const concluidas = C.ordem.filter(x => st.missoes[x]?.concluida).length;
  const primeiraVez = !Object.keys(st.missoes).length && !Object.keys(st.licoes).length;
  const def = id ? C.missoes[id] : null;
  const projetoOk = projetoAprovado();
  const mundoAtual = def ? C.mundos.find(m => m.missoes.includes(id)) : projetoOk ? null : C.mundos.find(ehProjeto);
  const destino = def ? destinoMissao(id) : projetoOk ? '#/certificado' : '#/projeto';
  const fracNivel = nv.prox ? (total - nv.base) / (nv.prox - nv.base) : 1;

  const botao = h('a', { class: 'btn primario btn-jornada', href: destino, onclick: () => E.marcarAntes() }, icone('play'),
    def ? (primeiraVez ? L('Começar a jornada', 'Start the journey') : L('Continuar a jornada', 'Continue the journey')) : projetoOk ? L('Ver o certificado', 'See the certificate') : L('Fazer o projeto final', 'Do the final project'));

  const placa = h('section', { class: 'painel-jornada', 'aria-labelledby': 'jornada-t' },
    primeiraVez
      ? [h('h1', { id: 'jornada-t', tabindex: '-1' }, 'Termite', h('span', {}, '.cicd')),
        h('p', { class: 'jornada-lema', lang: 'en' }, 'Build. Test. Deploy. Repeat.'),
        h('p', {}, L('Neste cupinzeiro funciona uma fábrica de software, mas cada entrega ainda vai na mão. Monte a esteira que leva a mudança até os moradores.', 'Inside this termite mound runs a software factory, but every delivery is still carried by hand. Build the line that takes a change to the residents.'))]
      : [h('p', { class: 'sobre' }, mundoAtual ? `${t('mundo', { n: mundoAtual.numero })} · ` : '', mundoAtual ? nomeCurto(mundoAtual.nome) : L('Jornada concluída', 'Journey complete'), def ? ` · ${L('uns', 'about')} ${minutos(def)} min` : ''),
        h('h1', { id: 'jornada-t', tabindex: '-1' }, def ? tx(def.titulo) : projetoOk ? L('A fábrica está completa', 'The factory is complete') : tx(C.projeto.titulo))],
    botao,
    primeiraVez ? h('a', { class: 'btn-texto', href: '#/diagnostico' }, L('Já sei um pouco', 'I already know a bit')) : [
      h('div', { class: 'nivel-linha' }, h('span', { class: 'nivel-pilula' }, L(`Nível ${nv.numero}`, `Level ${nv.numero}`)), h('b', {}, nv.nome)),
      h('div', { class: 'barra-nivel', role: 'progressbar', 'aria-label': L('Progresso até o próximo nível', 'Progress to the next level'), 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(fracNivel * 100)) }, h('span', { class: 'barra-nivel-int' })),
      h('p', { class: 'placar' }, `${total} XP`, nv.prox ? L(`, faltam ${nv.prox - total} para o nível ${nv.numero + 1}`, `, ${nv.prox - total} to level ${nv.numero + 1}`) : '', ` · ${L(`${concluidas} de ${C.ordem.length} missões`, `${concluidas} of ${C.ordem.length} missions`)}`,
        seq ? [' · ', h('span', { class: 'sequencia' }, icone('lanterna'), ' ', seq === 1 ? L('1 dia seguido', '1 day in a row') : L(`${seq} dias seguidos`, `${seq} days in a row`))] : null),
      def ? h('a', { class: 'btn-texto', href: '#/diagnostico' }, L('Já sei um pouco', 'I already know a bit')) : null]);

  const ave = termiteAnimado({ tamanho: 'voo', chegar: true });

  // cada câmara é um link para dentro dela; as lâmpadas da plaqueta contam as missões prontas
  const camara = (m, i) => {
    const feito = mundoFeito(m), atual = m === mundoAtual;
    const abertas = ehProjeto(m) ? !def : m.missoes.some(x => liberada(C, st, x));
    const prontas = ehProjeto(m) ? (projetoOk ? 1 : 0) : m.missoes.filter(x => st.missoes[x]?.concluida).length;
    const n = ehProjeto(m) ? 1 : m.missoes.length;
    const estado = feito ? L('concluído', 'complete') : atual ? L('você está aqui', 'you are here') : abertas ? L('aberto', 'open') : L('apagado por enquanto', 'dark for now');
    const li = h('li', { class: `camara ${feito ? 'acesa' : atual ? 'atual' : abertas ? 'aberta' : 'apagada'}` },
      h('a', { href: `#/mundo/${m.numero}`, 'aria-current': atual ? 'step' : null },
        h('img', { src: IMG(`camaras/${m.numero}.webp`), alt: '', width: 340, height: 270, loading: i > 3 ? 'lazy' : null }),
        h('span', { class: 'plaqueta' }, h('span', { class: 'plaqueta-n', 'aria-hidden': 'true' }, m.numero), h('span', { class: 'visualmente-oculto' }, `${t('mundo', { n: m.numero })}: `), h('b', {}, nomeCurto(m.nome)),
          h('span', { class: 'lampadas', 'aria-hidden': 'true' }, Array.from({ length: n }, (_, k) => h('i', { class: k < prontas ? 'on' : '' })))),
        h('span', { class: 'visualmente-oculto' }, ` · ${tx(m.tema)} · ${L(`${prontas} de ${n}`, `${prontas} of ${n}`)} · ${estado}`)));
    li.dataset.i = i; li.dataset.mundo = m.numero;
    if (atual) li.append(h('span', { class: 'marco-anda', 'aria-hidden': 'true' }, figura('termite'))); // quem voa pelo cupinzeiro até a câmara da vez
    return li;
  };
  const mapa = h('ol', { class: 'camaras' }, C.mundos.map(camara));
  const placasAto = C.atos.map((a, k) => { const el = h('p', { class: 'placa-ato', 'data-k': k }, `${tx(a.no)} · `, h('span', {}, tx(a.sub))); return el; });
  const planta = h('section', { class: 'planta', 'aria-labelledby': 'mapa-t' }, h('h2', { id: 'mapa-t', class: 'visualmente-oculto' }, L('As 14 câmaras da fábrica', 'The factory\'s 14 chambers')),
    h('picture', {}, h('source', { media: '(max-width: 760px)', srcset: IMG('mapa-alto.webp') }), h('img', { class: 'planta-fundo', src: IMG('mapa-largo.webp'), alt: '', width: 1200, height: 1560 })), placasAto, mapa);

  limpar(raiz).append(h('article', { class: 'inicio' },
    h('div', { class: 'ceu' }, h('div', { class: 'envelope ceu-int' }, placa, h('div', { class: 'ceu-voo' }, ave.el))),
    planta,
    h('div', { class: 'patio' }, h('div', { class: 'envelope' },
      cartaoRevisao(C),
      secaoConquistas(C, st),
      h('details', { class: 'como-funciona' }, h('summary', {}, t('antesComo')),
        h('p', {}, t('antesLead')),
        h('ol', { class: 'ciclo-lista' }, ['antes1', 'antes2', 'antes3', 'antes4', 'antes5'].map(n => h('li', {}, t(n)))),
        h('ul', { class: 'dicas-lista' }, ['antesD1', 'antesD2', 'antesD3', 'antesD4'].map(n => h('li', {}, t(n))))),
      h('footer', { class: 'rodape-jogo' }, h('p', {}, t('rodape')), h('p', {},
        h('a', { href: EMENTA }, L('Ementa completa', 'Full syllabus')), h('a', { href: 'https://github.com/YUCAVALCANTE/termite-cicd' }, 'GitHub'),
        h('a', { href: 'https://github.com/YUCAVALCANTE/termite-cicd#licenças' }, L('Licenças', 'Licences')),
        h('a', { href: '/code-fauna/privacidade/' + L('', '#en') }, L('Privacidade', 'Privacy')), h('a', { href: '/code-fauna/termos/' + L('', '#en') }, L('Termos de uso', 'Terms of use'))))))));
  const int = raiz.querySelector('.barra-nivel-int');
  if (int) int.style.width = `${(fracNivel * 100).toFixed(1)}%`;
  // posições pelo CSSOM (a CSP não aceita atributo style); a planta larga e a alta têm pontos próprios
  const mq = matchMedia('(max-width: 760px)');
  const posicionar = () => {
    const pos = C.mapa[mq.matches ? 'alto' : 'largo'];
    mapa.querySelectorAll('.camara').forEach(li => { const [x, y] = pos.pontos[li.dataset.i]; li.style.left = `${x}%`; li.style.top = `${y}%`; });
    placasAto.forEach((el, k) => { const p = pos.atos[k]; el.style.left = `${p[0]}%`; el.style.top = `${p[1]}%`; });
  };
  posicionar();
  mq.addEventListener('change', posicionar);
  andarNoMapa(raiz.querySelector('.marco-anda'), [...raiz.querySelectorAll('.camara[data-mundo]')].map(el => ({ id: el.dataset.mundo, el })), String(mundoAtual?.numero), { olha: -1 });
  encerrarTela = () => mq.removeEventListener('change', posicionar);
}

// Dentro da câmara: a máquina grande, o que se aprende ali e as missões penduradas como etiquetas de carga
function telaMundo(m) {
  const st = E.estado(), k = C.mundos.indexOf(m), id = proxima(C, st);
  const vizinho = (v, rot, ic) => (v ? h('a', { class: 'btn alt mini', href: `#/mundo/${v.numero}` }, ic === 'antes' ? icone('volta') : null, `${rot} · `, nomeCurto(v.nome), ic === 'depois' ? icone('volta', 'vira') : null) : h('span'));
  const etiqueta = x => {
    const sm = statusMissao(x), atual = x === id;
    const dentro = [h('span', { class: 'et-icone' }, icone(sm.icone)), h('span', { class: 'et-texto' }, h('b', {}, tx(C.missoes[x].titulo)), h('small', {}, atual && sm.classe !== 'andamento' ? L('Próxima da jornada', 'Next on the journey') : sm.texto, ` · ${minutos(C.missoes[x])} min`))];
    return h('li', {}, sm.classe === 'travada' ? h('span', { class: 'etiqueta travada' }, ...dentro) : h('a', { class: `etiqueta ${sm.classe}${atual ? ' atual' : ''}`, href: destinoMissao(x), 'aria-current': atual ? 'step' : null }, ...dentro));
  };
  const falta = C.ordem.filter(x => st.missoes[x]?.concluida).length;
  limpar(raiz).append(h('article', { class: 'pagina-mundo envelope' },
    h('a', { class: 'voltar', href: '#/' }, icone('volta'), ' ', L('Voltar ao cupinzeiro', 'Back to the mound')),
    h('div', { class: 'mundo-cena' }, h('img', { class: mundoFeito(m) ? '' : 'penumbra', src: IMG(`camaras/${m.numero}.webp`), alt: '', width: 340, height: 270 }),
      h('div', { class: 'mundo-guia', 'aria-hidden': 'true' }, figura(m.quem || 'termite'))),
    h('div', { class: 'mundo-texto' },
      h('p', { class: 'sobre' }, `${t('mundo', { n: m.numero })} · ${tx(C.atos.find(a => a.mundos.includes(m.numero)).sub)}`),
      h('h1', { tabindex: '-1' }, nomeDoMundo(m.nome)),
      h('p', { class: 'lead' }, tx(m.tema)), rico(ehProjeto(m) && id ? { pt: 'Aqui a fábrica inteira trabalha junta: uma entrega de verdade, do pedido até os moradores. A câmara abre quando as treze máquinas estiverem ligadas.', en: 'Here the whole factory works together: a real delivery, from request to residents. The chamber opens once all thirteen machines are running.' } : m.historia),
      ehProjeto(m)
        ? h('ol', { class: 'etiquetas' }, h('li', {}, id ? h('span', { class: 'etiqueta travada' }, h('span', { class: 'et-icone' }, icone('cadeado')), h('span', { class: 'et-texto' }, h('b', {}, tx(C.projeto.titulo)), h('small', {}, L(`Abre com as ${C.ordem.length} missões prontas · faltam ${C.ordem.length - falta}`, `Opens with all ${C.ordem.length} missions done · ${C.ordem.length - falta} to go`))))
          : h('a', { class: 'etiqueta atual', href: '#/projeto' }, h('span', { class: 'et-icone' }, icone(projetoAprovado() ? 'certo' : 'play')), h('span', { class: 'et-texto' }, h('b', {}, tx(C.projeto.titulo)), h('small', {}, projetoAprovado() ? L(`Aprovado com ${st.missoes['projeto-final'].nota} de 100`, `Passed with ${st.missoes['projeto-final'].nota} out of 100`) : L('Projeto final', 'Final project'))))))
        : h('ol', { class: 'etiquetas' }, m.missoes.map(etiqueta))),
    h('nav', { class: 'mundo-vizinhos', 'aria-label': L('Câmaras vizinhas', 'Neighbouring chambers') }, vizinho(C.mundos[k - 1], L('Anterior', 'Previous'), 'antes'), vizinho(C.mundos[k + 1], L('Próxima', 'Next'), 'depois'))));
}

// Diagnóstico "Já sei um pouco": uma pergunta por missão, em tela focada. Quem acerta libera a missão.
// Adaptativo por ato: se a pessoa erra 2 ou mais perguntas de um ato, o diagnóstico para ali (o resto se aprende jogando).
function telaDiagnostico() {
  const atoDe = id => { const m = C.mundos.find(x => x.missoes.includes(id)); return (C.atos || []).findIndex(a => a.mundos.includes(m.numero)); };
  const perguntas = C.ordem.map(id => {
    const def = C.missoes[id];
    const rv = (def.revisao || []).find(r => r.resposta?.tipo === 'escolha');
    return { ato: atoDe(id), ...(rv ? { id, pergunta: rv.pergunta, opcoes: rv.resposta.opcoes } : { id, pergunta: def.licao.confira.pergunta, opcoes: def.licao.confira.opcoes }) };
  });
  const acertos = {};
  let parouNoAto = null;
  const errosNoAto = k => perguntas.filter(q => q.ato === k && acertos[q.id] === false).length;
  const f = abrirFoco(raiz, { trilha: L('Diagnóstico', 'Diagnostic'), fechar: '#/', mundo: '05' });
  function mostrar(i) {
    const q = perguntas[i], def = C.missoes[q.id];
    const mundo = C.mundos.find(m => m.missoes.includes(q.id));
    f.contador(L(`Pergunta ${i + 1}/${perguntas.length}`, `Question ${i + 1}/${perguntas.length}`));
    f.progresso(i / perguntas.length);
    let escolhida = null;
    const ret = h('div', { class: 'retorno-area', 'aria-live': 'polite' });
    const grupo = h('div', { class: 'opcoes', role: 'radiogroup', 'aria-label': tx(q.pergunta) });
    const botoes = q.opcoes.map((o, k) => {
      const b = h('button', { class: 'opcao', type: 'button', role: 'radio', 'aria-checked': 'false', onclick: () => {
        if (verificado) return;
        escolhida = k; botoes.forEach((x, j) => x.setAttribute('aria-checked', String(j === k))); verificar.disabled = false;
      } }, h('span', { class: 'opcao-letra', 'aria-hidden': 'true' }, 'ABCDE'[k]), rico(o.texto, 'span'));
      grupo.append(b);
      return b;
    });
    let verificado = false;
    const verificar = h('button', { class: 'btn primario btn-largo', type: 'button', disabled: true, onclick: () => {
      if (!verificado) {
        if (escolhida == null) return;
        verificado = true;
        const o = q.opcoes[escolhida];
        acertos[q.id] = !!o.ok;
        botoes[escolhida].classList.add(o.ok ? 'certa' : 'errada');
        botoes.forEach(b => b.setAttribute('aria-disabled', 'true'));
        limpar(ret).append(retorno(o.ok ? 'ok' : 'nao', o.ok ? t('ok') : L('Essa fica para a missão', 'This one is for the mission'), o.fb));
        verificar.textContent = i + 1 < perguntas.length ? L('Continuar', 'Continue') : L('Ver o resultado', 'See the result');
        verificar.focus();
      } else if (i + 1 < perguntas.length && perguntas[i + 1].ato !== q.ato && errosNoAto(q.ato) >= 2) { parouNoAto = q.ato; resultado(); }
      else if (i + 1 < perguntas.length) mostrar(i + 1);
      else resultado();
    } }, L('Verificar', 'Check'));
    limpar(f.corpo).append(
      h('p', { class: 'kicker-foco' }, `${t('mundo', { n: mundo.numero })} · ${tx(def.titulo)}`),
      h('h1', { tabindex: '-1' }, L('Já sei um pouco', 'I know a bit')),
      rico(q.pergunta, 'p', { class: 'pergunta-diag' }), grupo, ret);
    limpar(f.rodape).append(verificar);
    f.corpo.querySelector('h1').focus({ preventScroll: true });
    scrollTo(0, 0);
  }
  function resultado() {
    f.progresso(1);
    f.contador('');
    // libera, em ordem, as missões acertadas
    const sabe = C.ordem.filter(id => acertos[id]);
    const respondidas = Object.keys(acertos).length;
    sabe.forEach(id => { if (!E.estado().missoes[id]?.concluida) E.marcarPulada(id); });
    const comeco = proxima(C, E.estado());
    const ave = termiteAnimado({ tamanho: 'medio', chegar: true });
    setTimeout(() => ave.reagir(sabe.length ? 'feliz' : 'pensa', 1400), 950);
    limpar(f.corpo).append(h('div', { class: 'resultado-diag' }, ave.el,
      h('div', {},
        h('p', { class: 'kicker-foco' }, L('Diagnóstico concluído', 'Diagnostic complete')),
        h('h1', { tabindex: '-1' }, L(`Você já sabe ${sabe.length} de ${respondidas}`, `You already know ${sabe.length} of ${respondidas}`)),
        parouNoAto != null ? h('p', {}, L(`Paramos no ${tx(C.atos[parouNoAto].no)}: a partir dali, as missões ensinam o que faltou.`, `We stopped at ${tx(C.atos[parouNoAto].no)}: from there on, the missions teach what was missing.`)) : null,
        h('p', {}, sabe.length
          ? L('As missões que você acertou ficaram liberadas: dá para pular ou jogar mesmo assim. O certificado conta as missões concluídas.', 'The missions you got right are unlocked: skip them or play anyway. The certificate counts completed missions.')
          : L('Sem problema: a jornada começa do começo, com uma lição curta antes de cada missão.', 'No problem: the journey starts from the beginning, with a short lesson before each mission.')),
        comeco ? h('p', {}, L('Vamos começar por: ', 'We\'ll start with: '), h('b', {}, tx(C.missoes[comeco].titulo)), '.') : null)));
    limpar(f.rodape).append(h('a', { class: 'btn primario btn-largo', href: comeco ? destinoMissao(comeco) : '#/' }, comeco ? L('Continuar a jornada', 'Continue the journey') : L('Voltar ao início', 'Back home')));
    f.corpo.querySelector('h1').focus({ preventScroll: true });
    E.registrarAtividade(); E.salvar();
  }
  mostrar(0);
}

// Relatório de defesa: as regras de cada missão concluída e a calibração das previsões
function telaDiario() {
  const st = E.estado();
  const prevs = Object.values(st.missoes).flatMap(r => Object.values(r.previsoes || {})).filter(p => p && typeof p === 'object');
  const cal = calibracao(prevs);
  const nomes = [t('certeza1'), t('certeza2'), t('certeza3')];
  let leitura = L('Faça previsões nas missões: aqui aparece o quanto a sua certeza combina com os acertos.', 'Make predictions in the missions: this is where you see how well your confidence matches your hits.');
  const [n1, , n3] = cal.niveis;
  if (cal.total >= 4) {
    const taxa = n => n.total ? n.certas / n.total : null;
    if (n3.total >= 2 && taxa(n3) < 0.6) leitura = L('Quando você diz “tenho certeza”, ainda erra bastante. Normal: numa esteira, o óbvio engana. Antes de cravar, procure a evidência que poderia mostrar o contrário.', 'When you say “I\'m sure”, you still miss quite often. That\'s normal: on a delivery line, the obvious misleads. Before committing, look for the evidence that could show the opposite.');
    else if (n3.total >= 2 && n1.total >= 1 && taxa(n3) > taxa(n1)) leitura = L('Sua certeza está bem calibrada: você acerta mais quando diz que tem certeza. É isso que se espera de quem investiga.', 'Your confidence is well calibrated: you get more right when you say you\'re sure. That\'s what we expect from an investigator.');
    else if (n3.total >= 2 && n1.total === 0 && taxa(n3) >= 0.8) leitura = L('Quando você diz “tenho certeza”, quase sempre acerta. Experimente marcar uma certeza menor quando estiver em dúvida: é a comparação que mostra se você sabe quando sabe.', 'When you say “I\'m sure”, you are almost always right. Try a lower confidence when in doubt: the comparison is what shows whether you know when you know.');
    else if (cal.niveis.filter(n => n.total).length === 1) leitura = L('Até aqui você marcou sempre o mesmo grau de certeza. Varie quando estiver em dúvida ou bem seguro: é a comparação que mostra se você sabe quando sabe.', 'So far you have always picked the same confidence. Vary it when in doubt or quite sure: the comparison is what shows whether you know when you know.');
    else if (cal.total >= 8) leitura = L('Sua certeza ainda não separa bem o que você sabe do que você supõe. Antes de responder, pergunte o que faria você mudar de ideia.', 'Your confidence does not yet separate what you know from what you assume. Before answering, ask what would change your mind.');
    else leitura = L('Ainda poucas previsões para dizer muito. Continue registrando a sua certeza com honestidade.', 'Still too few predictions to say much. Keep recording your confidence honestly.');
  }
  const blocosRegras = C.mundos.filter(m => !ehProjeto(m)).map(m => h('section', { class: 'diario-mundo' },
    h('h2', {}, `${t('mundo', { n: m.numero })} · `, nomeDoMundo(m.nome)),
    m.missoes.map(id => {
      const def = C.missoes[id], r = st.missoes[id];
      const regras = [...def.etapas, def.transferencia].map((et, i) => (r?.etapas?.[i] || (et === def.transferencia && r?.transf)) && et.regra ? et.regra : null).filter(Boolean);
      return h('div', { class: `pagina-diario ${r?.concluida ? '' : 'vazia'}` },
        h('h3', {}, tx(def.titulo)),
        r?.concluida && def.diario ? rico(def.diario, 'p', { class: 'diario-regra' }) : h('p', { class: 'small' }, L('Página em branco: conclua a missão para escrever aqui.', 'Blank page: complete the mission to write here.')),
        regras.length ? h('ul', { class: 'diario-notas' }, regras.map(rg => rico(rg, 'li'))) : null);
    })));
  limpar(raiz).append(h('article', { class: 'diario envelope' },
    h('a', { class: 'voltar', href: '#/' }, icone('volta'), ' ', t('voltarMapa')),
    h('p', { class: 'sobre' }, 'Termite.cicd'),
    h('div', { class: 'diario-topo' }, h('div', {},
      h('h1', { tabindex: '-1' }, t('diario')),
      h('p', { class: 'lead' }, L('O que você aprendeu em cada pedido, com as palavras certas. Volte aqui antes de uma missão nova.', 'What you learned on each request, in the right words. Come back here before a new mission.'))),
      h('img', { class: 'diario-figura', src: IMG('caderno.webp'), alt: '', width: 732, height: 356 })),
    h('section', { class: 'cartao calibracao', 'aria-labelledby': 'cal-t' },
      h('h2', { id: 'cal-t' }, L('Suas previsões', 'Your predictions')),
      h('div', { class: 'tab-rolagem', tabindex: '0', role: 'region', 'aria-labelledby': 'cal-cap' }, h('table', { class: 'tab-dados tab-mini' },
        h('caption', { id: 'cal-cap' }, L('Acertos por grau de certeza', 'Hits by level of confidence')),
        h('thead', {}, h('tr', {}, [L('Certeza', 'Confidence'), L('Previsões', 'Predictions'), L('Certas', 'Right'), L('Proporção', 'Share')].map(c => h('th', { scope: 'col' }, c)))),
        h('tbody', {}, cal.niveis.map((n, k) => h('tr', {}, h('th', { scope: 'row' }, nomes[k]), h('td', { class: 'num' }, n.total), h('td', { class: 'num' }, n.certas),
          h('td', {}, n.total ? h('progress', { max: n.total, value: n.certas, 'aria-label': L(`${n.certas} de ${n.total}`, `${n.certas} of ${n.total}`) }) : '—')))))),
      h('p', {}, leitura),
      cal.surpresas ? h('p', { class: 'small' }, L(`Surpresas que ensinaram (tinha certeza e não era): ${cal.surpresas}.`, `Surprises that taught you (sure, but it wasn't so): ${cal.surpresas}.`)) : null),
    ...blocosRegras));
}

// ---------- rotas ----------
function rota() {
  encerrarTela?.(); encerrarTela = null;
  fecharFoco();
  const [, tela, id] = (location.hash || '').match(/^#\/([\w-]+)(?:\/([\w-]+))?/) || [];
  const st = E.estado();
  document.title = t('titulo');
  if ((tela === 'licao' || tela === 'missao') && C.missoes[id] && !liberada(C, st, id)) {
    location.replace('#/');
    anunciar(L('Essa missão abre quando você concluir a anterior ou acertá-la no diagnóstico.', 'This mission opens when you finish the previous one or get it right in the diagnostic.'));
    return;
  }
  if (tela === 'licao' && C.missoes[id]) {
    document.title = `${tx(C.missoes[id].titulo)} · Termite.cicd`;
    encerrarTela = mostrarLicao(C, id, raiz, { aoComecar: () => { location.hash = `#/missao/${id}`; } });
  } else if (tela === 'missao' && C.missoes[id]) {
    if (!st.licoes[id] && !st.missoes[id]) { location.replace(`#/licao/${id}`); return; }
    document.title = `${tx(C.missoes[id].titulo)} · Termite.cicd`;
    const prox = C.ordem[C.ordem.indexOf(id) + 1];
    encerrarTela = abrirMissao(C, id, raiz, {
      aoTerminar: () => { location.hash = '#/'; },
      aoProxima: prox ? () => { location.hash = destinoMissao(prox); } : null,
    });
  } else if (tela === 'mundo' && C.mundos.some(m => m.numero === id)) {
    const m = C.mundos.find(x => x.numero === id);
    document.title = `${t('mundo', { n: m.numero })}: ${nomeCurto(m.nome)} · Termite.cicd`;
    telaMundo(m);
  } else if (tela === 'diagnostico') {
    document.title = `${L('Diagnóstico', 'Diagnostic')} · Termite.cicd`;
    telaDiagnostico();
  } else if (tela === 'projeto' && C.projeto) {
    document.title = `${L('Projeto final', 'Final project')} · Termite.cicd`;
    telaProjeto(C, C.projeto, raiz);
  } else if (tela === 'certificado') {
    document.title = `${L('Certificado', 'Certificate')} · Termite.cicd`;
    telaCertificado(C, raiz);
  } else if (tela === 'revisao') {
    document.title = `${L('Revisão', 'Review')} · Termite.cicd`;
    encerrarTela = telaRevisao(C, raiz);
  } else if (tela === 'diario') {
    document.title = `${t('diario')} · Termite.cicd`;
    telaDiario();
  } else telaInicio();
  marcarMenu();
  virarPagina();
  const h1 = raiz.querySelector('h1');
  if (h1) h1.focus({ preventScroll: true });
  scrollTo(0, 0);
}

// Troca de tela com um varrimento curto de terminal (o CSS desliga com "reduzir movimento").
// Na tela focada só o miolo vira: o rodapé fixo não pode ganhar transform.
function virarPagina() {
  const alvo = raiz.querySelector('.foco-conteudo') || raiz.firstElementChild;
  if (!alvo) return;
  alvo.classList.remove('pagina-vira');
  void alvo.offsetWidth;
  alvo.classList.add('pagina-vira');
  alvo.addEventListener('animationend', () => alvo.classList.remove('pagina-vira'), { once: true });
}

async function iniciar() {
  E.carregar();
  setLang(idiomaInicial());
  aplicarAjustes();
  montarTopo();
  try { C = await carregarConteudo(); }
  catch { limpar(raiz).append(h('p', { class: 'envelope' }, t('erroCarregar'))); return; }
  addEventListener('hashchange', rota);
  rota();
  iniciarMetricas();
  const aoMudarConta = () => {
    montarTopo();
    const tela = (location.hash.match(/^#\/([\w-]+)/) || [])[1];
    if (tela !== 'missao' && tela !== 'revisao') rota();
  };
  // Chegou progresso da conta ou de outra aba: a tela não é refeita por baixo de quem está respondendo, escrevendo ou navegando nela.
  let quem = usuario()?.id;
  const semAtrapalhar = () => {
    const trocou = quem !== usuario()?.id, foco = document.activeElement, campos = 'input, textarea, select, [contenteditable="true"]';
    quem = usuario()?.id;
    const ocupada = raiz.contains(foco) && (trocou ? foco.matches(campos) : foco !== raiz && !foco.matches('h1'));
    if (ocupada || (!trocou && (!telaDeConsulta() || raiz.querySelector('input[type="text"], textarea, [contenteditable="true"]')))) { montarTopo(); return; }
    const y = scrollY; aoMudarConta(); if (!trocou) scrollTo(0, y);
  };
  E.quandoVierDeFora(() => { aplicarAjustes(); semAtrapalhar(); });
  iniciarConta(semAtrapalhar);
}
iniciar();
