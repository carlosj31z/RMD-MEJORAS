// Lista principal agrupada por versiones (1.247.0, 1.249.0): agruparVersiones / filasAgrupadas.
// Uso: node tampermonkey/pruebas/qa_agrupar_versiones.mjs
import fs from 'fs';
const src = fs.readFileSync(new URL('../rmd-ui-mejoras.user.js', import.meta.url), 'utf8');
const corta = (ini, finRe) => { const i = src.indexOf(ini); if (i < 0) throw new Error('no está ' + ini); const j = src.slice(i).search(finRe); return src.slice(i, i + j); };
const codigo = corta('  const FORMAS_UV = ', /\n  function ultimasVersiones\(/);
const f = new Function(`const norm = (t) => (t || '').replace(/\\s+/g, ' ').trim(); const NORM = (t) => norm(t).toUpperCase();
  const SIN_ACENTOS = (t) => NORM(t).normalize('NFD').replace(/[\\u0300-\\u036f]/g, '');
  ${codigo}; return { agruparVersiones, filasAgrupadas };`)();
let id = 0; const md = (codigo, version, estado, descripcion, nivelTxt, extra = {}) => ({ mdId: 'id' + (++id), codigo, version, estadoIdRmd: { contenido: estado }, descripcion, nivelTxt, sucursalId_iMaestraId: 'P1', areaRmdTxt: 'LIQUIDOS', fechaRegistro: '2026-12-' + String(10 + id).padStart(2, '0'), ...extra });
let ok = 0, mal = 0; const prueba = (n, c, d) => { if (c) ok++; else { mal++; console.log('FALLA', n, d || ''); } };

// HIERBA LUISA: FAB, ENV y ACO con varias versiones cada una, mezcladas por código
const H = 'HIERBA LUISA FILTRANTE x 25';
const f1 = md('2202500001', 1, 'Suspendido', H, 'FABRICACION'), f2 = md('2202500100', 2, 'Suspendido', H, 'FABRICACION', { mdIdVersionAnt: 'id1' }), f3 = md('2202609001', 3, 'Autorizado', H, 'FABRICACION', { mdIdVersionAnt: 'id2' });
const e1 = md('2202500002', 1, 'Suspendido', H, 'ENVASE'), e2 = md('2202609002', 2, 'Ingresado', H, 'ENVASE');
const a1 = md('2202500003', 1, 'Autorizado', H, 'ACONDICIONADO'), a2c = md('2202609500', 2, 'Cancelado', H, 'ACONDICIONADO');
// renombrado: une por versión anterior aunque cambie la descripción
const r1 = md('2202400010', 1, 'Suspendido', 'MANZANILLA x 20', 'FABRICACION'), r2 = md('2202600010', 2, 'Ingresado', 'MANZANILLA FILTRANTE x 20', 'FABRICACION', { mdIdVersionAnt: r1.mdId });
// misma descripción en otra planta: otro master
const p2 = md('2202609777', 1, 'Ingresado', H, 'FABRICACION', { sucursalId_iMaestraId: 'P2' });
// codigoversionprincipal compartido con otro producto: no une
const o1 = md('2202609888', 1, 'Ingresado', 'OTRO PRODUCTO', 'FABRICACION', { codigoversionprincipal: '2202500001' });
const todos = [f1, f2, f3, e1, e2, a1, a2c, r1, r2, p2, o1].reverse();
const g = f.agruparVersiones(todos);
const grupo = (m) => g.cabezaDe.get(m.mdId);
prueba('FAB en un grupo con la v3 de cabeza', grupo(f1) === f3.mdId && grupo(f2) === f3.mdId && grupo(f3) === f3.mdId);
prueba('anteriores de la FAB en orden v2, v1', g.anteriores.get(f3.mdId).map((m) => m.version).join() === '2,1');
prueba('ENV y ACO son masters aparte', grupo(e1) === e2.mdId && grupo(a1) !== grupo(e1) && grupo(a1) !== grupo(f1));
prueba('cabeza de ACO no es la Cancelada', grupo(a2c) === a1.mdId && g.anteriores.get(a1.mdId)[0] === a2c);
prueba('renombrado unido por versión anterior', grupo(r1) === r2.mdId);
prueba('otra planta = otro master', grupo(p2) === p2.mdId);
prueba('codigoversionprincipal no une productos distintos', grupo(o1) === o1.mdId);
prueba('6 masters', g.cabezas.length === 6);
prueba('un producto junto (FAB, ENV, ACO) y del más reciente al más antiguo', g.cabezas.map((c) => c.codigo).join() === ['2202609888', '2202609777', '2202609001', '2202609002', '2202500003', '2202600010'].join(), g.cabezas.map((c) => c.codigo).join());
const cerradas = f.filasAgrupadas(g, new Set());
prueba('plegado: solo las cabezas', cerradas.length === 6 && cerradas.every((m) => g.anteriores.has(m.mdId)));
const abiertas = f.filasAgrupadas(g, new Set([f3.mdId]));
const i = abiertas.indexOf(f3);
prueba('abierta: anteriores debajo de su cabeza', abiertas.length === 8 && abiertas[i + 1] === f2 && abiertas[i + 2] === f1);
const todasAbiertas = f.filasAgrupadas(g, new Set(g.cabezas.map((c) => c.mdId)));
prueba('todas abiertas = todas las filas', todasAbiertas.length === todos.length && new Set(todasAbiertas).size === todos.length);
prueba('lista vacía', f.agruparVersiones([]).cabezas.length === 0);
prueba('sin descripción no une', f.agruparVersiones([md('1', 1, 'Ingresado', '', 'FABRICACION'), md('2', 1, 'Ingresado', '', 'FABRICACION')]).cabezas.length === 2);
// la cabeza con la misma versión: la de registro más reciente
const s1 = md('3001', 2, 'Suspendido', 'X', 'ENVASE', { fechaRegistro: '2026-01-01' }), s2 = md('3002', 2, 'Ingresado', 'X', 'ENVASE', { fechaRegistro: '2026-02-01' });
prueba('empate de versión: la más reciente', f.agruparVersiones([s1, s2]).cabezas[0] === s2);
// todas canceladas: la más alta
const c1 = md('4001', 1, 'Cancelado', 'Y', 'ENVASE'), c2 = md('4002', 2, 'Cancelado', 'Y', 'ENVASE');
prueba('todas canceladas: la más alta', f.agruparVersiones([c1, c2]).cabezas[0] === c2);
// 1.249.0: mismo código de RMD = mismo master aunque cambie la descripción (pasa mucho en P1)
const n1 = md('2202501111', 1, 'Suspendido', 'AMOXICILINA 500 MG CAP', 'ENVASE'), n2 = md('2202501111', 2, 'Suspendido', 'AMOXIL 500mg CAP x 100', 'ENVASE'), n3 = md('2202501111', 3, 'Ingresado', 'AMOXIL 500 mg CAPSULAS x100', 'ENVASE');
const gn = f.agruparVersiones([n1, n2, n3]);
prueba('renombrado con el mismo código: un master', gn.cabezas.length === 1 && gn.cabezas[0] === n3 && gn.anteriores.get(n3.mdId).length === 2);
// código que SAP repite en masters distintos (otra etapa): no une (caso MUCOVIT / BUCOXIDINA)
const x1 = md('2202609647', 2, 'Ingresado', 'MUCOVIT CRM TUB10g', 'ACONDICIONADO'), x2 = md('2202609647', 4, 'Cancelado', 'BUCOXIDINA 0.05% FCO300mL', 'ENVASE');
prueba('código repetido en otra etapa: dos masters', f.agruparVersiones([x1, x2]).cabezas.length === 2);
// misma versión dos veces con otra descripción: tampoco une
const y1 = md('2202609999', 1, 'Ingresado', 'PRODUCTO A', 'ENVASE'), y2 = md('2202609999', 1, 'Ingresado', 'PRODUCTO B', 'ENVASE');
prueba('misma versión con otra descripción: dos masters', f.agruparVersiones([y1, y2]).cabezas.length === 2);
// versiones completadas: la cabeza es la última aunque la búsqueda solo trajo la v1; grupos sin filas de la búsqueda no salen
const go = f.agruparVersiones([n1, n2, n3, x2], { originales: new Set([n1.mdId]) });
prueba('completadas: cabeza = última versión del master', go.cabezas.length === 1 && go.cabezas[0] === n3);
prueba('completadas: sin filas de la búsqueda no se muestra', !go.cabezaDe.has(x2.mdId));
const ge = f.agruparVersiones([n1, n2, n3], { originales: new Set([n2.mdId]), cabezaEntreOriginales: true });
prueba('filtro de estado: cabeza entre lo que trajo la búsqueda', ge.cabezas[0] === n2 && ge.anteriores.get(n2.mdId).length === 2);
// 1.253.0: sin Canceladas (salvo que la búsqueda pida Estado = Cancelado); siguen uniendo el grupo
const gc = f.agruparVersiones(todos, { sinCancelados: true });
prueba('sin Canceladas: la ACO v2 Cancelada no sale', !gc.cabezaDe.has(a2c.mdId) && gc.anteriores.get(a1.mdId).length === 0 && gc.cabezas.length === 6);
const k1 = md('2202400777', 1, 'Autorizado', 'PRODUCTO C', 'ENVASE'), k2 = md('2202609778', 2, 'Cancelado', 'PRODUCTO C RENOMBRADO', 'ENVASE', { mdIdVersionAnt: k1.mdId }), k3 = md('2202609779', 3, 'Ingresado', 'PRODUCTO C RENOMBRADO', 'ENVASE');
const gcc = f.agruparVersiones([k1, k2, k3], { sinCancelados: true });
prueba('sin Canceladas: la Cancelada une la v1 con la v3', gcc.cabezas.length === 1 && gcc.cabezas[0] === k3 && gcc.anteriores.get(k3.mdId).length === 1 && gcc.anteriores.get(k3.mdId)[0] === k1);
prueba('sin Canceladas: master solo con Canceladas no sale', f.agruparVersiones([md('2202609780', 1, 'Cancelado', 'SOLO CANCELADO', 'ENVASE')], { sinCancelados: true }).cabezas.length === 0);
prueba('sin Canceladas por id de estado 466', f.agruparVersiones([md('2202609781', 1, '', 'X', 'ENVASE', { estadoIdRmd_iMaestraId: 466 })], { sinCancelados: true }).cabezas.length === 0);
console.log(`${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
