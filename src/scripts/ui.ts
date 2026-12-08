/** Interações sem scroll: tema, menu, acordeão, copiar, toast, relógio, idioma, voltar. */
import { $, $$, store, RM } from './env';

const root = document.documentElement;

/* ---------- tema: círculo a partir do botão (View Transitions) ----------
   O tema inicial (escolha salva ou prefers-color-scheme) é aplicado no <head> do Base.astro.
   aria-pressed = tema claro ligado. */
export function initTheme() {
  const btns = $$('[data-theme-toggle]');
  const sync = () => btns.forEach((b) => {
    const light = root.dataset.mode === 'light';
    b.setAttribute('aria-pressed', String(light));
    b.dataset.clique = light ? 'tema_escuro' : 'tema_claro'; // o tema que o clique vai escolher
  });
  sync();
  btns.forEach((btn) =>
    btn.addEventListener('click', () => {
      const next = root.dataset.mode === 'light' ? 'dark' : 'light';
      const r = btn.getBoundingClientRect();
      root.style.setProperty('--cx', `${r.left + r.width / 2}px`);
      root.style.setProperty('--cy', `${r.top + r.height / 2}px`);
      const apply = () => { root.dataset.mode = next; store.set('hb-mode', next); sync(); };
      if (!document.startViewTransition || RM) { apply(); return; }
      root.classList.add('vt-theme');
      document.startViewTransition(apply).finished.finally(() => root.classList.remove('vt-theme'));
    }),
  );
}

/* ---------- menu mobile ---------- */
let menuOpen = false;
export const isMenuOpen = () => menuOpen;
export function setMenu(on: boolean) {
  const nav = $('[data-mnav]'), btn = $('[data-menu-btn]');
  if (!nav || !btn) return;
  menuOpen = on;
  nav.classList.toggle('open', on);
  nav.toggleAttribute('inert', !on);
  btn.setAttribute('aria-expanded', String(on));
  btn.setAttribute('aria-label', (on ? btn.dataset.closeLabel : btn.dataset.openLabel) ?? '');
  if (on) $('[data-hdr]')?.classList.remove('hide');
}
export function initMenu() {
  const btn = $('[data-menu-btn]');
  btn?.addEventListener('click', () => setMenu(!menuOpen));
  $$('[data-mnav] a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) { setMenu(false); btn?.focus(); } });
  matchMedia('(min-width: 960px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });
}

/* ---------- acordeão de serviços (um aberto por vez) ---------- */
export function initAccordion() {
  $$('[data-accordion]').forEach((list) => {
    const btns = $$<HTMLButtonElement>('button[aria-expanded]', list);
    btns.forEach((b) =>
      b.addEventListener('click', () => {
        const open = b.getAttribute('aria-expanded') !== 'true';
        btns.forEach((o) => o.setAttribute('aria-expanded', String(o === b && open)));
      }),
    );
  });
}

/* ---------- copiar e-mail / cor + toast ---------- */
const CHECK = '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
let toastT: number | undefined;
function toast(msg: string) {
  const el = $('[data-toast]');
  if (!el) return;
  el.innerHTML = CHECK;
  const span = document.createElement('span');
  span.textContent = msg;
  el.append(span);
  el.classList.add('show');
  clearTimeout(toastT);
  toastT = window.setTimeout(() => el.classList.remove('show'), 2600);
}
async function copy(text: string, ok: string) {
  const el = $('[data-toast]');
  try { await navigator.clipboard.writeText(text); toast(ok); }
  catch { toast((el?.dataset.nocopy ?? '') + text); }
}
export function initCopy(email: string) {
  document.addEventListener('click', (e) => {
    const target = e.target as Element;
    const t = $('[data-toast]')?.dataset ?? {};
    if (target.closest('[data-copy-email]')) copy(email, `${t.copied}: ${email}`);
    const hx = target.closest<HTMLElement>('[data-hex]');
    if (hx?.dataset.hex) copy(hx.dataset.hex, `${t.hexcopied}${hx.dataset.hex}`);
  });
}

/* ---------- relógio do rodapé ---------- */
/* data-clock: só hora (rodapé)
   data-clock="short": "1 de dez., 06:00 PM" (card "Disponível para trabalho")
   data-clock="full": "2 de dez. de 2026" + <span>"06:00:48 AM"</span> (card do contato)
   Sempre no horário de Brasília (data-tz), no idioma da página, hora em 12h com AM/PM. */
export function initClock() {
  const els = $$('[data-clock]');
  if (!els.length) return;
  const lang = document.documentElement.lang || 'pt-BR';
  const make = (el: HTMLElement) => {
    const tz = el.dataset.tz;
    const kind = el.dataset.clock;
    if (kind === 'full') {
      const date = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', year: 'numeric', timeZone: tz });
      const time = new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true, timeZone: tz });
      const d = el.querySelector<HTMLElement>('[data-clock-d]');
      const t = el.querySelector<HTMLElement>('[data-clock-t]');
      return (now: Date) => {
        if (d && t) { d.textContent = date.format(now); t.textContent = time.format(now); }
        else el.textContent = `${date.format(now)} ${time.format(now)}`;
      };
    }
    if (kind === 'short') {
      const date = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', timeZone: tz });
      const time = new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: tz });
      return (now: Date) => { el.textContent = `${date.format(now)}, ${time.format(now)}`; };
    }
    const time = new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit', timeZone: tz });
    return (now: Date) => { el.textContent = time.format(now); };
  };
  const ticks = els.map(make);
  const tick = () => { const now = new Date(); ticks.forEach((f) => f(now)); };
  tick();
  setInterval(tick, els.some((el) => el.dataset.clock === 'full') ? 1000 : 15000);
}

/* ---------- idioma: mantém a posição da página ao trocar ----------
   Guarda a seção que está no topo da tela e quanto dela já passou. A página nova
   restaura isso antes da primeira pintura (script no fim do Base.astro), então a
   transição só troca os textos, sem voltar ao topo nem refazer as entradas. */
export function initLangScroll() {
  $$('.tog a[data-lang]').forEach((a) =>
    a.addEventListener('click', () => {
      if (a.hasAttribute('aria-current')) return;
      const max = document.documentElement.scrollHeight - innerHeight;
      let idx = -1, off = 0;
      for (const [i, el] of $$('main section').entries()) {
        const top = el.getBoundingClientRect().top;
        if (top > innerHeight * 0.3) break;
        idx = i; off = top;
      }
      store.set('hb-lang', JSON.stringify({ idx, off, ratio: max > 0 ? scrollY / max : 0 }), sessionStorage);
    }),
  );
}

/* ---------- "Todos os projetos": volta no histórico quando veio da home ---------- */
export function initBack() {
  $$('[data-back]').forEach((a) =>
    a.addEventListener('click', (e) => {
      try {
        const ref = document.referrer && new URL(document.referrer);
        const home = new URL((a as HTMLAnchorElement).href);
        if (ref && ref.origin === location.origin && ref.pathname === home.pathname && history.length > 1) {
          e.preventDefault();
          history.back();
        }
      } catch { /* segue o link */ }
    }),
  );
}
