import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { promisify } from 'node:util';

const ejecutar = promisify(execFile);

test('el sitio para Vercel lleva solo la página pública y pasa la revisión de enlaces', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'polymorpha-sitio-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const { stdout } = await ejecutar('node', ['scripts/build-sitio.mjs', dir]);
  assert.match(stdout, /Sitio listo/);

  const archivos = await readdir(dir, { recursive: true });
  for (const a of ['index.html', 'site.css', 'site.js', 'tokens.css', 'robots.txt', 'sitemap.xml', join('assets', 'polymorpha-isotipo.svg')]) {
    assert.ok(archivos.includes(a), `falta ${a}`);
  }
  assert.equal(archivos.some((a) => a.startsWith('clientes')), false, 'el portal no va en este sitio');
  assert.equal(archivos.some((a) => a.endsWith('.mp4')), false, 'los videos de redes no van en el sitio');
  // Cada fuente va con su licencia, y no van las fuentes ni logos que solo usa el portal.
  for (const familia of ['space-grotesk', 'ibm-plex-sans']) {
    assert.ok(archivos.some((a) => a.startsWith(join('assets', familia)) && a.endsWith('.woff2')), `falta la fuente ${familia}`);
    assert.ok(archivos.includes(join('assets', `${familia}-OFL.txt`)), `falta la licencia de ${familia}`);
  }
  for (const delPortal of ['dm-sans', 'instrument-serif', 'polymorpha-logotipo-horizontal-oscuro']) {
    assert.equal(archivos.some((a) => a.includes(delPortal)), false, `${delPortal} es del portal, no del sitio`);
  }

  assert.match(await readFile(join(dir, 'robots.txt'), 'utf8'), /Sitemap: https:\/\/polymorpha\.tech\/sitemap\.xml/);
  assert.match(await readFile(join(dir, 'sitemap.xml'), 'utf8'), /<loc>https:\/\/polymorpha\.tech\/<\/loc>/);
});

test('Vercel envía las cabeceras de seguridad de la página', async () => {
  const vercel = JSON.parse(await readFile('vercel.json', 'utf8'));
  assert.equal(vercel.outputDirectory, 'dist-sitio');
  assert.equal(vercel.buildCommand, 'node scripts/build-sitio.mjs');
  const todas = Object.fromEntries(vercel.headers.find((h) => h.source === '/(.*)').headers.map((h) => [h.key, h.value]));
  // La página no carga nada de otros dominios: si agregas un script, fuente o imagen externa, ajusta la CSP.
  assert.equal(todas['Content-Security-Policy'], "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
  for (const [clave, valor] of [['X-Content-Type-Options', 'nosniff'], ['Referrer-Policy', 'strict-origin-when-cross-origin'], ['X-Frame-Options', 'DENY']]) {
    assert.equal(todas[clave], valor);
  }
});
