// Fórmulas configuradas en la Edición rápida (dt.fx): revisión en el núcleo (evaluarFx, avisos k «fx»), cambio de configuración y filas de
// MD_ES_FORMULA_PASO que escribe el ingreso.
// Sin portal ni navegador: solo Node 18+ (SAP simulado).
//     node tampermonkey/pruebas/qa_formulas_edicion.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const fuente = fs.readFileSync(path.join(aqui, '..', 'rmd-ui-mejoras.user.js'), 'utf8');
const corte = (a, b) => { const i = fuente.indexOf(a), j = fuente.indexOf(b, i); if (i < 0 || j < 0) throw new Error('no encuentro ' + a); return fuente.slice(i, j); };
const PPN = new Function(corte('  function ppNucleo() {', '  const PPN = ppNucleo();') + '\nreturn ppNucleo();')();
const region = corte('  function ppItemDe(arbol, id) {', '  async function ppVerificarIngreso(');
const ejecutar = corte('  async function ppEjecutarIngreso(', '  // Deshacer: inversas');

// SAP simulado
const BD = { PASO: [], MD_ES_PASO: [], MD_ES_FORMULA_PASO: [], MD_ES_RE_INSUMO: [] };
const coincide = (r, f) => { if (!f) return true; if (f.filters) return f.and === false ? f.filters.some((y) => coincide(r, y)) : f.filters.every((y) => coincide(r, y)); return String(r[f.path]) === String(f.value); };
function Filter(a, op, v) { if (typeof a === 'object') { this.filters = a.filters; this.and = a.and; } else { this.path = a; this.op = op; this.value = v; } }
const escritas = [];
const modelo = { read: (ruta, o) => o.success({ results: (BD[ruta.slice(1)] || []).filter((r) => (o.filters || []).every((f) => coincide(r, f))) }), callFunction: (u, o) => o.success({ obtenerCodigoCorrelativo: '777001' }) };
const stubs = {
  PPN, on: () => false, sap: { ui: { require: () => Filter, model: { Filter, FilterOperator: {} } } },
  leerTodoDe: async (m, ent, filtros) => (BD[ent] || []).filter((r) => (filtros || []).every((f) => coincide(r, f))),
  leerPorIds: async (m, ent, campo, ids) => (BD[ent] || []).filter((r) => ids.includes(r[campo])),
  nombresEtiqueta: async () => new Map(), etiquetaChoca: () => false, usuarioVisible: (u) => u, norm: (t) => (t || '').replace(/\s+/g, ' ').trim(),
  document: { addEventListener() {}, querySelectorAll: () => [] }, ppLimpio: (t) => String(t == null ? '' : t).trim(), ppNulo: (v) => (v == null || v === '' ? null : v), window: { crypto: null, __rmdStats: {} },
  modeloEscribir: async (m, tipo, ruta, datos) => { escritas.push({ tipo, ruta, datos }); },
};
// lo que no está simulado (página, ventanas) es una función vacía; los globales de JavaScript se usan tal cual
const vacio = new Proxy(function () {}, { get: (f, k) => (k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : vacio), apply: () => vacio, set: () => true });
const scope = new Proxy(stubs, { has: (o, k) => typeof k === 'string' && (k in o || !(k in globalThis)), get: (o, k) => (typeof k === 'symbol' ? undefined : k in o ? o[k] : vacio) });
const mod = new Function('scope', `with (scope) { ${region}\n${ejecutar}\n return { ppPlanEscritura, ppEjecutarIngreso }; }`)(scope);

let fallas = 0;
const ok = (nombre, cond, detalle = '') => { console.log((cond ? 'PASA  ' : 'FALLA ') + nombre + (cond || !detalle ? '' : ' — ' + detalle)); if (!cond) fallas++; };
const dt = (tipo, dec = '3') => ({ tipo, dec, edit: true, cc: false, mov: false, genpp: false, color: null, clv: null, puesto: null, pmop: false, dep: '', depTxt: '' });

// RMD: FABRICACION (4.4.1 con un insumo y un proceso menor de peso), RENDIMIENTO 4.5.1 – 4.5.5
const fab = [
  { id: 'f1', pasoId: 'P100', codigo: '100', texto: 'PESAR EL GRANEL:', orden: 1, tipo: 446, dt: dt(446, '0'), pm: [
    { id: 'm1', pasoId: 'P200', codigo: '200', texto: 'PESO DEL GRANEL (kg):', orden: 1, tipo: 438, dt: dt(438) },
    { id: 'm2', codigo: null, texto: 'ALCOHOL ETILICO', insumo: true, comp: '1000000902', cant: '6.000', um: 'L', orden: 2, tipo: 438, insId: 'R1' }] },
  { id: 'f2', pasoId: 'P101', codigo: '101', texto: 'TARA DEL ENVASE (kg):', orden: 2, tipo: 433, dt: dt(433, '0'), pm: [] },
];
const ren = [
  { id: 'r1', pasoId: 'P5533', codigo: '5533', texto: 'CANTIDAD TEORICA (kg):', orden: 1, tipo: 445, dt: dt(445), pm: [] },
  { id: 'r2', pasoId: 'P181147', codigo: '181147', texto: 'CANTIDAD MUESTREADA (kg):', orden: 2, tipo: 448, dt: dt(448), pm: [] },
  { id: 'r3', pasoId: 'P5218', codigo: '5218', texto: 'CANTIDAD ENTREGADA (kg) :', orden: 3, tipo: 450, dt: dt(450), pm: [] },
  { id: 'r4', pasoId: 'P5275', codigo: '5275', texto: 'CANTIDAD OBTENIDA (kg) (4.5.2 + 4.5.3):', orden: 4, tipo: 445, dt: dt(445), pm: [] },
  { id: 'r5', pasoId: 'P17840', codigo: '17840', texto: 'MERMA DE FABRICACION (kg) (4.5.1 - 4.5.4):', orden: 5, tipo: 445, dt: dt(445), pm: [] },
];
const arbol = () => ({ estructuras: [{ id: 'E', estructuraId: 'EP', nombre: 'PROCEDIMIENTO', tipo: 487, pasos: [], equipos: [], utensilios: [], insumos: [], espec: [], etiquetas: [
  { id: 'T4', etiquetaId: 'ET4', nombre: 'FABRICACION', pasos: JSON.parse(JSON.stringify(fab)) }, { id: 'T5', etiquetaId: 'ET5', nombre: 'RENDIMIENTO', pasos: JSON.parse(JSON.stringify(ren)) }] }] });
let k = 0; const t = (padre, orden, valor, fila, pm) => ({ mdFormulaPaso: 'FX' + (++k), pasoPadreId_mdEstructuraPasoId: padre, orden, activo: true, esPaso: !!fila, bFlagPM: !!pm, valor, pasoFormulaId_mdEstructuraPasoId: pm ? null : fila || null, pasoFormulaIdPM_mdEstructuraPasoInsumoPasoId: pm ? fila : null });
BD.MD_ES_FORMULA_PASO = [
  t('r1', 1, '200', 'm1', true), t('r1', 2, '+'), t('r1', 3, '101', 'f2'), t('r1', 4, '+'), t('r1', 5, null, 'm2', true),   // 4.5.1 = peso + tara + insumo
  t('r4', 1, '181147', 'r2'), t('r4', 2, '+'), t('r4', 3, '9999', 'r3'),                                                    // 4.5.4 = 4.5.2 + 4.5.3 (código viejo en 4.5.3)
  t('r5', 1, '5533', 'r1'), t('r5', 2, '-'), t('r5', 3, '5275', 'r4')];
BD.PASO = [{ pasoId: 'P300', codigo: '300', descripcion: 'PESO NETO DEL GRANEL (kg):', tipoDatoId_iMaestraId: 433, activo: true, estructuraId_estructuraId: 'EP', etiquetaId_etiquetaId: 'ET4' }];
BD.MD_ES_RE_INSUMO = [{ estructuraRecetaInsumoId: 'R1', Component: '1000000902', Maktx: 'ALCOHOL ETILICO', CompUnit: 'L', cantidadRm: '6.000', mdRecetaId_mdRecetaId: 'RC', activo: true }];

const datos = { rmd: { mdId: 'MD1', codigo: '2202609431', version: 6 }, tipos: { 433: 'Texto', 438: 'Números', 445: 'Fórmula', 446: 'Sin tipo de dato', 448: 'MuestraCC', 450: 'Entrega' }, arbol: arbol(), catalogo: { estr: [['EP', 'PROCEDIMIENTO']], etq: [['ET4', 'FABRICACION'], ['ET5', 'RENDIMIENTO']], pasos: '300\t0\t0\t433\tPESO NETO DEL GRANEL (kg):\n' } };
const an = (trabajo) => ({ destino: { mdId: 'MD1', codigo: '2202609431', version: 6, estadoIdRmd_iMaestraId: 467 }, enSap: [], avisos: new Map(), cambios: [{ accion: 'cambiar' }], actual: arbol(), mapa: null });
const lista = (tr, n) => tr.estructuras[0].etiquetas[n].pasos;


const numerado = (tr) => { tr.estructuras[0].numeracion = true; tr.estructuras[0].orden = 1; tr.estructuras[0].etiquetas.forEach((t, i) => { t.orden = i + 4; }); return tr; };
const fxDe = (tr, id) => { let r = null; tr.estructuras[0].etiquetas.forEach((t) => t.pasos.forEach((p) => { if (p.id === id) r = p; })); return r; };
// núcleo
{ const tr = numerado(arbol()), r4 = fxDe(tr, 'r4');
  r4.dt.fx = [{ k: 'p', id: 'r2', v: '181147' }, { k: 'op', v: '+' }, { k: 'p', id: 'r3', v: '5218' }];
  const idx = PPN.fxIndice(tr.estructuras); let ev = PPN.evaluarFx(r4, idx);
  ok('fórmula correcta: usa lo que cita la descripción', ev.estado === 'ok' && ev.errores === 0, JSON.stringify([ev.estado, ev.corto, ev.generales]));
  ok('numera como el RMD (1.5.2 + 1.5.3)', /1\.5\.2 \+ 1\.5\.3/.test(ev.corto), ev.corto);
  r4.dt.fx = [{ k: 'p', id: 'f2', v: '101' }, { k: 'op', v: '+' }, { k: 'p', id: 'r5', v: '17840' }];
  ev = PPN.evaluarFx(r4, idx);
  ok('paso Texto: error', ev.partes[0].errores.some((e) => /no registra un número/.test(e)));
  ok('paso posterior: error', ev.partes[2].errores.some((e) => /después/.test(e)));
  ok('no cita lo que dice la descripción: aviso', ev.generales.some((g) => !g.error && /cita/.test(g.txt)));
  r4.dt.fx = [{ k: 'p', id: 'r2', v: '181147' }, { k: 'p', id: 'r3', v: '5218' }, { k: 'op', v: '+' }];
  ev = PPN.evaluarFx(r4, idx);
  ok('falta signo / termina en signo: errores', ev.partes[1].errores.length === 1 && ev.generales.some((g) => g.error && /termina en un signo/.test(g.txt)));
  r4.dt.fx = [{ k: 'p', id: 'xx', v: '1' }];
  ok('paso que ya no está: error', PPN.evaluarFx(r4, idx).partes[0].errores.some((e) => /ya no está/.test(e)));
  r4.dt.fx = [];
  ok('sin términos: error', PPN.evaluarFx(r4, idx).estado === 'vacia');
  const sug = PPN.fxDeDescripcion(r4, idx);
  ok('«Usar lo que cita la descripción» = r2 + r3', sug && sug.map((t) => t.id || t.v).join(' ') === 'r2 + r3', JSON.stringify(sug));
  const av = PPN.avisos(tr, { dt: true, base: arbol().estructuras });
  ok('avisos k fx en la fórmula vacía', (av.get('r4') || []).some((a) => a.k === 'fx' && a.nivel === 'error'), JSON.stringify(av.get('r4')));
  const b = arbol(); fxDe(b, 'r4').dt.fx = [{ k: 'p', id: 'r2', v: '181147' }];
  r4.dt.fx = [{ k: 'p', id: 'r2', v: '181147' }, { k: 'op', v: '+' }, { k: 'p', id: 'r3', v: '5218' }];
  const dc = PPN.dtCambios(fxDe(b, 'r4'), r4, 'paso');
  ok('dtCambios trae «Fórmula»', dc.some((c) => c.k === 'fx' && c.antes === '181147' && c.despues === '181147 + 5218'), JSON.stringify(dc));
  const nb = PPN.numerar(numerado(b).estructuras), nw = PPN.numerar(tr.estructuras);
  const dn = PPN.dtCambios(fxDe(b, 'r4'), r4, 'paso', null, nb, nw).find((c) => c.k === 'fx');
  ok('«Cambios por guardar» muestra la fórmula con su numeración', dn && dn.antes === '1.5.2' && dn.despues === '1.5.2 + 1.5.3', JSON.stringify(dn));
}
// ingreso: 4.5.4 = 4.5.2 + 4.5.3 pasa a (4.5.2 + 4.5.3) * 100 / CT
{ const d2 = { ...datos, arbol: arbol() }; const lee = (tr) => { tr.estructuras[0].etiquetas.forEach((t) => t.pasos.forEach((p) => { if (+p.tipo === 445) p.dt.fx = BD.MD_ES_FORMULA_PASO.filter((g) => g.pasoPadreId_mdEstructuraPasoId === p.id).map((g) => (g.esPaso ? { k: 'p', id: g.bFlagPM ? g.pasoFormulaIdPM_mdEstructuraPasoInsumoPasoId : g.pasoFormulaId_mdEstructuraPasoId, v: g.valor } : { k: 'op', v: g.valor })); })); return tr; };
  lee(d2.arbol); const tr = lee(arbol()), r4 = fxDe(tr, 'r4');
  r4.dt.fx = [{ k: 'op', v: '(' }, { k: 'p', id: 'r2', v: '181147' }, { k: 'op', v: '+' }, { k: 'p', id: 'r3', v: '5218' }, { k: 'op', v: ')' }, { k: 'op', v: '*' }, { k: 'c', v: '100' }, { k: 'op', v: '/' }, { k: 'ct' }];
  escritas.length = 0;
  const plan = await mod.ppPlanEscritura(d2, { trabajo: tr }, an(tr), modelo, 'PRUEBA');
  const fx = plan.ops.filter((o) => o.accion === 'Fórmula');
  ok('sin bloqueos', !plan.bloqueos.length, plan.bloqueos.join(' | '));
  const cr = fx.filter((o) => o.tipo === 'create'), ord = fx.filter((o) => o.datos && o.datos.orden != null && o.tipo !== 'create'), baja = fx.filter((o) => o.datos && o.datos.activo === false);
  ok('reusa 181147 y +, crea 7 y quita el término con código viejo', cr.length === 7 && baja.length === 1 && /FX8/.test(baja[0].ruta), JSON.stringify(fx.map((o) => [o.ruta, o.datos])));
  ok('las filas reusadas en su mismo orden no se tocan', !ord.length, JSON.stringify(ord.map((o) => [o.ruta, o.datos])));
  ok('filas nuevas como onTxFormulaPaso', cr.every((o) => o.datos.pasoPadreId_mdEstructuraPasoId === 'r4' && o.datos.mdFormulaPaso && o.datos.activo === true && o.datos.mdId_mdId === 'MD1' && o.datos.usuarioRegistro === 'PRUEBA')
    && cr.map((o) => o.datos.orden).join() === '0,3,4,5,6,7,8', JSON.stringify(cr.map((o) => [o.datos.orden, o.datos.valor])));
  const c3 = cr.find((o) => o.datos.valor === '5218'), cct = cr.find((o) => o.datos.valor === 'CT'), cp = cr.find((o) => o.datos.valor === '(');
  ok('término paso: esPaso + pasoFormulaId', c3 && c3.datos.esPaso === true && c3.datos.pasoFormulaId_mdEstructuraPasoId === 'r3' && !c3.datos.bFlagPM);
  ok('CT y signos: esPaso false', cct && cct.datos.esPaso === false && cp && cp.datos.esPaso === false && cp.datos.pasoFormulaId_mdEstructuraPasoId === undefined);
  ok('el paso queda flagModif', plan.ops.some((o) => o.ruta === "/MD_ES_PASO('r4')" && o.datos.flagModif === true));
  ok('«Deshacer ingreso» devuelve flagModif a como estaba', plan.ops.some((o) => o.ruta === "/MD_ES_PASO('r4')" && o.inv && o.inv.datos.flagModif === false));
  ok('el término viejo 9999 de 4.5.4 no se corrige aparte', !fx.some((o) => /FX8/.test(o.ruta) && o.datos.valor === '5218'));
  r4.dt.fx = [{ k: 'p', id: 'r2', v: '181147' }];
  const p2 = await mod.ppPlanEscritura(d2, { trabajo: tr }, an(tr), modelo, 'PRUEBA'), fx2 = p2.ops.filter((o) => o.accion === 'Fórmula' && /CANTIDAD OBTENIDA/.test(o.desc) && o.ruta.startsWith('/MD_ES_FORMULA'));
  ok('menos términos: las que sobran se desactivan y la que queda pasa al orden 0', fx2.filter((o) => o.datos.activo === false).length === 2 && fx2.some((o) => /FX6/.test(o.ruta) && o.datos.orden === 0 && Object.keys(o.datos).length === 1), JSON.stringify(fx2.map((o) => [o.ruta, o.datos])));
  r4.dt.fx = [{ k: 'p', id: 'm1', v: '200' }];
  const p3 = await mod.ppPlanEscritura(d2, { trabajo: tr }, an(tr), modelo, 'PRUEBA'), f3 = p3.ops.find((o) => o.tipo === 'create' && /CANTIDAD OBTENIDA/.test(o.desc));
  ok('término de proceso menor: bFlagPM, padre y id del proceso menor', f3 && f3.datos.bFlagPM === true && f3.datos.pasoFormulaId_mdEstructuraPasoId === 'f1' && f3.datos.pasoFormulaIdPM_mdEstructuraPasoInsumoPasoId === 'm1' && f3.datos.valor === '200', JSON.stringify(f3 && f3.datos));
  const sin = await mod.ppPlanEscritura(d2, { trabajo: lee(arbol()) }, an(tr), modelo, 'PRUEBA');
  ok('sin cambio de fórmula no se reescribe nada', !sin.ops.some((o) => /fórmula «CANTIDAD OBTENIDA.*(término|marcar)/.test(o.desc)));
}
console.log(fallas ? `\n${fallas} prueba(s) fallaron` : '\nTodas las pruebas pasaron'); process.exit(fallas ? 1 : 0);
