// Regla de CINTIA (v1.185.0): «se suspende por <CC>» o «falta / pendiente aplicar <CC>» en una versión = el CC NO está aplicado en ella,
// aunque otra línea de la misma versión lo nombre como aplicado. Prueba AccionesCC.indiceRmd con el lector real de Observaciones y el
// «Seguimiento CC» (ejecutado automático). Sin portal: node tampermonkey/pruebas/qa_cc_pendiente_gana.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const fuente = fs.readFileSync(path.join(aqui, '..', 'rmd-ui-mejoras.user.js'), 'utf8');
const bloque = (ini, fin) => { const a = fuente.indexOf(ini), b = fuente.indexOf(fin, a); if (a < 0 || b < a) throw new Error('no encuentro ' + ini); return fuente.slice(a, b); };
const Pendientes = new Function(bloque('// ==PENDIENTES-INICIO==', '// ==PENDIENTES-FIN==') + '\nreturn Pendientes;')();
const S = new Function(bloque('// ==SEGCC-INICIO==', '// ==SEGCC-FIN==') + '\nreturn SeguimientoCC;')();
// solo la función indiceRmd de AccionesCC (no depende de nada de afuera)
const fIdx = bloque('    function indiceRmd(mds, analizar, ccsDe) {', '      return ind;');
const indiceRmd = new Function(fIdx + '      return ind;\n    }\nreturn indiceRmd;')();

let fallas = 0;
const ok = (n, c, d = '') => { console.log((c ? 'PASA  ' : 'FALLA ') + n + (c || !d ? '' : ' — ' + d)); if (!c) fallas++; };
const md = (mdId, codigo, version, estado, observacion) => ({ mdId, codigo, linaje: codigo, version: String(version), estado, observacion, fechaAut: '2026-11-01' });
const mds = [
  // Observaciones reales del portal (06/12/2026)
  md(1, '2202507237', 2, 'Autorizado', '20251126JQ-3-C0.5-FI1.0-FA1.0-F1R\nse suspende para aplicar 26-037-CC: incluir la balanza GV2-BAL-12'),
  md(2, '2202607602', 1, 'Autorizado', '20260727JQ-1-C0.5-FI1.0-FA1.0-F1\nPendiente aplicar el CC-26-108 TUNEL'),
  md(3, '2202505938', 3, 'Autorizado', '20250701JQ-3-C0.5-FI1.0-FA1.0-F1\nJQ 19-05-202Pendiente en siguiente version CC-26-009'),
  // aplicado y pendiente del mismo CC en la misma versión: manda el pendiente
  md(4, '2202609999', 2, 'Autorizado', '20261201CJ-2-C0.5-FI1.0-FA1.0-F1\n26-208-CC/J.Paredes/2026-07-02;RMDS ENV ACO GV1;proceso;mayor\nSe suspende por 26-208-CC: falta la muestra de CC'),
  // solo aplicado: sigue siendo aplicado
  md(5, '2202609395', 4, 'Autorizado', '20261112DA-4-C0.5-FI1.0-FA1.0-F1\nADENDA 26-372-CC/Actualización de envase/Proceso/Moderado.\n26-372-CC/D.Ayala/19-10-2026;Actualización de RMDs ENV y ACO;proceso;moderado'),
];
const ind = indiceRmd(mds, Pendientes.analizar, Pendientes.ccsDe);
const tipo = (cc, id) => ((ind.get(cc) || new Map()).get(id) || {}).tipo;
ok('«se suspende para aplicar 26-037-CC» = pendiente', tipo('26-037-CC', 1) === 'pendiente', tipo('26-037-CC', 1));
ok('«Pendiente aplicar el CC-26-108» = pendiente', tipo('26-108-CC', 2) === 'pendiente', tipo('26-108-CC', 2));
ok('«Pendiente en siguiente version CC-26-009» = pendiente', tipo('26-009-CC', 3) === 'pendiente', tipo('26-009-CC', 3));
ok('aplicado + «se suspende por» el mismo CC en la misma versión = pendiente', tipo('26-208-CC', 4) === 'pendiente', tipo('26-208-CC', 4));
ok('solo líneas de CC aplicado = aplicado', tipo('26-372-CC', 5) === 'aplicado', tipo('26-372-CC', 5));

const rmd = (m) => ({ fam: m.codigo, codigo: m.codigo });
const e4 = S.estadoRmd(rmd(mds[3]), mds, ind, '26-208-CC'), e5 = S.estadoRmd(rmd(mds[4]), mds, ind, '26-372-CC'), e1 = S.estadoRmd(rmd(mds[0]), mds, ind, '26-037-CC');
ok('Seguimiento CC: Autorizado con pendiente del CC no se da por ejecutado', !e4.ejecutado && e4.estado === 'Pendiente', JSON.stringify(e4));
ok('Seguimiento CC: «se suspende para aplicar» no se da por ejecutado', !e1.ejecutado && e1.estado === 'Pendiente', JSON.stringify(e1));
ok('Seguimiento CC: Autorizado con el CC aplicado sí se da por ejecutado', e5.ejecutado && e5.estado === 'Ejecutado', JSON.stringify(e5));

console.log(fallas ? `\n${fallas} FALLA(S)` : '\nTODO PASA');
process.exit(fallas ? 1 : 0);
