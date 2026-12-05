/**
 * Protótipo navegável do Foldfy: páginas, áreas clicáveis e modais.
 * Coordenadas em px do Figma, na tela de 1977 × 990 (a mesma das telas exportadas).
 * Imagens em src/content/cases/foldfy/telas (tela inteira e modais) e /proto (conteúdo que rola).
 */
export type Rect = [number, number, number, number];
export const W = 1977, H = 990;
/** área de conteúdo, à direita do menu e abaixo do cabeçalho: é ela que rola nas páginas longas */
export const MAIN: Rect = [280, 100, 1697, 890];

export type Page = { id: string; pt: string; en: string; tall?: number };
export const PAGES: Page[] = [
  { id: 'dash', pt: 'Dashboard', en: 'Dashboard' },
  { id: 'cart', pt: 'Carteiras', en: 'Wallets', tall: 996 },
  { id: 'tx', pt: 'Transações', en: 'Transactions', tall: 1132 },
  { id: 'ativ', pt: 'Ativos', en: 'Assets' },
  { id: 'defi', pt: 'DeFi', en: 'DeFi' },
  { id: 'news', pt: 'Notícias', en: 'News', tall: 1314 },
];

/** menu lateral: um item por página, na ordem de PAGES */
export const SIDE_Y = [88, 140, 192, 244, 296, 348];
export const sideRect = (i: number): Rect => [16, SIDE_Y[i], 248, 44];

export type Hot = { r: Rect; to: string; pt: string; en: string };
/** cabeçalho, igual em todas as páginas */
export const HEADER: Hot[] = [
  { r: [1381, 28, 288, 44], to: 'ui-pesquisa', pt: 'Pesquisar', en: 'Search' },
  { r: [1845, 28, 44, 44], to: 'ui-notificacoes', pt: 'Notificações', en: 'Notifications' },
  { r: [1893, 28, 44, 44], to: 'ui-perfil', pt: 'Menu do perfil', en: 'Profile menu' },
];

const col = [320, 863, 1406];
const card = (x: number, y: number): Rect => [x, y, 531, 201];
/** áreas do conteúdo (coordenadas da tela; nas páginas longas, da tela antes de rolar) */
export const CONTENT: Record<string, Hot[]> = {
  cart: [
    ...[card(col[0], 225), card(col[1], 225), card(col[2], 225), card(col[0], 438), card(col[1], 438)].map((r) => ({ r, to: 'cart-detalhe', pt: 'Ver carteira', en: 'Open wallet' })),
    { r: card(col[2], 438), to: 'cart-adicionar', pt: 'Adicionar carteira', en: 'Add wallet' },
    ...[card(col[0], 807), card(col[1], 807)].map((r) => ({ r, to: 'cart-corretora-detalhe', pt: 'Ver corretora', en: 'Open exchange' })),
    { r: card(col[2], 807), to: 'cart-corretora-escolha', pt: 'Adicionar corretora', en: 'Add exchange' },
  ],
  ativ: Array.from({ length: 8 }, (_, i) => ({ r: [337, 311 + i * 56, 1585, 56] as Rect, to: 'ativ-detalhe', pt: 'Ver ativo', en: 'Open asset' })),
  defi: [{ r: [671, 153, 32, 32], to: 'defi-protocolo-1', pt: 'Adicionar protocolo', en: 'Add protocol' }],
};

/** o que fecha o modal; "theme" troca o tema do site (item Tema do perfil) */
export const CLOSE = 'close', THEME = 'theme';
export type Modal = {
  w: number; h: number;
  /** canto de cima (x, y) quando o modal abre preso a um botão do cabeçalho; sem ele, abre no meio */
  at?: [number, number];
  /** raio dos cantos no Figma (padrão 24); 0 = imagem já recortada, sem caixa */
  r?: number;
  links: Hot[];
};
const x = (r: Rect): Hot => ({ r, to: CLOSE, pt: 'Fechar', en: 'Close' });
export const MODALS: Record<string, Modal> = {
  'ui-pesquisa': { w: 728, h: 563, at: [1161, 28], r: 0, links: [
    { r: [21, 454, 686, 40], to: 'dash-relatorio', pt: 'Relatório', en: 'Report' },
    { r: [21, 502, 686, 40], to: 'cfg', pt: 'Configurações', en: 'Settings' },
  ] },
  'ui-notificacoes': { w: 728, h: 500, at: [1209, 80], r: 16, links: [] },
  'ui-perfil': { w: 330, h: 359, at: [1607, 80], r: 16, links: [
    { r: [17, 74, 296, 48], to: 'cfg', pt: 'Configurações', en: 'Settings' },
    { r: [17, 126, 296, 48], to: THEME, pt: 'Trocar tema', en: 'Switch theme' },
    { r: [17, 178, 296, 48], to: 'dash-relatorio', pt: 'Relatório', en: 'Report' },
    { r: [17, 230, 296, 48], to: 'out-feedback', pt: 'Enviar feedback', en: 'Send feedback' },
    { r: [17, 294, 296, 48], to: 'cfg-sair', pt: 'Sair', en: 'Sign out' },
  ] },
  'dash-relatorio': { w: 924, h: 899, links: [x([843, 49, 32, 32])] },
  cfg: { w: 1174, h: 822, links: [x([1094, 48, 32, 32])] },
  'cfg-sair': { w: 535, h: 177, r: 32, links: [x([474, 29, 32, 32]), x([29, 100, 119, 48]), x([156, 100, 350, 48])] },
  'out-feedback': { w: 640, h: 549, links: [x([575, 33, 32, 32]), x([33, 468, 574, 48])] },
  'cart-detalhe': { w: 1582, h: 822, links: [x([1501, 49, 32, 32])] },
  'cart-adicionar': { w: 834, h: 685, links: [x([754, 48, 32, 32])] },
  'cart-corretora-detalhe': { w: 1582, h: 822, links: [x([1501, 49, 32, 32])] },
  'cart-corretora-escolha': { w: 834, h: 559, links: [x([754, 48, 32, 32])] },
  'ativ-detalhe': { w: 1582, h: 822, links: [x([1501, 49, 32, 32])] },
  'defi-protocolo-1': { w: 834, h: 880, links: [x([769, 33, 32, 32]), x([549, 799, 118, 48]),
    { r: [679, 799, 122, 48], to: 'defi-protocolo-2', pt: 'Continuar', en: 'Continue' }] },
  'defi-protocolo-2': { w: 834, h: 642, links: [x([769, 33, 32, 32]),
    { r: [537, 561, 79, 48], to: 'defi-protocolo-1', pt: 'Voltar', en: 'Back' },
    { r: [628, 561, 173, 48], to: 'defi-protocolo-3', pt: 'Buscar posições', en: 'Find positions' }] },
  'defi-protocolo-3': { w: 834, h: 509, links: [x([769, 33, 32, 32]),
    { r: [518, 428, 79, 48], to: 'defi-protocolo-2', pt: 'Voltar', en: 'Back' },
    { r: [609, 428, 192, 48], to: CLOSE, pt: 'Adicionar posições', en: 'Add positions' }] },
};
