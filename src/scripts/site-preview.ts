/**
 * Site navegável do case ([data-site]).
 * - desktop: montado quando a seção chega perto da tela; mobile: só ao abrir a tela cheia
 * - entradas ([data-an]) quando a peça aparece; desenhos ([data-draw], [data-scrub]) acompanham o scroll
 * - com "menos movimento", tudo aparece pronto
 */
import { $, $$, RM, clamp, token } from './env';
import { lockScroll } from './motion';

/** suavidade da roda (a mesma do Lenis da página) e px por "linha" em mouses que medem em linhas */
const LERP = 0.1, LINE = 100 / 6;
const VISIBLE = 0.12;

type Site = { go: (id: string) => void; refresh: () => void };

function mount(view: HTMLElement, tpl: HTMLTemplateElement, live: HTMLElement): Site {
  view.append(tpl.content.cloneNode(true));
  const pages = $$('.pg', view), head = $('.hd, .mh', view)!, menu = $('[data-mm]', view), burger = $('[data-burger]', view);
  let cur = pages[0], io: IntersectionObserver | null = null, busy = false, last = 0, raf = 0;
  let scrubs: { el: HTMLElement; kind: string; a: number; b: number }[] = [];

  const openMenu = (on: boolean) => {
    if (!menu || !burger) return;
    menu.classList.toggle('open', on);
    if (on) head.classList.remove('off');
    menu.toggleAttribute('inert', !on);
    burger.setAttribute('aria-expanded', String(on));
  };

  /** trecho do scroll em que cada desenho avança; o fim nunca passa do fim da página */
  const measure = () => {
    const vh = view.clientHeight, base = view.getBoundingClientRect().top - view.scrollTop, max = Math.max(1, view.scrollHeight - vh);
    scrubs = $$('[data-draw], [data-scrub]', cur).map((el) => {
      const ref = el.closest<HTMLElement>('svg') ?? el;
      const r = ref.getBoundingClientRect(), top = r.top - base, kind = el.dataset.draw !== undefined ? el.dataset.draw || 'draw' : el.dataset.scrub!;
      const long = kind === 'road' || kind === 'line';
      const a = Math.max(0, top - vh * (long ? 0.6 : 0.85));
      const b = kind === 'grow' ? top - vh * 0.45
        : kind === 'lock' ? top : long ? top + r.height - vh * 0.6 : top + r.height * 0.5 - vh * 0.55;
      return { el, kind, a, b: Math.max(a + 1, Math.min(b, max)) };
    });
  };
  const paint = () => {
    raf = 0;
    const s = view.scrollTop;
    for (const x of scrubs) x.el.style.setProperty('--p', RM ? '1' : clamp((s - x.a) / (x.b - x.a)).toFixed(4));
    if (!menu?.classList.contains('open')) head.classList.toggle('off', !RM && s > last && s > view.clientHeight * 0.5);
    head.classList.toggle('solid', s > view.clientHeight * 0.5);
    last = s;
  };
  const refresh = () => { measure(); paint(); };

  const show = (id: string) => {
    cur = pages.find((p) => p.dataset.page === id) ?? pages[0];
    io?.disconnect();
    pages.forEach((p) => p.classList.toggle('on', p === cur));
    $$('[data-go]', head).concat(menu ? $$('[data-go]', menu) : []).forEach((b) => (b.dataset.go === id ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
    view.scrollTop = 0; last = 0;
    head.classList.remove('off');
    const els = $$('[data-an], .nft', cur);
    if (RM) els.forEach((e) => e.classList.add('in'));
    else {
      els.forEach((e) => e.classList.remove('in'));
      // dois quadros: o estado escondido precisa existir antes da entrada
      requestAnimationFrame(() => requestAnimationFrame(() => {
        io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io!.unobserve(e.target); } }), { root: view, threshold: VISIBLE, rootMargin: '0px 100% 0px 100%' });
        els.forEach((e) => io!.observe(e));
      }));
    }
    refresh();
  };

  const go = (id: string) => {
    openMenu(false);
    if (busy) return;
    if (cur.dataset.page === id && view.classList.contains('ready')) { view.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); return; }
    busy = true;
    view.classList.add('swap');
    setTimeout(() => {
      show(id);
      live.textContent = { home: 'Home', dapps: 'dApps', nfts: 'NFTs' }[id] ?? id;
      view.classList.remove('swap');
      busy = false;
    }, RM ? 0 : token('--dur-micro') * 1000);
  };

  view.addEventListener('click', (e) => {
    const t = e.target as Element, b = t.closest<HTMLElement>('[data-go]');
    if (b) { b.blur(); view.focus({ preventScroll: true }); go(b.dataset.go!); return; }
    /* página única: o menu leva até a seção */
    const to = t.closest<HTMLElement>('[data-to]');
    if (to) {
      openMenu(false);
      view.focus({ preventScroll: true });
      const sec = $(`[data-sec="${to.dataset.to}"]`, view);
      if (sec) view.scrollTo({ top: sec.getBoundingClientRect().top - view.getBoundingClientRect().top + view.scrollTop, behavior: RM ? 'auto' : 'smooth' });
      return;
    }
    const q = t.closest<HTMLElement>('[data-faq]');
    if (q) {
      const on = q.parentElement!.classList.toggle('open');
      q.setAttribute('aria-expanded', String(on));
      q.nextElementSibling!.toggleAttribute('inert', !on);
      return;
    }
    if (t.closest('[data-burger]')) openMenu(!menu!.classList.contains('open'));
  });
  view.addEventListener('scroll', () => { raf ||= requestAnimationFrame(paint); }, { passive: true });
  new ResizeObserver(refresh).observe(view);
  $$('[data-car]', view).forEach(carousel);
  show('home');
  view.classList.add('ready');
  document.fonts?.ready.then(refresh);
  return { go, refresh };
}

/** carrossel em ciclo: anda um card por vez (setas ou arrastar) e devolve o que saiu para o fim da fila */
function carousel(root: HTMLElement) {
  const track = $('.ct', root)!, cv = $('.cv', root)!;
  let moving = false;
  const step = (d: number) => {
    if (moving) return;
    const w = (track.children[1] as HTMLElement).offsetLeft - (track.children[0] as HTMLElement).offsetLeft;
    const base = new DOMMatrix(getComputedStyle(track).transform).m41;
    const at = (x: number) => { track.style.transform = `translateX(${x}px)`; };
    const end = () => {
      if (d > 0) track.append(track.firstElementChild!);
      track.classList.remove('go');
      track.style.transform = '';
      [...track.children].forEach((c, i) => i > 3 ? c.setAttribute('aria-hidden', 'true') : c.removeAttribute('aria-hidden'));
      moving = false;
    };
    moving = true;
    if (d < 0) { track.prepend(track.lastElementChild!); at(base - w); void track.offsetWidth; }
    if (RM) { end(); return; }
    track.classList.add('go');
    at(d > 0 ? base - w : base);
    setTimeout(end, token('--dur-fill') * 1000);
  };
  $$('[data-car-step]', root).forEach((b) => b.addEventListener('click', () => step(Number(b.dataset.carStep))));
  let x0 = 0, down = false;
  cv.addEventListener('pointerdown', (e) => { x0 = e.clientX; down = true; });
  cv.addEventListener('pointercancel', () => { down = false; });
  addEventListener('pointerup', (e) => { if (down && Math.abs(e.clientX - x0) > 30) step(e.clientX < x0 ? 1 : -1); down = false; });
}

/**
 * Cursor sobre o site = a roda move o site; no topo e no fim, volta a mover a página.
 * Decide pela posição do cursor, não pelo alvo do evento: o navegador prende uma sequência de
 * rolagem ao elemento em que ela começou, e o Lenis cancela a roda na página inteira.
 */
function wheelInside(frame: HTMLElement, view: HTMLElement) {
  let target = 0, at = 0, raf = 0;
  const step = () => {
    raf = 0;
    if (Math.abs(view.scrollTop - at) > 2) return; // trocou de página ou rolou por teclado: solta
    at = Math.abs(target - at) < 0.5 ? target : at + (target - at) * LERP;
    view.scrollTop = at;
    if (at !== target) raf = requestAnimationFrame(step);
  };
  addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    if (!document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-site-frame]')) return;
    const max = view.scrollHeight - view.clientHeight;
    if (max < 1 || frame.offsetParent === null) return;
    if (!raf) target = at = view.scrollTop;
    const d = e.deltaY * (e.deltaMode === 1 ? LINE : e.deltaMode === 2 ? view.clientHeight : 1);
    const next = Math.min(max, Math.max(0, target + d));
    if (next === target) return; // topo ou fim: a página segue
    if (e.cancelable) e.preventDefault();
    e.stopImmediatePropagation(); // o Lenis da página não recebe esta roda
    target = next;
    if (RM) { view.scrollTop = target; return; }
    raf ||= requestAnimationFrame(step);
  }, { passive: false, capture: true });
}

export function initSite(root: HTMLElement) {
  const live = $('[data-site-live]', root)!;
  const tpl = (n: string) => $<HTMLTemplateElement>(`[data-site-tpl="${n}"]`, root)!;

  /* desktop */
  const dv = $('[data-site-view="desktop"]', root)!, wide = matchMedia('(min-width: 960px)');
  let desk: Site | null = null;
  const near = new IntersectionObserver((es) => {
    if (desk || !wide.matches || !es.some((e) => e.isIntersecting)) return;
    near.disconnect();
    desk = mount(dv, tpl('desktop'), live);
  }, { rootMargin: '30% 0px' });
  near.observe($('[data-site-frame]', root)!);
  wheelInside($('[data-site-frame]', root)!, dv);
  const hint = $('[data-site-hint]', root)!;
  /* aparece sempre que o site está no topo (inclusive ao trocar de página) e some ao rolar */
  const syncHint = () => hint.classList.toggle('off', dv.scrollTop > 2);
  dv.addEventListener('scroll', syncHint, { passive: true });

  /* mobile em tela cheia */
  const dlg = $<HTMLDialogElement>('[data-site-dlg]', root)!, mv = $('[data-site-view="mobile"]', root)!, opener = $('[data-site-open]', root)!;
  let mob: Site | null = null;
  opener.addEventListener('click', () => {
    lockScroll(true);
    dlg.showModal();
    if (mob) mob.refresh(); else mob = mount(mv, tpl('mobile'), live);
    mv.focus({ preventScroll: true });
  });
  $('[data-site-close]', dlg)!.addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => { lockScroll(false); opener.focus({ preventScroll: true }); });
  wide.addEventListener('change', () => { if (wide.matches && dlg.open) dlg.close(); });
}
