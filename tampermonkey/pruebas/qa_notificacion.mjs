// Pruebas de la v1.184.0: pasos de «Notificación» de a pares (INICIO y FIN) en Setup Pre Proceso, Proceso y Setup Post Proceso por puesto.
// Caso real: SOLUDEX ACO 2202609292 v4 (SETPRE con solo «FECHA / HORA INICIO» como Notificación). Sin portal: solo Node 18+.
//     node tampermonkey/pruebas/qa_notificacion.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const fuente = fs.readFileSync(path.join(aqui, '..', 'rmd-ui-mejoras.user.js'), 'utf8');
const a = fuente.indexOf('  function ppNucleo() {'), b = fuente.indexOf('  const PPN = ppNucleo();');
if (a < 0 || b < a) throw new Error('no encuentro ppNucleo');
const PPN = new Function(fuente.slice(a, b) + '\nreturn ppNucleo();')();

let fallas = 0;
const ok = (nombre, cond, detalle = '') => { console.log((cond ? 'PASA  ' : 'FALLA ') + nombre + (cond || !detalle ? '' : ' — ' + detalle)); if (!cond) fallas++; };
const N = (id, texto, clv, puesto = 'AGV1AC02') => ({ id, codigo: id, texto, tipo: 447, dt: { tipo: 447, clv, puesto, edit: true, dec: null } });
const F = (id, texto, tipo = 432) => ({ id, codigo: id, texto, tipo, dt: { tipo, clv: null, puesto: null, edit: true } });
const S = (id, texto) => ({ id, codigo: id, texto, tipo: 446, dt: { tipo: 446 } });
// como 2202609161 (bueno): SETPRE 1/5, PROCESO 24/43, SETPOST 48/55
const rmd = (setpreFin) => ({ estructuras: [{ id: 'E4', estructuraId: 'E', nombre: '4.- PROCEDIMIENTO', numeracion: true, tipo: 487, orden: 4, pasos: [], etiquetas: [
  { id: 'T1', nombre: 'PREPARACION', orden: 1, pasos: [N('1', 'FECHA / HORA INICIO', 'SETPRE'), S('2', 'DESPEJE DE LINEA'), F('3', 'VERIFICAR', 441), setpreFin] },
  { id: 'T2', nombre: 'PROCESO', orden: 2, pasos: [N('24', 'FECHA / HORA INICIO', 'PROCESO'), F('30', 'CANTIDAD', 438), N('43', 'FECHA / HORA FINAL', 'PROCESO')] },
  { id: 'T3', nombre: 'CIERRE', orden: 3, pasos: [N('48', 'FECHA / HORA INICIO', 'SETPOST'), S('50', 'LIMPIEZA'), N('55', 'FECHA / HORA FINAL', 'SETPOST')] }] }] });

// 1) completo: sin avisos
const bueno = rmd(N('5', 'FECHA / HORA FINAL', 'SETPRE'));
ok('2202609161 (completo): sin problemas', PPN.notifIncompletas(bueno.estructuras).length === 0);
ok('completo: sin avisos notif', ![...PPN.avisos(bueno, {}).values()].flat().some((x) => x.k === 'notif'));

// 2) caso 2202609292 v4: FECHA / HORA FINAL del SETPRE con tipo Fecha y hora
const malo = rmd(F('5', 'FECHA / HORA FINAL', 432));
const pr = PPN.notifIncompletas(malo.estructuras);
ok('2202609292 v4: un problema', pr.length === 1, JSON.stringify(pr));
ok('falta el FIN del SETPRE', pr[0] && pr[0].clave === 'SETPRE' && pr[0].falta[0] === 'FIN' && pr[0].nivel === 'error');
ok('sugiere el paso 5 «FECHA / HORA FINAL»', pr[0] && pr[0].sugerido && pr[0].sugerido.id === '5');
const av = PPN.avisos(malo, {});
const a1 = (av.get('1') || []).find((x) => x.k === 'notif'), a5 = (av.get('5') || []).find((x) => x.k === 'notif');
ok('error en el INICIO del SETPRE', a1 && a1.nivel === 'error' && /INICIO pero no el FIN/.test(a1.texto), a1 && a1.texto);
ok('error en el paso sugerido con datos para «Pasar a Notificación»', a5 && a5.nivel === 'error' && a5.notif && a5.notif.clv === 'SETPRE' && a5.notif.puesto === 'AGV1AC02');
ok('Producción no ve el aviso', ![...PPN.avisos(malo, { modo: 'produccion' }).values()].flat().some((x) => x.k === 'notif'));

// 3) se quitó el paso FIN del SETPRE (Carlos «corrigió» quitando el paso)
const quitado = rmd({ ...N('5', 'FECHA / HORA FINAL', 'SETPRE'), quitado: true });
const pq = PPN.notifIncompletas(quitado.estructuras);
ok('quitar un paso de Notificación rompe el par', pq.length === 1 && pq[0].clave === 'SETPRE' && !pq[0].sugerido);
ok('aviso propone agregar FECHA / HORA FINAL', /Agrega el paso «FECHA \/ HORA FINAL»/.test(((PPN.avisos(quitado, {}).get('1') || [])[0] || {}).texto || ''));

// 4) falta el INICIO (solo FIN): sugiere el INICIO anterior
const soloFin = rmd(N('5', 'FECHA / HORA FINAL', 'SETPRE')); soloFin.estructuras[0].etiquetas[0].pasos[0] = F('1', 'FECHA / HORA INICIO', 432);
const pf = PPN.notifIncompletas(soloFin.estructuras);
ok('solo FIN: falta INICIO y sugiere el paso 1', pf.length === 1 && pf[0].falta[0] === 'INICIO' && pf[0].sugerido && pf[0].sugerido.id === '1');

// 5) clave entera ausente para el puesto
const sinPost = rmd(N('5', 'FECHA / HORA FINAL', 'SETPRE')); sinPost.estructuras[0].etiquetas[2].pasos = [S('50', 'LIMPIEZA')];
const ps = PPN.notifIncompletas(sinPost.estructuras);
ok('sin SETPOST: error', ps.length === 1 && ps[0].clave === 'SETPOST' && ps[0].n === 0 && ps[0].nivel === 'error');

// 6) dos puestos: cada uno se cuenta aparte
const dos = rmd(N('5', 'FECHA / HORA FINAL', 'SETPRE')); dos.estructuras[0].etiquetas[1].pasos.push(N('44', 'FECHA / HORA INICIO', 'PROCESO', 'OTRO'));
const pd = PPN.notifIncompletas(dos.estructuras);
ok('otro puesto con solo un INICIO de PROCESO: errores de ese puesto', pd.length === 3 && pd.every((x) => x.puesto === 'OTRO'), JSON.stringify(pd.map((x) => [x.puesto, x.clave, x.n])));

// 7) sin pasos de Notificación: nada
ok('RMD sin Notificación: sin problemas', PPN.notifIncompletas([{ id: 'E', pasos: [F('1', 'FECHA / HORA INICIO', 432)], etiquetas: [] }]).length === 0);
// 8) cuatro en una clave (dos pares): solo aviso
const cuatro = rmd(N('5', 'FECHA / HORA FINAL', 'SETPRE')); cuatro.estructuras[0].etiquetas[1].pasos.push(N('45', 'FECHA / HORA INICIO', 'PROCESO'), N('46', 'FECHA / HORA FINAL', 'PROCESO'));
const p4 = PPN.notifIncompletas(cuatro.estructuras);
ok('4 en PROCESO: aviso, no error', p4.length === 1 && p4[0].nivel === 'aviso');
ok('claveNotif entiende el texto largo', PPN.claveNotif('Setup Pre Proceso') === 'SETPRE' && PPN.claveNotif('SETPOST') === 'SETPOST' && PPN.claveNotif('Proceso') === 'PROCESO');

// caso 2202609757 (borrador de FLAXEL ACO 2202608281 v4): se retiró una línea y quedó el SETPRE del puesto retirado (AGV1AC01)
const ret = { estructuras: [{ id: 'E4', estructuraId: 'E', nombre: '4.- PROCEDIMIENTO', numeracion: true, tipo: 487, orden: 4, pasos: [], etiquetas: [
  { id: 'T1', nombre: 'DOCUMENTACION', orden: 1, pasos: [N('1', 'FECHA / HORA INICIO :', 'SETPRE', 'AGV1AC01'), F('2', 'FECHA / HORA FINAL:', 436)] },
  { id: 'T2', nombre: 'PREPARACION', orden: 2, pasos: [F('3', 'FECHA / HORA INICIO:', 436), N('4', 'FECHA / HORA FINAL:', 'SETPRE', 'AGV1AC01')] },
  { id: 'T3', nombre: 'ACONDICIONADO', orden: 3, pasos: [{ ...N('5', 'FECHA / HORA INICIAL DEL SET UP:', 'SETPRE'), quitado: true }, { ...N('6', 'FECHA / HORA FINAL DEL SET UP:', 'SETPRE'), quitado: true },
    N('7', 'FECHA / HORA INICIO DE ACONDICIONADO:', 'PROCESO'), N('8', 'FECHA / HORA FINAL DE ACONDICIONADO:', 'PROCESO'),
    N('9', 'FECHA / HORA INICIAL DEL SET UP:', 'SETPOST'), N('10', 'FECHA / HORA FINAL DEL SET UP:', 'SETPOST')] }] }] };
const prR = PPN.notifIncompletas(ret.estructuras), avR = PPN.avisos(ret, { puestoReceta: 'AGV1AC01' });
ok('2202609757: un solo problema de puesto dividido', prR.length === 1 && prR[0].tipo === 'otro-puesto' && prR[0].puesto === 'AGV1AC01' && prR[0].a === 'AGV1AC02', JSON.stringify(prR));
const aR = (avR.get('1') || []).find((x) => x.k === 'notif'), opR = aR && aR.notifPuesto && aR.notifPuesto.opciones;
ok('2202609757: dos opciones, primero el puesto de la receta (todo a AGV1AC01 = los 4 pasos de AGV1AC02)', opR && opR.length === 2 && opR[0].a === 'AGV1AC01' && opR[0].receta && opR[0].ids.join() === '7,8,9,10' && opR[1].a === 'AGV1AC02' && opR[1].ids.join() === '1,4', aR && JSON.stringify(aR));
ok('2202609757: el aviso sale también en los pasos del otro puesto', (avR.get('9') || []).some((x) => x.notifPuesto));
ok('2202609757: sin receta conocida, primero el puesto que tiene el PROCESO', PPN.avisos(ret, {}).get('1').find((x) => x.notifPuesto).notifPuesto.opciones[0].a === 'AGV1AC02');
const avAmbos = PPN.avisos(ret, { puestoReceta: 'AGV1AC01', puestosRuta: ['AGV1AC01', 'AGV1AC02'] }).get('1').find((x) => x.k === 'notif');
ok('2202609757: con los dos puestos en la hoja de ruta no se ofrece juntar todo en uno; el aviso pide completar cada puesto', avAmbos && !avAmbos.notifPuesto && /hoja de ruta tiene los dos puestos/.test(avAmbos.texto), avAmbos && avAmbos.texto);
const avUno = PPN.avisos(ret, { puestosRuta: ['AGV1AC01'] }).get('1').find((x) => x.k === 'notif');
ok('2202609757: con solo AGV1AC01 en la hoja de ruta, la única opción es «Todo a AGV1AC01»', avUno && avUno.notifPuesto && avUno.notifPuesto.opciones.length === 1 && avUno.notifPuesto.opciones[0].a === 'AGV1AC01');
['7', '8', '9', '10'].forEach((id) => { ret.estructuras[0].etiquetas.forEach((t) => t.pasos.forEach((p) => { if (p.id === id) p.dt.puesto = 'AGV1AC01'; })); });
ok('2202609757: todo en el puesto de la receta, sin aviso de Notificación', PPN.notifIncompletas(ret.estructuras).length === 0);

console.log(fallas ? `\n${fallas} prueba(s) fallaron` : '\nTodas pasan');
process.exit(fallas ? 1 : 0);
