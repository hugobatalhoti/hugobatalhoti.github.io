/**
 * Site da Astia, celular (390).
 * Home: posições do Figma. dApps e NFTs: criadas para o portfólio, com a estrutura da Home mobile
 * (margem 19, botões 352 × 64, cards 353 × 293, base magenta com botão no recorte, rodapé igual) e o texto do desktop.
 */
import { box, img, txt, h, btn, logo, outline, ib, COLS, flink, nft, mile, page, svgIn, isoArt, towerArt } from './kit';
import { hcard, shape, lock, APPS, COLL } from './desktop';

const P = (x: number, y: number, w: number, s: string, o: Record<string, unknown> = {}) => txt(x, y, w, s, 16, { col: 'mut', an: 'up', ...o });
const B = (y: number, label: string, o: Record<string, unknown> = {}) => btn(19, y, 352, 64, label, { mid: true, fs: 16, d: 24, px: 0, ...o });
const mini = (y: number, label: string) => btn(122, y, 146, 36.5, label, { fill: true, mid: true, fs: 10.3, d: 17.7, px: 0, k: 3, c: 'mini', an: 'up' });
const rule = (y: number) => box(19, y, 354, 1, { c: 'rule', an: 'line' });

/* ---------- topo e menu ---------- */
const DIAG = '<svg class="dg" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M1 11 11 1M3 1h8v8" stroke="currentColor" stroke-width="1.8"/></svg>';
const items = (l: [string, string, string?][]) => l.map(([ic, t, go]) => {
  const inner = `<span class="mi">${ic === 'at' ? '@' : svgIn(ic, ic === 'pic' ? 'sm' : 'fl')}</span><span>${t}</span>${DIAG}`;
  return go ? `<button type="button" data-go="${go}">${inner}</button>` : `<span class="it">${inner}</span>`;
}).join('');
const header = `<header class="mh"><button type="button" class="hl" data-go="home" aria-label="Astia, Home">${logo()}</button><button type="button" class="mb" data-burger aria-expanded="false" aria-label="Menu"><i></i><i></i><i></i></button></header>
<div class="mm" data-mm inert><button type="button" class="mt" data-go="dapps">dApps</button>${items(APPS)}<button type="button" class="mt" data-go="nfts">NFTs</button>${items(COLL)}<span class="mt">Blog</span><span class="mt">Community</span><span class="wl">${svgIn('wallet', 'wi')}Connect</span></div>`;

/* ---------- rodapé ---------- */
const footer = (y: number) => box(0, y, 390, 695, { c: 'ft' },
  box(20, 74, 104, 32, { tag: 'button', at: 'type="button" data-go="home" aria-label="Astia, Home"', c: 'flg', an: 'up' }, svgIn('footLogo', 'full'))
  + img('social', 299, 74, 72, 32, { an: 'up', k: 1 })
  + (['Support', 'Community', 'Company', 'Legal'] as const).map((t, i) => box(20, 155 + i * 103, 200, 67, { an: 'up' }, txt(0, 0, 200, t, 18, { col: 'fbf', nw: true, tag: 'h4' }) + COLS[t].map((l, j) => flink(0, 31 + j * 23, 200, l)).join(''))).join('')
  + box(228, 300, 143, 121, { c: 'fo' }, outline('foot'))
  + box(20, 591, 351, 1, { c: 'fln', an: 'line' })
  + txt(20, 629, 200, 'ALL RIGHTS RESERVED', 16, { col: 'foot', nw: true, an: 'up' }) + txt(221, 629, 150, 'ASTIA © 2025', 16, { col: 'foot', al: 'r', nw: true, an: 'up' }));

/* ---------- peças ---------- */
const tc = (y: number, n: string, t: string, ty: number, p: string, py: number) =>
  box(19, y, 353, 293, { c: 'tc', an: 'up' }, txt(62, 62, 60, n, 24, { f: 'c', col: 'num' }) + txt(62, ty, 240, t, 24, { f: 'c', col: 'wht', tag: 'h4', nw: true }) + txt(62, py, 236, p, 16, { col: 'wht', lh: 0.951 }));
const CARD = 'M0 22A22 22 0 0 1 22 0H330A22 22 0 0 1 352 22V245A22 22 0 0 1 330 267H22A22 22 0 0 1 0 245Z';
const ec = (y: number, ic: string, t: string, p: string, py: number, ty = py - 40) => box(17, y, 352, 267, { c: 'ec', an: 'up' },
  `<svg class="full" viewBox="0 0 352 267" fill="none" aria-hidden="true"><path class="ecb" d="${CARD}"/><path class="ecl" d="${CARD}"/></svg><span class="a bx eic" style="--x:32;--y:36;--w:38;--h:38">${svgIn(ic, 'full')}</span>` + txt(32, ty, 300, t, 24, { f: 'c', col: 'wht', tag: 'h4', nw: true }) + txt(32, py, 284, p, 18, { col: 'wht' }));

/* ---------- Home (Figma) ---------- */
const home = page('home', 7253,
  h(19, 166, 352, 'The next\ngeneration of\nEthereum\nscalability', 36, { al: 'c', lh: 1 })
  + P(45, 326, 300, 'A truly decentralized ZK-Rollup.\nExtremely compatible.', { al: 'c', k: 4 })
  + box(0, 385, 390, 620, { c: 'hero', an: 'pop', k: 2 }, shape('baseM'))
  + mini(385, 'Start Building')
  + hcard('nfts', 19, 480, 352, 220.7, 'left', 'Explore NFTs') + hcard('dapps', 19, 714.7, 352, 220.7, 'right', 'Explore dApps')
  + h(19, 1081, 352, 'Why Astia exists', 24, { al: 'c' })
  + P(19, 1129, 352, 'Astia was created with a clear purpose: to scale Ethereum without compromising its core principles. Here, decentralization, security, and accessibility go hand in hand.', { al: 'c', s: '--lh:1.15;' })
  + P(19, 1222, 352, 'No central operator.\nNo EVM modifications.\nNo barriers for developers or users.', { al: 'c', k: 1 })
  + B(1306, 'Full architecture')
  + box(0, 1418, 390, 1290, { c: 'darkm', at: 'data-scrub="grow"' })
  + box(19, 1466, 353, 267, { c: 'tx0', an: 'up' }, '<span class="bl b1"></span><span class="bl b2"></span><span class="gl0"></span>' + txt(55, 83, 260, 'Technology\n{without}\ncompromise{.}', 36, { f: 'c', col: 'wht', tag: 'h3', nw: true }))
  + tc(1749, '01', 'Ethereum\nEquivalence', 141, 'We run the original EVM. No forks, no shortcuts.', 204) + tc(2058, '02', 'L2 Sequencing', 149, 'Transaction order is defined directly by Ethereum. No intermediaries.', 189) + tc(2367, '03', 'Multi-ZK Proofs', 149, 'ZK-SNARKs, ZK-STARKs, and optimistic fallback in a flexible architecture.', 189)
  + h(19, 2756, 354, 'How Astia works', 36)
  + P(19, 2804, 360, 'Astia’s architecture is based on smart contracts on Ethereum that govern blocks, proofs, and synchronization between layers.') + P(19, 2880, 354, 'Execution happens on layer 2, while security and consensus come directly from Ethereum.', { k: 1 })
  + B(2943, 'Explore documentation')
  + h(19, 3039, 354, 'Governance\nfor everyone', 36)
  + P(19, 3121, 360, 'Astia is managed by an open DAO, with a security council elected by the community.') + P(19, 3178, 360, 'All protocol changes, parameter updates, and resource allocations are decided through public proposals.', { k: 1 })
  + B(3260, 'Join the DAO', { fs: 18 })
  + rule(3372)
  + h(17, 3420, 356, 'Ecosystem', 36, { al: 'c' }) + P(17, 3468, 356, 'What is already being built on Astia', { al: 'c' })
  + ec(3516, 'm1', 'DeFi dApps', 'Scalability for swaps, lending, and derivatives.', 196) + ec(3791, 'm2', 'High-scale NFTs', 'Minting and trading with minimal fees.', 196) + ec(4066, 'm3', 'Web3 Games', 'Low latency with full security.', 218) + ec(4341, 'm4', 'Decentralized Identity', 'Private verifications with ZK proofs.', 196)
  + B(4644, 'See all integrations')
  + rule(4757)
  + h(19, 4794, 352, 'Roadmap', 34, { c: 'grad', al: 'c' })
  + box(187, 4854, 1, 1271, { c: 'vline', at: 'data-scrub="line"' })
  + mile(20, 4903, 346, 'Q3 2025', 'Mainnet Beta Launch', 'left') + mile(20, 5203, 346, 'Q4 2025', 'STARKs integration<br>and Security Council', 'right') + mile(20, 5503, 346, 'Q1 2026', 'Airdrops and staking<br>pool launch', 'left') + mile(20, 5803, 346, 'Q2 2026', 'Preconfirmations on testnet', 'right')
  + B(6153, 'View full roadmap', { fill: true })
  + h(19, 6253, 352, 'Join the new era of\nEthereum scalability', 24, { al: 'c' }) + P(19, 6308, 352, 'Build, use, govern. All without compromise.', { al: 'c' })
  + B(6356, 'Start Building', { fill: true, fs: 18 }) + B(6433, 'Join the Community', { fs: 18, k: 1 })
  + footer(6558));

/* ---------- dApps (criada) ---------- */
const use = (i: number, t: string, p: string) => box(19, 2830 + i * 112, 352, 60, { an: 'right' }, '<span class="a bx dot" style="--x:0;--y:2;--w:13;--h:13"></span>' + txt(38, 0, 310, t, 24, { f: 'c', col: 'ink2', tag: 'h4', nw: true }) + txt(38, 32, 310, p, 16, { col: 'mut' }));
/** ilustração do desktop em escala menor, dentro de um espaço próprio */
const art = (x: number, y: number, w: number, hh: number, k: number, inner: string) => `<div class="a bx art" style="--x:${x};--y:${y};--w:${w};--h:${hh}"><div class="sub" style="--k2:${k}">${inner}</div></div>`;

const dapps = page('dapps', 4970,
  h(19, 166, 352, 'Build the next\ngeneration\nof dApps', 36, { al: 'c', lh: 1 })
  + P(32, 296, 326, 'Leverage Astia’s scalable, Ethereum-equivalent environment to deploy dApps with unmatched performance and security.', { al: 'c', k: 4 })
  + box(0, 390, 390, 480, { c: 'hero', an: 'pop', k: 2 }, shape('baseM')) + mini(390, 'Start Building')
  + box(19, 480, 352, 320, { c: 'panm', an: 'up', k: 3 }) + art(25, 517, 341, 246, 0.33, isoArt)
  + h(19, 946, 352, 'What are dApps and\nwhy build on Astia?', 24, { al: 'c' })
  + P(19, 1014, 352, 'Decentralized applications (dApps) are smart contracts and front-end interfaces that interact directly with Astia’s ZK-Rollup layer. They inherit the full security of Ethereum, while benefiting from low fees, fast confirmations, and native compatibility with existing tools and wallets.', { al: 'c' })
  + B(1196, 'See how it works')
  + box(0, 1308, 390, 1316, { c: 'darkm', at: 'data-scrub="grow"' })
  + tc(1356, '01', 'Ethereum\nCompatibility', 141, 'Deploy your smart contracts without modifications.', 204) + tc(1665, '02', 'Scalable\nPerformance', 127, 'Handle thousands of transactions per second with minimal costs.', 190) + tc(1974, '03', 'Decentralized\nSequencing', 141, 'No central operators—transactions are ordered by Ethereum.', 204) + tc(2283, '04', 'Flexible Proof\nSystems', 127, 'Combine ZK-SNARKs, ZK-STARKs, and optimistic proofs as needed.', 190)
  + h(19, 2684, 352, 'dApps already\n{live} and {growing}', 36, { al: 'c' })
  + box(25, 2800, 1, 430, { c: 'vline', at: 'data-scrub="line"' })
  + use(0, 'DeFi Protocols', 'Automated swaps, lending, and synthetic assets.') + use(1, 'NFT Marketplaces', 'Scalable minting and trading of collectibles.') + use(2, 'Gaming Platforms', 'Instant interactions with provable fairness.') + use(3, 'Identity Solutions', 'Privacy-preserving verification and authentication.')
  + B(3282, 'Connect wallet', { fill: true }) + B(3359, 'Explore live dApps', { k: 1 })
  + rule(3471)
  + art(55, 3500, 281, 386, 0.4, towerArt)
  + h(19, 3924, 352, 'Start building\nyour dApp today', 36, { al: 'c' })
  + P(25, 4008, 340, 'All the tools, documentation, and support you need to bring your idea to life.', { al: 'c', k: 2 })
  + B(4073, 'Launch developer portal', { fill: true }) + B(4150, 'View tutorials', { k: 1 })
  + footer(4275));

/* ---------- NFTs (criada) ---------- */
const nc = (y: number, ic: string, t: string, ty: number, p: string, py: number) => box(19, y, 353, 293, { c: 'tc', an: 'up' }, ib(50, 50, ic) + txt(50, ty, 290, t, 24, { f: 'c', col: 'wht', tag: 'h4', nw: true }) + txt(50, py, 256, p, 16, { col: 'wht', lh: 0.951 }));
const ex = (y: number, ic: string, t: string, ty: number) => box(19, y, 353, 190, { c: 'nc ex', an: 'up' }, ib(32, 32, ic) + txt(32, ty, 300, t, 24, { f: 'c', col: 'wht', tag: 'h4', nw: true }));

const nfts = page('nfts', 5190,
  h(19, 166, 352, 'Create and trade\nNFTs at scale', 36, { al: 'c', lh: 1 })
  + P(32, 262, 326, 'Astia brings high-performance minting, seamless trading, and full Ethereum security to your NFT collections.', { al: 'c', k: 3 })
  + box(0, 365, 390, 560, { c: 'hero', an: 'pop', k: 2 }, shape('baseM')) + mini(365, 'Start Minting')
  + [3, 2, 1, 0].map((i) => nft(28 + i * 36, 510 - i * 14, [1, 2, 3, 1][i], i, i ? 'Building now' : 'Mint now', 0.66)).join('')
  + h(19, 1001, 352, 'NFTs, the way\nthey should be', 24, { al: 'c' })
  + P(19, 1069, 352, 'Built on Ethereum standards, NFTs on Astia are fast, affordable, and secure by design. You don’t need to compromise speed or cost to build something great. Just mint, trade, and scale, without limits.', { al: 'c' })
  + B(1200, 'How Astia makes it better', { fill: true, diag: true })
  + box(0, 1312, 390, 3183, { c: 'dk' })
  + box(19, 1360, 353, 293, { c: 'npk nm', an: 'up' }, txt(50, 112, 290, 'Why launch\n<u>NFTs</u> on Astia?', 36, { f: 'c', col: 'bg', tag: 'h3', nw: true }))
  + nc(1669, 'down', 'Low fees', 170, 'Mint and transfer NFTs with costs up to 90% lower than Ethereum mainnet.', 202) + nc(1978, 'bolt', 'Fast Settlement', 170, 'Near-instant transaction finality, even during network congestion.', 202) + nc(2287, 'eth', 'Ethereum\nCompatibility', 158, 'Deploy ERC-721 and ERC-1155 contracts without changes.', 217) + nc(2596, 'sec', 'Decentralized\nSecurity', 158, 'Your collections are secured by Ethereum’s consensus and ZK proofs.', 217)
  + box(15, 2960, 360, 402, { c: 'lock' }, lock())
  + h(86, 3166, 240, '{Unlock}\nnew NFT\nexperiences', 36, { col: 'bg' })
  + ex(3426, 'puzzle', 'Digital Art Collections', 140) + ex(3632, 'key', 'Gaming Assets', 140) + ex(3838, 'people', 'Membership & Access', 140) + ex(4044, 'hexa', 'Real-world Assets', 140)
  + B(4290, 'Join the NFT Creator Community', { fill: true, fs: 15 })
  + P(32, 4394, 326, 'Connect with artists, builders, and collectors shaping the future of NFTs on Astia.', { al: 'c', col: 'wh5' })
  + footer(4495));

export const mobile = `${header}<div class="pgs">${home}${dapps}${nfts}</div>`;
