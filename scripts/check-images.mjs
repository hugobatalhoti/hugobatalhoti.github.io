/**
 * npm run check:images
 *
 * Confere as imagens dos cases: lê cada case.yaml, vê onde cada imagem aparece
 * e avisa quando ela é pequena demais para o espaço (em telas retina) ou está
 * muito comprimida. Também lista imagens da pasta img/ que nenhum case usa.
 * Não altera nenhum arquivo.
 */
import { readdir, readFile } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import sharp from 'sharp';

const ROOT = resolve(fileURLToPath(import.meta.url), '../..');
const CASES = join(ROOT, 'src/content/cases');

/** Largura mínima (px) por lugar onde a imagem aparece: o dobro do espaço no desktop, por causa das telas retina. */
const SLOTS = {
  capa: { min: 2560, label: 'capa em tela cheia (100vw)' },
  'capa-celular': { min: 1200, label: 'capa no celular' },
  wide: { min: 2752, label: 'galeria wide (86rem = 1376px)' },
  lg: { min: 1792, label: 'galeria lg (56rem = 896px)' },
  md: { min: 896, label: 'galeria md (28rem = 448px)' },
  sm: { min: 896, label: 'galeria sm (28rem = 448px)' },
  fluxo: { min: 960, label: 'tela do fluxo (30rem = 480px)' },
  celular: { min: 640, label: 'tela de celular (até 320px)' },
  logo: { min: 768, label: 'bloco de logo (24rem = 384px)' },
  longpage: { min: 0, label: 'página longa' },
};
/** Abaixo disso, o JPG está comprimido demais (o build comprime de novo em AVIF/WebP). */
const MIN_QUALITY = 90;

/** Tabela de quantização padrão de luminância do JPEG (qualidade 50). */
const STD = [16, 11, 10, 16, 24, 40, 51, 61, 12, 12, 14, 19, 26, 58, 60, 55, 14, 13, 16, 24, 40, 57, 69, 56, 14, 17, 22, 29, 51, 87, 80, 62, 18, 22, 37, 56, 68, 109, 103, 77, 24, 35, 55, 64, 81, 104, 113, 92, 49, 64, 78, 87, 103, 121, 120, 101, 72, 92, 95, 98, 112, 100, 103, 99];
const STD_SUM = STD.reduce((a, b) => a + b, 0);

/** Estima a qualidade (1–100) de um JPG pela tabela de luminância. Devolve null se não for JPG. */
function jpegQuality(buf) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i < buf.length - 4) {
    if (buf[i] !== 0xff) return null;
    const marker = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (marker === 0xdb) {
      let p = i + 4;
      const end = i + 2 + len;
      while (p < end) {
        const precision = buf[p] >> 4;
        const id = buf[p] & 0x0f;
        p += 1;
        const values = [];
        for (let k = 0; k < 64; k++) {
          values.push(precision ? buf.readUInt16BE(p) : buf[p]);
          p += precision ? 2 : 1;
        }
        if (id === 0) {
          const scale = (values.reduce((a, b) => a + b, 0) / STD_SUM) * 100;
          const q = scale <= 100 ? (200 - scale) / 2 : 5000 / scale;
          return Math.max(1, Math.min(100, Math.round(q)));
        }
      }
    }
    if (marker === 0xda) return null;
    i += 2 + len;
  }
  return null;
}

/** Lista [arquivo, lugar] de todas as imagens que um case.yaml usa. */
function usesOf(data) {
  const out = [];
  if (data.card?.desktop) out.push([data.card.desktop, 'capa']);
  if (data.card?.mobile && data.card.mobile !== data.card.desktop) out.push([data.card.mobile, 'capa-celular']);
  for (const g of data.gallery ?? []) out.push([g.src, g.size ?? (g.group ? (data.kind === 'phone' || (data.screenGroups ?? []).some((x) => x.id === g.group && x.mobile) ? 'celular' : 'lg') : g.kind ? 'auto' : g.wide ? 'wide' : 'md')]);
  for (const f of data.flowShots ?? []) out.push([f, data.kind === 'phone' ? 'celular' : 'fluxo']);
  if (data.logo) out.push([data.logo, 'logo']);
  if (data.longpage) out.push([data.longpage, 'longpage']);
  return out;
}

const rows = [];
const unused = [];
let problems = 0;

for (const slug of (await readdir(CASES, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name)) {
  const dir = join(CASES, slug);
  let data;
  try {
    data = parse(await readFile(join(dir, 'case.yaml'), 'utf8'));
  } catch {
    continue;
  }
  const used = new Set();
  for (let [file, slot] of usesOf(data)) {
    const abs = resolve(dir, file);
    used.add(abs);
    const name = relative(CASES, abs).replaceAll('\\', '/');
    let buf;
    try {
      buf = await readFile(abs);
    } catch {
      rows.push({ name, slot, status: '❌', note: 'arquivo não encontrado' });
      problems++;
      continue;
    }
    const { width, height } = await sharp(buf).metadata();
    // telas do produto (kind): o bloco sai do formato da imagem, como em CasePage.astro
    if (slot === 'auto') slot = width / height >= 1.6 ? 'lg' : 'md';
    const q = jpegQuality(buf);
    const notes = [];
    const need = SLOTS[slot]?.min ?? 0;
    if (slot === 'longpage') notes.push('declarada no case.yaml, mas não aparece no site');
    if (need && width < need) notes.push(`pequena: tem ${width}px, o ideal é ${need}px ou mais`);
    if (q !== null && q < MIN_QUALITY) notes.push(`muito comprimida: qualidade ~${q}, o ideal é ${MIN_QUALITY}+`);
    if (notes.length) problems++;
    rows.push({ name, slot, size: `${width}×${height}`, q: q ?? '–', status: notes.length ? '⚠️' : '✅', note: notes.join('; ') || 'ok' });
  }
  const imgDir = join(dir, 'img');
  try {
    for (const f of await readdir(imgDir)) {
      const abs = join(imgDir, f);
      if (/\.(jpe?g|png|webp|avif|svg)$/i.test(f) && !used.has(abs)) unused.push(relative(CASES, abs).replaceAll('\\', '/'));
    }
  } catch {}
}

console.log('\nImagens dos cases\n');
console.table(
  rows.map((r) => ({ '': r.status, imagem: r.name, onde: SLOTS[r.slot]?.label ?? r.slot, tamanho: r.size ?? '–', qualidade: r.q ?? '–', aviso: r.note })),
);
if (unused.length) {
  console.log('\nImagens na pasta img/ que nenhum case usa:');
  for (const u of unused) console.log(`  · ${u}`);
}
console.log(problems ? `\n⚠️  ${problems} imagem(ns) para revisar.\n` : '\n✅ Todas as imagens estão no tamanho e na qualidade ideais.\n');
