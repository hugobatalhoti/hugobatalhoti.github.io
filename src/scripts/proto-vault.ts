/**
 * Mapa do protótipo da Vault, lido das ligações do Figma e aprovado pelo Hugo em 03/12/2026.
 * Medidas em px da tela de 390 × 844. y da área = posição dentro da tela (telas altas rolam).
 * Transição: "tipo duração" (s). push = entra pela direita · pull = pela esquerda · up = sobe · fade = funde.
 * Smart Animate do Figma vira "fade" com o mesmo tempo (as telas são imagens).
 */
export type Go =
  | { go: string; tr: string }
  | { ov: string; tr: string; x?: number; y?: number }
  | { act: 'back' | 'close' | 'copied' | 'toggle' | 'pass' };
export type Hot = Go & { r: [number, number, number, number]; n: string; on?: boolean };
export type Screen = {
  img?: string; h?: number; bar?: boolean; hot?: Hot[];
  /** ação automática */ auto?: Go & { after: number };
  /** arrastar para os lados */ left?: Go; right?: Go;
  /** nome da pessoa: handle (carteira) ou full (perfil) */ name?: { r: [number, number, number, number]; k: 'handle' | 'person' };
  /** faixa de ações que rola para o lado: posição do primeiro botão */ strip?: number;
  /** painel: posição no aparelho */ at?: 'sheet' | 'center' | 'free'; w?: number; dim?: number; radius?: number;
  /** textos por cima da imagem */ text?: { r: [number, number, number, number]; t: string; size: number; align: 'left' | 'center' | 'right' }[];
  login?: boolean; avatar?: boolean; splash?: boolean; t: string;
};

const P = 'push 0.5', L = 'pull 0.5', U = 'up 0.5';
const go = (g: string, tr = P): Go => ({ go: g, tr });
const ov = (o: string, tr = U, x?: number, y?: number): Go => ({ ov: o, tr, x, y });
const BACK: Go = { act: 'back' }, CLOSE: Go = { act: 'close' };
const h = (n: string, x: number, y: number, w: number, hh: number, g: Go, on?: boolean): Hot => ({ n, r: [x, y, w, hh], ...g, on });

/** barra inferior: cur = aba atual (sem ação); order define o sentido da transição */
const TABS = [['home', 'Início', 32], ['swap1', 'Troca', 106], ['ex1', 'Explorar', 180], ['ativ', 'Atividades', 254], ['conta', 'Conta', 328]] as const;
const bar = (cur: number, H = 844, own = false): Hot[] =>
  TABS.flatMap(([id, n, x], i) => (i === cur && !own ? [] : [h(n, x - 17, H - 95, 64, 56, go(id, i < cur || (own && i === cur) ? L : P))]));

const homeTop = (x0: number): Hot[] => [
  h('Carteiras', 24, 77, 199, 42, ov('o-cart')),
  h('Copiar endereço da carteira', 229, 77, 42, 42, { act: 'copied' }),
  h('Notificações', 324, 77, 42, 42, go('notif')),
  h('Mudar moeda', 131, 150, 56, 40, ov('o-moedas', 'fade 0.25', 131, 178)),
  h('Comprar', x0, 239, 78, 78, ov('o-comprar')),
  h('Enviar', x0 + 88, 239, 78, 78, go('env1', U)),
  h('Receber', x0 + 176, 239, 78, 78, ov('o-receber')),
  h('Perps', x0 + 264, 239, 78, 78, ov('o-perps', 'up 0.6')),
  h('QR Code', x0 + 352, 239, 78, 78, go('qr')),
];
const seg = (cur: number): Hot[] =>
  ([['home', 'Tokens', 24, 62], ['perps', 'Aba Perps', 99, 80], ['defi', 'DeFi', 193, 80], ['nfts', 'NFTs', 286, 80]] as const)
    .flatMap(([id, n, x, w], i) => (i === cur ? [] : [h(n, x, 432, w, 40, go(id, 'fade 0.2'))]));
const redes = h('Todas as redes', 24, 485, 129, 32, ov('o-redes', 'fade 0.5', 24, 523));
const handle = { r: [37, 88, 64, 20] as [number, number, number, number], k: 'handle' as const };
const homeTab = (cur: number, img: string, t: string, extra: Hot[], H = 844, x0 = 24): Screen => ({
  t, img, h: H, bar: true, strip: x0, name: handle,
  hot: [...homeTop(x0), ...seg(cur), ...extra, ...bar(0, H, img !== 'home')],
});
const filtro = h('Filtro', 341, 483, 36, 36, ov('o-filtro'));
const rows = (n: string, ys: number[], g: Go, hh = 46): Hot[] => ys.map((y, i) => h(`${n} ${i + 1}`, 24, y, 342, hh, g));
const list = [83, 143, 203, 263, 323, 383];
const back = (y = 86): Hot => h('Voltar', 10, y - 11, 40, 36, BACK);
const tog = (n: string, y: number, on: boolean): Hot => h(n, 330, y, 36, 21, { act: 'toggle' }, on);
const swap = (sell: string, buy: string, other: string, conf: string): Hot[] => [
  h('Ativo de venda', 242, 144, 109, 36, ov(sell)), h('Ativo de compra', 242, 284, 109, 36, ov(buy)),
  h('Inverter', 178, 244, 36, 36, go(other, 'fade 0.5')), h('Revisar troca', 24, 677, 343, 48, ov(conf)),
  h('Configuração de slippage', 338, 72, 36, 36, ov('o-slip')), ...bar(1),
];
const pick = (img: string, t: string): Screen => ({ t, img, h: 465, at: 'sheet', dim: 0.6, hot: list.map((y, i) => h(`Ativo ${i + 1}`, 24, y, 342, 52, CLOSE)) });
const conf = (img: string): Screen => ({
  t: 'Confirmar troca', img, h: 734, at: 'sheet', dim: 0.6, name: { r: [56, 287, 66, 20], k: 'handle' },
  hot: [h('Recusar', 24, 624, 167, 48, CLOSE), h('Aprovar', 199, 624, 167, 48, ov('o-ok2', 'fade 0.5'))],
});
const explore = (other: string, img: string): Screen => ({
  t: 'Explorar', img, h: 1032, bar: true,
  hot: [h('Busca', 24, 128, 300, 44, go(other, 'fade 0.3')), h('Guias abertas', 331, 132, 36, 36, go('abas', 'fade 0.3')), ...bar(2, 1032)],
});

export const START = 'logo';
export const DEFAULT_NAME = 'Hugo Batalhoti';
export const DEFAULT_HANDLE = 'hbatalhoti';

export const SCREENS: Record<string, Screen> = {
  // entrada
  logo: { t: 'Vault', splash: true, auto: { ...go('bv1', 'fade 0.3'), after: 1.8 } },
  bv1: { t: 'Bem-vindo, 1 de 3', img: 'bv1', left: go('bv2', 'push 0.8'), hot: [h('Próxima tela', 120, 728, 150, 44, go('bv2', 'push 0.8'))] },
  bv2: { t: 'Bem-vindo, 2 de 3', img: 'bv2', left: go('bv3', 'push 0.8'), right: BACK, hot: [h('Tela anterior', 120, 720, 75, 44, BACK), h('Próxima tela', 195, 720, 75, 44, go('bv3', 'push 0.8'))] },
  bv3: { t: 'Bem-vindo, 3 de 3', img: 'bv3', right: BACK, hot: [h('Tela anterior', 120, 658, 150, 40, BACK), h('Começar', 24, 716, 343, 48, go('bemvindo', 'fade 0.05'))] },
  bemvindo: { t: 'Bem-vindo', img: 'bemvindo', hot: [h('Criar um novo endereço', 23, 659, 343, 48, go('criar1', 'push 0.8')), h('Entrar', 23, 715, 343, 48, go('login', 'fade 0.8'))] },
  // cadastro
  criar1: { t: 'Criar conta, 1 de 3', img: 'criar1', hot: [back(102), h('Começar', 24, 715, 343, 48, go('criar2', 'push 0.8'))] },
  criar2: { t: 'Palavras ocultas', img: 'criar2', hot: [back(102), h('Mostrar palavras', 24, 309, 344, 216, go('criar2b', 'fade 0.8')), h('Copiar palavras', 24, 659, 343, 48, ov('o-copy', 'fade 0.3', 55, 599)), h('Próximo', 24, 715, 343, 48, go('criar3', 'push 0.8'))] },
  criar2b: { t: 'Palavras visíveis', img: 'criar2b', hot: [back(102), h('Ocultar palavras', 24, 309, 343, 216, BACK), h('Copiar palavras', 24, 659, 343, 48, ov('o-copy', 'fade 0.3', 55, 599)), h('Próximo', 24, 715, 343, 48, go('criar3', 'push 0.8'))] },
  criar3: { t: 'Criar senha', img: 'criar3', hot: [back(102), h('Senha de exemplo', 24, 269, 343, 48, { act: 'pass' }), h('Confirmar senha de exemplo', 24, 364, 343, 48, { act: 'pass' }), h('Começar', 24, 715, 343, 48, go('ok', 'push 0.8'))] },
  ok: { t: 'Carteira criada', img: 'ok', hot: [h('Criar mais endereços', 24, 659, 343, 48, go('mais1', 'fade 0.3')), h('Começar agora', 24, 715, 343, 48, go('home', 'fade 0.05'))] },
  mais1: { t: 'Dois endereços', img: 'mais1', hot: [h('Criar mais endereços', 24, 659, 343, 48, go('mais2', 'fade 0.3')), h('Começar agora', 24, 715, 343, 48, go('home', 'fade 0.05'))] },
  mais2: { t: 'Três endereços', img: 'mais2', hot: [h('Começar agora', 24, 715, 343, 48, go('home', 'fade 0.05'))] },
  // login
  login: { t: 'Bem-vindo de volta', img: 'login', login: true, hot: [h('Senha de exemplo', 23, 629, 343, 48, { act: 'pass' }), h('Entrar', 23, 686, 343, 48, go('home'))] },
  // início
  home: homeTab(0, 'home', 'Início', [redes, h('Favoritos', 303, 483, 36, 36, go('fav', 'fade 0.5')), filtro, h('Ethereum', 24, 531, 342, 46, go('eth'))], 967, 26),
  fav: homeTab(0, 'fav', 'Favoritos', [redes, h('Todos os ativos', 303, 483, 36, 36, go('home', 'fade 0.5')), filtro]),
  perps: homeTab(1, 'perps', 'Perps', []),
  defi: homeTab(2, 'defi', 'DeFi', []),
  nfts: homeTab(3, 'nfts', 'NFTs', [redes, ...[541, 696, 851].flatMap((y, r) => [24, 141, 258].map((x, c) => h(`NFT ${r * 3 + c + 1}`, x, y, 108, 146, go('nft'))))], 1204),
  nft: { t: 'Detalhe do NFT', img: 'nft', hot: [back()] },
  eth: { t: 'Ethereum', img: 'eth', h: 873, hot: [back(88), h('Comprar', 24, 424, 167, 61, ov('o-comprar')), h('Trocar', 199, 424, 167, 61, go('swap2'))] },
  // envio e QR
  qr: { t: 'Escanear QR Code', img: 'qr', hot: [back()] },
  env1: { t: 'Enviar, 1 de 4', img: 'env1', hot: [back(), ...rows('Ativo', [207, 261, 315, 369, 423, 477], go('env2'))] },
  env2: { t: 'Enviar, 2 de 4', img: 'env2', hot: [back(), ...rows('Endereço', [231, 277, 360, 414], go('env3'), 44)] },
  env3: { t: 'Enviar, 3 de 4', img: 'env3', hot: [back(), h('Próximo', 24, 726, 343, 48, go('env4'))] },
  env4: { t: 'Enviar, 4 de 4', img: 'env4', name: { r: [56, 333, 66, 20], k: 'handle' }, hot: [back(), h('Recusar', 24, 726, 167, 48, go('home', L)), h('Aprovar', 199, 726, 167, 48, ov('o-ok1', 'fade 0.5'))] },
  // troca
  swap1: { t: 'Troca', img: 'swap1', bar: true, hot: swap('o-usdtv', 'o-ethc', 'swap2', 'o-conf1') },
  swap2: { t: 'Troca invertida', img: 'swap2', bar: true, hot: swap('o-ethv', 'o-usdtc', 'swap1', 'o-conf2') },
  // explorar, atividades, notificações e conta
  ex1: explore('ex2', 'ex1'),
  ex2: explore('ex1', 'ex2'),
  abas: { t: 'Páginas abertas', img: 'abas', hot: [h('Página Vault', 24, 80, 168, 206, go('ex2', 'fade 0.3')), h('Nova página', 131, 735, 36, 36, go('ex2', 'fade 0.3')), h('Fechar páginas', 225, 735, 36, 36, go('ex1', 'fade 0.3'))] },
  ativ: { t: 'Atividades', img: 'ativ', h: 909, bar: true, hot: [h('Configurar atividades', 338, 72, 36, 36, ov('o-atv')), ...rows('Transação', [163, 282, 350, 469, 537, 656, 724], go('atv'), 60), ...bar(3, 909)] },
  atv: { t: 'Detalhe da transação', img: 'atv', hot: [back()] },
  notif: { t: 'Notificações', img: 'notif', bar: true, hot: [back(), h('Ajustes de notificação', 341, 75, 36, 36, go('ajustes')), h('Marcar tudo como lido', 24, 240, 343, 48, go('lidas', 'fade 0.5')), ...bar(0, 844, true)] },
  lidas: { t: 'Notificações lidas', img: 'lidas', bar: true, hot: [h('Voltar ao início', 10, 75, 40, 36, go('home', L)), h('Ajustes de notificação', 341, 75, 36, 36, go('ajustes')), ...bar(0, 844, true)] },
  ajustes: { t: 'Ajustes de notificação', img: 'ajustes', hot: [back(), tog('Permitir notificações', 130, true), tog('Notificações push', 252, true), tog('Comunicados sobre produtos', 396, false)] },
  conta: { t: 'Conta', img: 'conta', h: 1350, bar: true, avatar: true, name: { r: [75, 226, 240, 22], k: 'person' }, text: [{ r: [180, 343, 170, 16], t: 'usuario@exemplo.com', size: 12, align: 'right' }], hot: bar(4, 1350) },

  // painéis que abrem por cima
  'o-cart': { t: 'Carteiras', img: 'o-cart', h: 378, at: 'sheet', dim: 0.6, name: { r: [76, 101, 130, 20], k: 'handle' }, hot: [93, 153, 213, 289].map((y, i) => h(['Carteira atual', 'Airdrops', 'Burn wallet', 'Criar nova carteira'][i], 23, y, 342, 52, CLOSE)) },
  'o-comprar': { t: 'Comprar ou vender', img: 'o-comprar', h: 206, at: 'sheet', dim: 0.6 },
  'o-perps': { t: 'Negociar perps', img: 'o-perps', h: 336, at: 'sheet', dim: 0.6 },
  'o-filtro': { t: 'Classificar por', img: 'o-filtro', h: 234, at: 'sheet', dim: 0.6 },
  'o-receber': { t: 'Receber', img: 'o-receber', h: 711, at: 'sheet', dim: 0.6, text: [{ r: [38, 420, 314, 44], t: 'ExemploVaultPrototipo\nDadosFicticiosNaoUse', size: 16, align: 'center' }], hot: [h('Fechar', 12, 37, 36, 36, BACK), h('Copiar endereço', 85, 489, 220, 48, ov('o-copy', 'fade 0.3', 55, 703))] },
  'o-redes': { t: 'Redes', img: 'o-redes', w: 148, h: 253, at: 'free' },
  'o-moedas': { t: 'Moedas', img: 'o-moedas', w: 216, h: 54, at: 'free' },
  'o-copy': { t: 'Copiado para sua área de transferência', img: 'o-copy', w: 269, h: 23.67, at: 'free', auto: { act: 'close', after: 1.6 } },
  'o-ok1': { t: 'Transação realizada com sucesso', img: 'o-ok1', w: 352, h: 186, at: 'center', dim: 0.9, auto: { ...go('home', L), after: 1.5 } },
  'o-ok2': { t: 'Troca realizada com sucesso', img: 'o-ok2', w: 352, h: 186, at: 'center', dim: 0.9, auto: { ...go('swap1', L), after: 1.5 } },
  'o-ethv': pick('o-ethv', 'Vender'),
  'o-ethc': pick('o-ethc', 'Comprar'),
  'o-usdtv': pick('o-usdtv', 'Vender'),
  'o-usdtc': pick('o-usdtc', 'Comprar'),
  'o-conf1': conf('o-conf1'),
  'o-conf2': conf('o-conf2'),
  'o-slip': { t: 'Configuração de slippage', img: 'o-slip', h: 337, at: 'sheet', dim: 0.6, hot: [h('Cancelar', 24, 227, 167, 48, CLOSE), h('Confirmar', 199, 227, 167, 48, CLOSE)] },
  'o-atv': { t: 'Configurar atividades', img: 'o-atv', h: 432, at: 'sheet', dim: 0.6, hot: [tog('Mostrar interações', 58, false), tog('Todas as redes', 127, true), ...['Ethereum', 'Base', 'zkSync Era', 'Taiko', 'Arbitrum', 'BSC', 'Optimism', 'Hyperliquid'].map((n, i) => tog(n, 164 + i * 29, true))] },
};
