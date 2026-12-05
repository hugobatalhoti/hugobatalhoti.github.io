/**
 * Protótipo navegável ([data-proto]). As telas são imagens com áreas clicáveis (mapa em proto-vault.ts).
 * - só começa, e só baixa imagens, quando a seção chega perto da tela; depois baixa as telas vizinhas
 * - telas altas rolam dentro do aparelho; no fim da rolagem a página segue
 * - Voltar e fechar usam a animação inversa
 * - o nome digitado vive só na memória da página: nada é enviado nem gravado
 */
import { $, $$, RM } from './env';
import { SCREENS, START, DEFAULT_NAME, DEFAULT_HANDLE, type Go, type Hot, type Screen } from './proto-vault';

const files = import.meta.glob<string>('../content/cases/vault/proto/*.webp', { eager: true, query: '?url&no-inline', import: 'default' });
const url = (n: string) => files[`../content/cases/vault/proto/${n}.webp`];

const W = 390, H = 844, BAR = 99;
/** toque mínimo (px da tela do app) */
const TAP = 36;
const SWIPE = 40, COPIED_MS = 1200, READY_MS = 900;
const EASE = 'cubic-bezier(.42, 0, .58, 1)';
/** altura dos botões da faixa que rola para o lado */
const STRIP_Y = 239;

type Entry = { id: string; tr: string; scroll: number };
type Over = { el: HTMLElement; id: string; tr: string };

const el = (cls: string, tag = 'div') => { const n = document.createElement(tag); n.className = cls; return n; };
const place = (n: HTMLElement, [x, y, w, h]: readonly number[], pw = W, ph = H) => {
  n.style.left = `${(x / pw) * 100}%`; n.style.top = `${(y / ph) * 100}%`;
  n.style.width = `${(w / pw) * 100}%`; n.style.height = `${(h / ph) * 100}%`;
};
const grow = ([x, y, w, h]: Hot['r']): Hot['r'] => {
  const nw = Math.max(w, TAP), nh = Math.max(h, TAP);
  return [Math.max(0, x - (nw - w) / 2), y - (nh - h) / 2, nw, nh];
};

export function initProto(root: HTMLElement) {
  const glass = $('[data-proto-glass]', root)!, live = $('[data-proto-live]', root)!;
  const txt = root.dataset as Record<string, string>;
  let stack: Entry[] = [], overs: Over[] = [], cur: HTMLElement | null = null;
  let busy = false, timers: number[] = [], run = 0, name = '';

  const after = (ms: number, f: () => void) => { timers.push(window.setTimeout(f, ms)); };
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  const handle = () => (name ? name.toLowerCase().replace(/\s+/g, '') : DEFAULT_HANDLE);
  const full = () => name || DEFAULT_NAME;

  /* ---------- desenho ---------- */
  const image = (n: string) => {
    const i = document.createElement('img');
    i.src = url(n); i.alt = ''; i.draggable = false; i.decoding = 'async';
    return i;
  };
  const ready = async (n: HTMLElement) => {
    const all = Promise.all($$<HTMLImageElement>('img', n).map((i) => i.decode().catch(() => {})));
    await Promise.race([all, new Promise((r) => setTimeout(r, READY_MS))]);
  };

  const hotspot = (o: Hot, box: HTMLElement, pw: number, ph: number, dx = 0, dy = 0) => {
    const b = el('ph-hot', 'button') as HTMLButtonElement;
    b.type = 'button';
    b.setAttribute('aria-label', o.n);
    const toggle = 'act' in o && o.act === 'toggle';
    const r = toggle ? o.r : grow(o.r);
    place(b, [r[0] - dx, r[1] - dy, r[2], r[3]], pw, ph);
    if (toggle) {
      b.classList.add('ph-tog');
      b.setAttribute('role', 'switch');
      b.setAttribute('aria-checked', String(!!o.on));
      b.addEventListener('click', () => b.setAttribute('aria-checked', String(b.getAttribute('aria-checked') !== 'true')));
    } else b.addEventListener('click', () => act(o, b));
    box.append(b);
  };

  /** imagem + áreas + textos de uma tela ou painel */
  const fill = (box: HTMLElement, s: Screen, sh: number, skip: (o: Hot) => boolean) => {
    const sw = s.w ?? W;
    if (s.img) box.append(image(s.img));
    if (s.name) {
      const t = el(`ph-tx ph-${s.name.k}`);
      place(t, s.name.r, sw, sh);
      const inner = el('', 'span');
      inner.textContent = s.name.k === 'person' ? full() : handle();
      t.append(inner);
      box.append(t);
    }
    s.text?.forEach((x) => {
      const t = el('ph-tx');
      place(t, x.r, sw, sh);
      t.style.setProperty('--fs', String(x.size));
      t.style.justifyContent = x.align === 'right' ? 'flex-end' : x.align;
      t.style.textAlign = x.align;
      t.textContent = x.t;
      box.append(t);
    });
    if (s.avatar && name) {
      const a = el('ph-avatar');
      place(a, [150, 126, 90, 90], sw, sh);
      a.textContent = name.split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase();
      box.append(a);
    }
    s.hot?.filter((o) => !skip(o)).forEach((o) => hotspot(o, box, sw, sh));
  };

  const build = (id: string) => {
    const s = SCREENS[id], n = el('ph-screen');
    n.dataset.id = id;
    if (s.splash) {
      n.classList.add('ph-splash');
      n.append(image('logo'));
      return n;
    }
    const sh = s.h ?? H, tall = sh > H;
    const inBar = (o: Hot) => !!s.bar && o.r[1] >= sh - BAR;
    const inStrip = (o: Hot) => s.strip !== undefined && o.r[1] === STRIP_Y;
    const body = el('ph-body'), page = el('ph-page'), sheet = el('ph-canvas');
    page.style.aspectRatio = `${W} / ${s.bar && tall ? sh - BAR : sh}`;
    sheet.style.aspectRatio = `${W} / ${sh}`;
    fill(sheet, s, sh, (o) => inBar(o) || inStrip(o));
    page.append(sheet);
    body.append(page);
    n.append(body);
    if (tall) {
      n.classList.add('ph-tall');
      body.setAttribute('data-lenis-prevent', '');
      if (s.bar) body.classList.add('ph-above');
      const top = el('ph-status');
      top.append(image(s.img!));
      n.append(top);
      if (s.bar) {
        const b = el('ph-bar');
        b.append(image(s.img!));
        n.append(b);
      } else n.append(el('ph-home'));
    }
    const layer = el('ph-layer');
    s.hot?.filter(inBar).forEach((o) => hotspot(o, layer, W, H, 0, sh - H));
    if (layer.childElementCount) n.append(layer);

    if (s.strip !== undefined) {
      const strip = el('ph-strip'), row = el('ph-row');
      place(strip, [0, 236, W, 84], W, sh);
      row.style.setProperty('--x0', String(s.strip));
      row.append(image('faixa'));
      const qr = el('ph-tx ph-qr');
      place(qr, [352, 44, 78, 18], 430, 82.5);
      qr.textContent = 'QRCode';
      row.append(qr);
      s.hot!.filter(inStrip).forEach((o) => hotspot(o, row, 430, 82.5, s.strip, 237));
      strip.append(row);
      sheet.append(strip);
      dragX(strip);
    }
    if (s.login) {
      const f = document.createElement('input');
      f.className = 'ph-input';
      f.type = 'text'; f.maxLength = 18; f.autocomplete = 'off'; f.spellcheck = false;
      f.placeholder = txt.namePh; f.value = name;
      f.setAttribute('aria-label', txt.namePh);
      f.setAttribute('data-1p-ignore', ''); f.setAttribute('data-lpignore', 'true');
      f.addEventListener('input', () => { name = f.value.trim().replace(/\s+/g, ' '); });
      f.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); f.blur(); nav('home', 'push 0.5'); } });
      place(f, [23, 573, 343, 48]);
      const note = el('ph-tx ph-note');
      note.textContent = txt.note;
      place(note, [23, 776, 343, 20]);
      sheet.append(f, note);
    }
    return n;
  };

  /* ---------- faixa que rola para o lado, com o mouse ---------- */
  const dragX = (n: HTMLElement) => {
    let x0 = 0, l0 = 0, on = false, moved = false;
    n.addEventListener('pointerdown', (e) => { moved = false; if (e.pointerType === 'mouse') { on = true; x0 = e.clientX; l0 = n.scrollLeft; } });
    n.addEventListener('pointermove', (e) => {
      if (!on || !(e.buttons & 1)) { on = false; return; }
      if (Math.abs(e.clientX - x0) > 6) moved = true;
      if (moved) n.scrollLeft = l0 - (e.clientX - x0);
    });
    n.addEventListener('click', (e) => { on = false; if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  };

  /* ---------- transições ---------- */
  const anim = (n: HTMLElement, from: Keyframe, to: Keyframe, sec: number) =>
    n.animate([from, to], { duration: RM ? 0 : sec * 1000, easing: EASE, fill: 'both' }).finished.catch(() => {});
  const X = (p: number) => ({ transform: `translateX(${p}%)` });
  const Y = (p: number) => ({ transform: `translateY(${p}%)` });

  const swapTo = async (next: HTMLElement, tr: string, rev: boolean, scroll = 0) => {
    const prev = cur, me = run;
    const [kind, d] = tr.split(' '), sec = Number(d) || 0.3;
    busy = true;
    const inside = glass.contains(document.activeElement);
    await ready(next);
    if (me !== run) return;
    if (prev) prev.inert = true;
    const under = rev && (kind === 'up' || kind === 'fade');
    if (under) glass.prepend(next); else glass.append(next);
    const b = $('.ph-body', next);
    if (b && scroll) b.scrollTop = scroll;
    cur = next;
    if (prev) {
      const top = under ? prev : next;
      if (kind === 'fade') await anim(top, { opacity: rev ? 1 : 0 }, { opacity: rev ? 0 : 1 }, sec);
      else if (kind === 'up') await anim(top, Y(rev ? 0 : 100), Y(rev ? 100 : 0), sec);
      else {
        const s = (kind === 'push' ? 1 : -1) * (rev ? -1 : 1);
        await Promise.all([anim(next, X(100 * s), X(0), sec), anim(prev, X(0), X(-100 * s), sec)]);
      }
    }
    if (me !== run) return;
    prev?.remove();
    next.getAnimations().forEach((a) => a.cancel());
    busy = false;
    const id = next.dataset.id!;
    live.textContent = SCREENS[id].t;
    if (inside) glass.focus({ preventScroll: true });
    const auto = SCREENS[id].auto;
    if (auto) after(auto.after * 1000, () => act(auto));
    preload(SCREENS[id]);
  };

  const keepScroll = () => { const b = cur && $('.ph-body', cur), top = stack[stack.length - 1]; if (b && top) top.scroll = b.scrollTop; };
  const nav = (id: string, tr: string) => {
    if (busy) return;
    clear();
    keepScroll();
    const gone = overs;
    overs = [];
    gone.forEach((o) => dismiss(o, true));
    // chegar ao Início zera o caminho, para o Voltar não andar em círculos
    stack = id === 'home' ? [{ id, tr, scroll: 0 }] : [...stack, { id, tr, scroll: 0 }];
    swapTo(build(id), tr, false);
  };
  const back = () => {
    if (busy) return;
    if (overs.length) { closeOver(); return; }
    if (stack.length < 2) return;
    clear();
    const { tr } = stack.pop()!, to = stack[stack.length - 1];
    swapTo(build(to.id), tr, true, to.scroll);
  };

  /* ---------- painéis ---------- */
  const dismiss = async (o: Over, quick = false) => {
    const [kind, d] = o.tr.split(' '), sec = quick ? 0.2 : Number(d);
    o.el.inert = true;
    const box = $('.ph-panel', o.el)!, dim = $('.ph-dim', o.el);
    await Promise.all([
      kind === 'up' && !quick ? anim(box, Y(0), Y(100), sec) : anim(box, { opacity: 1 }, { opacity: 0 }, sec),
      dim && anim(dim, { opacity: 1 }, { opacity: 0 }, sec),
    ]);
    o.el.remove();
  };
  const closeOver = () => {
    const o = overs.pop();
    if (!o) return;
    clear();
    dismiss(o);
    glass.focus({ preventScroll: true });
  };
  const openOver = async (id: string, tr: string, x = 0, y = 0) => {
    if (busy) return;
    // um aviso por vez (ex.: tocar em Copiar de novo)
    if (overs.some((o) => o.id === id)) return;
    const s = SCREENS[id], me = run, ow = s.w ?? W, oh = s.h ?? H;
    busy = true;
    const wrap = el('ph-over');
    wrap.dataset.id = id;
    if (s.dim) { const d = el('ph-dim'); d.style.setProperty('--dim', String(s.dim)); wrap.append(d); }
    const box = el(`ph-panel ph-${s.at}`);
    if (s.at === 'sheet') place(box, [0, H - oh, W, oh]);
    else if (s.at === 'center') place(box, [(W - ow) / 2, (H - oh) / 2, ow, oh]);
    else {
      const b = cur && $('.ph-body', cur), k = glass.clientWidth / W;
      place(box, [x, y - (b && !overs.length ? b.scrollTop / k : 0), ow, oh]);
    }
    fill(box, s, oh, () => false);
    wrap.append(box);
    await ready(wrap);
    if (me !== run) return;
    // o aviso de sucesso entra no lugar do painel de confirmação
    if (s.at === 'center') { overs.forEach((o) => dismiss(o, true)); overs = []; }
    if (id === 'o-copy') wrap.classList.add('ph-pass');
    glass.append(wrap);
    overs.push({ el: wrap, id, tr });
    const [kind, d] = tr.split(' '), sec = Number(d), dim = $('.ph-dim', wrap);
    await Promise.all([
      kind === 'up' ? anim(box, Y(100), Y(0), sec) : anim(box, { opacity: 0 }, { opacity: 1 }, sec),
      dim && anim(dim, { opacity: 0 }, { opacity: 1 }, sec),
    ]);
    if (me !== run) return;
    busy = false;
    live.textContent = s.t;
    const auto = s.auto;
    if (auto) after(auto.after * 1000, () => {
      if (!overs.some((o) => o.el === wrap)) return;
      if ('act' in auto) { overs = overs.filter((o) => o.el !== wrap); dismiss({ el: wrap, id, tr }); } else act(auto);
    });
    preload(s);
  };

  /* ---------- ações ---------- */
  function act(g: Go, b?: HTMLElement) {
    if ('go' in g) nav(g.go, g.tr);
    else if ('ov' in g) openOver(g.ov, g.tr, g.x, g.y);
    else if (g.act === 'back') back();
    else if (g.act === 'close') closeOver();
    else if (g.act === 'copied' && b) { b.classList.add('ph-copied'); setTimeout(() => b.classList.remove('ph-copied'), COPIED_MS); }
    else if (g.act === 'pass' && b) b.classList.add('ph-typed');
  }
  function preload(s: Screen) {
    const ids = new Set([...(s.hot ?? []), s.auto, s.left].flatMap((g) => (!g ? [] : 'go' in g ? [g.go] : 'ov' in g ? [g.ov] : [])));
    ids.forEach((id) => { const i = SCREENS[id]?.img; if (i) new Image().src = url(i); });
  }

  /* ---------- arrastar e tocar fora de um painel ---------- */
  let sx = 0, sy = 0, swiped = false;
  glass.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; swiped = false; });
  glass.addEventListener('pointerup', (e) => {
    const s = stack.length ? SCREENS[stack[stack.length - 1].id] : null;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!s || overs.length || !(s.left || s.right) || Math.abs(dx) < SWIPE || Math.abs(dx) < Math.abs(dy)) return;
    swiped = true;
    const g = dx < 0 ? s.left : s.right;
    if (g) act(g);
  });
  glass.addEventListener('click', (e) => {
    const t = e.target as Element;
    if (swiped) { swiped = false; e.stopPropagation(); e.preventDefault(); return; }
    if (t.closest('.ph-hot, input')) return;
    const top = overs[overs.length - 1];
    if (top && !busy && top.id !== 'o-copy' && !t.closest('.ph-panel')) closeOver();
  }, true);
  glass.addEventListener('keydown', (e) => { if (e.key === 'Escape' && overs.length) { e.stopPropagation(); closeOver(); } });

  const start = () => {
    run++;
    clear();
    busy = false; name = '';
    glass.replaceChildren();
    cur = null; overs = [];
    stack = [{ id: START, tr: 'fade 0.3', scroll: 0 }];
    swapTo(build(START), 'fade 0.3', false);
  };
  $('[data-proto-reset]', root)!.addEventListener('click', start);
  start();
}
