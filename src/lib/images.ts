import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';

export type Sources = { avif: string; webp: string; src: string; width: number; height: number };

/** Maior variante gerada: originais maiores que isso são reduzidos, para não pesar no build e na publicação. */
export const MAX_WIDTH = 3200;

/** Gera srcset AVIF/WebP + fallback JPG, sem ampliar além do tamanho original nem passar de MAX_WIDTH. */
export async function buildSources(img: ImageMetadata, widths: number[]): Promise<Sources> {
  const top = Math.min(img.width, MAX_WIDTH);
  const ws = [...new Set([...widths.filter((w) => w < top), top])].sort((a, b) => a - b);
  const set = async (format: 'avif' | 'webp') =>
    (
      await Promise.all(
        ws.map(async (w) => `${(await getImage({ src: img, width: w, format, quality: format === 'avif' ? 60 : 75 })).src} ${w}w`),
      )
    ).join(', ');
  const fallbackW = ws.find((w) => w >= 1000) ?? ws[ws.length - 1];
  const fallback = await getImage({ src: img, width: fallbackW, format: 'jpg', quality: 78 });
  return { avif: await set('avif'), webp: await set('webp'), src: fallback.src, width: img.width, height: img.height };
}

/** Larguras padrão por papel da imagem. */
export const WIDTHS = {
  hero: [480, 720, 960, 1280, 1600],
  full: [640, 960, 1280, 1920, 2560, 3200],
  card: [640, 960, 1280, 1600, 1920],
  /** galeria md/sm (28rem = 448px → 896px em retina) */
  gallery: [480, 800, 1200, 1600],
  /** galeria lg (56rem = 896px → 1792px em retina) */
  galleryLg: [480, 800, 1200, 1600, 1800],
  /** galeria wide (86rem = 1376px → 2752px em retina) */
  galleryWide: [640, 960, 1280, 1600, 2000, 2400, 2800],
  portrait: [480, 720, 1100],
  /** tela ampliada (lightbox): ocupa a tela toda e aceita zoom */
  zoom: [960, 1600, 2400, 3200],
} as const;
