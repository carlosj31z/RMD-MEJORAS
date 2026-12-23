// Pruebas de la v1.239.0: equipos y utensilios que nombran los pasos frente a la lista del RMD, y unidades frente a la lista de materiales de SAP.
// Casos de LIBBERA (2202609068 FAB, 2202609069 ENV 60, 2202609396 ENV 30).
//     node tampermonkey/pruebas/qa_equipos.mjs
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
const paso = (texto, pm = []) => ({ id: `p${++n}`, codigo: String(1000 + n), texto, tipo: 439, pm: pm.map((t) => (typeof t === 'string' ? { id: `m${++n}`, texto: t } : t)) });
const eq = (desc) => ({ id: `e${++n}`, equipoId: `q${n}`, codigo: String(n), desc });
const ut = (desc) => ({ id: `u${++n}`, utensilioId: `U${n}`, codigo: `U${n}`, desc });
const agr = (agrupadorId, desc) => ({ id: `g${++n}`, utensilioId: null, agrupadorId, codigo: '', desc });
const rmd = ({ equipos = [], utensilios = [], prep = [], fab = [] }) => ({ estructuras: [
  { id: 'EQ', estructuraId: 'EQ', nombre: 'EQUIPOS / INSTRUMENTOS / MATERIALES', pasos: [], etiquetas: [], equipos, utensilios, insumos: [] },
  { id: 'PR', estructuraId: 'PR', nombre: 'PROCEDIMIENTO', pasos: [], equipos: [], utensilios: [], insumos: [], etiquetas: [
    { id: 'T1', etiquetaId: 'T1', nombre: 'PREPARACION DE LAS MAQUINAS O EQUIPOS', pasos: prep },
    { id: 'T2', etiquetaId: 'T2', nombre: 'FABRICACION', pasos: fab }] }] });
const catalogo = { equipos: ['x\t1\tA\tHOMOGENIZADOR INOXPA ME-4100', 'x\t2\tB\tHOMOGENIZADOR SILVERSON L5M', 'x\t3\tC\tBOMBA NEUMATICA GRACO POWER FLO', 'x\t4\tD\tBOMBA PERISTALTICA FLEXI PUMP', 'x\t5\tE\tBALANZA SARTORIUS', 'x\t6\tF\tBALANZA OHAUS T21P'].join('\n'),
  utensilios: ['x\tUG-1\tOLLA DE ACERO INOXIDABLE DE 50 L\tG1', 'x\tUG-1\tJARRA DE ACERO INOXIDABLE DE 2 L\tG1', 'x\tU9\tOLLA DE ACERO INOXIDABLE GRADUADA\t', 'x\tU8\tPISTOLA DE AIRE COMPRIMIDO\t'].join('\n') };
const miembros = new Map([['G1', [['UG-1', 'OLLA DE ACERO INOXIDABLE DE 50 L'], ['UG-1', 'JARRA DE ACERO INOXIDABLE DE 2 L']]]]);
const avisos = (t, extra = {}) => { const out = []; PPN.avisos(t, { base: [], equipos: { catalogo, miembros }, ...extra }).forEach((l, id) => l.forEach((x) => out.push({ id, ...x }))); return out; };
const deEq = (t, extra) => avisos(t, extra).filter((x) => x.k === 'equipo');

// menciones
const m1 = PPN.eqMenciones('EN EL TANQUE DE ACERO INOXIDABLE C/AGITADOR DE 100 L INCORPORAR');
ok('C/AGITADOR es parte del tanque, no otro equipo', m1.length === 1 && m1[0].tipo === 'TANQUE' && m1[0].cap && m1[0].cap.n === 100, JSON.stringify(m1));
const m2 = PPN.eqMenciones('AGITAR CON AGITADOR NACIONAL POR NO MENOS DE 5 MINUTOS');
ok('«CON AGITADOR» sí es una mención', m2.length === 1 && m2[0].tipo === 'AGITADOR' && m2[0].texto === 'AGITADOR NACIONAL', JSON.stringify(m2));
const m3 = PPN.eqMenciones('PREPARAR LAS BALANZAS Y TERMOMETROS INFRARROJOS');
ok('plurales', m3.length === 2 && m3.every((m) => m.plural), JSON.stringify(m3));
ok('capacidad pegada (150kg)', PPN.eqDesc('BOMBO DE RECUBRIMIENTO JIANGNAN BG150 150kg').cap.n === 150);

// sin avisos cuando todo coincide (texto libre distinto a la descripción de SAP)
const base = () => rmd({ equipos: [eq('AGITADOR NACIONAL'), eq('BALANZA-Ohaus-T21P'), eq('TANQUE DE ACERO INOX. C/AGITADOR 80L'), eq('TANQUE DE ACERO INOX. C/AGITADOR 100L'), eq('BOMBA PERISTÁLTICA FLEXI PUMP'), eq('TERMÓMETRO INFRARROJO-LUTRON-TM-958')],
  utensilios: [agr('G1', 'UTENSILIO GENERAL DE FABRICACION - UG-1'), ut('PISTOLA DE ATOMIZACION N° 1')],
  prep: [paso('PREPARAR EL AGITADOR NACIONAL, SEGUN ISOL-E245 VIGENTE.'), paso('PREPARAR Y VERIFICAR LAS BALANZAS PARA EL CONTROL DE PESOS.'), paso('PREPARAR EL TANQUE DE ACERO INOXIDABLE C/ AGITADOR 80 L, SEGUN ISOL-E248.'),
    paso('PREPARAR EL TANQUE DE ACERO INOXIDABLE C/ AGITADOR 100 L, SEGUN ISOL-E248.'), paso('PREPARAR LA BOMBA PERISTALTICA FLEXI PUMP Y LAS PISTOLAS DE ATOMIZACION.'), paso('PREPARAR LOS TERMOMETROS INFRARROJOS.')],
  fab: [paso('EN LA OLLA DE ACERO INOXIDABLE DE 50 L, COLOCAR EL AGITADOR NACIONAL E INCORPORAR:', ['AGITAR CON EL TANQUE DE ACERO INOXIDABLE C/AGITADOR DE 100 L POR 5 MINUTOS.']),
    paso('PESAR EL AGUA EN UN RECIPIENTE DE ACERO INOXIDABLE DE CAPACIDAD ADECUADA, EN UNA BALANZA ADECUADA.'), paso('MEDIR CON LA JARRA DE 2 L.')] });
let r = deEq(base());
ok('RMD coherente: ningún aviso de equipos', r.length === 0, JSON.stringify(r));

// 2202609069: proceso menor nombra el HOMOGENEIZADOR INOXPA, que no está en la lista
let t = base(); t.estructuras[1].etiquetas[1].pasos[0].pm.push({ id: 'h1', texto: 'HOMOGENEIZAR CON EL HOMOGENEIZADOR INOXPA POR 10 MINUTOS.' });
r = deEq(t); ok('equipo nombrado que no está en la lista', r.some((x) => x.id === 'h1' && /HOMOGENEIZADOR INOXPA/.test(x.texto) && /no está en la lista/.test(x.texto)), JSON.stringify(r));
// 2202609068: un paso ofrece la Graco Power Flo y la lista tiene otra bomba
t = base(); t.estructuras[1].etiquetas[1].pasos.push(paso('TRASVASAR CON LA BOMBA GRACO POWER FLO.'));
r = deEq(t); ok('otra bomba (marca del catálogo distinta)', r.some((x) => /GRACO/.test(x.texto) && /revisa que sea el mismo/.test(x.texto)), JSON.stringify(r));
// la marca dicha de otra forma que en SAP no avisa
t = base(); t.estructuras[1].etiquetas[1].pasos.push(paso('VERIFICAR LA BALANZA OHAUS.'));
ok('misma marca: sin aviso', deEq(t).length === 0, JSON.stringify(deEq(t)));
// capacidad que no está
t = base(); t.estructuras[1].etiquetas[1].pasos.push(paso('EN LA OLLA DE ACERO INOXIDABLE DE 70 L, DISOLVER:'));
r = deEq(t); ok('olla de una capacidad que no está en la lista', r.some((x) => /70 L/.test(x.texto) && /50 L/.test(x.texto)), JSON.stringify(r));
// «olla graduada» frente a la olla de 50 L del agrupador
t = base(); t.estructuras[1].etiquetas[1].pasos.push(paso('EN UNA OLLA DE ACERO INOXIDABLE GRADUADA, MEDIR:'));
r = deEq(t); ok('olla graduada en vez de la de 50 L', r.some((x) => /GRADUADA/.test(x.texto)), JSON.stringify(r));
// 2202609396: el texto de sanitización nombra una pistola que no está en la lista
t = base(); t.estructuras[0].utensilios.pop(); t.estructuras[1].etiquetas[0].pasos[4].texto = 'PREPARAR LA BOMBA PERISTALTICA FLEXI PUMP.';
t.estructuras[1].etiquetas[1].pasos.push(paso('SANITIZAR CON ALCOHOL APLICADO CON LA PISTOLA DE AIRE COMPRIMIDO.'));
r = deEq(t); ok('pistola que no está en la lista', r.some((x) => /PISTOLA/.test(x.texto) && /no está en la lista/.test(x.texto)), JSON.stringify(r));
// en la lista y ningún paso lo nombra (las jarras de 2 L sueltas, un equipo de más)
t = base(); const jarra = ut('JARRA DE ACERO INOXIDABLE DE 3 L'), molino = eq('MOLINO FITZMILL'); t.estructuras[0].utensilios.push(jarra); t.estructuras[0].equipos.push(molino);
r = deEq(t); ok('utensilio de la lista sin paso', r.some((x) => x.id === jarra.id && /Ningún paso/.test(x.texto) && x.quitar), JSON.stringify(r));
ok('equipo de la lista sin paso', r.some((x) => x.id === molino.id && /Ningún paso/.test(x.texto)), JSON.stringify(r));
// equipo que se usa pero no tiene paso de preparación (balanzas y termómetros de 2202609068)
t = base(); t.estructuras[1].etiquetas[0].pasos.splice(1, 1);
r = deEq(t); ok('equipo sin paso de preparación', r.some((x) => /PREPARACION DE LAS MAQUINAS/.test(x.texto)), JSON.stringify(r));
// dos tanques: el de 80 L sin mención de 80 L
t = base(); t.estructuras[1].etiquetas[0].pasos.splice(2, 1);
r = deEq(t); ok('tanque de 80 L que solo nombraba su preparación', r.length === 1 && /Ningún paso nombra este equipo de 80 L/.test(r[0].texto), JSON.stringify(r));
// agrupador sin miembros conocidos: no se avisan utensilios
t = base(); t.estructuras[1].etiquetas[1].pasos.push(paso('EN UNA OLLA DE 70 L.'));
r = []; PPN.avisos(t, { base: [], equipos: { catalogo, miembros: new Map() } }).forEach((l) => l.forEach((x) => x.k === 'equipo' && r.push(x)));
ok('agrupador sin miembros: sin aviso de ollas', !r.some((x) => /OLLA/.test(x.texto)), JSON.stringify(r));
// Producción no ve estos avisos, y sin ctx.equipos no se revisa
t = base(); t.estructuras[1].etiquetas[1].pasos.push(paso('USAR EL HOMOGENEIZADOR INOXPA.'));
ok('modo producción: sin avisos de equipos', deEq(t, { modo: 'produccion' }).length === 0);
r = []; PPN.avisos(t, { base: [] }).forEach((l) => l.forEach((x) => x.k === 'equipo' && r.push(x))); ok('sin ctx.equipos: no se revisa', r.length === 0);

// ruido visto en el portal (43 RMD autorizados)
const nivelDe = (r, rx) => (r.find((x) => rx.test(x.texto)) || {}).nivel;
t = base(); t.estructuras[1].etiquetas[1].pasos[0].pm.push({ id: 'v1', texto: 'VALVULA DE INGRESO DE VAPOR PARA MARMITA MOVIL' });
ok('lista de válvulas de un sistema: sin aviso', !deEq(t).some((x) => x.id === 'v1'), JSON.stringify(deEq(t)));
t = base(); t.estructuras[1].etiquetas[1].pasos[0].pm.push({ id: 'z1', texto: 'VELOCIDAD DEL MEZCLADOR (37 Hz):' });
r = deEq(t); ok('mención sin marca ni capacidad: solo sugerencia', nivelDe(r, /MEZCLADOR/) === 'info', JSON.stringify(r));
t = base(); t.estructuras[1].etiquetas[1].pasos[0].pm.push({ id: 'z2', texto: 'AGUA BLANDA PARA ENFRIAMIENTO DE HOMOGENEIZADORES' });
ok('plural que no está en la lista: sin aviso', !deEq(t).some((x) => x.id === 'z2'), JSON.stringify(deEq(t)));
t = base(); t.estructuras[1].etiquetas[1].pasos[0].pm.push({ id: 'h1', texto: 'HOMOGENEIZAR CON EL HOMOGENEIZADOR INOXPA POR 10 MINUTOS.' });
ok('equipo con marca que no está: aviso', nivelDe(deEq(t), /INOXPA/) === 'aviso', JSON.stringify(deEq(t)));
t = base(); t.estructuras[1].etiquetas[1].pasos.push(paso('TRASVASAR CON LA BOMBA GRACO POWER FLO.'));
ok('otra marca del mismo tipo: sugerencia', nivelDe(deEq(t), /GRACO/) === 'info', JSON.stringify(deEq(t)));
t = base(); t.estructuras[0].equipos.push(eq('ENVASADORA Y TAPONADORA FILAMATIC')); t.estructuras[1].etiquetas[0].pasos.push(paso('PREPARAR LA ENVASADORA FILAMATIC.'));
t.estructuras[1].etiquetas[1].pasos.push(paso('COLOCAR LOS FRASCOS EN LA TAPONADORA FILAMATIC.'));
ok('equipo de dos tipos («ENVASADORA Y TAPONADORA»)', !deEq(t).some((x) => /TAPONADORA|Ningún paso/.test(x.texto)), JSON.stringify(deEq(t)));
t = base(); t.estructuras[1].etiquetas[1].pasos.push(paso('TAPAR SI LA TAPONADORA NO FUNCIONA.'));
r = deEq(t); ok('el texto citado no arrastra palabras del paso', r.some((x) => /«TAPONADORA»/.test(x.texto)), JSON.stringify(r));
t = base(); [1, 2, 3].forEach(() => t.estructuras[1].etiquetas[1].pasos.push(paso('USAR EL HOMOGENEIZADOR INOXPA.')));
r = deEq(t).filter((x) => /INOXPA/.test(x.texto)); ok('el mismo texto en varios pasos: un solo aviso', r.length === 1 && /Se repite en 2 pasos/.test(r[0].texto), JSON.stringify(r));
t = base(); t.estructuras[1].etiquetas[0].pasos.splice(1, 1);
ok('sin paso de preparación: sugerencia', nivelDe(deEq(t), /PREPARACION DE LAS MAQUINAS/) === 'info', JSON.stringify(deEq(t)));
t = base(); t.estructuras[1].etiquetas[1].pasos.push(paso('EN EL TRIBLENDER DE 1 000 L.'));
ok('«1 000 L» es mil litros', PPN.eqMenciones('EN EL TANQUE DE 1 000 L MEZCLAR')[0].cap.n === 1000);
ok('«BG 150 150 KG» no es 150 150', PPN.eqDesc('BOMBO JIANGNAN BG 150 150 KG').cap.n === 150);

// unidades frente a la lista de materiales de SAP
const ins = (comp, cant, um) => ({ id: `i${++n}`, insumo: true, comp, mat: comp, texto: comp, cant: String(cant), um });
const conReceta = (pm, receta) => ({ estructuras: [{ id: 'E', estructuraId: 'E', nombre: 'PROCEDIMIENTO', insumos: receta.map(([comp, cant, um]) => ({ id: 'r-' + comp, comp, desc: comp, cant: String(cant), um, matnr: '6000001' })), pasos: [paso('INCORPORAR:', pm)] }] });
const cant = (t, lm) => { const out = []; PPN.avisos(t, { base: [], lm }).forEach((l, id) => l.forEach((x) => x.k === 'cant' && out.push({ id, ...x }))); return out; };
const lm = { matnr: '6000001', comps: { 1000001011: { um: 'G', q: 9000 }, 1000000001: { um: 'L', q: 237.6 } } };
r = cant(conReceta([ins('1000001011', 9000, 'G')], [['1000001011', 9000, 'G']]), lm); ok('todo igual a la lista de materiales: sin aviso', r.length === 0, JSON.stringify(r));
r = cant(conReceta([ins('1000001011', 9, 'KG')], [['1000001011', 9, 'KG']]), lm);
ok('receta del RMD en kg y lista de materiales en g', r.some((x) => x.id === 'ins:r-1000001011' && /lista de materiales de SAP/.test(x.texto)), JSON.stringify(r));
ok('el paso en kg también se avisa frente a la lista de materiales', r.some((x) => x.id.startsWith('i') && /lista de materiales tiene 9000 G/.test(x.texto)), JSON.stringify(r));
r = cant(conReceta([ins('1000001011', 4.5, 'KG')], [['1000001011', 9000, 'G']]), lm);
ok('paso distinto a la receta: un solo aviso (el de la receta)', r.filter((x) => x.id.startsWith('i')).length === 1 && /la receta/.test(r.find((x) => x.id.startsWith('i')).texto), JSON.stringify(r));
r = cant(conReceta([], [['1000009999', 1, 'KG']]), lm); ok('insumo de la receta que ya no está en la lista de materiales', r.some((x) => /Ya no está en la lista de materiales/.test(x.texto)), JSON.stringify(r));
r = cant(conReceta([ins('1000001011', 9, 'KG')], [['1000001011', 9, 'KG']]), null); ok('sin lista de materiales: solo la regla de la receta', r.length === 0, JSON.stringify(r));

console.log(fallas ? `\n${fallas} prueba(s) fallaron` : '\nTodas las pruebas pasaron'); process.exit(fallas ? 1 : 0);
