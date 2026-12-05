/** Utilitários compartilhados pelos scripts. */
export const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
export const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Lê um token numérico do :root (ex.: "--dur-micro" → 0.2 segundos; "--stack-scale" → 0.06). */
export function token(name: string): number {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  if (raw.endsWith('ms')) return parseFloat(raw) / 1000;
  return parseFloat(raw);
}

export const store = {
  get(k: string, s: Storage = localStorage) { try { return s.getItem(k); } catch { return null; } },
  set(k: string, v: string, s: Storage = localStorage) { try { s.setItem(k, v); } catch { /* modo privado */ } },
  del(k: string, s: Storage = localStorage) { try { s.removeItem(k); } catch { /* modo privado */ } },
};
