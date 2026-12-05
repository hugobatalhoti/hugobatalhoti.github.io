/**
 * Tela ampliada dos cases (componente Lightbox.astro).
 * - qualquer [data-lb="grupo"] abre a janela; o <template> dentro dele traz imagem e texto
 * - ao abrir, a imagem sai do card e cresce até o lugar; ao fechar, encolhe de volta para o card
 * - clique na imagem aproxima no ponto clicado; outro clique afasta. Com zoom, arrastar move
 * - sem zoom, arrastar para o lado troca de tela (como as setas e o teclado ← →), com transição
 * - zoom também pela roda do mouse, pinça (dois dedos) e teclas + − 0
 * - fecha no X, no Esc ou clicando fora da imagem
 */
import { $, $$, RM, token } from './env';
import { lockScroll, syncRail } from './motion';

const MIN = 1, MAX = 4, CLICK_ZOOM = 2.5, KEY_STEP = 1.6, WHEEL = 0.0015;
/** arrasto mínimo (px) para contar como movimento e não como clique */
const TAP = 6;
/** espera máxima (ms) para a cópia da imagem ficar pronta antes de animar */
const READY_MS = 150;
/** troca de slide: espera máxima (ms) pela próxima imagem antes de animar */
const SLIDE_MS = 900;
/** troca de tela: arrasto maior que isso (fração da largura, até SWIPE_MAX px) ou um gesto rápido */
const SWIPE = 0.15, SWIPE_MAX = 120, FLICK_PX = 40, FLICK_MS = 250;

const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const motion = () => ({ duration: token('--dur-hover') * 1000, easing: css('--ease-out') });
const visible = (r: DOMRect) => r.width > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
/** telas com versão clara e escura (.th-l / .th-d): a imagem do tema atual do site */
const pickImg = (root: ParentNode | undefined | null) => {
  if (!root) return null;
  const want = document.documentElement.dataset.mode === 'light' ? '.th-l' : '.th-d';
  return [...root.querySelectorAll<HTMLImageElement>('img')].find((i) => !i.closest('.th-d, .th-l') || i.closest(want)) ?? null;
};

export function initLightbox() {
  const dlg = $<HTMLDialogElement>('[data-lb-dialog]');
  if (!dlg) return;
  const col = $('[data-lb-col]', dlg)!, stage = $('[data-lb-stage]', dlg)!;
  const mid = $('[data-lb-mid]', dlg)!, info = $('[data-lb-info]', dlg)!, count = $('[data-lb-count]', dlg)!;
  const steps = $$<HTMLButtonElement>('[data-lb-step]', dlg);
  const fades = $$('[data-lb-fade]', dlg);

  let items: HTMLElement[] = [], idx = 0, opener: HTMLElement | null = null;
  let slide: HTMLElement | null = null, img: HTMLImageElement | null = null;
  let s = 1, tx = 0, ty = 0, shown = 100, closing = false;
  let ar = 0; // proporção (largura ÷ altura) da tela atual, lida da imagem do card (já carregada)
  let hidden: HTMLElement | null = null; // imagem do card escondida enquanto a ampliada está aberta

  /* ---------- coluna da largura da imagem ---------- */
  const fit = () => {
    if (!ar) return;
    // tela de celular: a coluna ganha largura mínima, para o texto não espremer embaixo
    col.classList.toggle('is-tall', ar < .7);
    mid.classList.toggle('is-single', items.length < 2);
    const avail = dlg.clientWidth - parseFloat(getComputedStyle(dlg).paddingLeft) * 2;
    // duas passadas: a largura muda a quebra do texto embaixo, que muda a altura da imagem
    for (let k = 0; k < 2; k++) col.style.setProperty('--lb-w', `${Math.min(avail, stage.clientHeight * ar + mid.clientWidth - stage.clientWidth)}px`);
  };

  /* ---------- zoom e posição ---------- */
  const apply = () => {
    if (!img) return;
    const r = stage.getBoundingClientRect();
    const mx = Math.max(0, (img.offsetWidth * s - r.width) / 2), my = Math.max(0, (img.offsetHeight * s - r.height) / 2);
    tx = Math.min(mx, Math.max(-mx, tx));
    ty = Math.min(my, Math.max(-my, ty));
    img.style.transform = s === 1 ? '' : `translate(${tx}px, ${ty}px) scale(${s})`;
    stage.classList.toggle('is-zoomed', s > 1);
    // com zoom, pede ao navegador a versão maior da imagem (só aumenta, nunca volta a baixar)
    const want = Math.ceil(s) * 100;
    if (want > shown && slide) {
      shown = want;
      slide.querySelectorAll<HTMLImageElement | HTMLSourceElement>('source, img').forEach((el) => { el.sizes = `${want}vw`; });
    }
  };
  const zoomAt = (next: number, px?: number, py?: number) => {
    const r = stage.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const p = { x: (px ?? cx) - cx, y: (py ?? cy) - cy };
    next = Math.min(MAX, Math.max(MIN, next));
    const qx = (p.x - tx) / s, qy = (p.y - ty) / s;
    s = next;
    tx = s === 1 ? 0 : p.x - qx * s;
    ty = s === 1 ? 0 : p.y - qy * s;
    apply();
  };
  const reset = () => { s = 1; tx = 0; ty = 0; apply(); };

  /* ---------- imagem que viaja entre card e tela ---------- */
  /** anima uma cópia da imagem do retângulo "from" até "to"; devolve a cópia (ainda na tela) */
  const ready = (g: HTMLImageElement) => Promise.race([g.decode().catch(() => {}), new Promise((r) => setTimeout(r, READY_MS))]);
  const fly = async (src: string, from: DOMRect, to: DOMRect) => {
    const g = new Image();
    g.className = 'lb-ghost';
    g.src = src;
    g.alt = '';
    Object.assign(g.style, { left: `${to.left}px`, top: `${to.top}px`, width: `${to.width}px`, height: `${to.height}px` });
    g.style.transform = `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`;
    dlg.append(g);
    await ready(g);
    const k = from.width / to.width;
    const anim = g.animate(
      [{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${k})` }, { transform: 'none' }],
      { ...motion(), fill: 'both' },
    );
    return { g, anim };
  };
  const fadeChrome = (show: boolean) =>
    Promise.all(fades.map((el) => el.animate([{ opacity: show ? 0 : 1 }, { opacity: show ? 1 : 0 }], { ...motion(), fill: 'both' }).finished)).catch(() => {});

  /** deixa as telas vizinhas carregadas, para a troca não mostrar um vazio */
  const warm = new Map<Element, HTMLElement>();
  const preload = (i: number) => {
    const tpl = items[i]?.querySelector('template');
    if (!tpl || warm.has(tpl)) return;
    const pic = (pickImg(tpl.content)?.closest('picture')?.cloneNode(true) ?? null) as HTMLElement | null;
    const im = pic?.querySelector('img');
    if (!pic || !im) return;
    im.loading = 'eager';
    warm.set(tpl, pic);
  };

  /* ---------- troca de tela ---------- */
  /** dir: 0 = sem transição (abrir), 1 = próxima (entra pela direita), -1 = anterior */
  const go = (i: number, dir: 0 | 1 | -1 = 0) => {
    if (!items.length) return;
    // não dá a volta: para no primeiro e no último
    const n = Math.min(items.length - 1, Math.max(0, i));
    if (dir && n === idx) return;
    const tpl = items[n].querySelector('template');
    if (!tpl) return;
    idx = n;
    const th = pickImg(items[n]);
    // da imagem já carregada; se ainda não carregou (fora da tela), do tamanho declarado nela
    const w = th ? th.naturalWidth || +(th.getAttribute('width') ?? 0) : 0;
    const h = th ? th.naturalHeight || +(th.getAttribute('height') ?? 0) : 0;
    ar = w && h ? w / h : 0;

    stage.querySelectorAll<HTMLElement>('.lb-slide').forEach((el) => { if (el !== slide) el.remove(); });
    const old = slide;
    if (img) img.style.transform = '';

    const frag = tpl.content.cloneNode(true) as DocumentFragment;
    const meta = frag.querySelector<HTMLElement>('.lb-meta');
    slide = document.createElement('div');
    slide.className = 'lb-slide';
    slide.append(frag);
    stage.append(slide);
    img = pickImg(slide);
    if (img) {
      img.loading = 'eager';
      img.draggable = false;
      img.addEventListener('load', fit, { once: true });
    }
    s = 1; tx = 0; ty = 0; shown = 100;
    stage.classList.remove('is-zoomed');
    info.replaceChildren(...(meta ? [meta] : []));
    count.textContent = items.length > 1 ? `${idx + 1} / ${items.length}` : '';
    steps.forEach((b) => {
      const to = idx + Number(b.dataset.lbStep);
      b.setAttribute('aria-disabled', String(to < 0 || to >= items.length));
    });
    fit();
    preload(idx + 1);
    preload(idx - 1);

    if (!old || !dir || RM) { old?.remove(); return; }
    const cur = slide;
    const slideIn = () => {
    if (cur !== slide) { old.remove(); return; }
    cur.style.opacity = '';

    const m = { duration: token('--dur-lb') * 1000, easing: css('--ease-out') }, dist = css('--lb-slide');
    const from = old.style.transform || 'translateX(0px)';
    old.animate(
      [{ transform: from, opacity: old.style.opacity || 1 }, { transform: `translateX(calc(${-dir} * ${dist}))`, opacity: 0 }],
      { ...m, fill: 'forwards' },
    ).finished.then(() => old.remove(), () => old.remove());
    cur.animate([{ transform: `translateX(calc(${dir} * ${dist}))`, opacity: 0 }, { transform: 'none', opacity: 1 }], m);
    meta?.animate([{ opacity: 0, transform: `translateY(${css('--rise-sm')})` }, { opacity: 1, transform: 'none' }], m);
    };
    // a tela atual fica visível até a próxima estar pronta
    cur.style.opacity = '0';
    Promise.race([img?.decode().catch(() => {}), new Promise((r) => setTimeout(r, SLIDE_MS))]).then(slideIn);
  };

  /* ---------- abrir ---------- */
  const open = (el: HTMLElement) => {
    items = $$(`[data-lb="${CSS.escape(el.dataset.lb!)}"]`);
    opener = el;
    closing = false;
    const pc = el.closest<HTMLElement>('[style*="--pc"]');
    if (pc) dlg.style.setProperty('--pc', getComputedStyle(pc).getPropertyValue('--pc'));
    const thumb = pickImg(el);
    const from = thumb?.getBoundingClientRect();

    lockScroll(true);
    dlg.showModal();
    go(items.indexOf(el));

    if (RM || !thumb || !from || !visible(from) || !img || !slide || !ar) return;
    // a imagem do card "sai" dele e cresce até o lugar
    // destino: a imagem centralizada no palco, na proporção da tela
    const st = stage.getBoundingClientRect();
    const w = Math.min(st.width, st.height * ar), h = w / ar;
    const to = new DOMRect(st.left + (st.width - w) / 2, st.top + (st.height - h) / 2, w, h);
    const sl = slide;
    sl.style.opacity = '0';
    fades.forEach((f) => { f.style.opacity = '0'; });
    fly(thumb.currentSrc || thumb.src, from, to).then(({ g, anim }) => {
      fades.forEach((f) => { f.style.opacity = ''; });
      hidden = thumb;
      thumb.style.visibility = 'hidden';
      fadeChrome(true);
      anim.finished.then(async () => {
        sl.style.opacity = '';
        await img?.decode().catch(() => {});
        g.remove();
      }, () => g.remove());
    });
  };

  /* ---------- fechar ---------- */
  const restore = () => {
    if (hidden) hidden.style.visibility = '';
    hidden = null;
  };
  const close = async () => {
    if (closing || !dlg.open) return;
    closing = true;
    // fluxo principal: volta para a etapa que estava aberta, mesmo que tenha sido trocada aqui dentro
    const last = items[idx];
    if (last && last !== opener) { syncRail(last); opener = last; }
    const target = pickImg(items[idx]);
    const to = target?.getBoundingClientRect();
    if (!RM && img && slide && target && to && visible(to)) {
      // volta para o card de onde a tela atual saiu
      img.style.transition = 'none';
      img.style.transform = '';
      const from = img.getBoundingClientRect();
      const ghost = new Image();
      ghost.className = 'lb-ghost';
      ghost.src = img.currentSrc || img.src;
      ghost.alt = '';
      Object.assign(ghost.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
      dlg.append(ghost);
      await ready(ghost);
      slide.style.opacity = '0';
      if (hidden !== target) { restore(); hidden = target; target.style.visibility = 'hidden'; }
      const k = to.width / from.width;
      await Promise.all([
        ghost.animate([{ transform: 'none' }, { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${k})` }], { ...motion(), fill: 'both' }).finished,
        fadeChrome(false),
      ]).catch(() => {});
      ghost.remove();
    } else if (!RM) {
      await dlg.animate([{ opacity: 1 }, { opacity: 0 }], { ...motion(), fill: 'both' }).finished.catch(() => {});
    }
    dlg.close();
  };

  document.addEventListener('click', (e) => {
    const el = (e.target as Element).closest<HTMLElement>('[data-lb]');
    if (!el || dlg.contains(el)) return;
    e.preventDefault();
    open(el);
  });

  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); }); // Esc
  dlg.addEventListener('close', () => {
    lockScroll(false);
    restore();
    dlg.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    stage.replaceChildren();
    info.replaceChildren();
    slide = null; img = null; closing = false;
    opener?.focus({ preventScroll: true });
  });

  $('[data-lb-close]', dlg)!.addEventListener('click', close);
  steps.forEach((b) => b.addEventListener('click', () => go(idx + Number(b.dataset.lbStep), Number(b.dataset.lbStep) as 1 | -1)));

  // clique no fundo (fora da imagem, dos textos e dos botões) fecha
  dlg.addEventListener('click', (e) => {
    const t = e.target as Element;
    if (t === dlg || t.matches('.lb-col, .lb-mid, .lb-top, .lb-bar, .lb-ctrl, .lb-bg')) close();
  });

  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') go(idx + 1, 1);
    else if (e.key === 'ArrowLeft') go(idx - 1, -1);
    else if (e.key === '+' || e.key === '=') zoomAt(s * KEY_STEP);
    else if (e.key === '-') zoomAt(s / KEY_STEP);
    else if (e.key === '0') reset();
    else return;
    e.preventDefault();
  });

  /* ---------- mouse e toque ---------- */
  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoomAt(s * Math.exp(-e.deltaY * WHEEL), e.clientX, e.clientY);
  }, { passive: false });

  const pts = new Map<number, { x: number; y: number }>();
  let start = { x: 0, y: 0, t: 0 }, downOnImg = false, moved = false, multi = false, swipe = 0, pinch = 0;
  const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };

  stage.addEventListener('pointerdown', (e) => {
    if (e.button > 0 || closing) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    stage.setPointerCapture(e.pointerId);
    if (pts.size === 1) {
      start = { x: e.clientX, y: e.clientY, t: performance.now() };
      downOnImg = (e.target as Element).tagName === 'IMG';
      moved = false; multi = false; swipe = 0;
    } else {
      multi = true;
      pinch = dist();
    }
  });

  stage.addEventListener('pointermove', (e) => {
    const prev = pts.get(e.pointerId);
    if (!prev) return;
    const cur = { x: e.clientX, y: e.clientY };
    pts.set(e.pointerId, cur);
    if (Math.hypot(cur.x - start.x, cur.y - start.y) > TAP) moved = true;
    if (!moved) return;

    if (pts.size === 2) {
      const d = dist(), [a, b] = [...pts.values()];
      if (pinch) zoomAt(s * (d / pinch), (a.x + b.x) / 2, (a.y + b.y) / 2);
      pinch = d;
    } else if (s > 1) {
      tx += cur.x - prev.x;
      ty += cur.y - prev.y;
      stage.classList.add('is-dragging');
      apply();
    } else if (!multi && items.length > 1 && slide) {
      swipe = cur.x - start.x;
      slide.style.transform = `translateX(${swipe}px)`;
      slide.style.opacity = String(1 - Math.min(1, Math.abs(swipe) / stage.clientWidth) * 0.6);
      stage.classList.add('is-dragging');
    }
  });

  const up = (e: PointerEvent) => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (pts.size) { pinch = 0; return; }
    stage.classList.remove('is-dragging');

    if (swipe && slide) {
      const quick = performance.now() - start.t < FLICK_MS && Math.abs(swipe) > FLICK_PX;
      if ((Math.abs(swipe) > Math.min(SWIPE_MAX, stage.clientWidth * SWIPE) || quick) && items[idx + (swipe < 0 ? 1 : -1)]) {
        const dir = swipe < 0 ? 1 : -1;
        go(idx + dir, dir);
      } else {
        const el = slide, from = el.style.transform;
        el.style.transform = ''; el.style.opacity = '';
        if (!RM) el.animate([{ transform: from }, { transform: 'none' }], motion());
      }
      swipe = 0;
      return;
    }
    if (moved || multi || e.type === 'pointercancel') return;

    // clique sem arrastar: na imagem aproxima/afasta; no vazio ao redor fecha
    if (downOnImg) {
      if (s > 1) reset();
      else zoomAt(CLICK_ZOOM, e.clientX, e.clientY);
    } else {
      close();
    }
  };
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', up);

  addEventListener('resize', () => { if (dlg.open) { fit(); apply(); } });
}
