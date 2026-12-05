/**
 * Movimento ligado ao scroll: GSAP + ScrollTrigger + Lenis.
 * - entradas com hierarquia (rótulo → título → texto → ações)
 * - cards empilhados (escala + escurecimento + cor da marca no fundo)
 * - trilhos horizontais travados
 * - leitura palavra por palavra
 * - lettering do rodapé
 * - página longa rolando dentro da janela
 * - header que some ao descer e volta ao subir
 * Com prefers-reduced-motion, tudo aparece pronto e nada é animado.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { $, $$, clamp, RM, FINE, token } from './env';
import { isMenuOpen, setMenu } from './ui';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

let lenis: Lenis | null = null;

/* ---------- scroll suave (só com mouse; no toque fica o nativo) ---------- */
export function initSmoothScroll() {
  if (FINE && !RM) {
    lenis = new Lenis({ autoRaf: false, lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis?.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // âncoras da mesma página (#work, #contact, #top)
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href*="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    const url = new URL(a.href);
    if (url.pathname !== location.pathname || !url.hash) return;
    const id = decodeURIComponent(url.hash.slice(1));
    const el = id === 'top' ? document.body : document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    setMenu(false);
    scrollTo(el, id === 'top' ? 0 : el);
  });
}

/** Trava o scroll da página (ex.: tela ampliada aberta) e solta de novo. */
export function lockScroll(on: boolean) {
  document.documentElement.classList.toggle('lb-lock', on);
  if (lenis) on ? lenis.stop() : lenis.start();
}

function scrollTo(focusEl: HTMLElement, target: HTMLElement | number) {
  const done = () => {
    if (focusEl === document.body) return;
    if (!focusEl.hasAttribute('tabindex')) focusEl.setAttribute('tabindex', '-1');
    focusEl.focus({ preventScroll: true });
  };
  if (lenis) lenis.scrollTo(target, { duration: token('--dur-slow'), onComplete: done });
  else {
    const y = typeof target === 'number' ? target : target.getBoundingClientRect().top + scrollY;
    window.scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' });
    done();
  }
}

/* ---------- entradas ---------- */
function initReveals() {
  // ordem dentro de cada grupo define o atraso (--k × --stagger)
  $$('[data-seq]').forEach((g) => $$('[data-rv], [data-split]', g).forEach((el, i) => el.style.setProperty('--k', String(i))));
  const els = $$('[data-rv], [data-split], [data-stack] .proj');
  if (RM) { els.forEach((el) => el.classList.add('in')); return; }
  els.forEach((el) =>
    ScrollTrigger.create({ trigger: el, start: 'top 96%', once: true, onEnter: () => el.classList.add('in') }),
  );
}

/* ---------- cards empilhados ---------- */
function initStack() {
  const work = $('[data-work]');
  const projs = $$('[data-stack] .proj');
  if (!work || !projs.length || RM) return;
  const SCALE = token('--stack-scale'), DIM = token('--stack-dim');
  const update = () => {
    const vh = innerHeight;
    let active: string | null = null;
    projs.forEach((pr, i) => {
      const card = pr.firstElementChild as HTMLElement;
      const nx = projs[i + 1], r = pr.getBoundingClientRect();
      let q = 0;
      if (nx) q = clamp((vh - nx.getBoundingClientRect().top) / (vh - r.top || 1));
      card.style.setProperty('--sc', (1 - q * SCALE).toFixed(4));
      card.style.setProperty('--dim', (q * DIM).toFixed(3));
      if (r.top < vh * 0.6 && q < 0.6) active = pr.dataset.color ?? null;
    });
    work.style.setProperty('--gc', active ?? 'transparent');
  };
  ScrollTrigger.create({
    trigger: work, start: 'top bottom', end: 'bottom top',
    onUpdate: update, onRefresh: update,
    onToggle: (self) => { if (!self.isActive) work.style.setProperty('--gc', 'transparent'); },
  });
}

/* ---------- trilhos horizontais ---------- */
const rails = new Map<HTMLElement, ScrollTrigger>();

/** Leva o trilho até o card que contém "el" (ex.: última etapa vista na tela ampliada). */
export function syncRail(el: HTMLElement) {
  const sec = el.closest<HTMLElement>('[data-rail]'), card = el.closest<HTMLElement>('li');
  if (!sec || !card) return;
  const st = rails.get(sec);
  if (!st) { card.scrollIntoView({ block: 'nearest', inline: 'center' }); return; }
  const cards = [...card.parentElement!.children];
  const y = st.start + (cards.indexOf(card) / Math.max(1, cards.length - 1)) * (st.end - st.start);
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo({ top: y, behavior: 'instant' });
  ScrollTrigger.update();
}

function initRails() {
  $$('[data-rail]').forEach((sec) => {
    if (RM) { sec.classList.add('static'); return; }
    const pin = $('[data-rail-pin]', sec)!, track = $('[data-rail-track]', sec)!;
    const bar = $('[data-rail-bar]', sec), count = $('[data-rail-count]', sec);
    const cards = [...track.children] as HTMLElement[];
    const dist = () => Math.max(0, track.scrollWidth - pin.clientWidth);
    const paint = (p: number) => {
      if (bar) bar.style.transform = `scaleX(${p.toFixed(4)})`;
      const pw = pin.clientWidth;
      cards.forEach((c) => {
        const left = c.getBoundingClientRect().left;
        c.classList.toggle('off', left > pw * 0.92);
      });
      if (count) count.textContent = `${Math.round(p * (cards.length - 1)) + 1} / ${cards.length}`;
    };
    const run = () => { const tw = gsap.to(track, {
      x: () => -dist(),
      ease: 'none',
      scrollTrigger: {
        trigger: sec, pin, start: 'center center', end: () => `+=${dist()}`,
        scrub: true, invalidateOnRefresh: true,
        onUpdate: (self) => paint(self.progress),
        onRefresh: (self) => paint(self.progress),
      },
    }); rails.set(sec, tw.scrollTrigger!); };
    // poucos cards (Rail.astro): no desktop é uma grade parada; a trava só existe nas telas menores
    if ('railFit' in sec.dataset) {
      gsap.matchMedia().add('(max-width: 959.98px)', () => {
        run();
        return () => { rails.delete(sec); cards.forEach((c) => c.classList.remove('off')); };
      });
    } else run();
  });
}

/* ---------- leitura palavra por palavra ---------- */
function initWords() {
  $$('[data-words]').forEach((el) => {
    const words = $$('.wd', el);
    if (RM) { words.forEach((w) => w.classList.add('on')); return; }
    let lit = -1;
    ScrollTrigger.create({
      trigger: el, start: 'top 80%', end: 'bottom 55%',
      onUpdate: (self) => {
        const n = Math.round(self.progress * words.length);
        if (n === lit) return;
        words.forEach((w, i) => w.classList.toggle('on', i < n));
        lit = n;
      },
    });
  });
}

/* ---------- lettering do rodapé ---------- */
function initFootWord() {
  const svg = $('[data-foot-word]');
  if (!svg || RM) return;
  // celular: a barra do navegador muda a altura da tela e o fim da página nunca "chega";
  // lá o nome sobe uma vez, quando a faixa aparece, sem depender da posição do scroll
  if (matchMedia('(max-width: 959.98px), (pointer: coarse)').matches) {
    new IntersectionObserver((es, io) => {
      if (!es.some((e) => e.isIntersecting)) return;
      io.disconnect();
      gsap.fromTo(svg, { y: 0, yPercent: 100, opacity: 0 }, { y: 0, yPercent: 0, opacity: 1, duration: token('--dur-slow'), ease: 'power3.out' });
    }).observe(svg.parentElement!);
    return;
  }
  gsap.fromTo(svg, { y: 0, yPercent: 100, opacity: 0 }, {
    y: 0,
    yPercent: 0, opacity: 1, ease: 'none',
    scrollTrigger: { trigger: svg.parentElement, start: 'top bottom', endTrigger: document.documentElement, end: 'bottom bottom', scrub: true },
  });
}

/* ---------- página longa dentro da janela do navegador ---------- */
function initLongPage() {
  const lp = $('[data-longpage]');
  const img = lp && $('img', lp);
  if (!lp || !img || RM) return;
  const travel = () => Math.max(0, img.offsetHeight - lp.clientHeight + img.offsetTop);
  gsap.to(img, {
    y: () => -travel(), ease: 'none',
    scrollTrigger: { trigger: lp.parentElement, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
  });
}

/* ---------- header some ao descer, volta ao subir ---------- */
function initHeader() {
  const hdr = $('[data-hdr]');
  if (!hdr) return;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      if (isMenuOpen()) return;
      const y = self.scroll(), limit = innerHeight * 0.6;
      if (self.direction === 1 && y > limit) hdr.classList.add('hide');
      else if (self.direction === -1 || y < limit) hdr.classList.remove('hide');
    },
  });
  hdr.addEventListener('focusin', () => hdr.classList.remove('hide'));
}

export function initMotion() {
  initReveals();
  initStack();
  initRails();
  initWords();
  initFootWord();
  initLongPage();
  initHeader();
  // imagens e fontes mudam alturas: recalcula os gatilhos
  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

/* ---------- fim da troca de idioma ----------
   Os pins do GSAP podem mudar a altura da página: reajusta para o mesmo trecho
   e devolve as transições das entradas para o resto da página. */
export function finishLangSwap() {
  const d = document.documentElement;
  if (!d.classList.contains('lang-still')) return;
  const a = (window as unknown as { __hbLang?: { idx: number; off: number } }).__hbLang;
  if (a && a.idx >= 0) {
    ScrollTrigger.refresh();
    const el = $$('main section')[a.idx];
    if (el) {
      const y = Math.max(0, el.getBoundingClientRect().top + scrollY - a.off);
      if (Math.abs(y - scrollY) > 1) {
        if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
        else window.scrollTo(0, y);
      }
    }
  }
  requestAnimationFrame(() => requestAnimationFrame(() => d.classList.remove('lang-still')));
}
