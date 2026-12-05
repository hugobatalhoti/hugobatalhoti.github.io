/**
 * Protótipo navegável do Foldfy ([data-fproto], componente FoldfyProto.astro).
 * - [data-fp-go]: nome de página troca a página; nome de modal abre o modal; "close" fecha; "theme" troca o tema do site
 * - Esc ou clique fora fecham o modal; o foco volta para o botão que abriu
 * - "Reiniciar" volta ao dashboard, sem modal e com o conteúdo no topo
 * - celular/tablet: a mesma tela vai para a janela em tela cheia e volta ao fechar
 */
import { $, $$ } from './env';
import { lockScroll } from './motion';

export function initFoldfyProto(root: HTMLElement) {
  const app = $('[data-fp-app]', root)!, frame = $('[data-fp-frame]', root)!, live = $('[data-fp-live]', root)!;
  const hint = $('[data-fp-hint]', root);
  const pages = $$('[data-fp-page]', app), modals = $$('[data-fp-modal]', app);
  const side = $$('.fa-fixed [data-fp-go]', app).filter((b) => pages.some((p) => p.dataset.fpPage === b.dataset.fpGo));
  let open: HTMLElement | null = null, opener: HTMLElement | null = null;

  const closeModal = () => {
    if (!open) return;
    open.hidden = true;
    open = null;
    opener?.focus({ preventScroll: true });
  };
  const openModal = (id: string, from: HTMLElement) => {
    const m = modals.find((x) => x.dataset.fpModal === id);
    if (!m) return;
    if (open) open.hidden = true; else opener = from;
    m.hidden = false;
    m.setAttribute('aria-label', from.getAttribute('aria-label') ?? id);
    open = m;
    $<HTMLElement>('.fa-box [data-fp-go]', m)?.focus({ preventScroll: true });
    live.textContent = m.getAttribute('aria-label') ?? '';
  };
  const showPage = (id: string) => {
    closeModal();
    pages.forEach((p) => {
      const on = p.dataset.fpPage === id;
      p.hidden = !on;
      if (on) $$('[data-fp-roll]', p).forEach((r) => (r.scrollTop = 0));
    });
    side.forEach((b) => (b.dataset.fpGo === id ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
    live.textContent = side.find((b) => b.dataset.fpGo === id)?.textContent?.trim() ?? id;
  };

  app.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-fp-go]');
    if (!b) return;
    hint?.classList.add('off');
    const to = b.dataset.fpGo!;
    if (to === 'close') closeModal();
    else if (to === 'theme') { closeModal(); $<HTMLButtonElement>('[data-theme-toggle]')?.click(); }
    else if (pages.some((p) => p.dataset.fpPage === to)) showPage(to);
    else openModal(to, b);
  });
  app.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); closeModal(); }
  });
  $('[data-fp-reset]', root)!.addEventListener('click', () => { opener = null; showPage('dash'); hint?.classList.remove('off'); });

  /* celular e tablet: tela cheia */
  const dlg = $<HTMLDialogElement>('[data-fp-dlg]', root)!, body = $('[data-fp-dbody]', root)!, card = $('[data-fp-open]', root)!;
  card.addEventListener('click', () => {
    body.prepend(app);
    lockScroll(true);
    dlg.showModal();
    app.focus({ preventScroll: true });
  });
  $('[data-fp-close]', dlg)!.addEventListener('click', () => dlg.close());
  dlg.addEventListener('cancel', (e) => { if (open) { e.preventDefault(); closeModal(); } });
  dlg.addEventListener('close', () => { frame.prepend(app); lockScroll(false); card.focus({ preventScroll: true }); });
  matchMedia('(min-width: 960px)').addEventListener('change', (e) => { if (e.matches && dlg.open) dlg.close(); });
}
