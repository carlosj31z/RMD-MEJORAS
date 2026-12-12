// v1.196.0: el avión «Enviar a Status RMD» cuenta las casillas V.B. de las versiones FASE 2/F3 Aut/Ing/Sus (hoja RETIRO VB).
// Uso: node tampermonkey/pruebas/qa_vb_fase2_avion.mjs
import fs from 'fs';
const src = fs.readFileSync(new URL('../rmd-ui-mejoras.user.js', import.meta.url), 'utf8');
const i = src.indexOf('  // ==VB-FASE2-INICIO=='), j = src.indexOf('  // ==VB-FASE2-FIN==');
if (i < 0 || j < 0) throw new Error('no está el bloque VB-FASE2');
// Modelo falso: MD_ESTRUCTURA / MD_ES_PASO / ESTRUCTURA filtrados por mdId.
class Filtro { constructor(a, op, v) { if (typeof a === 'object') { this.filters = a.filters; this.and = a.and; } else { this.p = a; this.op = op; this.v = v; } } }
const ok_ = (f, x) => (f.filters ? (f.and ? f.filters.every((g) => ok_(g, x)) : f.filters.some((g) => ok_(g, x))) : x[f.p] === f.v);
const tablas = {
  ESTRUCTURA: [{ estructuraId: 1, descripcion: 'PROCEDIMIENTO' }, { estructuraId: 2, descripcion: 'NOTAS IMPORTANTES' }],
  MD_ESTRUCTURA: [{ mdEstructuraId: 10, mdId_mdId: 'a', activo: true }, { mdEstructuraId: 11, mdId_mdId: 'a', activo: false }, { mdEstructuraId: 20, mdId_mdId: 'b', activo: true }],
  MD_ES_PASO: [
    { mdId_mdId: 'a', mdEstructuraId_mdEstructuraId: 10, estructuraId_estructuraId: 1, activo: true, vb: true },
    { mdId_mdId: 'a', mdEstructuraId_mdEstructuraId: 10, estructuraId_estructuraId: 1, activo: true, vb: true },
    { mdId_mdId: 'a', mdEstructuraId_mdEstructuraId: 10, estructuraId_estructuraId: 1, activo: false, vb: true },   // paso inactivo
    { mdId_mdId: 'a', mdEstructuraId_mdEstructuraId: 11, estructuraId_estructuraId: 1, activo: true, vb: true },    // estructura inactiva
    { mdId_mdId: 'a', mdEstructuraId_mdEstructuraId: 10, estructuraId_estructuraId: 2, activo: true, vb: true },    // no es PROCEDIMIENTO
    { mdId_mdId: 'b', mdEstructuraId_mdEstructuraId: 20, estructuraId_estructuraId: 1, activo: true, vb: true },
  ],
};
const leerTodoDe = async (m, ent, filtros) => tablas[ent].filter((x) => (filtros || []).every((f) => ok_(f, x)));
const sap = { ui: { model: { Filter: Filtro } } }; sap.ui.require = () => Filtro;
const f = new Function('sap', 'leerTodoDe', `${src.slice(i, j)}; return { vbFase2Objetivo, leerVbFase2ParaStatusRmd };`)(sap, leerTodoDe);
const md = (mdId, codigo, version, estado, obs) => ({ mdId, codigo, version, observacion: obs, estadoIdRmd: { contenido: estado } });
const datos = [md('a', '2202609535', 3, 'Ingresado', 'F2\nCC 26-100'), md('b', '2202609532', 2, 'Autorizado', 'F2R'), md('c', '2202600001', 1, 'Cancelado', 'F2'),
  md('d', '2202600002', 1, 'Autorizado', 'sin fase'), md('e', '', 1, 'Solicitado', 'F2'), md('g', '2202600003', 4, 'Suspendido', 'F3')];
let ok = 0, mal = 0; const prueba = (n, c) => { if (c) ok++; else { mal++; console.log('FALLA', n); } };
const obj = f.vbFase2Objetivo(datos).map((x) => x.mdId).join(',');
prueba('objetivo: F2/F2R/F3 Aut/Ing/Sus con código', obj === 'a,b,g');
const r = await f.leerVbFase2ParaStatusRmd({}, datos);
prueba('a cuenta 2 (sin inactivos ni otra estructura)', r.vb['2202609535|3'] === 2);
prueba('b cuenta 1', r.vb['2202609532|2'] === 1);
prueba('g (F3) cuenta 0', r.vb['2202600003|4'] === 0);
prueba('versiones = 3 y fecha de lectura', r.versiones === 3 && /^\d{4}-\d{2}-\d{2}T/.test(r.leido));
prueba('el avión manda vbFase2 en el maestro', /type: 'RMD_SAP_MAESTRO', v: 1, flujoProd, vbFase2,/.test(src));
prueba('el avión manda el seguimiento silencioso', /silencioso: true/.test(src));
console.log(`${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
