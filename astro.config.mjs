// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://hugobatalhoti.com.br',
  integrations: [
    mdx(),
    // /instagram e /privacidade têm noindex: ficam fora do sitemap
    sitemap({ filter: (page) => !/\/(instagram|privacidade)\/?$/.test(page) }),
  ],
  i18n: {
    defaultLocale: 'pt',
    locales: ['pt', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  build: { format: 'directory', inlineStylesheets: 'auto' },
  // gera também a versão -webkit- do desfoque (Safari/iPhone antes do 18); no código, escrever só backdrop-filter
  vite: { build: { cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16', 'ios16'] } },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
});
