// Lote virtual (v1.244.0): PPN.loteVirtual con un RMD armado a mano (sin datos de SAP).
//   node tampermonkey/pruebas/qa_lote_virtual.mjs
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const US = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'rmd-ui-mejoras.user.js'), 'utf8').split('\n');
const a = US.findIndex((l) => l.startsWith('  function ppNucleo() {')), b = US.findIndex((l, i) => i > a && l === '  }');
const PPN = new Function(US.slice(a, b + 1).join('\n') + '\nreturn ppNucleo();')();
let mal = 0; const ok = (c, t) => { console.log(`${c ? 'OK ' : 'MAL'} ${t}`); if (!c) mal++; };
let n = 0; const id = () => 'x' + ++n;
const ins = (comp, cant, um) => ({ id: id(), insumo: true, comp, cant, um, texto: comp, orden: n });
const pm = (texto, extra) => ({ id: id(), texto, orden: n, tipo: 446, ...(extra || {}) });
const paso = (texto, pms, extra) => ({ id: id(), texto, orden: n, tipo: 446, pm: pms || [], dt: {}, ...(extra || {}) });
function rmd(pasos, receta, equipos) {
  const T = PPN.TIPO;
  return { rmd: { codigo: '999', version: 1, descripcion: 'PRUEBA', etapa: 'FABRICACION', planta: 'ATE' }, catalogo: {}, docs: null,
    arbol: { estructuras: [
      { id: 'e-eq', nombre: 'EQUIPOS', tipo: 0, orden: 1, equipos: equipos || [], utensilios: [], pasos: [] },
      { id: 'e-ins', nombre: 'INSUMOS', tipo: 0, orden: 2, insumos: receta, pasos: [] },
      { id: 'e-pro', nombre: 'PROCEDIMIENTO', tipo: T.PROCESOS, orden: 3, etiquetas: [{ id: 't1', nombre: 'FABRICACION', orden: 1, pasos }] }] } };
}
const eq = (desc) => ({ id: id(), desc, codigo: 'EQ-' + n });
{ // desborde de una olla y exceso frente a la receta, con el paso donde se detiene
  const p = rmd([paso('EN UNA OLLA DE ACERO INOXIDABLE DE 50 L COLOCAR:', [ins('A1', '30', 'L')]), paso('AGREGAR A LA OLLA:', [ins('A1', '50', 'L')])],
    [{ id: 'r1', comp: 'A1', desc: 'AGUA', cant: '80', um: 'L' }]);
  const L = PPN.loteVirtual(p, null, { av: new Map() });
  ok(L.pasos.length === 2, 'recorre los dos pasos');
  ok(L.primera === 1 && L.frenos.some((f) => f.clase === 'desborde' && f.paso === 1), 'la olla de 50 L se desborda con 80 L en el segundo paso: ' + (L.frenos[0] || {}).texto);
  ok(!L.frenos.some((f) => f.clase === 'receta'), 'la receta cuadra (80 L)');
}
{ // receta en g y paso en kg
  const p = rmd([paso('EN UN TANQUE DE 200 L INCORPORAR:', [ins('H', '9', 'kg'), ins('W', '100', 'L')])], [{ id: 'r1', comp: 'H', desc: 'HIPROMELOSA', cant: '9', um: 'g' }, { id: 'r2', comp: 'W', desc: 'AGUA', cant: '100', um: 'L' }]);
  const L = PPN.loteVirtual(p, null, { av: new Map() });
  ok(L.frenos.some((f) => f.clase === 'receta' && f.nivel === 'falla' && /1,000 veces/.test(f.texto)), 'kg frente a g: 1 000 veces la receta');
}
{ // máquina en kg: el semielaborado entra al bombo y se compara con su capacidad en kg
  const p = rmd([paso('CARGAR EL BOMBO DE RECUBRIMIENTO 150 KG CON LOS NUCLEOS Y RECUBRIR:', [pm('VELOCIDAD DEL BOMBO (5 rpm - 7 rpm):', { tipo: 443, vi: '5', vf: '7' }), pm('TEMPERATURA DE AIRE (50 °C - 65 °C):', { tipo: 443, vi: '50', vf: '60' })])],
    [{ id: 'r1', comp: 'N', desc: 'PRODUCTO TAB NUC', cant: '180', um: 'kg' }], [eq('BOMBO DE RECUBRIMIENTO JIANGNAN BG150 150 KG')]);
  const L = PPN.loteVirtual(p, null, { av: new Map() }), bombo = L.maquinas.find((m) => m.kind === 'bombo');
  ok(bombo && bombo.cap === 150 && bombo.capMag === 'm', 'el bombo de la lista es una máquina de 150 kg');
  ok(L.pasos[0].efectos.some((e) => e.k === 'cargar' && e.cant === 180), 'los núcleos de la receta entran al bombo');
  ok(L.frenos.some((f) => f.clase === 'lleno' && /180 kg de 150 kg/.test(f.texto)), 'avisa la sobrecarga en kg: ' + (L.frenos.find((f) => f.clase === 'lleno') || {}).texto);
  ok(L.pasos[0].params.some((x) => x.mag === 'rpm' && x.min === 5 && x.max === 7 && x.maq === bombo.id), 'la velocidad va al bombo');
  ok(L.frenos.some((f) => f.clase === 'rango' && /50 a 65 °C/.test(f.texto) && /50 a 60/.test(f.texto)), 'el rango del texto no es el de la casilla');
  ok(!L.frenos.some((f) => f.clase === 'rango' && /rpm/.test(f.texto)), 'sin aviso cuando el rango coincide');
}
{ // palabra frente a unidad y parámetros con ± y negativos
  const p = rmd([paso('EN EL TANQUE C/AGITADOR DE 100 L AGITAR:', [pm('VELOCIDAD DE AGITACION (40 psi - 50 psi):', { tipo: 443, vi: '40', vf: '50' }), pm('TEMPERATURA ALCANZADA (41 °C ± 4 °C):', { tipo: 443, vi: '36', vf: '40' }), pm('PRESION DE LA CAMARA (-0.08 kpa a -0.10 kpa)')])], []);
  const L = PPN.loteVirtual(p, null, { av: new Map() }), ps = L.pasos[0].params;
  ok(L.frenos.some((f) => f.clase === 'unidadparam' && /velocidad/.test(f.texto) && /psi/.test(f.texto)), '«velocidad» en psi');
  ok(ps.some((x) => x.mag === 'temp' && x.min === 37 && x.max === 45), '41 °C ± 4 °C = 37 a 45 °C');
  ok(L.frenos.some((f) => f.clase === 'rango' && /37 a 45/.test(f.texto)), 'la casilla 36 a 40 no es 41 ± 4');
  ok(ps.some((x) => x.mag === 'pres' && x.min === -0.1 && x.max === -0.08), 'presión negativa');
}
{ // predecesor posterior y paso que cita un paso inexistente
  const p2 = paso('PASO DOS', [], { orden: 2 }), p1 = paso('INCORPORAR SOBRE LA MEZCLA DEL PASO 4.1.9', [], { orden: 1, dt: { dep: p2.id } });
  const L = PPN.loteVirtual(rmd([p1, p2], []), null, { av: new Map() });
  ok(L.frenos.some((f) => f.clase === 'pred' && f.nivel === 'falla' && f.paso === 0), 'depende de un paso que va después: se detiene');
  ok(L.frenos.some((f) => f.clase === 'ref'), 'cita un paso que no existe');
}
process.exit(mal ? 1 : 0);
