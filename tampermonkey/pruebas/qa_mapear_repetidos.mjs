// ppMapear (1.250.0): pasos de código repetido no se corren si la otra versión tiene uno más antes; procesos menores dentro de su paso;
// especificaciones por grupo/texto, ensayo y orden. Caso GRAVERGOL TAB 2202609862 v12 (borrador de la v11).
//     node tampermonkey/pruebas/qa_mapear_repetidos.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const aqui = path.dirname(fileURLToPath(import.meta.url));
const fuente = fs.readFileSync(path.join(aqui, '..', 'rmd-ui-mejoras.user.js'), 'utf8');
const corte = (a, b) => { const i = fuente.indexOf(a), j = fuente.indexOf(b, i); if (i < 0 || j < 0) throw new Error('no encuentro ' + a); return fuente.slice(i, j); };
const PPN = new Function(corte('  function ppNucleo() {', '  const PPN = ppNucleo();') + '\nreturn ppNucleo();')();
const ppMapear = new Function('PPN', corte('  function ppMapear(base, otro) {', '  // Destino: RMD Ingresado (467)') + '\nreturn ppMapear;')(PPN);
let fallas = 0; const ok = (n, c, d = '') => { console.log((c ? 'PASA  ' : 'FALLA ') + n + (c ? '' : ' — ' + d)); if (!c) fallas++; };
const paso = (pre, cod, pms) => { const id = pre + cod + ':' + Math.random().toString(36).slice(2, 6); return { id, codigo: String(cod), texto: 'P' + cod, pm: (pms || []).map((c, i) => ({ id: `${id}.${c}.${i}`, codigo: String(c), texto: 'M' + c })) }; };
const lista = (pre, defs) => defs.map(([c, pms]) => paso(pre, c, pms));
// v11: CONDICIONES (81213) dos veces; v12 tiene un 81213 más al inicio con otros procesos menores
const v11 = lista('a', [[100, []], [81213, [63408, 71430]], [156663, [167071, 106248]], [81213, [63408, 71430, 13702]], [108358, [14821, 14955]]]);
const v12 = lista('b', [[100, []], [81213, [999]], [81213, [63408, 71430]], [156663, [167071, 106248]], [81213, [63408, 71430, 13702]], [108358, [14821, 14955]]]);
const esp = (pre, g, ens, es) => ({ id: pre + ens + es, grupoId: g, ensayo: ens, especificacion: es, padre: '' });
const A = { estructuras: [{ id: 'eA', estructuraId: 7, pasos: v11, etiquetas: [], equipos: [], utensilios: [], espec: [esp('a', 1, 'PESO PROMEDIO / PESOS INDIVIDUALES', '280 mg ± 3%'), esp('a', 1, 'DUREZA', '5-9')] }] };
const B = { estructuras: [{ id: 'eB', estructuraId: 7, pasos: v12, etiquetas: [], equipos: [], utensilios: [], espec: [esp('b', 1, 'PESO PROMEDIO', '280.00 mg/tab ± 3%'), esp('b', 1, 'DUREZA', '5-9')] }] };
const m = ppMapear(A, B);
ok('estructura', m.get('eA') === 'eB');
ok('81213 primero -> segundo de v12 (el mismo contenido)', m.get(v11[1].id) === v12[2].id, m.get(v11[1].id));
ok('81213 segundo -> tercero de v12', m.get(v11[3].id) === v12[4].id);
ok('procesos menores del 81213 segundo emparejados (3)', v11[3].pm.every((x, i) => m.get(x.id) === v12[4].pm[i].id));
ok('procesos menores de 156663 y 108358', [...v11[2].pm, ...v11[4].pm].every((x) => m.has(x.id)));
ok('el 81213 nuevo de v12 queda sin pareja', ![...m.values()].includes(v12[1].id));
ok('especificación con texto distinto: por orden en su grupo', m.get(A.estructuras[0].espec[0].id) === B.estructuras[0].espec[0].id);
ok('especificación igual', m.get(A.estructuras[0].espec[1].id) === B.estructuras[0].espec[1].id);
// mismo RMD, mismos ids: identidad
const C = JSON.parse(JSON.stringify(A)), m2 = ppMapear(A, C);
ok('mismas filas: todo se empareja consigo', [...m2.entries()].every(([a, b]) => a === b) && m2.size === 1 + 5 + 9 + 2, 'tam ' + m2.size + ' ' + [...m2.entries()].filter(([a, b]) => a !== b).length);
console.log(fallas ? `${fallas} falla(s)` : 'Todo pasa'); process.exit(fallas ? 1 : 0);
