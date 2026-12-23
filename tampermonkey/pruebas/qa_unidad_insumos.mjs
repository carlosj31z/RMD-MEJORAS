// Pruebas de la v1.238.0: insumos de los pasos frente a la receta.
// Lo que un paso «SEPARAR …» aparta no se suma otra vez y una unidad distinta a la receta se avisa (caso LIBBERA D NEO 2202609371 v6).
//     node tampermonkey/pruebas/qa_unidad_insumos.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const fuente = fs.readFileSync(path.join(aqui, '..', 'rmd-ui-mejoras.user.js'), 'utf8');
const a = fuente.indexOf('  function ppNucleo() {'), b = fuente.indexOf('  const PPN = ppNucleo();');
const PPN = new Function(fuente.slice(a, b) + '\nreturn ppNucleo();')();

let fallas = 0;
const ok = (nombre, cond, detalle = '') => { console.log((cond ? 'PASA  ' : 'FALLA ') + nombre + (cond || !detalle ? '' : ' — ' + detalle)); if (!cond) fallas++; };

let n = 0;
const ins = (comp, cant, um) => ({ id: `i${++n}`, insumo: true, comp, mat: comp, texto: comp, cant: String(cant), um, insId: 'r-' + comp });
const paso = (texto, pm) => ({ id: `p${++n}`, codigo: String(1000 + n), texto, tipo: 439, pm });
const trabajo = (pasos, receta) => ({ estructuras: [{ id: 'E', estructuraId: 'E', nombre: 'PROCEDIMIENTO', insumos: receta.map(([comp, cant, um]) => ({ id: 'r-' + comp, comp, desc: comp, cant: String(cant), um })), pasos }] });
const avisos = (t) => { const out = []; PPN.avisos(t, { base: [] }).forEach((l) => l.forEach((x) => out.push(x))); return out.filter((x) => x.k === 'cant'); };

ok('mismaUnidad: kg = KG', PPN.mismaUnidad('kg', 'KG'));
ok('mismaUnidad: G = GR', PPN.mismaUnidad('G', 'GR'));
ok('mismaUnidad: kg ≠ g', !PPN.mismaUnidad('kg', 'g'));
ok('mismaUnidad: KGP ≠ kg', !PPN.mismaUnidad('KGP', 'kg'));
ok('mismaUnidad: KGP = KGP', PPN.mismaUnidad('KGP', 'KGP'));
ok('enUnidad: 4.5 kg = 4500 g', PPN.enUnidad(4.5, 'kg', 'g') === 4500);
ok('enUnidad: L a kg no se convierte', PPN.enUnidad(1, 'L', 'kg') === null);
ok('esPasoSeparar', PPN.esPasoSeparar('SEPARAR AGUA PURIFICADA EN UN RECIPIENTE') && PPN.esPasoSeparar('PESAR EL TOTAL DE AGUA PURIFICADA EN UN RECIPIENTE') && !PPN.esPasoSeparar('PESAR 5 KG DE TALCO') && !PPN.esPasoSeparar('INCORPORAR EL AGUA SEPARADA'));

// agua separada por fracción y luego usada: no se cuenta dos veces
const agua = (q) => ins('2500000002', q, 'L');
const t1 = trabajo([
  paso('SEPARAR AGUA PURIFICADA EN UN RECIPIENTE DE ACERO INOXIDABLE:', [agua(105.6)]),
  paso('EN EL TANQUE INCORPORAR:', [agua(50), agua(55.6)]),
  paso('SEPARAR AGUA PURIFICADA EN UN RECIPIENTE DE ACERO INOXIDABLE:', [agua(105.6)]),
  paso('EN EL TANQUE INCORPORAR:', [agua(50), agua(55.6)]),
  paso('EN EL TANQUE DEL BOMBO INCORPORAR:', [agua(26.4)]),
], [['2500000002', 237.6, 'L']]);
ok('agua separada y usada: sin aviso', avisos(t1).length === 0, JSON.stringify(avisos(t1)));
const u1 = PPN.usoInsumos(t1.estructuras).get('2500000002');
ok('uso: usado 237.6, separado 211.2', Math.abs(u1.usado - 237.6) < 1e-9 && Math.abs(u1.separado - 211.2) < 1e-9 && Math.abs(u1.total - 237.6) < 1e-9);

// se usa de más aunque se descuente lo separado: sí avisa
const t2 = trabajo([paso('SEPARAR AGUA PURIFICADA:', [agua(100)]), paso('INCORPORAR:', [agua(200)])], [['2500000002', 150, 'L']]);
const a2 = avisos(t2);
ok('uso de más: avisa y menciona lo separado', a2.length === 2 && /suman 200 L/.test(a2[0].texto) && /sin contar 100 L que solo se separan/.test(a2[0].texto), JSON.stringify(a2));

// solo se separa (nadie más lo usa): cuenta lo separado
const t3 = trabajo([paso('SEPARAR AGUA PURIFICADA:', [agua(300)])], [['2500000002', 150, 'L']]);
ok('solo separado y de más: avisa', avisos(t3).length === 1 && /suman 300 L/.test(avisos(t3)[0].texto));

// unidad distinta a la receta (HIPROMELOSA 4500 kg con receta 9000 g)
const t4 = trabajo([paso('INCORPORAR:', [ins('1000001011', 4500, 'kg')]), paso('INCORPORAR:', [ins('1000001011', 4500, 'kg')])], [['1000001011', 9000, 'g']]);
const a4 = avisos(t4);
ok('unidad distinta: un aviso por insumo, sin aviso de suma', a4.length === 2 && a4.every((x) => x.nivel === 'aviso' && /Unidad distinta a la receta: en el paso dice 4500 kg y la receta tiene 9000 g \(4500 kg = 4500000 g\)/.test(x.texto)), JSON.stringify(a4));

// unidad equivalente en otra escritura o convertible sin pasarse: sin aviso de unidad... salvo que sea otra unidad
const t5 = trabajo([paso('INCORPORAR:', [ins('C', 1.5, 'KGP'), ins('C', 1.5, 'KGP')])], [['C', 3, 'KGP']]);
ok('KGP con receta KGP: sin aviso', avisos(t5).length === 0, JSON.stringify(avisos(t5)));
const t6 = trabajo([paso('INCORPORAR:', [ins('T', 600, 'G'), ins('T', 600, 'GR')])], [['T', 1200, 'g']]);
ok('G y GR con receta g: sin aviso', avisos(t6).length === 0, JSON.stringify(avisos(t6)));

// ya usado de más (sin separar): sigue avisando como antes
const t7 = trabajo([paso('INCORPORAR:', [ins('T', 1, 'kg'), ins('T', 1, 'kg')])], [['T', 1.5, 'kg']]);
ok('suma de más sin separar: avisa', avisos(t7).length === 2 && /suman 2 kg de T y la receta tiene 1.5 kg/.test(avisos(t7)[0].texto), JSON.stringify(avisos(t7)));

console.log(fallas ? `\n${fallas} falla(s)` : '\nTodo pasa');
process.exit(fallas ? 1 : 0);
