// Pruebas de la v1.187.0: el primer paso de DOCUMENTACION / PREPARACION DE MAQUINAS O EQUIPOS / PREPARACION DEL MATERIAL depende del último paso de
// NOTAS IMPORTANTES DURANTE EL PROCESO (regla de Carlos, 11/12/2026, ejemplo 2202609648). Se aplica solo en los Ingresados.
//     node tampermonkey/pruebas/qa_notas_predecesor.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const fuente = fs.readFileSync(path.join(aqui, '..', 'rmd-ui-mejoras.user.js'), 'utf8');
const a = fuente.indexOf('  function ppNucleo() {'), b = fuente.indexOf('  const PPN = ppNucleo();');
const PPN = new Function(fuente.slice(a, b) + '\nreturn ppNucleo();')();
let fallas = 0;
const ok = (n, c, d = '') => { console.log((c ? 'PASA  ' : 'FALLA ') + n + (c || !d ? '' : ' — ' + d)); if (!c) fallas++; };

// forma de SAP (notasDependerPrep): tipo / depId
const sap = (deps = {}, nombres = ['DOCUMENTACION', 'PREPARACION DE LAS MAQUINAS O EQUIPOS', 'PREPARACION DEL MATERIAL', 'FABRICACION', 'RENDIMIENTO']) => [
  { nombre: 'PRECAUCIONES', orden: 1, pasos: [{ id: 'pr1', codigo: '1', texto: 'USAR UNIFORME.', tipo: 442 }], etiquetas: [] },
  { nombre: 'NOTAS IMPORTANTES DURANTE EL PROCESO', orden: 2, pasos: [
    { id: 'n1', codigo: '10', texto: 'NOTA 1.', tipo: 442 }, { id: 'n2', codigo: '11', texto: 'NOTA 2.', tipo: 442 }, { id: 'n3', codigo: '12', texto: 'TITULO.', tipo: 446 }], etiquetas: [] },
  { nombre: 'PROCEDIMIENTO', orden: 6, pasos: [], etiquetas: nombres.map((nm, i) => ({ nombre: nm, orden: i + 1, pasos: [
    { id: `t${i}a`, codigo: `${100 + i}`, texto: 'TITULO SIN TIPO.', tipo: 446 },
    { id: `t${i}b`, codigo: `${200 + i}`, texto: 'FECHA / HORA INICIO', tipo: 434, depId: deps[`t${i}b`] || '' },
    { id: `t${i}c`, codigo: `${300 + i}`, texto: 'VERIFICAR.', tipo: 442, depId: `t${i}b` }] })) }];

const nota = PPN.pasoNotasFinal(sap());
ok('Último paso con tipo de dato de NOTAS IMPORTANTES', nota && nota.id === 'n2', nota && nota.id);
const cs = PPN.prepSinNotas(sap());
ok('Cambia el primer paso con tipo de las 3 listas de preparación', cs.map((c) => c.id).join() === 't0b,t1b,t2b', JSON.stringify(cs));
ok('Con el código del último paso de NOTAS', cs.every((c) => c.nota === 'n2' && c.notaCodigo === '11'));
ok('No toca la etapa principal ni RENDIMIENTO', !cs.some((c) => c.id === 't3b' || c.id === 't4b'));
ok('No toca el que ya depende de NOTAS', PPN.prepSinNotas(sap({ t0b: 'n2', t1b: 'n2' })).map((c) => c.id).join() === 't2b');
ok('Envase / Acondicionado: PREPARACION DEL MATERIAL DE ENVASE', PPN.prepSinNotas(sap({}, ['DOCUMENTACION', 'PREPARACION DEL MATERIAL DE ENVASE', 'PREPARACION DE LAS MAQUINAS O EQUIPOS', 'ENVASE', 'RENDIMIENTO'])).length === 3);
ok('«PREPARACION DE DOCUMENTOS» también', PPN.prepSinNotas(sap({}, ['PREPARACION DE DOCUMENTOS', 'FABRICACION'])).map((c) => c.id).join() === 't0b');
ok('Sin NOTAS IMPORTANTES no cambia nada', PPN.prepSinNotas(sap().filter((e) => !/NOTAS/.test(e.nombre))).length === 0);

// forma del editor (dt.tipo / dt.dep): aviso y sin choque con la regla de ATE «FECHA / HORA INICIO sin predecesor»
const ed = (dep) => ({ estructuras: [
  { id: 'N', nombre: 'NOTAS IMPORTANTES DURANTE EL PROCESO', pasos: [{ id: 'n1', codigo: '10', texto: 'NOTA 1.', tipo: 442, dt: { tipo: 442 } }], etiquetas: [] },
  { id: 'P', nombre: 'PROCEDIMIENTO', pasos: [], etiquetas: [{ id: 'T', orden: 1, nombre: 'DOCUMENTACION', pasos: [
    { id: 'd1', codigo: '20', texto: 'FECHA / HORA INICIO', tipo: 434, dt: { tipo: 434, dep } },
    { id: 'd2', codigo: '21', texto: 'VERIFICAR.', tipo: 442, dt: { tipo: 442, dep: 'd1' } }] }] }] });
const av = (tr, ctx = {}) => PPN.avisos(tr, { dt: true, ...ctx }).get('d1') || [];
ok('Editor: sin predecesor avisa la regla', av(ed('')).some((x) => /NOTAS IMPORTANTES/.test(x.texto)), JSON.stringify(av(ed(''))));
ok('Editor: con el de NOTAS no avisa predecesor', !av(ed('n1')).some((x) => /predecesor|Depende|NOTAS/.test(x.texto)), JSON.stringify(av(ed('n1'))));
ok('Editor: en ATE también lo pide (manda sobre FECHA / HORA INICIO sin predecesor)', av(ed(''), { planta: 'ATE' }).some((x) => /NOTAS IMPORTANTES/.test(x.texto)));
// portal
ok('Se aplica solo al abrir «Configurar el RMD» y tras el ingreso', /aislar\('menuConfigurarNotas'/.test(fuente) && /if \(on\('notasprep'\) \|\| on\('predauto'\)\) \{ setTxt\(prog/.test(fuente));
ok('Solo en Ingresados', /if \(!md \|\| \+md\.estadoIdRmd_iMaestraId !== 467\) return \{ n: 0, noIngresado: true/.test(fuente));
ok('Opción en el panel', /\['notasprep', 'Predecesor desde NOTAS IMPORTANTES'/.test(fuente));
console.log(fallas ? `\n${fallas} falla(s)` : '\nTodo pasa'); process.exit(fallas ? 1 : 0);
