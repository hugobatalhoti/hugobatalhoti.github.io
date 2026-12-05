/**
 * User flow em tela cheia (componente UserFlow.astro).
 * Arrastar move; roda do mouse, pinça, botões e teclas + − dão zoom; 0 enquadra tudo; setas movem; Esc fecha.
 * O zoom mexe no desenho vetorial (não em imagem), então o texto fica sempre nítido.
 */
import { $, $$ } from './env';
import { lockScroll } from './motion';

const MAX = 4, STEP = 1.4, WHEEL = 0.0015, PAN = 80, MARGIN = 0.92;

export function initFlowmap() {
  const root = $('[data-flowmap]');
  if (!root) return;
  const dlg = $<HTMLDialogElement>('[data-flow-dialog]', root)!, stage = $('[data-flow-stage]', dlg)!;
  const src = $<HTMLElement>('[data-flow-svg]', root)!, pct = $('[data-flow-pct]', dlg)!;
  const W = Number(src.dataset.w), H = Number(src.dataset.h);
  let g: SVGGElement | null = null, opener: HTMLElement | null = null;
  let s = 1, x = 0, y = 0, min = 0.2;

  const draw = () => {
    g?.setAttribute('transform', `translate(${x} ${y}) scale(${s})`);
    pct.textContent = `${Math.round(s * 100)}%`;
  };
  /** nunca deixa o mapa sumir: o centro da tela fica sempre sobre ele */
  const keep = () => {
    const cx = stage.clientWidth / 2, cy = stage.clientHeight / 2;
    x = Math.min(cx, Math.max(cx - W * s, x));
    y = Math.min(cy, Math.max(cy - H * s, y));
  };
  const fit = () => {
    s = min = Math.min(stage.clientWidth / W, stage.clientHeight / H) * MARGIN;
    x = (stage.clientWidth - W * s) / 2;
    y = (stage.clientHeight - H * s) / 2;
    draw();
  };
  const zoom = (k: number, px = stage.clientWidth / 2, py = stage.clientHeight / 2) => {
    const n = Math.min(MAX, Math.max(min, s * k));
    x = px - ((px - x) / s) * n;
    y = py - ((py - y) / s) * n;
    s = n;
    keep();
    draw();
  };
  const open = (el: HTMLElement) => {
    opener = el;
    const svg = src.cloneNode(true) as HTMLElement;
    svg.removeAttribute('viewBox');
    g = svg.querySelector('g');
    stage.replaceChildren(svg);
    lockScroll(true);
    dlg.showModal();
    fit();
  };

  $$('[data-flow-open]', root).forEach((b) => b.addEventListener('click', () => open(b)));
  $('[data-flow-close]', dlg)!.addEventListener('click', () => dlg.close());
  $$('[data-flow-zoom]', dlg).forEach((b) => b.addEventListener('click', () => zoom(Number(b.dataset.flowZoom) > 0 ? STEP : 1 / STEP)));
  $('[data-flow-fit]', dlg)!.addEventListener('click', fit);
  dlg.addEventListener('close', () => {
    lockScroll(false);
    stage.replaceChildren();
    g = null;
    pts.clear();
    opener?.focus({ preventScroll: true });
  });
  dlg.addEventListener('keydown', (e) => {
    const pan: Record<string, [number, number]> = { ArrowLeft: [PAN, 0], ArrowRight: [-PAN, 0], ArrowUp: [0, PAN], ArrowDown: [0, -PAN] };
    if (pan[e.key]) { x += pan[e.key][0]; y += pan[e.key][1]; keep(); draw(); }
    else if (e.key === '+' || e.key === '=') zoom(STEP);
    else if (e.key === '-') zoom(1 / STEP);
    else if (e.key === '0') fit();
    else return;
    e.preventDefault();
  });
  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoom(Math.exp(-e.deltaY * WHEEL), e.clientX, e.clientY);
  }, { passive: false });

  const pts = new Map<number, { x: number; y: number }>();
  const pair = () => { const [a, b] = [...pts.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  stage.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    stage.setPointerCapture(e.pointerId);
    stage.classList.add('is-dragging');
  });
  stage.addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId);
    if (!p) return;
    const before = pts.size === 2 ? pair() : null;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (before) {
      const now = pair();
      x += now.x - before.x; y += now.y - before.y;
      zoom(now.d / (before.d || 1), now.x, now.y);
    } else { x += dx; y += dy; keep(); draw(); }
  });
  const up = (e: PointerEvent) => { pts.delete(e.pointerId); if (!pts.size) stage.classList.remove('is-dragging'); };
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', up);
  addEventListener('resize', () => { if (dlg.open) fit(); });
}
