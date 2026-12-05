/**
 * Fila de telas com rolagem lateral livre ([data-swipe]). A rolagem é nativa: no toque a inércia é a do
 * aparelho e a página segue descendo. Aqui entram o arrastar com o mouse (com inércia) e as setas.
 * No computador a fila sempre para com telas inteiras.
 */
import { $, $$, RM, clamp, token } from './env';

/** arrasto mínimo (px) para contar como movimento e não como clique na tela */
const TAP = 6;
/** a partir daqui (px) a fila mostra 4 telas e para sempre em telas inteiras */
const DESK = '(min-width: 960px)';
/** quadro de referência (ms): mantém o mesmo ritmo em telas de 60 e de 120 Hz */
const FRAME = 1000 / 60;
/** só conta a velocidade dos últimos instantes (ms) antes de soltar */
const RECENT = 100;

export function initSwipe() {
  $$('[data-swipe]').forEach((box) => {
    const track = $('[data-swipe-track]', box);
    if (!track) return;
    const steps = $$<HTMLButtonElement>('[data-swipe-step]', box);
    const ease = token('--swipe-ease'), glide = token('--swipe-glide');
    const max = () => Math.max(0, track.scrollWidth - track.clientWidth);

    const paint = () => {
      const x = track.scrollLeft, end = max();
      steps.forEach((b) => { b.disabled = b.dataset.swipeStep === '1' ? x >= end - 2 : x <= 2; });
    };
    track.addEventListener('scroll', paint, { passive: true });
    new ResizeObserver(paint).observe(track);
    paint();

    /* ---------- deslize: a posição persegue o alvo aos poucos ---------- */
    let pos = 0, goal = 0, raf = 0, last = 0;
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const tick = (now: number) => {
      const k = 1 - (1 - ease) ** (Math.min(now - last, 100) / FRAME);
      last = now;
      pos += (goal - pos) * k;
      if (Math.abs(goal - pos) < 0.4) { pos = goal; raf = 0; } else raf = requestAnimationFrame(tick);
      track.scrollLeft = pos;
    };
    // distância entre uma coluna e a seguinte (na grade 2 x 2 o vizinho de baixo está na mesma coluna)
    const pitchOf = () => {
      const card = track.firstElementChild as HTMLElement;
      let next = card.nextElementSibling as HTMLElement | null;
      while (next && next.offsetLeft <= card.offsetLeft) next = next.nextElementSibling as HTMLElement | null;
      return next ? next.offsetLeft - card.offsetLeft : card.offsetWidth;
    };
    /** [data-swipe-page]: as setas andam uma página inteira (2 x 2 telas de sistema) */
    const page = track.hasAttribute('data-swipe-page');
    const whole = (x: number) => (matchMedia(DESK).matches ? Math.round(x / pitchOf()) * pitchOf() : x);
    const glideTo = (x: number) => {
      goal = clamp(whole(x), 0, max());
      if (RM) { stop(); track.scrollLeft = goal; return; }
      if (raf) return;
      pos = track.scrollLeft;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    // rolagem da própria pessoa (dedo, trackpad) tem prioridade
    track.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) stop(); }, { passive: true });
    track.addEventListener('touchstart', stop, { passive: true });

    steps.forEach((b) => b.addEventListener('click', () => {
      const pitch = pitchOf();
      const from = raf ? goal : track.scrollLeft;
      const n = page ? Math.max(1, Math.round(track.clientWidth / pitch)) : Math.max(1, Math.floor(track.clientWidth / pitch) - 2);
      glideTo(from + Number(b.dataset.swipeStep) * pitch * n);
    }));

    /* ---------- arrastar com o mouse ---------- */
    let x0 = 0, left0 = 0, down = false, moved = false;
    let marks: { x: number; t: number }[] = [];
    track.addEventListener('dragstart', (e) => e.preventDefault());
    track.addEventListener('pointerdown', (e) => {
      moved = false;
      if (e.pointerType !== 'mouse' || e.button !== 0) return; // no toque, a rolagem é a do aparelho
      stop();
      down = true; x0 = e.clientX; left0 = track.scrollLeft;
      marks = [{ x: x0, t: performance.now() }];
    });
    addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - x0;
      if (!moved && Math.abs(dx) < TAP) return;
      moved = true;
      track.classList.add('drag');
      track.scrollLeft = left0 - dx;
      const t = performance.now();
      marks = [...marks.filter((m) => t - m.t < RECENT), { x: e.clientX, t }];
    });
    const up = () => {
      if (!down) return;
      down = false;
      track.classList.remove('drag');
      const t = performance.now(), a = marks.find((m) => t - m.t < RECENT), b = marks[marks.length - 1];
      if (moved) glideTo(track.scrollLeft - (a && b.t > a.t ? ((b.x - a.x) / (b.t - a.t)) * glide : 0));
    };
    // trackpad ou teclado: ao parar, encosta na tela inteira mais próxima
    track.addEventListener('scrollend', () => { if (!raf && !down && matchMedia(DESK).matches && Math.abs(clamp(whole(track.scrollLeft), 0, max()) - track.scrollLeft) > 1) glideTo(track.scrollLeft); });
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    // depois de arrastar, o clique não abre a tela
    track.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  });
}
