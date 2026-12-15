#!/usr/bin/env node
// Arma la página pública de PolyMorpha como sitio estático para Vercel (carpeta dist-sitio/).
// Solo copia la página: el portal (/clientes) y el backend se publican aparte.
// Falla si la página apunta a algo que no existe en el sitio o que necesita el backend.
// Uso: node scripts/build-sitio.mjs [carpeta-de-salida]

import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const origen = join(raiz, 'public');
const destino = resolve(process.argv[2] || join(raiz, 'dist-sitio'));
export const SITIO = 'https://polymorpha.tech';

const PAGINAS = ['index.html', 'tokens.css', 'site.css', 'site.js', 'theme.js'];

const errores = [];

await rm(destino, { recursive: true, force: true });
await mkdir(join(destino, 'assets'), { recursive: true });
for (const archivo of PAGINAS) await cp(join(origen, archivo), join(destino, archivo));
// De assets/ solo va lo que la página usa (el resto es del portal o de redes sociales),
// más la licencia OFL de cada fuente incluida, que debe acompañarla.
const fuentes = (await Promise.all(PAGINAS.map((a) => readFile(join(origen, a), 'utf8')))).join('\n');
const usados = new Set([...fuentes.matchAll(/\/assets\/([a-zA-Z0-9_.-]+)/g)].map((m) => m[1]));
for (const archivo of await readdir(join(origen, 'assets'))) {
  const licencia = archivo.endsWith('-OFL.txt') && [...usados].some((u) => u.startsWith(archivo.replace('-OFL.txt', '-')));
  if (usados.has(archivo) || licencia) await cp(join(origen, 'assets', archivo), join(destino, 'assets', archivo));
}

await writeFile(join(destino, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITIO}/sitemap.xml\n`);
await writeFile(join(destino, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${SITIO}/</loc></url>\n</urlset>\n`);

// Revisión: toda referencia local de la página debe existir en el sitio armado.
const html = await readFile(join(destino, 'index.html'), 'utf8');
const css = (await Promise.all(['tokens.css', 'site.css'].map((a) => readFile(join(destino, a), 'utf8')))).join('\n');
const js = (await Promise.all(['site.js', 'theme.js'].map((a) => readFile(join(destino, a), 'utf8')))).join('\n');
const referencias = new Set([
  ...[...html.matchAll(/\b(?:href|src|poster)="(\/[^"#?]*)/g)].map((m) => m[1]),
  ...[...css.matchAll(/url\(["']?(\/[^"')?#]+)/g)].map((m) => m[1])
]);
for (const ref of referencias) {
  const archivo = ref === '/' ? 'index.html' : ref.slice(1);
  const info = await stat(join(destino, archivo)).catch(() => null);
  if (!info?.isFile()) errores.push(`La página enlaza ${ref}, que no está en el sitio.`);
}
for (const [nombre, texto] of [['index.html', html], ['site.js y theme.js', js]]) {
  if (/['"`]\/api\//.test(texto)) errores.push(`${nombre} usa /api/, que no existe en el sitio estático.`);
  if (/['"`]\/clientes/.test(texto)) errores.push(`${nombre} enlaza /clientes: el portal se publica aparte.`);
}

if (errores.length) {
  console.error(`No se pudo armar el sitio:\n- ${errores.join('\n- ')}`);
  process.exit(1);
}
const archivos = (await readdir(destino, { recursive: true })).length;
console.log(`Sitio listo en ${destino} (${archivos} archivos, ${referencias.size} referencias revisadas).`);
