// Termite.cicd: sons da fábrica feitos no navegador (Web Audio), sem arquivo de áudio. Começam desligados até a pessoa
// tocar em algo e têm chave nos ajustes. O som nunca é a única pista: tudo o que soa também aparece escrito.
let ctx = null, ligado = true;
export const configurarSom = v => { ligado = v !== false; };
function nota(freq, ini, dur, { onda = 'triangle', vol = 1, cai = 0 } = {}) {
  if (!ligado || !navigator.userActivation?.hasBeenActive) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t0 = ctx.currentTime + ini, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = onda; o.frequency.setValueAtTime(freq, t0);
    if (cai) o.frequency.exponentialRampToValueAtTime(cai, t0 + dur);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.1 * vol, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    o.connect(g).connect(ctx.destination); o.start(t0); o.stop(t0 + dur + .02);
  } catch { /* sem áudio, sem problema */ }
}
export const som = {
  trava: () => { nota(190, 0, .05, { onda: 'square', vol: .4, cai: 90 }); nota(1500, .02, .03, { vol: .3 }); },
  esteira: () => [0, .11, .22, .33].forEach(t => nota(110, t, .06, { onda: 'sawtooth', vol: .3, cai: 80 })),
  certo: () => { nota(660, 0, .3); nota(990, .09, .42, { vol: .8 }); },          // sineta de latão
  errado: () => { nota(160, 0, .16, { vol: 1.1, cai: 95 }); },                    // batida no barro
  fim: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * .11, .4, { vol: .8 })),
};
