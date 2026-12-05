/**
 * Peças do site da Astia (protótipo navegável em código).
 * Medidas em px do Figma: 1920 de largura no desktop e 390 no celular. --u = 1px do Figma na escala em que aparece.
 * an = animação de entrada conforme o scroll (up, left, right, pop, drop, fade, words); k = ordem dentro do grupo.
 */
const files = import.meta.glob<string>('../../../content/cases/astia/site/*.webp', { eager: true, query: '?url&no-inline', import: 'default' });
export const url = (n: string) => files[`../../../content/cases/astia/site/${n}.webp`];

type O = { c?: string; s?: string; an?: string; k?: number; at?: string; tag?: string };
type T = O & { f?: string; lh?: number; al?: string; col?: string; nw?: boolean };
const att = (o: O, cls: string) => `class="a ${cls} ${o.c ?? ''}"${o.an ? ` data-an="${o.an}"` : ''}${o.at ? ` ${o.at}` : ''}`;
const css = (x: number, y: number, w: number, h: number | null, o: O) =>
  `style="--x:${x};--y:${y};--w:${w};${h === null ? '' : `--h:${h};`}${o.k ? `--k:${o.k};` : ''}${o.s ?? ''}"`;

export const box = (x: number, y: number, w: number, h: number, o: O = {}, inner = '') =>
  `<${o.tag ?? 'div'} ${att(o, 'bx')} ${css(x, y, w, h, o)}>${inner}</${o.tag ?? 'div'}>`;

export const img = (n: string, x: number, y: number, w: number, h: number, o: O = {}) =>
  `<img ${att(o, 'bx im')} ${css(x, y, w, h, o)} src="${url(n)}" alt="" draggable="false" decoding="async">`;

/** texto: {trecho} = magenta, \n = quebra. f: c (Clash Display) ou p (Public Sans) */
export const txt = (x: number, y: number, w: number, str: string, fs: number, o: T = {}) => {
  const f = o.f ?? 'p';
  let body: string;
  if (o.an === 'words') {
    let i = 0;
    let pink = false;
    body = str.split('\n').map((l) => l.split(' ').map((w0) => {
      if (w0.startsWith('{')) pink = true;
      const clean = w0.replace(/[{}]/g, '');
      const out = `<span class="w" style="--k:${i++}">${pink ? `<i>${clean}</i>` : clean}</span>`;
      if (w0.includes('}')) pink = false;
      return out;
    }).join(' ')).join('<br>');
  } else body = str.replace(/\{([^}]*)\}/g, '<i>$1</i>').replace(/\n/g, '<br>');
  const al = o.al === 'c' ? 'center' : o.al === 'r' ? 'right' : 'left';
  const s = `--fs:${fs};--lh:${o.lh ?? (f === 'c' ? 0.951 : 1.2)};text-align:${al};${o.col ? `color:var(--az-${o.col});` : ''}${o.s ?? ''}`;
  return `<${o.tag ?? 'p'} ${att(o, `tx f-${f}${o.nw ? ' nw' : ''}`)} ${css(x, y, w, null, { ...o, s })}>${body}</${o.tag ?? 'p'}>`;
};
export const h = (x: number, y: number, w: number, s: string, fs: number, o: T = {}) =>
  txt(x, y, w, s, fs, { f: 'c', an: 'words', tag: 'h3', nw: true, ...o });

export const arrow = '<svg viewBox="0 0 16 14" fill="none" aria-hidden="true"><path d="M1 7h14M9 1l6 6-6 6" stroke="currentColor" stroke-width="1.8"/></svg>';

type B = O & { fill?: boolean; go?: string; px?: number; fs?: number; d?: number; diag?: boolean; mid?: boolean };
/** botão em pílula. fill = cheio; sem go, não leva a lugar nenhum (como no Figma) */
export const btn = (x: number, y: number, w: number, hh: number, label: string, o: B = {}) => {
  const tag = o.go ? 'button' : 'span';
  const at = o.go ? `type="button" data-go="${o.go}"` : '';
  return `<${tag} ${att({ an: 'up', ...o, at }, `bx bt ${o.fill ? 'fill' : 'line'}${o.mid ? ' mid' : ''}`)} ${css(x, y, w, hh, { ...o, s: `--px:${o.px ?? 40};--fs:${o.fs ?? 18};--dd:${o.d ?? 31};` })}><span>${label}</span><b class="${o.diag ? 'diag' : ''}">${arrow}</b></${tag}>`;
};


/* Símbolo, nome e contorno da marca: os SVGs exportados do Figma são lidos de svg/ (sem redesenho). */
const raw = import.meta.glob<string>('./svg/*.svg', { eager: true, query: '?raw', import: 'default' });
export const svgFile = (n: string) => raw[`./svg/${n}.svg`] ?? '';
export const paths = (n: string) => [...svgFile(n).matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1]);
export const vb = (n: string) => svgFile(n).match(/viewBox="([^"]+)"/)?.[1] ?? '0 0 1 1';
/** SVG do Figma como desenho de cor única (currentColor) */
export const mono = (n: string, cls = 'full') => `<svg class="${cls}" viewBox="${vb(n)}" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${paths(n).join(' ')}"/></svg>`;
export const svgIn = (n: string, cls: string) => svgFile(n).replace(/<svg[^>]*?viewBox="([^"]+)"[^>]*>/, `<svg class="${cls}" viewBox="$1" fill="none" aria-hidden="true">`);

/** símbolo + nome */
export const logo = () => `<span class="lg"><span class="mk">${mono('mark')}</span><span class="wd">${mono('word')}</span></span>`;
/** contorno da marca, que se desenha com o scroll */
export const outline = (n = 'outline') => `<svg class="full" viewBox="${vb(n)}" preserveAspectRatio="none" fill="none" aria-hidden="true">${paths(n).join(' ').split(/(?=M)/).map((p) => `<path data-draw pathLength="1" d="${p}" stroke="currentColor" vector-effect="non-scaling-stroke"/>`).join('')}</svg>`;
export const solid = (n = 'outline') => `<svg class="full" viewBox="${vb(n)}" preserveAspectRatio="none" aria-hidden="true"><path fill-rule="evenodd" d="${paths(n).join(' ')}" fill="currentColor"/></svg>`;

const svg = (w: number, hh: number, inner: string) => `<svg viewBox="0 0 ${w} ${hh}" style="--iw:${w};--ih:${hh}" fill="none" aria-hidden="true">${inner}</svg>`;
const st = (d: string) => `<path d="${d}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
export const down = svg(16, 18, st('M8 1v16M1 10l7 7 7-7'));
export const CHECK = svg(8, 6, '<path d="M1 3l2 2 4-4" stroke="currentColor"/>');
/** caixa de ícone 41 × 41 dos cards de NFTs */
export const ib = (x: number, y: number, n: string) => `<span class="a bx ib" style="--x:${x};--y:${y};--w:41;--h:41">${n === 'down' ? down : svgIn(n, 'ic')}</span>`;

/** rodapé: colunas e links. dApps e NFTs navegam; o resto não tem página */
export const COLS: Record<string, string[][]> = {
  Community: [['dApps', 'dapps'], ['NFTs', 'nfts']], Company: [['About'], ['Blog']],
  Legal: [['Terms and Conditions'], ['Privacy and Policy']], Support: [['FAQ'], ['Contact Us']],
};
export const flink = (x: number, y: number, w: number, [l, go]: string[], fs = 18) =>
  go ? txt(x, y, w, l, fs, { col: 'foot', tag: 'button', at: `type="button" data-go="${go}"`, c: 'lk', nw: true }) : txt(x, y, w, l, fs, { col: 'foot', nw: true });

/** carta de NFT (341 × 478); sc = escala */
export const nft = (x: number, y: number, n: number, i: number, b1 = 'Building now', sc = 1) =>
  box(x, y, 341.2 * sc, 478.4 * sc, { c: 'nft', at: `data-fan="${i}"`, s: `--sc:${sc};` }, `<span class="nck">${CHECK}</span><span class="nfu"></span><img src="${url(`nft-${n}`)}" alt="" draggable="false"><span class="nb1">${b1}</span><span class="nb2">See collection</span>`);

/** card de marco do roadmap */
export const mile = (x: number, y: number, w: number, q: string, label: string, an: string) =>
  box(x, y, w, 246, { c: 'mile', an }, `<span class="ml p1"></span><span class="ml p2"></span><div class="mc"><h4 class="tx f-c rel" style="--fs:36;--lh:.951"><i>${q.replace(' ', '<br>')}</i></h4><p class="tx f-c rel" style="--fs:18;--lh:.951">${label}</p></div>`);

export const page = (id: string, hh: number, inner: string) => `<div class="pg" data-page="${id}" style="--ph:${hh}"><div class="pi">${inner}</div></div>`;

const iso = (n: string, x: number, y: number, w: number, hh: number, an: string, k: number, c = '') => img(`iso-${n}`, x, y, w, hh, { an, k, c });
export const isoArt = iso('isobase', 0, 58, 1033, 606, 'fade', 1) + iso('chip1', 510, 593.5, 187, 139.5, 'drop', 3) + iso('chip2', 216, 132.5, 187, 139.5, 'drop', 4) + iso('cubes', 399, 29, 419.5, 526, 'drop', 5) + iso('cloud0', 55, 299, 150, 87.5, 'fade', 4) + iso('cloud', 47, 183, 199, 174.5, 'drop', 6, 'float');
export const towerArt = img('tower-t2', 38, 82, 606, 853, { an: 'up' }) + img('tower-t1', 38, 28, 606, 350, { an: 'drop', k: 2, c: 'float' });
