import { initTheme, initMenu, initAccordion, initCopy, initClock, initLangScroll, initBack } from './ui';
import { initSmoothScroll, initMotion, finishLangSwap } from './motion';
import { initCursors } from './cursors';
import { initLightbox } from './lightbox';
import { initFlowmap } from './flowmap';
import { initSwipe } from './swipe';
import { initTabs } from './tabs';
import { initSentences } from './sentences';
import { initClicks } from './clicks';
import { SITE } from '../site';

initClicks();
initTheme();
initMenu();
initAccordion();
initCopy(SITE.email);
initClock();
initBack();
initLangScroll();
initTabs();
initSentences();
initSmoothScroll();
initMotion();
finishLangSwap();
initCursors();
initLightbox();
initFlowmap();
initSwipe();

// protótipo: código e imagens só quando a seção chega perto da tela
const proto = document.querySelector<HTMLElement>('[data-proto]');
if (proto) new IntersectionObserver((es, io) => {
  if (!es.some((e) => e.isIntersecting)) return;
  io.disconnect();
  import('./proto').then((m) => m.initProto(proto));
}).observe(proto.querySelector('[data-proto-glass]')!);

// site navegável: código só quando o case tem um
const site = document.querySelector<HTMLElement>('[data-site]');
if (site) import('./site-preview').then((m) => m.initSite(site));

// protótipo de sistema (Foldfy): código só quando o case tem um
const fproto = document.querySelector<HTMLElement>('[data-fproto]');
if (fproto) import('./foldfy-proto').then((m) => m.initFoldfyProto(fproto));
