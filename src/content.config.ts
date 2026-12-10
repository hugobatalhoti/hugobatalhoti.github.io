/**
 * Coleções de conteúdo.
 *
 * Cada case mora numa pasta própria em src/content/cases/<slug>/:
 *   case.yaml  → o que não muda com o idioma (ano, cor, imagens, paleta, ordem, rascunho)
 *   pt.mdx     → textos em português (frontmatter); o corpo MDX fica livre para blocos extras
 *   en.mdx     → textos em inglês
 *   img/       → imagens do case (otimizadas no build: AVIF/WebP + srcset)
 *
 * Para adicionar um projeto: duplique uma pasta, troque imagens e textos. O schema
 * abaixo avisa no build se faltar algum campo.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const hex = z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'cor em hex, ex.: #BBFF00');
const localized = z.object({ pt: z.string(), en: z.string() });

const cases = defineCollection({
  loader: glob({
    pattern: '*/case.yaml',
    base: './src/content/cases',
    generateId: ({ entry }) => entry.split('/')[0],
  }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      order: z.number(),
      year: z.string(),
      draft: z.boolean().default(true),
      /** cor da marca (glow, ícones, selo "Ver case") e a cor do texto sobre ela */
      color: hex,
      onColor: hex,
      /** desenho dos mini wireframes do fluxo */
      kind: z.enum(['phone', 'desk']),
      /** ícone Lucide da plataforma (lucide.dev) */
      platformIcon: z.string(),
      card: z.object({
        desktop: image(),
        mobile: image(),
        position: z.string().default('50% 50%'),
        positionMobile: z.string().default('50% 50%'),
        alt: localized,
      }),
      gallery: z.array(
        z.object({
          src: image(),
          /** versão da tela no tema claro: a página mostra a do tema do site (src fica com o escuro) */
          srcLight: image().optional(),
          /** segundo estado da tela (ex.: hover num botão): no bloco, alterna com a imagem principal em repetição */
          hover: image().optional(),
          hoverLight: image().optional(),
          /** tamanho no bento: lg (4×2), md (2×2), sm (2×1), wide (6×2). "wide: true" antigo vira wide */
          size: z.enum(['lg', 'md', 'sm', 'wide']).optional(),
          wide: z.boolean().default(false),
          /** recorte da imagem no bloco (object-position), ex.: "0% 0%" para mostrar o canto da tela */
          position: z.string().optional(),
          alt: localized,
          /**
           * Telas do produto: com "kind", a imagem aparece inteira (sem corte), o tamanho do bloco
           * sai do formato dela (horizontal → lg, mais quadrada → md) e o clique abre a tela ampliada
           * com o título e a descrição. Sem "kind", é foto: preenche o bloco como antes.
           */
          kind: z.enum(['tela', 'modal']).optional(),
          /** grupo da tela (id de screenGroups): as telas aparecem agrupadas, como no Behance */
          group: z.string().optional(),
          /** cor de fundo do próprio modal: preenche o bloco quando o formato dele não bate com o da imagem */
          bg: hex.optional(),
          /** ícone Lucide mostrado junto do título */
          icon: z.string().optional(),
          title: localized.optional(),
          text: localized.optional(),
        }),
      ),
      /** grupos das telas de app, na ordem em que aparecem */
      screenGroups: z.array(z.object({ id: z.string(), title: localized, text: localized, icon: z.string().optional(), /** telas de celular dentro de um site: em colunas estreitas */ mobile: z.boolean().optional(), /** rolagem lateral livre no lugar da grade */ scroll: z.boolean().optional() })).default([]),
      /** grupos separados por chips clicáveis, um de cada vez (sites, com telas largas) */
      screenTabs: z.boolean().default(false),
      /** ordem da página: contexto e problema, nessa ordem, antes dos pontos de melhoria */
      contextFirst: z.boolean().default(false),
      /** telas reais do fluxo principal, na mesma ordem dos passos; sem elas, aparecem os rascunhos */
      flowShots: z.array(image()).optional(),
      /** mostra o protótipo navegável (telas em proto-vault.ts) */
      prototype: z.boolean().default(false),
      /** protótipo de sistema para computador (telas em components/case/foldfy/proto.ts) */
      deskPrototype: z.boolean().default(false),
      /** projeto no ar: botão no topo do case, ao lado da descrição */
      live: z.object({ url: z.string().url(), label: z.object({ pt: z.string(), en: z.string() }) }).optional(),
      /** site inteiro navegável no lugar da seção Telas (SitePreview.astro) */
      sitePreview: z.boolean().default(false),
      /** print da página inteira, rolado dentro de uma janela de navegador */
      longpage: image().optional(),
      /** bloco de marca: logo (svg/png) sobre a cor logoBg */
      logo: image().optional(),
      logoBg: hex.optional(),
      /** a imagem do logo já traz o próprio fundo: preenche o bloco inteiro */
      logoFill: z.boolean().default(false),
      /** sem cores, o case não tem a seção de marca */
      colors: z.array(z.object({ hex, name: z.string() })).default([]),
      /** displayFile/bodyFile: caminho em public/ para mostrar a amostra na fonte real (ex.: /fonts/cases/X.ttf) */
      typography: z
        .object({
          display: z.string().optional(),
          body: z.string().optional(),
          displayFile: z.string().optional(),
          bodyFile: z.string().optional(),
          /** amostra em desenho (svg em public/), para fontes que não vão no site */
          displayMark: z.string().optional(),
          bodyMark: z.string().optional(),
        })
        .default({}),
      /** um ícone Lucide por item de "O que melhorei", na mesma ordem dos textos */
      improvedIcons: z.array(z.string()),
      /** cards das melhorias com respiro lateral menor no desktop, para os textos caberem em 2 linhas (colunas sempre iguais) */
      improvedTight: z.boolean().optional(),
    }),
});

const item = z.object({ title: z.string(), text: z.string() });

const caseCopy = defineCollection({
  loader: glob({
    pattern: '*/{pt,en}.mdx',
    base: './src/content/cases',
    generateId: ({ entry }) => entry.replace(/\.mdx$/, ''),
  }),
  schema: z.object({
    desc: z.string(),
    platform: z.string(),
    platformShort: z.string(),
    duration: z.string(),
    role: z.string(),
    problem: z.string(),
    context: z.string(),
    /** selo no topo do case, ex.: "Projeto fictício, de estudo" */
    badge: z.string().optional(),
    /** título da seção de melhorias, quando o case usa outro */
    improvedTitle: z.string().optional(),
    /** aviso abaixo do site navegável */
    siteNote: z.string().optional(),
    improved: z.array(item),
    /** sem passos, a seção "Fluxo principal" não aparece */
    flow: z.array(item).default([]),
    /** mapa do app em texto: uma linha por passo, 2 espaços por nível (UserFlow.astro) */
    userFlow: z.string().optional(),
  }),
});

/** Artigos do blog (só PT): src/content/blog/<slug>.mdx. Cada artigo nasce de um vídeo do Instagram. */
const blog = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/blog' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    /** capa (16:10 a 2:1): aparece no topo do artigo, nos cards da lista e na home */
    cover: image(),
    coverAlt: z.string(),
    /** a primeira tag é a categoria mostrada na pílula; as outras ligam artigos relacionados */
    tags: z.array(z.string()).min(1),
    /** meta description e resumo na lista: uma ou duas frases */
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    /** desempate quando a data é a mesma: maior primeiro (ordem dos vídeos) */
    order: z.number().default(0),
    draft: z.boolean().default(false),
    /** vídeo de origem (Instagram) */
    video: z.string().url().optional(),
    /** minutos de leitura, contado no texto pronto */
    minutes: z.number(),
  }),
});

export const collections = { cases, caseCopy, blog };
