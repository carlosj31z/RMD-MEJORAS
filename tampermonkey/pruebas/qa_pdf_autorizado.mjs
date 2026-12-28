// Pruebas de «Descargar como estaba autorizado» (bloque ==AUT-HIST== del userscript): autorizaciones sacadas de MD_TRAZABILIDAD,
// celda «Estado / Fecha / Por» del encabezado del PDF, línea de copia histórica y cambios de recetas después de autorizar.
// Sin portal ni navegador: solo Node 18+.
//     node tampermonkey/pruebas/qa_pdf_autorizado.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

process.env.TZ = 'America/Lima';
const aqui = path.dirname(fileURLToPath(import.meta.url));
const fuente = fs.readFileSync(path.join(aqui, '..', 'rmd-ui-mejoras.user.js'), 'utf8');
const bloque = (ini, fin) => { const a = fuente.indexOf(ini), b = fuente.indexOf(fin); if (a < 0 || b < a) throw new Error('no encuentro el bloque ' + ini); return fuente.slice(a, b); };
const A = new Function(bloque('// ==AUT-HIST-INICIO==', '// ==AUT-HIST-FIN==') + '\nreturn { autHistEventos, autHistEstadoFechaPor, autHistPonerEstado, autHistLinea, autHistAgregarLinea, autHistRecetas, autHistDia, autHistSinCantRm };')();

let fallas = 0;
const ok = (nombre, cond, detalle = '') => { console.log((cond ? 'PASA  ' : 'FALLA ') + nombre + (cond || !detalle ? '' : ' — ' + detalle)); if (!cond) fallas++; };
const J = (x) => JSON.stringify(x);

// 1. Autorizaciones: solo filas activas con estado «Autorizado», de la más antigua a la más reciente
const fila = (id, fecha, estado, usuario, activo = true) => ({ idTrazabilidad: id, mdId_mdId: 7, fechaRegistro: new Date(fecha), usuarioRegistro: usuario, activo, estadoTrazab: estado == null ? null : { contenido: estado } });
const evs = A.autHistEventos([
  fila(5, '2026-11-10T20:30:00Z', 'Suspendido', 'CJESUSZ'),
  fila(3, '2026-11-02T15:00:00Z', ' Autorizado ', 'KMORENOM'),
  fila(2, '2026-10-30T14:00:00Z', 'Ingresado', 'NCUELLARL'),
  fila(4, '2026-11-02T15:05:00Z', 'Autorizado', 'XX', false),     // inactiva
  fila(6, '2026-11-01T15:00:00Z', null, 'YY'),                    // sin estado
  fila(1, '2026-10-01T15:00:00Z', 'Autorizado', 'MGUERRERON'),
]);
ok('A1 solo las autorizaciones activas', J(evs.map((e) => e.id)) === J(['1', '3']), J(evs));
ok('A2 usuario y fecha de la trazabilidad', evs[1].usuario === 'KMORENOM' && evs[1].ts === Date.parse('2026-11-02T15:00:00Z'));
ok('A3 sin filas: ninguna', A.autHistEventos(null).length === 0 && A.autHistEventos([]).length === 0);

// 2. Celda del encabezado (fecha local de Lima, usuario de SAP tal cual)
ok('B1 texto de la celda', A.autHistEstadoFechaPor(evs[1]) === 'Autorizado/ 2026-11-02 /KMORENOM', A.autHistEstadoFechaPor(evs[1]));
ok('B2 día local (03:00 UTC = día anterior en Lima)', A.autHistDia(Date.parse('2026-11-03T03:00:00Z')) === '2026-11-02');
const docTabla = () => ({ content: [{ table: { body: [['Código', 'Estado / Fecha / Por'], ['6000005799', { text: 'Suspendido/ 2026-11-10 /CJESUSZ', bold: true }]] } }, 'PRECAUCIONES'] });
let d = docTabla(), n = A.autHistPonerEstado(d, 'Autorizado/ 2026-11-02 /KMORENOM');
ok('B3 cambia la celda del contenido', n === 1 && d.content[0].table.body[1][1].text === 'Autorizado/ 2026-11-02 /KMORENOM' && d.content[0].table.body[1][1].bold === true, J(d));
ok('B4 no toca el título de la columna ni otros textos', d.content[0].table.body[0][1] === 'Estado / Fecha / Por' && d.content[1] === 'PRECAUCIONES');
d = { content: ['x'], header: (p) => ({ columns: ['Página ' + p, 'Ingresado/ 2026-08-31 /NCUELLARL'] }) };
n = A.autHistPonerEstado(d, 'Autorizado/ 2026-11-02 /KMORENOM');
ok('B5 encabezado como función: se cuenta y se cambia en cada página', n > 0 && J(d.header(3)) === J({ columns: ['Página 3', 'Autorizado/ 2026-11-02 /KMORENOM'] }), J(d.header(3)));
d = { content: ['Sin la celda'] };
ok('B6 sin la celda: 0 (no se descarga)', A.autHistPonerEstado(d, 'Autorizado/ 2026-11-02 /KMORENOM') === 0);
ok('B7 estado con espacio (Solicitud Aprobada)', A.autHistPonerEstado({ content: ['Solicitud Aprobada/ 2026-01-02 /AB'] }, 'X') === 1);

// 3. Nota del PDF: solo si hoy no está Autorizado o el contenido cambió
const base = { descargado: Date.parse('2026-12-22T15:40:00Z') };
ok('C1 Autorizado y sin cambios: sin nota', A.autHistLinea({ ...base, estadoHoy: 'Autorizado', revision: { cambios: 0 } }) === '');
let l = A.autHistLinea({ ...base, estadoHoy: 'Suspendido', revision: { cambios: 0 } });
ok('C2 Suspendido sin cambios: sin nota (no se dice el estado de hoy)', l === '', l);
l = A.autHistLinea({ ...base, estadoHoy: 'Autorizado', revision: { cambios: 3 } });
ok('C3 con cambios: no se presenta como el autorizado', l === 'Contenido modificado después de la autorización (descargado el 22/12/2026)', l);
l = A.autHistLinea({ ...base, estadoHoy: 'Suspendido', revision: { cambios: 1 } });
ok('C4 Suspendido con cambios: solo el aviso de contenido', l === 'Contenido modificado después de la autorización (descargado el 22/12/2026)', l);
ok('C5 sin poder revisar lo dice', /No se pudo comprobar/.test(A.autHistLinea({ ...base, estadoHoy: 'Autorizado', revision: { error: 'x' } })) && /No se pudo comprobar/.test(A.autHistLinea({ ...base, estadoHoy: 'Autorizado', revision: null })));
ok('C5b sin «[object Object]» ni usuario', !/object|por /.test(A.autHistLinea({ ...base, estadoHoy: 'Suspendido', revision: { cambios: 2 } })));
d = A.autHistAgregarLinea({ content: [{ text: "A" }], info: { title: "RMD" } }, "LINEA");
ok('C6 el contenido no cambia; la nota va en propiedades', d.content.length === 1 && d.content[0].text === 'A' && d.info.subject === 'LINEA' && d.info.title === 'RMD');
ok('C6b sin pie del portal: nota solo en la última página', d.footer(1, 3) === null && d.footer(3, 3).text === 'LINEA' && d.footer(3, 3).fontSize < 7);
let d2 = A.autHistAgregarLinea({ content: [], footer: (p, t) => ({ text: `Pág. ${p} de ${t}` }) }, 'L');
ok('C7 con pie del portal: igual en las demás, nota debajo en la última', d2.footer(1, 2).text === 'Pág. 1 de 2' && J(d2.footer(2, 2).stack.map((x) => x.text)) === J(['Pág. 2 de 2', 'L']));
d2 = A.autHistAgregarLinea({ content: [], footer: { text: 'fijo' } }, 'L');
ok('C7b pie fijo', d2.footer(1, 2).text === 'fijo' && d2.footer(2, 2).stack[1].text === 'L');
d = A.autHistAgregarLinea({ content: [{ text: 'A' }], info: { title: 'RMD' } }, '');
ok('C8 sin nota no se agrega nada', d.content.length === 1 && !d.info.subject);

// 4. Recetas: solo altas y bajas después de autorizar (2 min de margen)
const ref = Date.parse('2026-11-02T15:00:00Z'), M = 120000;
const rec = (Text1, reg, act, activo = true) => ({ recetaId: { Text1 }, fechaRegistro: reg, fechaActualiza: act, activo, usuarioRegistro: 'R', usuarioActualiza: 'U' });
const cr = A.autHistRecetas([
  rec('ANTES', '2026-10-01T00:00:00Z', '2026-11-10T20:30:00Z'),            // re-guardada al suspender: no cuenta
  rec('NUEVA', '2026-11-20T00:00:00Z', '2026-11-20T00:00:00Z'),            // agregada después
  rec('QUITADA', '2026-10-01T00:00:00Z', '2026-11-21T00:00:00Z', false),   // quitada después
  rec('VIEJA', '2026-09-01T00:00:00Z', '2026-10-01T00:00:00Z', false),     // quitada antes: no estaba al autorizar
  rec('AL AUTORIZAR', '2026-11-02T15:01:00Z', '2026-11-02T15:01:00Z'),     // dentro del margen
], ref, M);
ok('D1 recetas agregadas y quitadas después', J(cr.map((x) => [x.marca, x.texto])) === J([['agregado', 'Receta NUEVA'], ['quitado', 'Receta QUITADA']]), J(cr));

// 5. Solo cantidadRm (SAP al copiar la versión, caso GRAVERGOL 2202609525 v7): no es cambio
const it = [
  { marca: 'modificado', aud: 'listo', estado: 'modificado', entradas: [{ ts: 1, cambios: [{ k: 'cantidadRm', antes: '(sin registro previo)', despues: '0' }] }] },
  { marca: 'modificado', aud: 'listo', estado: 'modificado', entradas: [{ ts: 1, cambios: [{ k: 'cantidadRm' }, { k: 'CompQty', antes: '1', despues: '2' }] }] },
  { marca: 'modificado', aud: 'error', estado: undefined, entradas: undefined }];
A.autHistSinCantRm(it);
ok('E1 solo cantidadRm = igual', it[0].estado === 'igual' && it[0].entradas.length === 0);
ok('E2 con otro campo sigue modificado', it[1].estado === 'modificado' && it[1].entradas[0].cambios.length === 1 && it[1].entradas[0].cambios[0].k === 'CompQty');
ok('E3 sin auditoría no se toca', it[2].estado === undefined);

console.log(fallas ? `\n${fallas} fallas` : '\nTodo pasa');
process.exit(fallas ? 1 : 0);
