/**
 * Regra de composição: uma frase nova não começa com poucas palavras no fim de uma linha.
 * Em parágrafos marcados com [data-sentences], cada frase vem num <span class="snt">.
 * Se o começo de uma frase ocupa só um pedaço curto do fim da linha, ela desce para a linha de baixo.
 * Refaz a conta quando a largura da tela muda e quando as fontes terminam de carregar.
 */
const MIN = 0.3; // abaixo de 30% da largura do parágrafo, o começo da frase desce

function fit(p: HTMLElement) {
  p.querySelectorAll('br.snt-br').forEach((b) => b.remove());
  const w = p.clientWidth;
  if (!w) return;
  p.querySelectorAll<HTMLElement>('.snt ~ .snt').forEach((s) => {
    const r = s.getClientRects();
    if (r.length > 1 && r[0].width < w * MIN) {
      const br = document.createElement('br');
      br.className = 'snt-br';
      s.before(br);
    }
  });
}

export function initSentences() {
  const ps = [...document.querySelectorAll<HTMLElement>('[data-sentences]')];
  if (!ps.length) return;
  const run = () => ps.forEach(fit);
  run();
  document.fonts?.ready.then(run);
  let last = innerWidth, t = 0;
  addEventListener('resize', () => {
    if (innerWidth === last) return;
    last = innerWidth;
    clearTimeout(t);
    t = window.setTimeout(run, 120);
  });
}

/** Separa um texto em frases (ponto final, interrogação ou exclamação seguidos de maiúscula). */
export const splitSentences = (text: string) => text.trim().split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý])/);
