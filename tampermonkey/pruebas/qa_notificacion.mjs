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
ok('aviso (no error) en el INICIO del SETPRE', a1 && a1.nivel === 'aviso' && /INICIO pero no el FIN/.test(a1.texto), a1 && a1.texto);
ok('aviso en el paso sugerido con datos para «Pasar a Notificación»', a5 && a5.nivel === 'aviso' && a5.notif && a5.notif.clv === 'SETPRE' && a5.notif.puesto === 'AGV1AC02');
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

console.log(fallas ? `\n${fallas} prueba(s) fallaron` : '\nTodas pasan');
process.exit(fallas ? 1 : 0);
