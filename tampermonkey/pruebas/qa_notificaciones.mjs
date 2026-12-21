// Pruebas de «Notificación completa» (bloque ==NOTIF== del userscript, v1.184.0): la regla de Registro al habilitar y de Configuración al
// autorizar (por puesto con pasos de Notificación: SETPRE, PROCESO y SETPOST, cada uno con un paso INICIO y uno FIN) y las sugerencias.
// Caso real: máster 2202609292 v4 (SOLUDEX 5% INY PEBD FCO 1000mL CJAx12 AC03), SETPRE con solo «FECHA / HORA INICIO». Sin portal: solo Node 18+.
//     node tampermonkey/pruebas/qa_notificaciones.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const fuente = fs.readFileSync(path.join(aqui, '..', 'rmd-ui-mejoras.user.js'), 'utf8');
const bloque = (ini, fin) => { const a = fuente.indexOf(ini), b = fuente.indexOf(fin); if (a < 0 || b < a) throw new Error('no encuentro el bloque ' + ini); return fuente.slice(a, b); };
const { revisar, toca, textoEs } = new Function(bloque('// ==NOTIF-INICIO==', '// ==NOTIF-FIN==') + '\nreturn { revisar: revisarNotificaciones, toca: notifCambioToca, textoEs: notifTextoEs };')();

let fallas = 0;
const ok = (nombre, cond, detalle = '') => { console.log((cond ? 'PASA  ' : 'FALLA ') + nombre + (cond || !detalle ? '' : ' — ' + detalle)); if (!cond) fallas++; };

const N = 447, FH = 'FECHA Y HORA';
let id = 0;
const paso = (orden, texto, tipo, clv, puesto, cond) => ({ id: 'p' + (++id), orden, texto, tipo, clv: tipo === N ? clv : null, puesto: tipo === N ? puesto : null, cond });
const completo = (puesto, o0) => [
  paso(o0, 'FECHA / HORA INICIO', N, 'SETPRE', puesto, 'INICIO'), paso(o0 + 1, 'FECHA / HORA FINAL', N, 'SETPRE', puesto, 'FIN'),
  paso(o0 + 2, 'FECHA / HORA INICIO', N, 'PROCESO', puesto, 'INICIO'), paso(o0 + 3, 'FECHA / HORA FINAL', N, 'PROCESO', puesto, 'FIN'),
  paso(o0 + 4, 'FECHA / HORA INICIO', N, 'SETPOST', puesto, 'INICIO'), paso(o0 + 5, 'FECHA / HORA FINAL', N, 'SETPOST', puesto, 'FIN'),
];

ok('N1 Sin pasos de Notificación no hay nada que revisar (Registro deja habilitar)', revisar([paso(1, 'LIMPIEZA', 438), paso(2, 'FECHA / HORA FINAL', FH)], N).problemas.length === 0);
ok('N2 Un puesto con las 3 claves, cada una con INICIO y FIN: sin problemas', revisar(completo('ACOND01', 1), N).problemas.length === 0);
ok('N3 Dos puestos completos: sin problemas', revisar([...completo('ACOND01', 1), ...completo('ACOND02', 10)], N).problemas.length === 0);

// caso 2202609292: SETPRE con solo el INICIO; el «FECHA / HORA FINAL» de después quedó con otro tipo de dato
const caso = completo('ACOND03', 1); const finSetpre = caso[1]; Object.assign(finSetpre, { tipo: 441, clv: null, puesto: null, cond: null });
const r = revisar(caso, N);
ok('N4 SETPRE sin FIN: un problema que dice qué falta', r.problemas.length === 1 && /SETPRE: falta el paso FIN/.test(r.problemas[0].texto), JSON.stringify(r.problemas));
ok('N5 …y sugiere pasar a Notificación el «FECHA / HORA FINAL» siguiente con Clave SETPRE y el mismo puesto (sin condición FIN en el catálogo: lo avisa)',
  r.sugerencias.length === 1 && r.sugerencias[0].id === finSetpre.id && r.sugerencias[0].clave === 'SETPRE' && r.sugerencias[0].puesto === 'ACOND03' && r.sugerencias[0].cond === 'FIN' && r.sugerencias[0].condOk === false, JSON.stringify(r.sugerencias));
const caso2 = completo('ACOND03', 1); Object.assign(caso2[1], { tipo: 441, clv: null, puesto: null });   // conserva la condición FIN del catálogo
ok('N6 Si el paso ya es de condición FIN en el catálogo, la sugerencia no pide cambiar la condición', revisar(caso2, N).sugerencias[0].condOk === true);
ok('N7 Falta una clave entera (sin SETPOST)', revisar(completo('P1', 1).slice(0, 4), N).problemas.some((x) => /falta la clave SETPOST/.test(x.texto)));
ok('N8 Solo PROCESO y SETPOST (quitado todo el SETPRE): falla igual que en Registro', revisar(completo('P1', 1).slice(2), N).problemas.some((x) => /falta la clave SETPRE/.test(x.texto)));
const dos = completo('P1', 1); dos.push(paso(7, 'FECHA / HORA INICIO', N, 'SETPRE', 'P1', 'INICIO'));
ok('N9 Dos INICIO en la misma clave: problema (Configuración pide exactamente 2 pasos)', revisar(dos, N).problemas.some((x) => /hay 2 pasos INICIO/.test(x.texto)));
const sinP = completo('', 1);
ok('N10 Notificación sin Puesto de trabajo: problema', revisar(sinP, N).problemas.some((x) => /sin Puesto de trabajo/.test(x.texto)));
const malaClv = completo('P1', 1); malaClv.push(paso(9, 'X', N, 'OTRA', 'P1', null));
ok('N11 Clave Modelo que no es SETPRE/PROCESO/SETPOST: problema', revisar(malaClv, N).problemas.some((x) => /Clave Modelo OTRA/.test(x.texto)));
const sinCond = completo('P1', 1); sinCond[3].cond = null;
ok('N12 Paso de Notificación sin condición INICIO/FIN en el catálogo: problema', revisar(sinCond, N).problemas.some((x) => /no tiene condición INICIO ni FIN/.test(x.texto)));
const iniFalta = completo('P1', 1); Object.assign(iniFalta[2], { tipo: FH, clv: null, puesto: null, cond: null });
const ri = revisar(iniFalta, N);
ok('N13 Falta el INICIO de PROCESO: sugiere el «FECHA / HORA INICIO» anterior al FIN', ri.sugerencias.length === 1 && ri.sugerencias[0].id === iniFalta[2].id && ri.sugerencias[0].cond === 'INICIO');
ok('N14 Textos: INICIO y FIN se reconocen sin tildes ni barras; uno con los dos no cuenta', textoEs('FIN', 'Fecha/Hora Final') && textoEs('INICIO', 'FECHA Y HORA DE INICIO') && textoEs('FIN', 'HORA DE TÉRMINO') && !textoEs('FIN', 'FECHA / HORA INICIO') && !textoEs('INICIO', 'LIMPIEZA INICIAL'));
ok('N15 Tipo de dato como texto ("447") cuenta igual', revisar(completo('P1', 1).map((f) => ({ ...f, tipo: f.tipo == null ? null : String(f.tipo) })), N).problemas.length === 0);

// ¿el cambio toca la Notificación?
const base = completo('P1', 1);
ok('N16 Quitar un paso de Notificación toca la Notificación', toca(base, base.slice(1), N));
ok('N17 Cambiar el tipo de dato de un paso de Notificación a otro toca', toca(base, base.map((f, i) => (i === 1 ? { ...f, tipo: 441, clv: null, puesto: null } : f)), N));
ok('N18 Cambiar la Clave Modelo o el puesto toca', toca(base, base.map((f, i) => (i === 1 ? { ...f, clv: 'PROCESO' } : f)), N) && toca(base, base.map((f, i) => (i === 1 ? { ...f, puesto: 'P2' } : f)), N));
const otros = [...base, paso(20, 'LIMPIEZA', 438)];
ok('N19 Cambiar un paso que no es de Notificación no toca', !toca(otros, otros.map((f) => (f.texto === 'LIMPIEZA' ? { ...f, tipo: 441 } : f)), N));
ok('N20 Quitar todos los pasos de Notificación toca, y el resultado no tiene problemas (se puede guardar)', toca(base, [], N) && revisar([], N).problemas.length === 0);

// v1.184.0: el orden es por lista; pos = lista y orden en todo el PROCEDIMIENTO (caso 2202609292: INICIO en DOCUMENTACION, FIN en otra lista)
const conPos = [...completo('AGV1AC03', 1).slice(2)].map((f) => ({ ...f, pos: 50000 + f.orden }));
conPos.push({ ...paso(1, 'FECHA/HORA INICIO:', N, 'SETPRE', 'AGV1AC03', 'INICIO'), pos: 10001, lista: 'DOCUMENTACION' });
const finAntes = { ...paso(8, 'FECHA / HORA FINAL:', 436, null, null, 'FIN'), pos: 5008, lista: 'OTRA ANTERIOR' };
const finMat = { ...paso(5, 'FECHA / HORA FINAL:', 436, null, null, 'FIN'), pos: 20005, lista: 'PREPARACION DE LOS MATERIALES' };
const rp = revisar([...conPos, finAntes, finMat], N);
ok('N21 Con pos, el FIN sugerido es el más cercano DESPUÉS del INICIO en el PROCEDIMIENTO (no uno de una lista anterior con orden mayor)', rp.sugerencias.length === 1 && rp.sugerencias[0].id === finMat.id && rp.sugerencias[0].lista === 'PREPARACION DE LOS MATERIALES', JSON.stringify(rp.sugerencias));

// v1.184.0: caso real 2202609292 (listas DOCUMENTACION 1, MAQUINAS 2, MATERIALES 3, ACONDICIONADO 4): entre el INICIO del SETPRE y el INICIO del
// PROCESO hay varios «FECHA / HORA FINAL»; se propone el más cercano y los demás van como alternativas (el que se usó hoy fue el de MATERIALES)
const real = [
  { ...paso(1, 'FECHA/HORA INICIO:', N, 'SETPRE', 'AGV1AC03', 'INICIO'), pos: 10001, lista: 'DOCUMENTACION' },
  { ...paso(8, 'FECHA / HORA FINAL:', 436, null, null, 'FIN'), pos: 10008, lista: 'DOCUMENTACION' },
  { ...paso(8, 'FECHA / HORA FINAL:', 436, null, null, 'FIN'), pos: 20008, lista: 'PREPARACION DE LAS MAQUINAS O EQUIPOS' },
  { ...paso(5, 'FECHA / HORA FINAL:', 436, null, null, 'FIN'), pos: 30005, lista: 'PREPARACION DE LOS MATERIALES DE ACONDICIONADO' },
  { ...paso(24, 'FECHA / HORA INICIO DE ACONDICIONADO:', N, 'PROCESO', 'AGV1AC03', 'INICIO'), pos: 40024, lista: 'ACONDICIONADO' },
  { ...paso(43, 'FECHA / HORA FINAL DEL ACONDICIONADO:', N, 'PROCESO', 'AGV1AC03', 'FIN'), pos: 40043, lista: 'ACONDICIONADO' },
  { ...paso(48, 'FECHA / HORA INICIAL DEL SET UP:', N, 'SETPOST', 'AGV1AC03', 'INICIO'), pos: 40048, lista: 'ACONDICIONADO' },
  { ...paso(55, 'FECHA / HORA FINAL DEL SET UP:', N, 'SETPOST', 'AGV1AC03', 'FIN'), pos: 40055, lista: 'ACONDICIONADO' },
  { ...paso(9, 'FECHA / HORA FINAL DE IMPRESION DE ETIQUETAS PARA CAJAS:', 436, null, null, 'FIN'), pos: 40009, lista: 'ACONDICIONADO' },
];
const rr = revisar(real, N), s0 = rr.sugerencias[0] || {};
ok('N22 Caso real: un problema (SETPRE sin FIN), se propone el FIN de DOCUMENTACION y las alternativas son los otros FIN antes del INICIO del PROCESO, en orden',
  rr.problemas.length === 1 && s0.lista === 'DOCUMENTACION' && (s0.alternativas || []).map((x) => x.lista).join('|') === 'PREPARACION DE LAS MAQUINAS O EQUIPOS|PREPARACION DE LOS MATERIALES DE ACONDICIONADO|ACONDICIONADO', JSON.stringify(rr.sugerencias));
ok('N23 Las alternativas no incluyen pasos después del siguiente paso de Notificación', !(s0.alternativas || []).some((x) => /SET UP|DEL ACONDICIONADO/.test(x.texto)));

// v1.184.0 (unido con el hilo de la Edición rápida): en el editor no hay condición del catálogo (cond undefined = comodín, el lado sale del texto)
const com = completo('P1', 1).map((f) => ({ ...f, cond: undefined }));
ok('N24 Sin condición conocida (editor), un par por clave cuadra', revisar(com, N).problemas.length === 0);
ok('N25 «FECHA / HORA INICIAL DEL SET UP» se lee como INICIO', textoEs('INICIO', 'FECHA / HORA INICIAL DEL SET UP:'));
const cuatroP = completo('P1', 1); cuatroP.push(paso(30, 'FECHA / HORA INICIO', N, 'PROCESO', 'P1', 'INICIO'), paso(31, 'FECHA / HORA FINAL', N, 'PROCESO', 'P1', 'FIN'));
const r4 = revisar(cuatroP, N);
ok('N26 Dos pares parejos en una clave: un solo aviso (no error); Registro los acepta', r4.problemas.length === 1 && r4.problemas[0].nivel === 'aviso' && r4.problemas[0].tipo === 'dup');

// caso 2202609757 (borrador de FLAXEL 200mg CAP B2 CJA x2MM ACO 2202608281 v4): al retirar una línea quedó el SETPRE del puesto retirado
const linea = (puesto, ks, o0) => ks.flatMap((k, i) => [paso(o0 + 2 * i, 'FECHA / HORA INICIO', N, k, puesto, undefined), paso(o0 + 2 * i + 1, 'FECHA / HORA FINAL', N, k, puesto, undefined)]);
const ret = [...linea('AACOAC01', ['SETPRE'], 1), ...linea('AACOAC06', ['PROCESO', 'SETPOST'], 10)], rr2 = revisar(ret, N);
ok('N27 Puesto con solo SETPRE y otro con PROCESO y SETPOST: un solo problema que pide pasar sus pasos al puesto del PROCESO',
  rr2.problemas.length === 1 && rr2.problemas[0].tipo === 'otro-puesto' && rr2.problemas[0].puesto === 'AACOAC01' && rr2.problemas[0].a === 'AACOAC06' && rr2.problemas[0].ids.length === 2, JSON.stringify(rr2.problemas));
ok('N28 …y con el puesto cambiado no queda nada', revisar(ret.map((f) => ({ ...f, puesto: 'AACOAC06' })), N).problemas.length === 0);
const ret2 = [...linea('AACOAC01', ['SETPRE'], 1), ...linea('AACOAC06', ['SETPRE', 'PROCESO', 'SETPOST'], 10)];
ok('N29 Si el otro puesto ya tiene esa clave, no se propone el cambio (falta clave en el primero)', revisar(ret2, N).problemas.every((x) => x.tipo === 'falta-clave' && x.puesto === 'AACOAC01'));
const ret3 = [paso(1, 'FECHA / HORA INICIO', N, 'SETPRE', 'AACOAC01', undefined), ...linea('AACOAC06', ['PROCESO', 'SETPOST'], 10)];
ok('N30 Si el SETPRE del primer puesto está incompleto, no se propone el cambio', !revisar(ret3, N).problemas.some((x) => x.tipo === 'otro-puesto'));

console.log(fallas ? `\n${fallas} FALLA(S)` : '\nTodas pasan');
process.exit(fallas ? 1 : 0);
