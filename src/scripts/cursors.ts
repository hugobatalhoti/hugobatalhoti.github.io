/**
 * Cursores (só com mouse, sem movimento reduzido). O cursor do sistema continua nativo.
 * - selo "Ver case" na cor do projeto, em cima dos cards
 * - "Você" no canvas da hero
 */
import gsap from 'gsap';
import { $, RM, FINE, token } from './env';

export function initCursors() {
  if (!FINE || RM) return;
  const vc = $('[data-view-cursor]'), you = $('[data-you-cursor]');
  if (!vc || !you) return;
  const d = token('--dur-micro');
  const vcX = gsap.quickTo(vc, 'x', { duration: d, ease: 'power3' });
  const vcY = gsap.quickTo(vc, 'y', { duration: d, ease: 'power3' });
  const youX = gsap.quickSetter(you, 'x', 'px');
  const youY = gsap.quickSetter(you, 'y', 'px');
  let vcOn = false;

  addEventListener('pointermove', (e) => {
    vcX(e.clientX + 16); vcY(e.clientY + 16);
    youX(e.clientX + 14); youY(e.clientY + 18);
  }, { passive: true });

  document.addEventListener('pointerover', (e) => {
    const t = e.target as Element;
    // na lista de projetos o "Ver case" é o título do card, então o selo não segue o mouse ali
    const card = t.closest<HTMLElement>('[data-case-link]:not(.row)');
    if (card && !vcOn) {
      vc.style.setProperty('--cc', card.dataset.color ?? '');
      vc.style.setProperty('--ct', card.dataset.ctext ?? '');
      gsap.set(vc, { x: (e as PointerEvent).clientX + 16, y: (e as PointerEvent).clientY + 16 });
    }
    vcOn = !!card;
    vc.classList.toggle('on', vcOn);
    you.classList.toggle('on', !!t.closest('[data-you-zone]') && !t.closest('a, button'));
  });
  document.documentElement.addEventListener('pointerleave', () => { vc.classList.remove('on'); you.classList.remove('on'); vcOn = false; });

  initWorkPreview();
  initFollowCards();
  initHeroParallax();
}

/* ---------- lista de projetos: o card da capa segue o cursor com um leve atraso ----------
   Cada linha posiciona o card no cursor já ao entrar (sem passar pela posição padrão)
   e só então marca data-pos, que libera o card no CSS. */
function initWorkPreview() {
  const rows = [...document.querySelectorAll<HTMLElement>('[data-wlist] .row')];
  if (!rows.length) return;
  let row: HTMLElement | null = null, prev: HTMLElement | null = null;
  let mx = 0, my = 0, cx = 0, cy = 0, raf = 0;
  const local = (r: HTMLElement) => { const b = r.getBoundingClientRect(); return [mx - b.left, my - b.top]; };
  const paint = () => {
    if (!prev) return;
    prev.style.setProperty('--mx', `${cx.toFixed(1)}px`);
    prev.style.setProperty('--my', `${cy.toFixed(1)}px`);
  };
  const tick = () => {
    raf = 0;
    if (!row) return;
    const [tx, ty] = local(row);
    cx += (tx - cx) * 0.14; cy += (ty - cy) * 0.14;
    paint();
    if (Math.abs(tx - cx) > 0.3 || Math.abs(ty - cy) > 0.3) raf = requestAnimationFrame(tick);
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };

  rows.forEach((r) => {
    r.addEventListener('pointerenter', (e) => {
      mx = e.clientX; my = e.clientY;
      row = r; prev = r.querySelector<HTMLElement>('.prev');
      [cx, cy] = local(r);
      paint();
      r.dataset.pos = '';
    });
    r.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; wake(); }, { passive: true });
    r.addEventListener('pointerleave', () => { if (row === r) row = null; });
  });
  // a página rola por baixo do mouse parado: o card acompanha
  addEventListener('scroll', () => { if (row) wake(); }, { passive: true });
}

/* ---------- cards que seguem o cursor (hero · sobre/serviços · contato) ----------
   Zona [data-follow] com um [data-follow-card] dentro. Com data-follow-hide-links,
   o card some sobre links (ex.: "Ver projetos" no hero, para não cobrir o clique). */
function initFollowCards() {
  document.querySelectorAll<HTMLElement>('[data-follow]').forEach((zone) => {
    const card = zone.querySelector<HTMLElement>('[data-follow-card]');
    if (!card) return;
    const hideOnLinks = zone.hasAttribute('data-follow-hide-links');
    let mx = 0, my = 0, cx = 0, cy = 0, raf = 0, on = false;
    const target = () => { const b = zone.getBoundingClientRect(); return [mx - b.left, my - b.top]; };
    const paint = () => { card.style.setProperty('--hx', `${cx.toFixed(1)}px`); card.style.setProperty('--hy', `${cy.toFixed(1)}px`); };
    const tick = () => {
      raf = 0;
      const [tx, ty] = target();
      cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
      paint();
      if (on && (Math.abs(tx - cx) > 0.3 || Math.abs(ty - cy) > 0.3)) raf = requestAnimationFrame(tick);
    };
    zone.addEventListener('pointerenter', (e) => {
      mx = e.clientX; my = e.clientY; [cx, cy] = target(); paint();
      on = true; zone.dataset.on = '';
    });
    zone.addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      if (hideOnLinks) {
        if ((e.target as Element).closest('a')) delete zone.dataset.on; else zone.dataset.on = '';
      }
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
    zone.addEventListener('pointerleave', () => { on = false; delete zone.dataset.on; });
    addEventListener('scroll', () => { if (on && !raf) raf = requestAnimationFrame(tick); }, { passive: true });
  });
}

/* ---------- hero: a foto se move ao contrário do mouse, bem de leve ---------- */
function initHeroParallax() {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  const photo = hero?.querySelector<HTMLElement>('.photo');
  if (!hero || !photo) return;
  hero.addEventListener('pointermove', (e) => {
    const b = hero.getBoundingClientRect();
    photo.style.setProperty('--px', (((e.clientX - b.left) / b.width) * 2 - 1).toFixed(3));
    photo.style.setProperty('--py', (((e.clientY - b.top) / b.height) * 2 - 1).toFixed(3));
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { photo.style.setProperty('--px', '0'); photo.style.setProperty('--py', '0'); });
}
