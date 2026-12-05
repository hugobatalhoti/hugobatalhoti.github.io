// npm run check:design
// Procura valores soltos (fora dos tokens) nos estilos do site e lista onde estão.
// Regras em DESIGN-SYSTEM.md. Não altera nenhum arquivo.
//
// Ficam de fora (permitidos): medidas da tela inteira (100vw, 100svh, 100dvh), valores fluidos
// dentro de clamp() entre dois tokens (vh/vw), z-index -1, a linha de 1px do .sr-only e o
// .01ms do modo "menos movimento". Degradês não são cor solta quando usam tokens.
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const files = [];
const walk = (d) => {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (/\.(astro|css)$/.test(f)) files.push(p);
  }
};
walk(path.join(root, 'src'));

const SKIP_FILE = /tokens\.css$|\[sistema\]\.astro$/;
const ALLOWED_LEN = /^(-?0(px|rem|em|s|ms)?|100(vw|svh|dvh|vh)|-?1px|\.01ms|\d+(vh|vw|svh))$/;
const out = [];

for (const f of files) {
  if (SKIP_FILE.test(f)) continue;
  const src = fs.readFileSync(f, 'utf8');
  let css = src;
  let offset = 0;
  if (f.endsWith('.astro')) {
    const m = src.match(/<style[^>]*>([\s\S]*?)<\/style>/);
    if (!m) continue;
    css = m[1];
    offset = src.slice(0, m.index).split('\n').length;
  }
  css = css.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
  css.split('\n').forEach((line, i) => {
    for (const decl of line.split(/[;{}]/)) {
      const mm = decl.match(/^\s*([a-z-]+)\s*:\s*(.+)$/);
      if (!mm) continue;
      const [, prop, val] = mm;
      if (/^--/.test(prop) || /^(content|grid-template-areas|font-variant|will-change)$/.test(prop)) continue;
      const v = val.replace(/var\([^()]*(\([^()]*\))*[^()]*\)/g, 'V');
      const hits = [];
      for (const l of v.match(/-?\d*\.?\d+(px|rem|em|ms|s|vw|vh|svh|dvh)\b/g) || []) if (!ALLOWED_LEN.test(l)) hits.push(l);
      if (/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i.test(v)) hits.push('cor solta');
      if (/^(font-weight|line-height|letter-spacing|opacity)$/.test(prop) && /\d/.test(v) && !/^\s*(0|1|V)\s*$/.test(v)) hits.push(`${prop} solto`);
      if (prop === 'z-index' && /\d/.test(v) && !/^\s*-1\s*$/.test(v)) hits.push('z-index solto');
      if (prop === 'font' && /(^|\s)[1-9]00\s/.test(v)) hits.push('peso solto');
      if (prop === 'font' && /\/\s*\d*\.\d+/.test(v)) hits.push('altura de linha solta');
      if (/\b(ease-in-out|ease-in|ease-out|ease|linear)\b|cubic-bezier/.test(v.replace(/linear-gradient/g, ''))) hits.push('curva solta');
      if (hits.length) out.push(`  ${path.relative(root, f)}:${i + offset}  ${prop}: ${val.trim()}  → ${hits.join(', ')}`);
    }
  });
}

if (out.length) {
  console.log(`⚠️  ${out.length} valor(es) fora do design system:\n`);
  console.log(out.join('\n'));
  console.log('\nTroque por um token de src/styles/tokens.css (ou crie um, com comentário). Regras: DESIGN-SYSTEM.md');
  process.exitCode = 1;
} else {
  console.log('✅ Nenhum valor solto: tudo segue o design system.');
}
