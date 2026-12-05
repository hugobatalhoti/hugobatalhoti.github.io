/**
 * Telas separadas por chips ([data-tabs]): mostra um grupo por vez. Sem JavaScript, todos ficam visíveis.
 * Teclado: setas, Home e End trocam de chip.
 */
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $$, RM, token } from './env';

export function initTabs() {
  $$('[data-tabs]').forEach((box) => {
    const tabs = $$<HTMLButtonElement>('[role="tab"]', box);
    const panels = $$('[role="tabpanel"]', box);
    const show = (n: number, animate = true) => {
      tabs.forEach((t, i) => {
        t.setAttribute('aria-selected', String(i === n));
        t.tabIndex = i === n ? 0 : -1;
        panels[i].hidden = i !== n;
      });
      if (animate && !RM) panels[n].animate([{ opacity: 0 }, { opacity: 1 }], { duration: token('--dur-hover') * 1000 });
      // a altura da página muda: recalcula os gatilhos de rolagem
      ScrollTrigger.refresh();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => { if (panels[i].hidden) show(i); });
      t.addEventListener('keydown', (e) => {
        const last = tabs.length - 1;
        const n = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[e.key];
        if (n === undefined) return;
        e.preventDefault();
        show(n);
        tabs[n].focus();
      });
    });
    show(0, false);
  });
}
