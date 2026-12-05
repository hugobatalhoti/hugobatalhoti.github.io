/** Site da Astia, desktop (1920). Posições lidas do Figma: páginas Home, dApps e NFTs. */
import { box, img, txt, h, btn, arrow, logo, outline, solid, ib, down, COLS, flink, nft, mile, page, url, svgIn, paths, vb, isoArt, towerArt } from './kit';

const P = (x: number, y: number, w: number, s: string, fs = 18, o: Record<string, unknown> = {}) => txt(x, y, w, s, fs, { col: 'mut', an: 'up', ...o });

/* ---------- topo ---------- */
const DIAG = '<svg class="dg" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M1 11 11 1M3 1h8v8" stroke="currentColor" stroke-width="1.8"/></svg>';
const menu = (items: [string, string, string?][]) => `<div class="mn"><div class="mnb">${items.map(([ic, l, go]) => {
  const inner = `<span class="mi">${ic === 'at' ? '@' : svgIn(ic, ic === 'pic' ? 'sm' : 'fl')}</span><span>${l}</span>${DIAG}`;
  return go ? `<button type="button" data-go="${go}">${inner}</button>` : `<span class="it">${inner}</span>`;
}).join('')}</div></div>`;
const CHEV = '<svg class="cv" viewBox="0 0 15 8" fill="none" aria-hidden="true"><path d="m.5.5 7 6.5 7-6.5" stroke="currentColor" stroke-width="1.5"/></svg>';
export const APPS: [string, string, string?][] = [['learn', 'Learn'], ['dao', 'DAO Apps'], ['apps', 'Apps', 'dapps'], ['at', 'About']];
export const COLL: [string, string, string?][] = [['pic', 'Snaefell NFT'], ['pic', 'Traillblazers NFT'], ['pic', 'Grants NFT']];
const header = `<header class="hd"><button type="button" class="hl" data-go="home" aria-label="Astia, Home">${logo()}</button>
<div class="nv n1"><button type="button" class="np" data-go="dapps">dApps${CHEV}</button>${menu(APPS)}</div>
<div class="nv n2"><button type="button" class="np" data-go="nfts">NFTs${CHEV}</button>${menu(COLL)}</div>
<span class="nv n3"><span class="np">Blog</span></span><span class="nv n4"><span class="np">Community</span></span>
<span class="wl">${svgIn('wallet', 'wi')}Connect</span></header>`;

/* ---------- rodapé ---------- */
const FX: [string, number, number][] = [['Community', 365, 101], ['Company', 553, 100], ['Legal', 717, 200], ['Support', 984, 110]];
const footer = (y: number) => box(0, y, 1920, 475, { c: 'ft' },
  FX.map(([t, x, w], i) => box(x, 133.5, w, 78, { an: 'up', k: i }, txt(0, 0, w, t, 18, { col: 'fbf', nw: true, tag: 'h4' }) + COLS[t].map((l, j) => flink(0, 41 + j * 23, w, l)).join(''))).join('')
  + box(1405, 115, 143, 121, { c: 'fo' }, outline('foot'))
  + box(365, 307, 104, 32, { tag: 'button', at: 'type="button" data-go="home" aria-label="Astia, Home"', c: 'flg', an: 'up' }, svgIn('footLogo', 'full'))
  + img('social', 1483, 307, 72, 32, { an: 'up', k: 1 })
  + box(365, 355, 1190, 1, { c: 'fln', an: 'line' })
  + txt(365, 376, 240, 'ALL RIGHTS RESERVED', 16, { col: 'foot', nw: true, an: 'up' }) + txt(1355, 376, 200, 'ASTIA © 2025', 16, { col: 'foot', al: 'r', nw: true, an: 'up' }));

const grid = (x: number, y: number, w: number, hh: number) => box(x, y, w, hh, { c: 'grid', an: 'fade' });

/* ---------- home ---------- */
export const appIcons = Array.from({ length: 10 }, (_, i) => `<img src="${url(`app-${i + 1}`)}" alt="" draggable="false" style="--i:${i}">`).join('');
const HB = '<svg class="dg" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M1 15 15 1M4 1h11v11" stroke="currentColor" stroke-width="2.5"/></svg>';
export const hcard = (kind: 'dapps' | 'nfts', x: number, y: number, w: number, hh: number, an: string, label: string) =>
  box(x, y, w, hh, { c: `hc hc-${kind}`, an, k: 4, tag: 'button', at: `type="button" data-go="${kind}"` },
    (kind === 'dapps' ? `<span class="hi ha"><span>${appIcons}</span></span>` : `<span class="hi hn"><span>${[1, 2, 3].map((n) => `<img src="${url(`nft-${n}`)}" alt="" draggable="false">`).join('')}</span></span>`) + `<span class="hb">${label}${HB}</span>`);
export const shape = (n: string, cls = 'full') => `<svg class="${cls}" viewBox="${vb(n)}" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="${paths(n).join(' ')}"/></svg>`;

const tech = (x: number, y: number, w: number, n: string, t: string, ty: number, d: string, dy: number, dw: number, an: string) =>
  box(x, y, w, 474, { c: 'tc', an }, txt(62, 62, 80, n, 36, { f: 'c', col: 'num' }) + txt(62, ty, 600, t, 48, { f: 'c', col: 'wht', tag: 'h4', nw: true }) + txt(62, dy, dw, d, 18, { col: 'wht', lh: 0.951 }));

const R2 = 'M22 0H268A22 22 0 0 1 290 22V767A22 22 0 0 1 268 789H22A22 22 0 0 1 0 767V22A22 22 0 0 1 22 0Z';
const E1 = 'M290 767C290 779.15 280.15 789 268 789H22C9.85 789 0 779.15 0 767V456C0 443.85 10.668 434.469 20.727 427.654C30.547 421.001 37 409.754 37 397C37 384.246 30.547 372.999 20.727 366.346C10.668 359.531 0 350.15 0 338V22C0 9.85 9.85 0 22 0H268C280.15 0 290 9.85 290 22Z';
const E4 = 'M0 767C0 779.15 9.85 789 22 789H268C280.15 789 290 779.15 290 767V456C290 443.85 279.332 434.469 269.273 427.654C259.453 421.001 253 409.754 253 397C253 384.246 259.453 372.999 269.273 366.346C279.332 359.531 290 350.15 290 338V22C290 9.85 280.15 0 268 0H22C9.85 0 0 9.85 0 22Z';
const eco = (i: number, x: number, d: string, m: [number, number, number, number], t: string, ty: number, p: string) =>
  box(x, 5306, 290, 789, { c: 'ec', an: 'up', k: i },
    `<svg class="full" viewBox="0 0 290 789" fill="none" aria-hidden="true"><defs><clipPath id="azec${i}"><path d="${d}"/></clipPath></defs><path class="ecb" d="${d}"/><g clip-path="url(#azec${i})"><image class="ei" href="${url(`eco-${i + 1}`)}" x="${m[0]}" y="${m[1]}" width="${m[2]}" height="${m[3]}" preserveAspectRatio="none"/></g><path class="ecl" d="${d}"/></svg>`
    + txt(36, ty, 240, t, 24, { f: 'c', col: 'wht', tag: 'h4', nw: true }) + txt(36, 678, 236, p, 18, { col: 'wht' }));
const half = (side: string, x: number, inner: string) => box(x, 3609, 960, 1334, { c: `half ${side}` }, `<div class="hfill">${solid()}</div>${inner}`);

const home = page('home', 8788,
  h(515, 220, 890, 'The next generation of\nEthereum scalability', 64, { al: 'c' })
  + P(560, 360, 800, 'A truly decentralized ZK-Rollup. Extremely compatible.', 24, { al: 'c', k: 3 })
  + btn(697, 428, 256, 64, 'Start Building', { fill: true, px: 37, k: 4 }) + btn(966, 428, 256, 64, 'Documentation', { px: 31.5, k: 5 })
  + box(215, 528, 1490, 733, { c: 'hero', an: 'pop', k: 2 }, shape('base')
    + `<style>.az .gh>span{--gi:url(${url('side')})}</style>` + '<span class="gh gl" aria-hidden="true"><span></span></span><span class="gh gr" aria-hidden="true"><span></span><em>Ecosystem</em></span>'
    + hcard('dapps', 147, 175, 590, 370, 'left', 'Explore dApps') + hcard('nfts', 754, 175, 590, 370, 'right', 'Explore NFTs'))
  + box(944, 1226, 28, 35, { c: 'hdn', an: 'up', k: 8 }, down)
  // por que existe
  + box(0, 1276, 1920, 884, { c: 'why' })
  + h(365, 1504, 640, 'Why Astia exists', 64)
  + P(365, 1610, 580, 'Astia was created with a clear purpose: to scale Ethereum without compromising its core principles. Here, decentralization, security, and accessibility go hand in hand.')
  + P(365, 1697, 570, 'No central operator.\nNo EVM modifications.\nNo barriers for developers or users.', 18, { k: 1, c: 'ul' })
  + btn(365, 1818, 308, 64, 'Full architecture', { px: 33.5, k: 2 })
  + box(1042, 1414, 663, 558.5, { c: 'pk' }, outline())
  // tecnologia
  + box(0, 2160, 1920, 1354, { c: 'why why2' })
  + box(65, 2171, 1790, 1343, { c: 'dark', at: 'data-scrub="grow"' })
  + box(365, 2364, 440, 474, { c: 'tx0', an: 'left' }, '<span class="bl b1"></span><span class="bl b2"></span><span class="gl0"></span>' + txt(70, 175, 340, 'Technology\n{without}\ncompromise{.}', 48, { f: 'c', col: 'wht', tag: 'h3', nw: true }))
  + tech(815, 2364, 740, '01', 'Ethereum\nEquivalence', 293, 'We run the original EVM. No forks, no shortcuts.', 399, 480, 'right')
  + tech(365, 2848, 740, '02', 'L2 Sequencing', 339, 'Transaction order is defined directly by Ethereum. No intermediaries.', 399, 640, 'left')
  + tech(1115, 2848, 440, '03', 'Multi-ZK\nProofs', 259, 'ZK-SNARKs, ZK-STARKs, and optimistic fallback in a flexible architecture.', 365, 268, 'right')
  // arquitetura e governança
  + half('hfl', 0, h(365, 112, 400, 'How Astia\nworks', 64) + P(365, 264, 362, 'Astia’s architecture is based on smart contracts on Ethereum that govern blocks, proofs, and synchronization between layers.') + P(365, 350, 362, 'Execution happens on layer 2, while security and consensus come directly from Ethereum.', 18, { k: 1 }) + btn(365, 479, 311, 64, 'Explore documentation', { px: 25.5, k: 2 }))
  + half('hfr', 960, h(4, 112, 591, 'Governance\nfor everyone', 64, { al: 'r' }) + P(176, 264, 419, 'Astia is managed by an open DAO, with a security council elected by the community.', 18, { al: 'r' }) + P(176, 329, 419, 'All protocol changes, parameter updates, and resource allocations are decided through public proposals.', 18, { al: 'r', k: 1 }) + btn(294, 435, 301, 64, 'Join the DAO', { px: 30, k: 2 }))
  + box(365, 3775, 1190, 1003, { c: 'pk np0' }, outline())
  // ecossistema
  + h(510, 5090, 900, 'Ecosystem', 96, { al: 'c' }) + P(660, 5199, 600, 'What is already being built on Astia', 24, { al: 'c' })
  + eco(0, 367, E1, [39.3, 91.3, 250.7, 510], 'DeFi dApps', 642, 'Scalability for swaps, lending, and derivatives.')
  + eco(1, 667, R2, [35.3, 45.3, 254.7, 571.4], 'High-scale NFTs', 642, 'Minting and trading with minimal fees.')
  + eco(2, 967, R2, [0, 35.3, 266.7, 580.4], 'Web3 Games', 642, 'Low latency with full security.')
  + eco(3, 1267, E4, [27.3, 65.3, 262.7, 526.4], 'Decentralized\nIdentity', 619, 'Private verifications with ZK proofs.')
  + box(328, 5672, 62, 62, { c: 'rd rl', an: 'pop', k: 4 }, arrow) + box(1529, 5672, 62, 62, { c: 'rd', an: 'pop', k: 4 }, arrow)
  + btn(797, 6185, 308, 64, 'See all integrations')
  // roadmap
  + box(365.6, 6423, 1190, 1185, { c: 'road' }, `<svg class="full" viewBox="${vb('road')}" fill="none" aria-hidden="true">${paths('road').map((p) => `<path data-draw="road" pathLength="1" d="${p}" stroke="currentColor"/>`).join('')}</svg>`)
  + h(367, 6374, 620, 'Roadmap', 128, { c: 'grad' })
  + mile(988, 6593, 400, 'Q3 2025', 'Mainnet Beta Launch', 'right') + mile(528, 6890, 400, 'Q4 2025', 'STARKs integration<br>and Security Council', 'left')
  + mile(988, 7187, 400, 'Q1 2026', 'Airdrops and staking pool launch', 'right') + mile(528, 7484, 400, 'Q2 2026', 'Preconfirmations on testnet', 'left')
  + btn(1247, 7571, 308, 64, 'View full roadmap', { fill: true, px: 30.5 })
  // convite
  + h(515, 7886, 890, 'Join the new era of\nEthereum scalability', 64, { al: 'c' }) + P(620, 8026, 680, 'Build, use, govern. All without compromise.', 24, { al: 'c', k: 2 })
  + btn(635, 8094, 308, 64, 'Start Building', { fill: true, px: 34.5, k: 3 }) + btn(971, 8094, 313, 64, 'Join the Community', { px: 41.5, k: 4 })
  + footer(8313));

/* ---------- dApps ---------- */
const dcard = (i: number, t: string, ty: number, p: string, w: number) =>
  box(965, 1353 + i * 358, 590, 343, { c: 'dc', an: 'right' }, txt(62, 62, 80, `0${i + 1}`, 36, { f: 'c', col: 'num' }) + txt(62, ty, 480, t, 48, { f: 'c', col: 'wht', tag: 'h4', nw: true }) + txt(62, ty + 106, w, p, 18, { col: 'wht', lh: 0.951 }));
const use = (i: number, t: string, p: string) => {
  const y = 3189 + i * 113, r = i % 2 === 1;
  return box(r ? 420 : 1000, y, 500, 65, { an: r ? 'left' : 'right' }, txt(0, 0, 500, t, 48, { f: 'c', col: 'ink2', al: r ? 'r' : 'l', tag: 'h4', lh: 0.94, nw: true }) + txt(0, 52, 500, p, 18, { col: 'ink2', al: r ? 'r' : 'l', lh: 0.94, nw: true })) + box(954, y + 26, 13, 13, { c: 'dot', an: 'pop' });
};

const dapps = page('dapps', 5712,
  grid(1028, 179, 792, 1218) + grid(101, 300, 873, 1098) + grid(0, 1856, 1260, 1205) + grid(0, 3851, 1080, 443) + grid(350, 4549, 1130, 688)
  + box(365, 269, 1190, 594, { c: 'pan', an: 'pop' }) + box(444, 162, 1033, 746, { c: 'art' }, isoArt)
  + h(365, 946, 1190, 'Build the next generation of dApps', 64, { al: 'c' })
  + P(520, 1032, 880, 'Leverage Astia’s scalable, Ethereum-equivalent environment to\ndeploy dApps with unmatched performance and security.', 24, { al: 'c', k: 2, nw: true })
  + btn(665, 1116, 590, 80, 'Start Building', { fill: true, k: 3 })
  + h(365, 1353, 500, 'What are\ndApps and\nwhy build on\nAstia?', 64)
  + P(365, 1649, 420, 'Decentralized applications (dApps) are smart contracts and front-end interfaces that interact directly with Astia’s ZK-Rollup layer. They inherit the full security of Ethereum, while benefiting from low fees, fast confirmations, and native compatibility with existing tools and wallets.', 24)
  + box(365, 1956, 230, 28, { c: 'more', an: 'up', k: 1 }, `<span>See how it works</span><b>${arrow}</b>`)
  + dcard(0, 'Ethereum\nCompatibility', 162, 'Deploy your smart contracts without modifications.', 470) + dcard(1, 'Scalable\nPerformance', 145, 'Handle thousands of transactions per second with minimal costs.', 440)
  + dcard(2, 'Decentralized\nSequencing', 145, 'No central operators—transactions are ordered by Ethereum.', 420) + dcard(3, 'Flexible Proof\nSystems', 145, 'Combine ZK-SNARKs, ZK-STARKs, and optimistic proofs as needed.', 420)
  + h(565, 2930, 790, 'dApps already {live}\nand {growing}', 64, { al: 'c' })
  + box(960, 3127, 1, 554, { c: 'vline', at: 'data-scrub="line"' })
  + use(0, 'DeFi Protocols', 'Automated swaps, lending, and synthetic assets.') + use(1, 'NFT Marketplaces', 'Scalable minting and trading of collectibles.')
  + use(2, 'Gaming Platforms', 'Instant interactions with provable fairness.') + use(3, 'Identity Solutions', 'Privacy-preserving verification and authentication.')
  + btn(557, 3759, 388, 80, 'Explore live dApps') + btn(961, 3759, 388, 80, 'Connect wallet', { fill: true, k: 1 })
  + box(950, 4044, 702, 965, { c: 'art' }, towerArt)
  + h(365, 4311, 560, 'Start building\nyour dApp today', 64)
  + P(365, 4487, 420, 'All the tools, documentation, and support you need to bring your idea to life.', 24, { k: 2 })
  + btn(365, 4605, 388, 80, 'Launch developer portal', { fill: true, k: 3 }) + btn(365, 4700, 388, 80, 'View tutorials', { k: 4 })
  + footer(5237));

/* ---------- NFTs ---------- */
const nc = (x: number, y: number, w: number, ic: string, t: string, ty: number, p: string, py: number, pw: number, an: string, k = 0) =>
  box(x, y, w, 347, { c: 'nc', an, k }, ib(32, 32, ic) + txt(32, ty, 460, t, 36, { f: 'c', col: 'wht', tag: 'h4', nw: true }) + txt(32, py, pw, p, 18, { col: 'wht', lh: 0.951 }));
const ex = (x: number, y: number, ic: string, t: string, ty: number, k: number) => box(x, y, 418, 299, { c: 'nc ex', an: 'up', k }, ib(32, 32, ic) + txt(32, ty, 370, t, 36, { f: 'c', col: 'wht', tag: 'h4', nw: true }));
/** cadeado: a alça se desenha com o scroll, o corpo sobe junto */
export const lock = () => {
  const d = paths('lock')[0], cut = d.lastIndexOf('413.875 486') + 11, body = `${d.slice(0, cut)}Z`, ring = `M${d.slice(cut - 11).replace(/Z$/, '')}`;
  return `<svg class="full" viewBox="${vb('lock')}" fill="none" aria-hidden="true"><defs><linearGradient id="azlk" x1="625" y1="62" x2="625" y2="1474.7" gradientUnits="userSpaceOnUse"><stop class="s1"/><stop offset=".264" class="s2"/><stop offset="1" class="s3"/></linearGradient></defs><path data-draw="lock" pathLength="1" d="${ring}" stroke="url(#azlk)" stroke-width="124" stroke-linecap="round"/><path data-draw="lock" pathLength="1" d="${body}" stroke="url(#azlk)" stroke-width="124"/></svg>`;
};

const nfts = page('nfts', 4748,
  grid(1028, 179, 792, 1161) + grid(101, 300, 873, 1040)
  + h(365, 371, 620, 'Create and trade\nNFTs at scale', 64)
  + P(365, 518, 600, 'Astia brings high-performance minting, seamless trading, and full Ethereum security to your NFT collections.', 24, { k: 2 })
  + btn(365, 639, 570.7, 80, 'Start Minting', { fill: true, k: 3 })
  + nft(1227, 253, 1, 3) + nft(1162, 274, 3, 2) + nft(1097, 295, 2, 1) + nft(1032, 316, 1, 0, 'Mint now')
  + h(467, 922, 988, 'NFTs, the way they should be', 64, { al: 'c' })
  + P(460, 1016, 1000, 'Built on Ethereum standards, NFTs on Astia are fast, affordable, and secure by design.\nYou don’t need to compromise speed or cost to build something great. Just mint, trade,\nand scale, without limits.', 24, { al: 'c', nw: true, k: 2 })
  + btn(786, 1156, 348, 64, 'How Astia makes it better', { fill: true, px: 32, diag: true, k: 3 })
  + box(0, 1340, 1920, 2933, { c: 'dk' })
  + box(365, 1575, 590, 347, { c: 'npk', an: 'left' }, txt(122.5, 134.5, 420, 'Why launch\n<u>NFTs</u> on Astia?', 48, { f: 'c', col: 'bg', tag: 'h3', nw: true }))
  + nc(965, 1575, 290, 'down', 'Low fees', 215, 'Mint and transfer NFTs with costs up to 90% lower than Ethereum mainnet.', 268, 240, 'up', 1)
  + nc(1265, 1575, 290, 'bolt', 'Fast\nSettlement', 181, 'Near-instant transaction finality, even during network congestion.', 268, 246, 'right', 2)
  + nc(365, 1932, 590, 'eth', 'Ethereum Compatibility', 249, 'Deploy ERC-721 and ERC-1155 contracts without changes.', 302, 540, 'left')
  + nc(965, 1932, 590, 'sec', 'Decentralized Security:', 232, 'Your collections are secured by Ethereum’s consensus and ZK proofs.', 285, 526, 'right', 1)
  + box(335, 2443, 1250, 1396, { c: 'lock' }, lock())
  + h(916, 2685, 420, '{Unlock}\nnew NFT\nexperiences', 48, { col: 'bg' })
  + ex(536, 3049, 'puzzle', 'Digital Art\nCollections', 209, 0) + ex(966, 3049, 'key', 'Gaming Assets', 243, 1) + ex(536, 3360, 'people', 'Membership\n& Access', 209, 2) + ex(966, 3360, 'hexa', 'Real-world Assets', 243, 3)
  + btn(675, 3950, 570.7, 80, 'Join the NFT Creator Community', { fill: true }) + P(460, 4082, 1000, 'Connect with artists, builders, and collectors shaping the future of NFTs on Astia.', 24, { al: 'c', col: 'wh5', k: 1 })
  + footer(4273));

export const desktop = `${header}<div class="pgs">${home}${dapps}${nfts}</div>`;
