/**
 * Cliques no Google Analytics: um único ouvinte para tudo o que tem data-clique="nome".
 * Envia o evento clique_<nome>, sem parâmetros (nada pessoal).
 * data-clique-uma: conta só uma vez por visualização da página (protótipos).
 */
export function initClicks() {
  const sent = new Set<string>();
  // na captura: lê o nome antes de o próprio botão mudar de estado, e nada no caminho barra o clique
  document.addEventListener('click', (e) => {
    if (!e.isTrusted) return; // cliques feitos pelo código (tema pelo protótipo) não contam
    const el = (e.target as Element).closest<HTMLElement>('[data-clique]');
    const name = el?.dataset.clique;
    if (!el || !name) return;
    if (el.dataset.cliqueUma !== undefined) {
      if (sent.has(name)) return;
      sent.add(name);
    }
    // sem Analytics (bloqueado ou desligado) o site segue igual
    try { (window as { gtag?: (...a: unknown[]) => void }).gtag?.('event', `clique_${name}`); } catch { /* ignora */ }
  }, true);
}
