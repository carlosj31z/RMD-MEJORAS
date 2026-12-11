// v1.190.0: un código de RMD repetido en dos masters (2202609647 MUCOVIT v2 Ingresado / BUCOXIDINA v4 Cancelado) no une sus linajes.
// Uso: node tampermonkey/pruebas/qa_linaje_repetido.mjs
import fs from 'fs';
const src = fs.readFileSync(new URL('../rmd-ui-mejoras.user.js', import.meta.url), 'utf8');
const corta = (ini, finRe) => { const i = src.indexOf(ini); if (i < 0) throw new Error('no está ' + ini); const j = src.slice(i).search(finRe); return src.slice(i, i + j); };
const codigo = corta('  function codigosRmdRepetidos(mds) {', /\n  \/\/ v1\.127\.0: la última versión/);
const f = new Function(`const norm = (t) => (t || '').replace(/\\s+/g, ' ').trim(); const NORM = (t) => norm(t).toUpperCase();
  const SIN_ACENTOS = (t) => NORM(t).normalize('NFD').replace(/[\\u0300-\\u036f]/g, '');
  const ESTADO_INACTIVO = 'INACTIVO'; const ESTADOS_UV = ['Autorizado', 'Ingresado', 'Suspendido', 'Inactivo'], ESTADOS_SOLIC_UV = ['Solicitado', 'Solicitud Aprobada'];
  const estadoUV = (m) => (m.estadoIdRmd && m.estadoIdRmd.contenido) || '';
  ${codigo}; return { ultimasVersiones, codigosRmdRepetidos };`)();
let id = 0; const md = (codigo, version, estado, descripcion, nivelTxt, extra = {}) => ({ mdId: 'id' + (++id), codigo, version, estadoIdRmd: { contenido: estado }, descripcion, nivelTxt, sucursalId_iMaestraId: 'P2', areaRmdTxt: nivelTxt, fechaRegistro: '2026-12-10', ...extra });
const M = 'MUCOVIT CRM TUB10g CJA x1 MG', B = 'BUCOXIDINA 0.05% MANTENIM ENJ BUCAL FCO300mL(P)';
const b1 = md('19099', 1, 'Suspendido', B, 'ENVASE'), b2 = md('2202301423', 2, 'Suspendido', B, 'ENVASE', { codigoversionprincipal: '19099' });
const b3 = md('2202504658', 3, 'Suspendido', B, 'ENVASE', { codigoversionprincipal: '19099' });
const bC = md('2202609647', 4, 'Cancelado', B, 'ENVASE', { codigoversionprincipal: '19099', mdIdVersionAnt: b3.mdId });
const b4 = md('2202609649', 4, 'Ingresado', B, 'ENVASE', { codigoversionprincipal: '19099', mdIdVersionAnt: b3.mdId });
const m1 = md('2202506224', 1, 'Suspendido', M, 'ACONDICIONADO');
const m2 = md('2202609647', 2, 'Ingresado', M, 'ACONDICIONADO', { codigoversionprincipal: '2202506224', mdIdVersionAnt: m1.mdId });
const todos = [b1, b2, b3, bC, b4, m1, m2];
let ok = 0, mal = 0; const prueba = (n, c) => { if (c) ok++; else { mal++; console.log('FALLA', n); } };
prueba('detecta el código repetido', f.codigosRmdRepetidos(todos).has('2202609647') && f.codigosRmdRepetidos(todos).size === 1);
const uv = f.ultimasVersiones(todos), lin = uv.linajes;
const linDe = (m) => lin.find((l) => l.vs.includes(m));
prueba('MUCOVIT v2 en su propio master con su v1', linDe(m2) === linDe(m1) && !linDe(m2).vs.includes(b4));
prueba('MUCOVIT v2 es la última versión de su master', linDe(m2).u === m2);
prueba('BUCOXIDINA sigue junta y su última es 2202609649', linDe(b4) === linDe(b1) && linDe(b4).u === b4 && linDe(b4).vs.includes(bC));
prueba('dos masters en la salida', uv.filter((x) => x.md === m2 || x.md === b4).length === 2);
// sin código repetido, el comportamiento de siempre (unión por código de versión principal)
id = 100; const x1 = md('111', 1, 'Autorizado', 'PRODUCTO X', 'FABRICACION'), x2 = md('222', 2, 'Ingresado', 'PRODUCTO X NUEVO NOMBRE', 'FABRICACION', { codigoversionprincipal: '111' });
const uv2 = f.ultimasVersiones([x1, x2]);
prueba('sin repetidos se une por código principal como antes', uv2.linajes.length === 1 && uv2.linajes[0].u === x2);
console.log(`${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
