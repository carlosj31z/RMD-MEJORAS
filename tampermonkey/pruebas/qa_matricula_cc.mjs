// Pruebas de la matrícula de RMD en controles de cambio (bloque ==CCREG== del userscript, v1.255.0): lectura del REGISTRO DE CONTROLES DE CAMBIO P1-P2,
// nomenclatura de Observaciones, RMD sugeridos y estado de cada RMD matriculado. Sin portal ni navegador: solo Node 18+.
//     node tampermonkey/pruebas/qa_matricula_cc.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const fuente = fs.readFileSync(path.join(aqui, '..', 'rmd-ui-mejoras.user.js'), 'utf8');
const bloque = (ini, fin) => { const a = fuente.indexOf(ini), b = fuente.indexOf(fin); if (a < 0 || b < a) throw new Error('no encuentro el bloque ' + ini); return fuente.slice(a, b); };
const R = new Function(bloque('// ==CCREG-INICIO==', '// ==CCREG-FIN==') + '\nreturn CcRegistro;')();
const S = new Function(bloque('// ==SEGCC-INICIO==', '// ==SEGCC-FIN==') + '\nreturn SeguimientoCC;')();

let fallas = 0;
const ok = (nombre, cond, detalle = '') => { console.log((cond ? 'PASA  ' : 'FALLA ') + nombre + (cond || !detalle ? '' : ' — ' + detalle)); if (!cond) fallas++; };
const J = (x) => JSON.stringify(x);

// Hoja «REGISTRO CC» como viene del Excel de Garantía (título, filas vacías, cabecera en la fila 4 con saltos de línea)
const cab = []; cab[0] = 'N'; cab[1] = 'N°'; cab[3] = 'PLANTA '; cab[5] = 'PLANTA EN GESTIÓN'; cab[6] = 'SECCIÓN DONDE APLICA EL CAMBIO'; cab[7] = 'CÓDIGO\r\nCC'; cab[8] = 'FECHA DE RECEPCION DE LA SOLICITUD';
cab[12] = 'FECHA APROBACIÓN'; cab[16] = 'DESCRIPCIÓN DEL CAMBIO'; cab[17] = 'ÁREA Solicitante'; cab[18] = 'DETERMINACIÓN DE LA PRIORIDAD'; cab[19] = 'CLASIFICACIÓN\r\n(I)'; cab[20] = 'TIPO\r\n(I)';
cab[21] = 'CLASIFICACIÓN\r\n(II)'; cab[36] = 'ESTADO'; cab[40] = 'RESPONSABLE\r\nEVALUACIÓN\r\n\r\nRE ASIGNADO A (23-11-23)'; cab[42] = 'FECHA DE ANULACIÓN';
const fila = (o) => { const f = []; Object.entries(o).forEach(([k, v]) => { f[+k] = v; }); return f; };
const serial = (iso) => Math.round(Date.parse(iso + 'T00:00:00Z') / 86400000) + 25569;
const filas = [[null, 'REGISTRO DE CONTROL DE CAMBIOS P1-P2'], [], [], cab,
  fila({ 3: 'P2', 5: 'P2', 6: 'ACO', 7: '26-343-CC', 8: serial('2026-09-14'), 12: serial('2026-10-02'), 16: 'Modificación del RMD de Teragran Envase ', 18: 'Mayor', 19: 'Proceso de Manufactura', 20: 'T1', 36: 'APROBADO', 40: 'L. FERNANDEZ' }),
  fila({ 3: 'P2', 5: 'P2', 7: '26-490-CC', 12: serial('2026-12-10'), 16: 'Modificación de los registros de manufactura digital (RMD) del producto BEN GAY GEL', 19: 'T1', 20: 'Procesos de manufactura', 36: 'APROBADO', 40: 'B. SÁNCHEZ' }),
  fila({ 3: 'P2', 5: 'P2', 7: '26-390-CC', 12: serial('2026-10-27'), 16: 'Se solicita el cambio de tipo de material; de papel couche a etiqueta adhesiva', 19: 'Proveedor', 20: 'T6', 36: 'CERRADO', 40: 'S. CHULLO' }),
  fila({ 3: 'P1', 5: 'P1', 7: '26-306-CC', 12: serial('2026-09-09'), 16: 'Incorporación de 01 nueva Electrobomba de trasvase a GV2', 19: 'Tenología', 36: 'APROBADO', 40: 'L. FERNANDEZ / E. SEGOVIA' }),
  fila({ 3: 'P1', 5: 'P1', 7: '26-280-CC ADENDA', 12: serial('2026-09-18'), 16: 'Ampliar el alcance del control de cambio 26-280-CC\r\na las muestras de envase', 19: 'Proceso de Manufactura', 36: 'APROBADO', 40: 'D. AYALA' }),
  fila({ 3: 'P2', 5: 'P2', 7: '26-099-CC', 12: '-', 8: serial('2026-03-01'), 16: 'Evaluar algo que no toca nada', 19: 'Otros', 36: 'ANULADO', 40: '-', 42: serial('2026-03-05') }),
  fila({ 7: 'NO ES UN CC' })];
const ccs = R.deFilas(filas);
ok('deFilas: un CC por fila con código (adenda aparte)', ccs.length === 6, J(ccs.map((c) => c.id)));
const de = (id) => ccs.find((c) => c.id === id);
ok('nomenclatura como la escribe el equipo (Teragran)', de('26-343-CC').nomenclatura === '26-343-CC/L.Fernandez/2026-10-02;Modificación del RMD de Teragran Envase;Proceso;Moderado', de('26-343-CC').nomenclatura);
ok('responsable sin tilde (B.Sanchez) y tipo aunque las columnas vengan cruzadas (T1 / Procesos)', de('26-490-CC').nomenclatura.startsWith('26-490-CC/B.Sanchez/2026-12-10;') && de('26-490-CC').tipo === 'Proceso', de('26-490-CC').nomenclatura);
ok('«;» de la descripción no rompe las partes; proveedor = Material', de('26-390-CC').nomenclatura.split(';').length === 4 && de('26-390-CC').tipo === 'Material', de('26-390-CC').nomenclatura);
ok('varios responsables: el primero; «Tenología» = Equipo', de('26-306-CC').responsableCorto === 'L.Fernandez' && de('26-306-CC').tipo === 'Equipo', J(de('26-306-CC')));
const ad = de('26-280-CC ADENDA');
ok('adenda: id con la adenda, nomenclatura con el código y «ADENDA - …», sin repetir el CC', ad && ad.codigo === '26-280-CC' && ad.adenda === 'ADENDA' && /^26-280-CC\/D\.Ayala\/2026-09-18;ADENDA - Ampliar el alcance/.test(ad.nomenclatura), ad && ad.nomenclatura);
ok('solo la 1.ª línea de la descripción', !/muestras de envase/.test(ad.descCorta), ad.descCorta);
ok('anulado; sin fecha de aprobación usa la de recepción; sin responsable deja «Responsable»', de('26-099-CC').anulado && de('26-099-CC').nomenclatura.startsWith('26-099-CC/Responsable/2026-03-01;'), de('26-099-CC').nomenclatura);
ok('toca un RMD por la descripción', de('26-490-CC').tocaRmd && de('26-343-CC').tocaRmd && !de('26-306-CC').tocaRmd);
ok('planta P1 / P2', de('26-306-CC').planta === 'P1' && de('26-343-CC').planta === 'P2');
const largo = R.descCorta('Inicio de fabricación del producto GASEOPLUS FRESA 80mg/mL Suspensión para gotas orales (Simeticona), en el área de Líquidos de la planta 1 con nuevos equipos');
ok('descripción larga: corta en palabra y sin «de»/«en» colgando', largo.length <= 110 && !/\s(de|en|la|del)$/i.test(largo), largo);
ok('«Responsable» cuando no hay', R.responsableCorto('-') === '' && R.responsableCorto('Y. VIVANCO') === 'Y.Vivanco');

// La nomenclatura se reconoce como CC aplicado completo en el lector de Observaciones (==PENDIENTES==)
{
  const Pd = new Function('const plano = (t) => String(t == null ? "" : t).normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").replace(/\\s+/g, " ").trim().toUpperCase();\n' + bloque('// ==PENDIENTES-INICIO==', '// ==PENDIENTES-FIN==').replace(/^\/\/ ==PENDIENTES==.*\n/, '') + '\nreturn Pendientes;');
  let P = null; try { P = Pd(); } catch (e) { P = null; }
  if (P) {
    const t = de('26-343-CC').nomenclatura, a = P.analizar(t);
    ok('el lector de Observaciones la toma como CC aplicado', P.ccsAplicados(a).has('26-343-CC'), J(a.aplicados));
    const e = P.entradaCC(t); ok('y sin partes faltantes', e && P.faltantesCC(e).length === 0, J(e));
  } else console.log('(sin el lector de Observaciones aislado: se prueba en qa_pendientes.mjs)');
}

// Acciones de la hoja «ACCIONES CC»
const hAcc = [['REGISTRO DE ACCIONES'], [], ['N°', 'PLANTA', 'PLANTA EN GESTION', 'CÓDIGO CC', 'Nº DE ACCIÓN', 'DESCRIPCIÓN DE LA ACCIÓN', 'RESPONSABLE', 'ÁREAS INVOLUCRADAS', 'SIN ESPACIOS', 'FECHA', 'NUEVA FECHA', 'FECHA DE EJECUCIÓN', 'ESTADO VIGENCIA', 'STATUS DE ACCIONES', 'FECHA DE CIERRE', 'ESTATUS', 'ANALISTA'],
  [1, 'P1', 'P1', '26-306-CC', 1, 'Actualizar el RMD de envase de GV2', 'V. Moreno', 'DOC', 'DOC', serial('2026-10-01'), '-', null, 'Vencido', 'ABIERTO VENCIDO', null, null, 'S. CHULLO'],
  [2, 'P1', 'P1', '26-306-CC', 2, 'Calificar la bomba', 'X', 'ING', 'ING', serial('2026-10-01'), serial('2026-11-01'), null, '', 'CERRADO EN PLAZO', null, null, '']];
const acc = R.accionesPorCC([{ hoja: 'ACCIONES CC', filas: hAcc }]), a306 = acc.get('26-306-CC') || [];
ok('acciones por CC: abiertas y cerradas, con plazo (nueva fecha si hay)', a306.length === 2 && a306[0].abierta && a306[0].rmd && !a306[1].abierta && a306[1].plazo === '2026-11-01', J(a306));

// RMD sugeridos por la descripción del CC
const mds = [
  { codigo: '2202609500', version: '3', descripcion: 'BEN GAY GEL 28g TUB CJA x1', etapa: 'ACONDICIONADO', planta: 'PLANTA LIMA' },
  { codigo: '2202609501', version: '2', descripcion: 'BEN GAY GEL GRANEL', etapa: 'FABRICACION', planta: 'PLANTA LIMA' },
  { codigo: '2202609502', version: '1', descripcion: 'GELOFIX 20mg CAP', etapa: 'ENVASE', planta: 'PLANTA LIMA' },
  { codigo: '2202609503', version: '1', descripcion: 'BEN GAY GEL 28g TUB', etapa: 'ACONDICIONADO', planta: 'PLANTA ATE' },
  ...Array.from({ length: 200 }, (_, i) => ({ codigo: String(2202500000 + i), version: '1', descripcion: `PRODUCTO ${i} TAB GEL`, etapa: 'FABRICACION', planta: 'PLANTA LIMA' }))];
const sug = R.sugerir(de('26-490-CC'), mds);
ok('sugeridos: los BEN GAY de Lima (no los de Ate ni los que solo dicen GEL)', J(sug.map((m) => m.codigo).sort()) === J(['2202609500', '2202609501']), J(sug.map((m) => [m.codigo, m.porque])));
ok('sin palabra distintiva no sugiere nada', R.sugerir({ descripcion: 'Actualización del RMD de los productos', planta: 'P2' }, mds).length === 0);

// Estado de cada RMD matriculado (fam = linaje|ETAPA: masters de etapas distintas comparten la cadena)
const mdsE = [
  { mdId: 1, codigo: '2202609500', linaje: '2202609500', version: '3', estado: 'Autorizado', descripcion: 'BEN GAY GEL', etapa: 'ACONDICIONADO', planta: 'PLANTA LIMA', fechaAut: '2026-12-20' },
  { mdId: 2, codigo: '2202609500', linaje: '2202609500', version: '4', estado: 'Ingresado', descripcion: 'BEN GAY GEL', etapa: 'ACONDICIONADO', planta: 'PLANTA LIMA', fechaAut: '' },
  { mdId: 3, codigo: '2202609500', linaje: '2202609500', version: '9', estado: 'Autorizado', descripcion: 'BEN GAY GEL GRANEL', etapa: 'FABRICACION', planta: 'PLANTA LIMA', fechaAut: '2026-12-01' }];
const rec = S.nuevo({ carpeta: '26-490-CC', codigo: '26-490-CC', planta: 'P2' }, [], 'CJESUSZ', '2026-12-15T10:00:00Z');
const n = S.agregar(rec, mdsE.filter((m) => m.mdId !== 2).map((m) => ({ ...m, linaje: `${m.linaje}|${R.plano(m.etapa)}` })), 'CJESUSZ', '2026-12-15T10:00:00Z', 'Matrícula');
ok('se matriculan las dos etapas de la misma cadena (no se juntan)', n === 2 && rec.rmd.length === 2, J(rec.rmd.map((r) => r.fam)));
const ind = new Map([['26-490-CC', new Map([[2, { tipo: 'aplicado' }]])]]);
const eAco = S.estadoRmd(rec.rmd.find((r) => r.etapa === 'ACONDICIONADO'), mdsE, ind, '26-490-CC');
ok('ACO: la v4 Ingresada trae el CC aplicado = En proceso', eAco.version === '4' && R.estadoMatricula(eAco, rec.rmd[0]).estado === 'En proceso', J(eAco));
const rFab = rec.rmd.find((r) => r.etapa === 'FABRICACION'), eFab = S.estadoRmd(rFab, mdsE, ind, '26-490-CC');
ok('FAB: su propia versión (v9), no la de ACO', eFab.version === '9' && R.estadoMatricula(eFab, rFab).estado === 'Por aplicar', J(eFab));
const ind2 = new Map([['26-490-CC', new Map([[2, { tipo: 'aplicado' }], [3, { tipo: 'aplicado' }]])]]);
ok('FAB Autorizado con el CC aplicado = Cumplido', R.estadoMatricula(S.estadoRmd(rFab, mdsE, ind2, '26-490-CC'), rFab).estado === 'Cumplido');
const mdsTarde = mdsE.map((m) => (m.mdId === 3 ? { ...m, fechaAut: '2026-12-20' } : m));
ok('autorizado después de matricular sin la línea: lo avisa', /sin la línea del CC/.test(R.estadoMatricula(S.estadoRmd(rFab, mdsTarde, ind, '26-490-CC'), rFab).nota));
S.marcar(rFab, true, false, 'CJESUSZ', '2026-12-21T10:00:00Z');
ok('a mano: Cumplido con su nota', R.estadoMatricula(S.estadoRmd(rFab, mdsE, ind, '26-490-CC'), rFab).estado === 'Cumplido' && /a mano/.test(R.estadoMatricula(S.estadoRmd(rFab, mdsE, ind, '26-490-CC'), rFab).nota));
// registros viejos (fam sin etapa) siguen funcionando
const viejo = { fam: '2202609500', codigo: '2202609500' };
ok('matrícula antigua (sin etapa) sigue encontrando su versión', S.versionHoy(viejo, mdsE).mdId === 3);

console.log(fallas ? `\n${fallas} prueba(s) fallaron` : '\nTodas las pruebas pasaron');
process.exit(fallas ? 1 : 0);
