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

// v1.240.0: pasos que ya llevan el total (casos 2202609791, 2202609729, 2202609557)
const dex = (q) => ins('1000001080', q, 'KGP'), api = (q) => ins('2500000010', q, 'L');
const t791 = trabajo([
  paso('VERIFICAR EL PESO DE LA MATERIA PRIMA CONFORME AL POE PGV1-202 VIGENTE.', [dex(1100)]),
  paso('EN EL TANQUE DE FABRICACION 2 DE 20 000 L, ABRIR LAS VALVULAS N° 18 Y N° 14 Y LLENAR:', [api(12000)]),
  ...[1, 2, 3, 4].flatMap(() => [paso('EN EL SISTEMA TRIBLENDER, ABRIR LA VALVULA N° 1 Y LLENAR:', [api(500)]), paso('ADICIONAR POCO A POCO LA MATERIA PRIMA.', [dex(275)]),
    paso('ENJUAGAR LA PARED DE LA TOLVA CON 2 L DE AGUA PARA INYECCION FRIA.', [api(2)]), paso('LLENAR EL TANQUE HASTA LA MARCA INDICADA EN LA REGLA DE ENRASE.', [api(1000)])]),
  paso('EN EL TANQUE DE FABRICACION 2 DE 20 000 L, UBICAR LA REGLA DE ENRASE Y LLENAR HASTA LA MARCA INDICADA EN LA REGLA DE ENRASE.', [api(20000)]),
], [['1000001080', 1100, 'KGP'], ['2500000010', 20000, 'L']]);
ok('verificación del peso y enrase final no se suman (2202609791)', avisos(t791).length === 0, JSON.stringify(avisos(t791)));
const ap = (q) => ins('2500000009', q, 'L');
const t729 = trabajo([paso('EN EL TANQUE DE FABRICACION DE 500 L, ABRIR LA VALVULA N° 59B Y AGREGAR:', [ap(200)]), paso('TRASVASAR HACIA EL TANQUE MOVIL DE 200 L:', [ap(70)]),
  paso('ADICIONAR EN CONSTANTE AGITACION:', [ap(2)]), paso('TRASVASAR DIRECTAMENTE:', [ap(0.5), ap(1)]), paso('ADICIONAR DIRECTAMENTE:', [ap(0.5), ap(0.5), ap(0.5)]),
  paso('UTILIZANDO LA REGLA DE MEDICION, ENRASAR EL PRODUCTO CON EL AGUA RESTANTE, TRASVASAR:', [ap(200)])], [['2500000009', 200, 'L']]);
ok('carga inicial con toda el agua y luego se usa de ella (2202609729)', avisos(t729).length === 0, JSON.stringify(avisos(t729)));
const t557 = trabajo([paso('EN EL REACTOR DE 200 L, RECOLECTAR 100 L DE AGUA PARA INYECCION.', [api(100), api(30)]), paso('EN UN BALON DE VIDRIO ADICIONAR:', [api(4)]),
  paso('LLEVAR A VOLUMEN FINAL CON:', [api(6)]), paso('EN UNA OLLA DE 30 L AÑADIR:', [api(14)]), paso('LLEVAR A VOLUMEN FINAL LA SUSPENSION, MEDIANTE PESO.', [api(60)])], [['2500000010', 60, 'L']]);
const a557 = avisos(t557);
ok('volumen final no se suma; las adiciones de más sí se avisan (2202609557)', a557.length > 0 && a557.every((x) => /suman 148 L/.test(x.texto)), JSON.stringify(a557));
const tdos = trabajo([paso('INCORPORAR:', [dex(1100)]), paso('INCORPORAR OTRA VEZ:', [dex(1100)])], [['1000001080', 1100, 'KGP']]);
ok('dos pasos con toda la receta: sí avisa', avisos(tdos).length > 0, JSON.stringify(avisos(tdos)));

console.log(fallas ? `\n${fallas} falla(s)` : '\nTodo pasa');
process.exit(fallas ? 1 : 0);
