/**
 * Site da Nexus (protótipo navegável em código), desktop (1728) e celular (390).
 * Medidas em px do Figma: N × --u (src/styles/nexus.css). Comportamento em src/scripts/site-preview.ts.
 * Nomes e fotos dos alunos vêm do Figma; fotos dos especialistas só nos cards "+300h" e "Lives" (artes originais).
 */
const files = import.meta.glob<string>('../../../content/cases/nexus/site/*.webp', { eager: true, query: '?url&no-inline', import: 'default' });
const url = (n: string) => files[`../../../content/cases/nexus/site/${n}.webp`];
const raw = import.meta.glob<string>('./svg/*.svg', { eager: true, query: '?raw', import: 'default' });
const svg = (n: string) => raw[`./svg/${n}.svg`] ?? '';
const vb = (n: string) => svg(n).match(/viewBox="([^"]+)"/)?.[1] ?? '0 0 1 1';
const paths = (n: string) => [...svg(n).matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1]);
const mark = () => `<svg class="mk" viewBox="${vb('mark-dark')}" aria-hidden="true"><path fill="currentColor" d="${paths('mark-dark').join(' ')}"/></svg>`;
const stars = (n: 'st4' | 'st5') => svg(n).replace('style="display: block;"', '').replace('<svg', `<svg role="img" aria-label="${n === 'st5' ? 5 : 4} de 5 estrelas" class="st"`);
const img = (n: string, cls = '', alt = '') => `<img class="${cls}" src="${url(n)}" alt="${alt}" draggable="false" decoding="async">`;

/** título com entrada palavra a palavra; {trecho} = verde */
const words = (s: string, cls = 'h2') => {
  let i = 0, on = false;
  const out = s.split(' ').map((w0) => {
    if (w0.startsWith('{')) on = true;
    const [a, b = ''] = w0.replace('{', '').split('}');
    const o = `<span class="w" style="--k:${i++}">${on ? `<i>${a}</i>` : a}${b}</span>`;
    if (w0.includes('}')) on = false;
    return o;
  }).join(' ');
  return `<h3 class="${cls}" data-an="words">${out}</h3>`;
};
const cta = (t: string, cls = '') => `<span class="cta ${cls}" data-an="up">${mark()}<span>${t}</span></span>`;
const LINKS: [string, string][] = [['comunidade', 'Comunidade'], ['diferenciais', 'Diferenciais'], ['quem', 'Quem é a Nexus']];
const links = LINKS.map(([id, l]) => `<button type="button" data-to="${id}">${l}</button>`).join('');

/* ---------- topo ---------- */
const home = `<button type="button" class="lg" data-to="topo" aria-label="Nexus, início">${mark()}</button>`;
const headD = `<header class="hd"><div class="bar">${home}<nav>${links}</nav></div></header>`;
const headM = `<header class="mh"><div class="bar">${home}<button type="button" class="bg" data-burger aria-expanded="false" aria-label="Menu"><b></b><b></b></button></div><div class="mm" data-mm inert>${links}</div></header>`;

const hero = `<section class="hero" data-sec="topo"><div class="hb">${img('hero')}</div><div class="hx">
${words('Conecte-se com os {maiores nomes} do cripto no Brasil.', 'h1')}
<p class="p" data-an="up" style="--k:3">A Nexus é sua porta de entrada para uma comunidade honesta e poderosa que vai te ensinar, guiar e inspirar no universo das criptomoedas.</p>
${cta('Quero fazer parte da Nexus')}
<p class="inf" data-an="up" style="--k:4"><span>Sem promessas falsas</span><span>Aulas com especialistas</span></p></div></section>`;

/* ---------- ideia do produto ---------- */
const IDEIA: [string, string][] = [['Acesso com os maiores especialistas do país', 'Acesso com especialistas'], ['Conteúdo educativo para todos os níveis', 'Conteúdo para todos os níveis'], ['Ambiente seguro, ético e honesto', 'Ambiente seguro, ético e honesto'], ['Uma comunidade feita para crescer junto', 'Comunidade feita para crescer juntos']];
const arcs = `<svg class="arcs" viewBox="${vb('arcs')}" fill="none" aria-hidden="true">${(paths('arcs')[0] ?? '').split(/(?=M)/).map((d) => `<path data-draw pathLength="1" d="${d}"/>`).join('')}</svg>`;
const ideia = (m: boolean) => `<section class="ideia"><span class="seal" data-an="pop">${mark()}</span>${arcs}
${words('A ponte entre você e {os maiores nomes}')}
<p class="p" data-an="up">A Nexus nasceu para unir os maiores investidores de criptomoedas do Brasil em um só lugar. Aqui, você tem acesso direto a quem realmente entende do mercado${m ? '.' : ' — com dicas, análises, conteúdos e comunidades que ajudam você a sair do zero e dar seus primeiros passos rumo à liberdade financeira.'}</p>
<ul class="grid">${IDEIA.map(([d, s], i) => `<li data-an="up" style="--k:${i % 2}"><span class="ph">${img(`p${i + 1}`)}</span><span class="cap">${img(`ic${i + 1}`)}<span>${m ? s : d}</span></span></li>`).join('')}</ul></section>`;

/* ---------- depoimentos (fotos e nomes do Figma) ---------- */
const DEP: ['st4' | 'st5', string, string][] = [
  ['st5', 'Marina Ribeiro', 'Finalmente um lugar sério no meio do caos que virou o mundo cripto.'],
  ['st5', 'Isabella Trantino', 'Eu sempre tive medo de cair em golpe no mundo cripto. A Nexus foi um divisor de águas — segura, clara e cheia de gente real.'],
  ['st4', 'Luan Pereira', 'Não é só conteúdo, é uma vibe. Me sinto parte de algo maior. Os influenciadores aqui realmente respondem e se importam.'],
  ['st5', 'Melina dos Santos', 'Finalmente um lugar sério no meio do caos que virou o mundo cripto.'],
  ['st4', 'Felipe Augusto', 'A Nexus me deu direção, eu só via vídeos soltos antes e aqui eu encontrei um caminho claro com os melhores nomes do mercado.'],
  ['st5', 'João Vitor', 'Conheci os especialistas por aqui. Hoje, já estou investindo com segurança. Nexus mudou tudo.'],
];
const av = (n: string) => img(n, 'av');
const dep = (m: boolean) => `<section class="dep" data-sec="comunidade">${img('fb', 'dbg')}<h3 class="sr-only">Depoimentos</h3><ul>${(m ? [0, 4, 5, 2, 1, 3] : [0, 1, 2, 3, 4, 5]).map((x, i) => `<li data-an="${m ? 'up' : i % 2 ? 'right' : 'left'}"><div class="who">${av(`d${x + 1}`)}<b>${DEP[x][1]}</b>${stars(DEP[x][0])}</div><p>${DEP[x][2]}</p></li>`).join('')}</ul>
<div class="al" data-an="pop"><span class="avs">${[1, 2, 3, 4, 5].map((n) => av(`u${n}`)).join('')}</span><span>+8 mil alunos</span></div></section>`;

/* ---------- cards: artes originais do Figma (fotos e textos já aplicados) ---------- */
const CARDS = [
  img('c1', 'ca', '+300h de conteúdo: do zero ao avançado'),
  img('c2', 'ca', 'Lives semanais com João Canhada e Edilson Osório'),
  img('c3', 'ca', 'Análises de mercado: práticas, rápidas e objetivas'),
  img('c4', 'ca', 'Comunidade no Discord: mais do que conteúdo, aqui é comunidade'),
];
const AR = '<svg viewBox="0 0 12 22" fill="none" aria-hidden="true"><path d="m1.5 1.5 9 9.5-9 9.5" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/* repetidos para a fila nunca acabar: o carrossel gira em ciclo */
const cards = `<section class="cards">${words('Conteúdo direto da fonte, {sem enrolação}')}
<p class="p" data-an="up">Lives, e-books, vídeos, análises e até mentorias com os maiores nomes do Brasil no setor de criptoativos.</p>
<div class="car" data-car data-an="up" role="group" aria-label="Tipos de conteúdo"><div class="cv"><ul class="ct">${[...CARDS, ...CARDS].map((c, i) => `<li${i > 3 ? ' aria-hidden="true"' : ''}>${c}</li>`).join('')}</ul></div>
<button type="button" class="cb prev" data-car-step="-1" aria-label="Card anterior">${AR}</button><button type="button" class="cb next" data-car-step="1" aria-label="Próximo card">${AR}</button></div>
${cta('Quero garantir minha vaga', 'big')}</section>`;

const FT = '<span>Mais do que conteúdo, <i>aqui é comunidade.</i></span><b></b>';
const fita = `<div class="fita"><div class="ftt"><div>${FT.repeat(6)}</div><div aria-hidden="true">${FT.repeat(6)}</div></div></div>`;

/* ---------- comparativo ---------- */
const ROWS = [['Curadoria de conteúdo', 'Sim', 'Não'], ['Interação com experts', 'Semanalmente', 'Limitada'], ['Aprendizado estruturado', 'Por profissionais', 'Fragmentado'], ['Segurança e ética', 'Prioridade', 'Sem controle'], ['Comunidade ativa', 'Crescente', 'Dispersa']];
const col = (i: number) => `<div class="bd">${ROWS.map((r) => `<span>${r[i]}</span>`).join('')}</div>`;
const comp = `<section class="comp" data-sec="diferenciais"><div class="scr" tabindex="0" role="group" aria-label="Comparativo entre a Nexus e as redes sociais"><div class="tb"><div class="c0" data-an="left">${col(0)}</div><div class="c1" data-an="up"><b>Nexus</b>${col(1)}</div><div class="c2" data-an="right"><b>Redes sociais</b>${col(2)}</div></div></div></section>`;

/* celular: um bloco por critério, Nexus e Redes sociais lado a lado */
const CK = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const XX = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6.5 6.5l11 11m0-11-11 11" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>';
const compM = `<section class="comp" data-sec="diferenciais"><h3 class="sr-only">Comparativo entre a Nexus e as redes sociais</h3><ul class="cps">${ROWS.map(([c, n, r]) => `<li data-an="up"><b>${c}</b><div class="cp on"><em>Nexus</em><span>${CK}${n}</span></div><div class="cp"><em>Redes sociais</em><span>${XX}${r}</span></div></li>`).join('')}</ul></section>`;

/* ---------- quem somos ---------- */
const VAL: [string, string][] = [['Missão', 'Educar e conectar pessoas ao universo das criptomoedas.'], ['Visão', 'Tornar-se o maior hub cripto educacional do Brasil.'], ['Valores', 'Transparência, ética, inclusão, comunidade e impacto social.']];
const quem = `<section class="quem" data-sec="quem">${words('Afinal, {quem somos nós}?')}
<p class="p" data-an="up">Nexus é o elo entre você e o próximo passo da sua liberdade financeira.</p>
<div class="ab" data-an="up"><em>01</em><p>A Nexus é uma iniciativa independente criada para reunir os nomes mais influentes e confiáveis do universo cripto no Brasil. Nascemos para descomplicar, ensinar e empoderar. Acreditamos no conhecimento acessível, ético e transformador.</p></div>
<ul class="vals">${VAL.map(([t, d], i) => `<li class="v${i + 1}" data-an="up" style="--k:${i}">${img(`q${i + 1}`)}<em>0${i + 2}</em><b>${t}</b><p>${d}</p></li>`).join('')}</ul></section>`;

/* ---------- FAQ ---------- */
const FAQ: [string, string][] = [
  ['Preciso pagar para acessar os conteúdos da Nexus?', 'Não. A maior parte dos conteúdos da Nexus é gratuita. Eventualmente, cursos premium poderão ser oferecidos, mas o acesso à comunidade e curadoria sempre será livre.'],
  ['A Nexus é uma corretora?', 'Não. Somos uma comunidade educacional. Não vendemos moedas, não operamos como exchange. Reunimos conteúdo confiável de quem realmente entende.'],
  ['Não entendo nada de cripto. Posso participar?', 'Claro! Nosso conteúdo é pensado para todos os níveis: do iniciante ao avançado.'],
  ['Onde posso acompanhar os influenciadores da Nexus?', 'Cada perfil possui links para redes sociais, canais do YouTube, podcasts e lives dentro da própria plataforma.'],
];
const DOWN = '<svg viewBox="0 0 22 24" fill="none" aria-hidden="true"><path d="M11 1.5v21M1.5 13l9.5 9.5 9.5-9.5" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const faq = (k: string) => `<section class="faq"><h3 class="fh" data-an="pop">FAQ</h3>${FAQ.map(([q, a], i) => `<div class="fi${i ? '' : ' open'}" data-an="up"><button type="button" data-faq aria-expanded="${!i}" aria-controls="nx-${k}-${i}"><b>${i + 1}</b><span>${q}${DOWN}</span></button><div class="fa" id="nx-${k}-${i}"${i ? ' inert' : ''}><p>${a}</p></div></div>`).join('')}</section>`;

const TOP = '<button type="button" class="top" data-to="topo">Voltar ao topo</button>';
const foot = (m: boolean) => `<div class="end">${m ? cta('Quero garantir minha vaga', 'big') : ''}${TOP}</div><footer class="ft"><span>NEXUS CRIPTO</span><span>TODOS OS DIREITOS RESERVADOS © 2025</span></footer>`;

const build = (m: boolean) => `${m ? headM : headD}<div class="pg" data-page="home">${hero}${ideia(m)}${dep(m)}${cards}${fita}${m ? compM : comp}${quem}${faq(m ? 'm' : 'd')}${foot(m)}</div>`;
export const desktop = build(false);
export const mobile = build(true);
