// Termite.cicd: textos fixos da interface em PT e EN. tx() lê os textos {pt, en} do conteúdo.
let lang = 'pt';
export const getLang = () => lang;
export function setLang(l) { lang = l === 'en' ? 'en' : 'pt'; document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR'; }
export const tx = o => o == null ? '' : typeof o === 'string' ? o : (o[lang] ?? o.pt ?? '');
export const L = (pt, en) => lang === 'en' ? en : pt;

const T = {
  pt: {
    titulo: 'Curso de DevOps e CI/CD grátis, jogando, do zero · Termite.cicd', voltarMapa: 'Voltar ao início', ajustes: 'Ajustes', fechar: 'Fechar',
    antesTitulo: 'Antes de começar',
    antesLead: 'Dentro de um cupinzeiro do Cerrado funciona a fábrica do Revoada, o serviço que avisa os moradores sobre a chegada das chuvas. Hoje cada versão é carregada à mão. Você monta, câmara por câmara, a esteira que faz esse caminho.',
    antesComo: 'Como funciona uma missão', antes1: 'Termite, Muralha, Lume ou Mestre Batuque trazem um pedido da fábrica.', antes2: 'Antes de ligar as máquinas, você prevê o que vai acontecer e diz o quanto tem certeza.', antes3: 'Depois mexe na bancada: encaixa etapas, lê o registro, compara artefatos.', antes4: 'Compara o resultado com a sua previsão. Tudo verde não basta: defeito que passa conta como falha.', antes5: 'A regra da missão vai para o caderno da fábrica, com as palavras certas.',
    antesDicas: 'Bom saber', antesD1: 'Errar não custa nada: cada resposta vem explicada e você tenta de novo.', antesD2: 'As pistas vêm em degraus: primeiro uma pergunta, depois onde olhar e, por fim, um exemplo resolvido.', antesD3: 'Tudo aqui é simulado: nenhuma esteira roda em servidor de verdade e nenhuma chave é real.', antesD4: 'Tudo funciona com teclado: Tab para andar, Enter ou espaço para escolher.',
    comecarZero: 'Começar', jaJoguei: 'Ver o mapa', rever: 'Rever a abertura',
    continuarDeOnde: 'Continuar de onde parou', etapaDe: 'etapa {a} de {b}', mundo: 'Mundo {n}', emBreve: 'Em breve',
    nova: 'Nova', emAndamento: 'Em andamento', concluida: 'Concluída', nivel1: 'Reconhecer', nivel2: 'Aplicar', nivel3: 'Transferir',
    xp: '{n} XP',
    licaoTitulo: 'Antes de começar', licaoIdeia: 'A ideia', termosTitulo: 'Palavras desta missão', noDiaADia: 'No dia a dia', naReserva: 'Na fábrica',
    exemploResolvido: 'Exemplo resolvido', confira: 'Confira se ficou claro', comecarMissao: 'Começar a missão', pularLicao: 'Já sei isso, pular a lição',
    caderno: 'Caderno', cadernoTx: 'As palavras desta missão, para consultar quando quiser.',
    previsaoTitulo: 'Antes de ver: sua previsão', certeza: 'Quanta certeza você tem?', certeza1: 'É um chute', certeza2: 'Acho que sim', certeza3: 'Tenho certeza',
    registrarPrevisao: 'Registrar a previsão', previsaoPede: 'Escolha uma resposta e diga quanta certeza tem. Errar a previsão não tira ponto nenhum.',
    previsaoGuardada: 'Previsão registrada. Agora a bancada está liberada.',
    previsaoCerta: 'Sua previsão estava certa.', previsaoErrada: 'Sua previsão não bateu.', previsaoSurpresa: 'Você tinha certeza e não bateu. Ótimo: essa é a surpresa que mais ensina. Guarde o porquê.',
    bancada: 'Bancada', simulacao: 'Simulação', conferir: 'Conferir', responder: 'Responder', suaResposta: 'Sua resposta',
    pista: 'Preciso de uma pista ({a} de {b})', pistaN: 'Pista {n}', exemploComentado: 'Exemplo resolvido',
    seguir: 'Seguir', ok: 'Certo!', quase: 'Quase', nao: 'Ainda não', metaFeita: 'Meta da bancada cumprida.',
    numeroInvalido: 'Escreva um número, como 12 ou 12,5.', regraTitulo: 'Para o caderno da fábrica',
    transfTitulo: 'Agora num caso novo', transfTx: 'Uma pergunta parecida, em outro lugar. É aqui que dá para ver se a ideia ficou: tente sem abrir o exemplo resolvido.',
    resultadoTitulo: 'Missão concluída', nivelTitulo: 'Domínio: {n}', nivelExp1: 'Você concluiu usando algum exemplo resolvido. Tente de novo mais tarde, sem ele, para subir o domínio.', nivelExp2: 'Você resolveu as etapas por conta própria. Resolva o caso novo sem exemplo para chegar a Transferir.', nivelExp3: 'Você resolveu tudo e ainda aplicou a ideia num caso novo.',
    previsoesAcertos: 'Previsões certas: {a} de {b}', proximaMissao: 'Próxima missão', jogarDeNovo: 'Jogar de novo', retomando: 'Você parou aqui da última vez. Continuando de onde saiu.',
    textoMaior: 'Texto maior', contraste: 'Mais contraste', animacoes: 'Animações', apagarProgresso: 'Apagar meu progresso neste aparelho', apagarQ: 'Tem certeza? Clique de novo para apagar.', apagado: 'Progresso apagado.',
    quemTermite: 'Termite', quemMuralha: 'Muralha, guarda dos portões', quemLume: 'Lume, aprendiz', quemBatuque: 'Mestre Batuque',
    etapa: 'Etapa {a} de {b}', transferencia: 'Caso novo', diario: 'Caderno da fábrica',
    rodape: 'Termite.cicd faz parte da Code Fauna. Gratuito e open source.', erroCarregar: 'Não deu para abrir o jogo. Tente atualizar a página.',
  },
  en: {
    titulo: 'Free DevOps and CI/CD course, as a game, from scratch · Termite.cicd', voltarMapa: 'Back home', ajustes: 'Settings', fechar: 'Close',
    antesTitulo: 'Before you start',
    antesLead: 'Inside a termite mound in the Cerrado runs the factory of Revoada, the service that warns residents when the rains are coming. Today every version is carried by hand. You build, chamber by chamber, the line that makes the trip.',
    antesComo: 'How a mission works', antes1: 'Termite, Muralha, Lume or Master Batuque bring a request from the factory.', antes2: 'Before starting the machines, you predict what will happen and say how sure you are.', antes3: 'Then you work at the bench: fit stages, read the log, compare artifacts.', antes4: 'You compare the result with your prediction. All green is not enough: a defect that gets through counts as a failure.', antes5: 'The mission\'s rule goes into the factory log, in the right words.',
    antesDicas: 'Good to know', antesD1: 'Mistakes cost nothing: every answer is explained and you try again.', antesD2: 'Hints come in steps: first a question, then where to look, and finally a worked example.', antesD3: 'Everything here is simulated: no pipeline runs on a real server and no key is real.', antesD4: 'Everything works with a keyboard: Tab to move, Enter or Space to choose.',
    comecarZero: 'Start', jaJoguei: 'See the map', rever: 'Replay the intro',
    continuarDeOnde: 'Continue where you left off', etapaDe: 'step {a} of {b}', mundo: 'World {n}', emBreve: 'Coming soon',
    nova: 'New', emAndamento: 'In progress', concluida: 'Completed', nivel1: 'Recognise', nivel2: 'Apply', nivel3: 'Transfer',
    xp: '{n} XP',
    licaoTitulo: 'Before you start', licaoIdeia: 'The idea', termosTitulo: 'Words in this mission', noDiaADia: 'In everyday life', naReserva: 'In the factory',
    exemploResolvido: 'Worked example', confira: 'Check you got it', comecarMissao: 'Start the mission', pularLicao: 'I know this, skip the lesson',
    caderno: 'Notebook', cadernoTx: 'The words in this mission, to look up whenever you like.',
    previsaoTitulo: 'Before you look: your prediction', certeza: 'How sure are you?', certeza1: 'It\'s a guess', certeza2: 'I think so', certeza3: 'I\'m sure',
    registrarPrevisao: 'Record the prediction', previsaoPede: 'Pick an answer and say how sure you are. A wrong prediction costs nothing.',
    previsaoGuardada: 'Prediction recorded. The bench is now open.',
    previsaoCerta: 'Your prediction was right.', previsaoErrada: 'Your prediction didn\'t match.', previsaoSurpresa: 'You were sure and it didn\'t match. Great: this is the kind of surprise that teaches most. Hold on to the why.',
    bancada: 'Bench', simulacao: 'Simulation', conferir: 'Check', responder: 'Answer', suaResposta: 'Your answer',
    pista: 'I need a hint ({a} of {b})', pistaN: 'Hint {n}', exemploComentado: 'Worked example',
    seguir: 'Continue', ok: 'Right!', quase: 'Almost', nao: 'Not yet', metaFeita: 'Bench goal reached.',
    numeroInvalido: 'Type a number, such as 12 or 12.5.', regraTitulo: 'For the factory log',
    transfTitulo: 'Now in a new case', transfTx: 'A similar question, somewhere else. This is where you can tell whether the idea stuck: try without opening the worked example.',
    resultadoTitulo: 'Mission complete', nivelTitulo: 'Level: {n}', nivelExp1: 'You finished using a worked example. Try again later without it to level up.', nivelExp2: 'You solved the steps on your own. Solve the new case without the example to reach Transfer.', nivelExp3: 'You solved everything and applied the idea to a new case.',
    previsoesAcertos: 'Correct predictions: {a} of {b}', proximaMissao: 'Next mission', jogarDeNovo: 'Play again', retomando: 'You stopped here last time. Picking up where you left off.',
    textoMaior: 'Larger text', contraste: 'More contrast', animacoes: 'Animations', apagarProgresso: 'Delete my progress on this device', apagarQ: 'Are you sure? Click again to delete.', apagado: 'Progress deleted.',
    quemTermite: 'Termite', quemMuralha: 'Muralha, keeper of the gates', quemLume: 'Lume, apprentice', quemBatuque: 'Master Batuque',
    etapa: 'Step {a} of {b}', transferencia: 'New case', diario: 'Factory log',
    rodape: 'Termite.cicd is part of Code Fauna. Free and open source.', erroCarregar: 'Could not open the game. Try reloading the page.',
  },
};

export function t(chave, vars) {
  let s = T[lang][chave] ?? T.pt[chave] ?? chave;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}
