// Prueba del plan de «Actualizar RMD en Línea» extendido (1.217.0): textos corregidos y filas agregadas en las OP no cerradas.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const src = readFileSync(new URL('../rmd-ui-mejoras.user.js', import.meta.url), 'utf8');
const corte = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return src.slice(i, j); };
const codigo = corte('  const CAMPOS_REGISTRADO', '  window.__rmdStats.filaRegistrada') + corte('  const pasoFirmado', '\n  const NOTIF_TIPO') + corte('  const NOTIF_TIPO', '  window.__rmdStats.planEnLineaPuro');
const { planEnLineaPuro, filaRegistrada } = new Function('OP_CERRADA', 'crypto', codigo + '; return { planEnLineaPuro, filaRegistrada };')(478, { randomUUID: () => 'id' + Math.random().toString(36).slice(2) });
let n = 0; const t = (nom, f) => { f(); n++; console.log('ok', nom); };
const P = (id, codigo) => ({ pasoId: id, codigo, descripcion: 'TEXTO ' + codigo });
const maestro = {
  estr: [{ mdEstructuraId: 'E1', estructuraId_estructuraId: 'S-PROC', orden: 5 }],
  pasos: [
    { mdEstructuraPasoId: 'A', mdEstructuraPasoIdDepende: 'A', mdEstructuraId_mdEstructuraId: 'E1', orden: 1, pasoId_pasoId: 'p1', pasoId: P('p1', 1), tipoDatoId_iMaestraId: 438 },
    { mdEstructuraPasoId: 'B', mdEstructuraPasoIdDepende: 'B', mdEstructuraId_mdEstructuraId: 'E1', orden: 2, pasoId_pasoId: 'p2nuevo', pasoId: P('p2nuevo', 22), tipoDatoId_iMaestraId: 438 },
    { mdEstructuraPasoId: 'C', mdEstructuraPasoIdDepende: 'C', mdEstructuraId_mdEstructuraId: 'E1', orden: 3, pasoId_pasoId: 'p3', pasoId: P('p3', 3), tipoDatoId_iMaestraId: 438, dependeMdEstructuraPasoId: 'B' },
    { mdEstructuraPasoId: 'N', mdEstructuraPasoIdDepende: 'N', mdEstructuraId_mdEstructuraId: 'E1', orden: 4, pasoId_pasoId: 'p4', pasoId: P('p4', 4), tipoDatoId_iMaestraId: 447 },
  ],
  pms: [
    { mdEstructuraPasoInsumoPasoId: 'm1', mdEstructuraPasoInsumoPasoIdAct: 'm1', pasoId_mdEstructuraPasoId: 'A', orden: 1, pasoHijoId_pasoId: 'h1nuevo', pasoHijoId: P('h1nuevo', 11) },
    { mdEstructuraPasoInsumoPasoId: 'm2', mdEstructuraPasoInsumoPasoIdAct: 'm2', pasoId_mdEstructuraPasoId: 'C', orden: 1, pasoHijoId_pasoId: 'h2', pasoHijoId: P('h2', 12) },
    { mdEstructuraPasoInsumoPasoId: 'm3', mdEstructuraPasoInsumoPasoIdAct: 'm3', pasoId_mdEstructuraPasoId: 'A', orden: 2, pasoHijoId_pasoId: 'h3', pasoHijoId: P('h3', 13), estructuraRecetaInsumoId_estructuraRecetaInsumoId: 'R1' },
  ],
};
const op = (est, registrado = {}) => ({
  rmd: { rmdId: 'R' + est, ordenSAP: '27' + est, estadoIdRmd_iMaestraId: est },
  estr: [{ rmdEstructuraId: 'RE1', estructuraId_estructuraId: 'S-PROC', orden: 5, fraccion: 1 }],
  pasos: [
    { rmdEstructuraPasoId: 'oA', mdEstructuraPasoIdDepende: 'A', rmdEstructuraId_rmdEstructuraId: 'RE1', orden: 1, pasoId_pasoId: 'p1', pasoId: P('p1', 1), fraccion: 1, ...(registrado.A || {}) },
    { rmdEstructuraPasoId: 'oB', mdEstructuraPasoIdDepende: 'B', rmdEstructuraId_rmdEstructuraId: 'RE1', orden: 2, pasoId_pasoId: 'p2viejo', pasoId: P('p2viejo', 2), fraccion: 1, ...(registrado.B || {}) },
  ],
  pms: [{ rmdEstructuraPasoInsumoPasoId: 'om1', mdEstructuraPasoInsumoPasoIdAct: 'm1', pasoId_rmdEstructuraPasoId: 'oA', orden: 1, pasoHijoId_pasoId: 'h1viejo', pasoHijoId: P('h1viejo', 10), fraccion: 1, ...(registrado.m1 || {}) }],
});
t('fila registrada', () => {
  assert.equal(filaRegistrada({ realizadoPor: null }), false);
  assert.equal(filaRegistrada({ realizadoPorUser: 'JCHAMPAL' }), true);
  assert.equal(filaRegistrada({ contModif: 1 }), true);
  assert.equal(filaRegistrada({ flagEditado2: false, texto: '' }), false);
});
t('OP abierta: textos y filas nuevas', () => {
  const pl = planEnLineaPuro(maestro, [op(475)], { usuario: 'U', uuid: (() => { let i = 0; return () => 'n' + (++i); })() });
  assert.deepEqual(pl.actualizar.map((x) => [x.tabla, x.id, x.datos.pasoId_pasoId || x.datos.pasoHijoId_pasoId]), [['RMD_ES_PASO', 'oB', 'p2nuevo'], ['RMD_ES_PASO_INSUMO_PASO', 'om1', 'h1nuevo']]);
  const c = pl.crear.find((x) => x.tabla === 'RMD_ES_PASO');
  assert.equal(c.datos.mdEstructuraPasoIdDepende, 'C'); assert.equal(c.datos.rmdEstructuraId_rmdEstructuraId, 'RE1'); assert.equal(c.datos.dependeRmdEstructuraPasoId, 'B'); assert.equal(c.datos.usuarioRegistro, 'U');
  const pm = pl.crear.find((x) => x.tabla === 'RMD_ES_PASO_INSUMO_PASO');
  assert.equal(pm.datos.pasoId_rmdEstructuraPasoId, c.datos.rmdEstructuraPasoId); assert.equal(pm.datos.mdEstructuraPasoInsumoPasoIdAct, 'm2');
  assert.equal(pl.crear.indexOf(c) < pl.crear.indexOf(pm), true);
  assert.ok(pl.omitidos.some((x) => /Notificación/.test(x.motivo)));
  assert.ok(pl.omitidos.some((x) => /insumo/.test(x.motivo)));
});
t('OP cerrada no se toca', () => {
  const pl = planEnLineaPuro(maestro, [op(478)], {});
  assert.equal(pl.crear.length + pl.actualizar.length, 0); assert.equal(pl.ops[0].cerrada, true);
});
t('filas ya registradas se omiten', () => {
  const pl = planEnLineaPuro(maestro, [op(475, { B: { realizadoPor: 'X' }, m1: { texto: 'algo' } })], {});
  assert.equal(pl.actualizar.length, 0);
  assert.ok(pl.omitidos.filter((x) => /ya registrado/.test(x.motivo)).length === 2);
});
t('paso nuevo antes de uno registrado se omite', () => {
  const o = op(475); o.pasos.push({ rmdEstructuraPasoId: 'oZ', mdEstructuraPasoIdDepende: 'Z', rmdEstructuraId_rmdEstructuraId: 'RE1', orden: 9, pasoId_pasoId: 'pz', fraccion: 1, vistoBueno: 'V' });
  const pl = planEnLineaPuro(maestro, [o], {});
  assert.ok(!pl.crear.some((x) => x.datos.mdEstructuraPasoIdDepende === 'C'));
  assert.ok(pl.omitidos.some((x) => /su paso no está en la OP/.test(x.motivo)));
});
t('proceso menor nuevo bajo paso abierto pero no firmado', () => {
  const m = { ...maestro, pms: [...maestro.pms, { mdEstructuraPasoInsumoPasoId: 'm4', mdEstructuraPasoInsumoPasoIdAct: 'm4', pasoId_mdEstructuraPasoId: 'A', orden: 3, pasoHijoId_pasoId: 'h4', pasoHijoId: P('h4', 14) }] };
  let pl = planEnLineaPuro(m, [op(475, { A: { realizadoPorUser: 'JCHAMPAL', contModif: 1, flagEditado2: true } })], {});
  assert.ok(pl.crear.some((x) => x.datos.mdEstructuraPasoInsumoPasoIdAct === 'm4' && x.datos.pasoId_rmdEstructuraPasoId === 'oA'));
  pl = planEnLineaPuro(m, [op(475, { A: { realizadoPor: 'X' } })], {});
  assert.ok(!pl.crear.some((x) => x.datos.mdEstructuraPasoInsumoPasoIdAct === 'm4') && pl.omitidos.some((x) => /firmó/.test(x.motivo)));
});
console.log(`${n} pruebas OK`);
