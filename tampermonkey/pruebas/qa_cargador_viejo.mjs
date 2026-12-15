// v1.204.0 + cargador 1.11.0: con un cargador viejo al lado (responde «no permitido» al instante) la página espera la respuesta real
// del cargador nuevo aunque SoftExpert tarde, y el aviso nunca pide una versión menor que la instalada.
// node tampermonkey/pruebas/qa_cargador_viejo.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const SRC = readFileSync(new URL('../rmd-ui-mejoras.user.js', import.meta.url), 'utf8');
const ini = SRC.indexOf('  const spVersionCmp = '), fin = SRC.indexOf('  const spQ = ');
if (ini < 0 || fin < ini) throw new Error('no se encontró spPedir');
const fallos = []; const ok = (c, m) => { console.log((c ? 'PASA  ' : 'FALLA ') + m); if (!c) fallos.push(m); };
function entorno(attrs, cargadores) {
  const oy = [];
  const window = { addEventListener: (t, f) => t === 'message' && oy.push(f), removeEventListener: (t, f) => { const i = oy.indexOf(f); if (i >= 0) oy.splice(i, 1); },
    postMessage: (d) => { setTimeout(() => oy.slice().forEach((f) => f({ data: d, origin: 'https://x' })), 0); if (d.tipo === 'rmd-sp-pedido') cargadores.forEach((c) => c(d, window)); } };
  const html = { getAttribute: (k) => (k in attrs ? attrs[k] : null) };
  const ctx = { window, html, location: { origin: 'https://x' }, setTimeout, clearTimeout, Promise, Date, Error, String, parseInt, Object, contSec: 0 };
  vm.runInNewContext(SRC.slice(ini, fin) + '\nthis.spPedir = spPedir; this.aviso = avisoCargadorNoPermite;', ctx);
  return ctx;
}
const viejo = (d, w) => w.postMessage({ tipo: 'rmd-sp-respuesta', id: d.id, estado: 400, texto: 'pedido no permitido por el cargador' });
const nuevo = (ms, conAcuse = true, v = '1.11.0') => (d, w) => { if (conAcuse) w.postMessage({ tipo: 'rmd-sp-acuse', id: d.id, cargador: v }); setTimeout(() => w.postMessage({ tipo: 'rmd-sp-respuesta', id: d.id, estado: 200, texto: 'ok', cargador: conAcuse ? v : undefined }), ms); };
const t0 = Date.now();
{ // 1. viejo + 1.11.0 que tarda 4 s: gana la respuesta real (antes ganaba el viejo a los 2,5 s)
  const c = entorno({ 'data-rmd-cargador': '1.11.0', 'data-rmd-cargador-max': '1.11.0', 'data-rmd-cargador-viejo': '1.7.0' }, [viejo, nuevo(4000)]);
  const r = await c.spPedir('POST', 'https://medifarmaperu.softexpert.app/x');
  ok(r.estado === 200, `1. cargador viejo + 1.11.0 lento (4 s): respuesta real ${r.estado}`);
}
{ // 2. viejo + 1.10.0 (sin acuse) que tarda 4 s: también gana la real (espera hasta 20 s)
  const c = entorno({ 'data-rmd-cargador': '1.10.0', 'data-rmd-cargador-max': '1.10.0' }, [viejo, nuevo(4000, false)]);
  const r = await c.spPedir('POST', 'https://medifarmaperu.softexpert.app/x');
  ok(r.estado === 200, `2. cargador viejo + 1.10.0 lento (4 s): respuesta real ${r.estado}`);
}
{ // 3. el 1.11.0 mismo rechaza: es definitivo y llega al instante
  const rechaza = (d, w) => w.postMessage({ tipo: 'rmd-sp-respuesta', id: d.id, estado: 400, texto: 'pedido no permitido por el cargador', cargador: '1.11.0' });
  const c = entorno({ 'data-rmd-cargador': '1.11.0', 'data-rmd-cargador-max': '1.11.0' }, [viejo, rechaza]);
  const t = Date.now(); const r = await c.spPedir('GET', 'https://x/otra');
  ok(r.estado === 400 && Date.now() - t < 1000, `3. rechazo firmado por el cargador más nuevo: inmediato (${Date.now() - t} ms)`);
}
{ // 4. solo un cargador viejo: sigue respondiendo «no permitido» a los 2,5 s
  const c = entorno({ 'data-rmd-cargador': '1.7.0' }, [viejo]);
  const r = await c.spPedir('GET', 'https://x/otra');
  ok(r.estado === 400, '4. solo cargador viejo: no permitido');
}
{ // 5. avisos: nunca piden una versión menor a la instalada
  const c = entorno({ 'data-rmd-cargador': '1.10.0', 'data-rmd-cargador-viejo': '1.7.0' }, []);
  const a = c.aviso('1.9.0', 'este pedido a SoftExpert');
  ok(/Tienes el cargador 1\.10\.0/.test(a) && /\(1\.7\.0\)/.test(a) && !/hace falta el cargador 1\.9\.0/.test(a), `5. con 1.10.0 instalado: «${a}»`);
  const b = entorno({ 'data-rmd-cargador': '1.7.0' }, []).aviso('1.9.0', 'este pedido a SoftExpert');
  ok(/hace falta el cargador 1\.9\.0 o superior/.test(b) && /tiene el 1\.7\.0/.test(b), `5. con 1.7.0: «${b}»`);
}
console.log(fallos.length ? `\n${fallos.length} falla(s)` : `\nTodo pasa (${Math.round((Date.now() - t0) / 1000)} s).`);
process.exit(fallos.length ? 1 : 0);
