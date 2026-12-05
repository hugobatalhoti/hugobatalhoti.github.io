/**
 * Bento das telas do produto.
 *
 * Regras (as mesmas para todos os blocos):
 * - grade de COLS colunas, mesmo espaço entre blocos na horizontal e na vertical
 * - TODAS as fileiras têm a mesma altura, e cada fileira ocupa a largura inteira (soma das colunas = COLS)
 * - cada tela recebe o número de colunas cujo formato fica mais perto do formato dela; a diferença
 *   que sobra é preenchida pela cor de fundo do próprio modal (sem corte, sem moldura aparente)
 *
 * A conta é feita uma vez, no build, numa largura de referência (o grid do desktop). Como a altura das
 * fileiras é proporcional à largura da coluna (--q), o desenho fica igual em qualquer tela larga.
 */
export const COLS = 12;
/** largura de referência do grid (86rem a 16px) e espaço entre blocos (12px) */
const REF_W = 1376, REF_GAP = 12;
const MIN_SPAN = 2, MAX_PER_ROW = 4;
const colW = (REF_W - REF_GAP * (COLS - 1)) / COLS;

/** todas as formas de dividir COLS colunas entre k blocos (cada um com pelo menos MIN_SPAN) */
function compositions(k: number, total = COLS): number[][] {
  if (k === 1) return total >= MIN_SPAN ? [[total]] : [];
  const out: number[][] = [];
  for (let s = MIN_SPAN; s <= total - MIN_SPAN * (k - 1); s++) for (const rest of compositions(k - 1, total - s)) out.push([s, ...rest]);
  return out;
}

/**
 * ratios: largura ÷ altura de cada tela, na ordem em que aparecem.
 * Devolve q (altura da fileira ÷ largura de uma coluna) e as colunas de cada tela.
 */
export function bento(ratios: number[]): { q: number; spans: number[] } {
  const n = ratios.length;
  let best = { cost: Infinity, q: 3, spans: ratios.map(() => COLS) };
  for (let q = 2; q <= 6; q += 0.02) {
    const rowH = q * colW;
    const tile = (span: number) => (span * colW + (span - 1) * REF_GAP) / rowH;
    // menor custo para as primeiras j telas, com a última fileira começando em cut
    const dp: { cost: number; cut: number; spans: number[] }[] = [{ cost: 0, cut: 0, spans: [] }];
    for (let j = 1; j <= n; j++) {
      dp[j] = { cost: Infinity, cut: 0, spans: [] };
      for (let i = Math.max(0, j - MAX_PER_ROW); i < j; i++) {
        if (dp[i].cost === Infinity) continue;
        for (const comp of compositions(j - i)) {
          // custo: quanto o formato do bloco se afasta do formato da tela (em escala logarítmica)
          const c = comp.reduce((a, s, t) => a + Math.log(tile(s) / ratios[i + t]) ** 2, 0);
          if (dp[i].cost + c < dp[j].cost) dp[j] = { cost: dp[i].cost + c, cut: i, spans: comp };
        }
      }
    }
    if (dp[n].cost < best.cost) {
      const spans: number[] = [];
      for (let j = n; j > 0; j = dp[j].cut) spans.unshift(...dp[j].spans);
      best = { cost: dp[n].cost, q: Math.round(q * 100) / 100, spans };
    }
  }
  return { q: best.q, spans: best.spans };
}
