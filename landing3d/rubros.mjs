// Teléfono de la apertura de cada página de rubro: la conversación de lib/escenasRubros.js
// en la pantalla del mismo teléfono 3D de la portada. Salida: public/landing/rubros/<slug>.webp
// Uso: npm run rubros (necesita Playwright y public/landing/escena.js y texturas.js al día).
import { createRequire } from 'module'; import { mkdirSync, writeFileSync } from 'fs'; import { fileURLToPath } from 'url';
import { chat, css } from './pantallas.mjs'; import { ESCENAS } from '../src/lib/escenasRubros.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const pub = (r) => fileURLToPath(new URL('../public/landing/' + r, import.meta.url));
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3 }), g = await b.newPage();
await g.setContent('<html><body></body></html>');
for (const f of ['escena.js', 'texturas.js']) await g.addScriptTag({ path: pub(f) });
mkdirSync(pub('rubros'), { recursive: true });
for (const [slug, { fono }] of Object.entries(ESCENAS)) {
  await p.setContent(`<style>body{margin:0}${css}</style>${chat(fono)}`); await p.waitForTimeout(150);
  const libre = await p.evaluate(() => document.querySelector('.s-in').offsetTop - document.querySelector('.s-m:last-child').getBoundingClientRect().bottom);
  if (libre < 0) throw new Error(`${slug}: la conversación no cabe en la pantalla (${libre}px)`);
  const pantalla = 'data:image/png;base64,' + (await p.screenshot()).toString('base64');
  const s = await g.evaluate(async (A) => {
    const E = await ESCENA.crea({ ...TEX, f: { ...TEX.f, A } }), fuera = [-9000, 0, 10, 0, 0, 0];
    E.talla(1000, 1700, 1); E.cuadroFinal([fuera, [500, 850, 1560, .06, -.46, -.05], fuera]);
    const s = E.lienzo.toDataURL('image/webp', .9); E.R.dispose(); E.R.forceContextLoss(); return s;
  }, pantalla);
  writeFileSync(pub(`rubros/${slug}.webp`), Buffer.from(s.split(',')[1], 'base64')); console.log(slug, Math.round(libre) + ' px libres');
}
await b.close();
