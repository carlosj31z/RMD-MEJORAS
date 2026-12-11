// Pruebas de la v1.189.0: reglas automáticas de predecesor sacadas de los últimos autorizados (pedido de Carlos, 11/12/2026).
//     node tampermonkey/pruebas/qa_pred_autorizados.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const fuente = fs.readFileSync(path.join(aqui, '..', 'rmd-ui-mejoras.user.js'), 'utf8');
const a = fuente.indexOf('  function ppNucleo() {'), b = fuente.indexOf('  const PPN = ppNucleo();');
const PPN = new Function(fuente.slice(a, b) + '\nreturn ppNucleo();')();
let fallas = 0;
const ok = (n, c, d = '') => { console.log((c ? 'PASA  ' : 'FALLA ') + n + (c || !d ? '' : ' — ' + d)); if (!c) fallas++; };
const S = 446;   // Sin tipo de dato
// forma de SAP (notasDependerPrep): tipo / depId
const sap = (o = {}) => [
  { nombre: 'PRECAUCIONES', orden: 1, pasos: [{ id: 'pr1', codigo: '1', texto: 'USAR UNIFORME.', tipo: 442 }, { id: 'pr2', codigo: '2', texto: 'NO COMER.', tipo: 442, depId: 'pr1' }], etiquetas: [] },
  { nombre: 'NOTAS IMPORTANTES DURANTE EL PROCESO', orden: 2, pasos: [
    { id: 'n1', codigo: '10', texto: 'NOTA 1.', tipo: 442, depId: o.n1 || '' }, { id: 'n2', codigo: '11', texto: 'NOTA 2.', tipo: 442, depId: 'n1' },
    { id: 'n3', codigo: '133111', texto: 'REVISAR TODOS LOS MATERIALES A USARSE EN EL PROCESO DE ACONDICIONADO, VERIFICANDO LA DESCRIPCION.', tipo: 442, depId: 'n2' },
    { id: 'n4', codigo: '186337', texto: 'LOS VISTOS BUENOS.', tipo: 442, depId: 'n3' }], etiquetas: [] },
  { nombre: 'PROCEDIMIENTO', orden: 6, pasos: [], etiquetas: [
    { nombre: 'DOCUMENTACION', orden: 1, pasos: [{ id: 'd1', codigo: '20', texto: 'FECHA / HORA INICIO', tipo: 434, depId: 'n4' }, { id: 'd2', codigo: '21', texto: 'VERIFICAR DOCUMENTOS.', tipo: 442, depId: 'd1' }] },
    { nombre: 'ACONDICIONADO', orden: 4, pasos: [
      { id: 'a1', codigo: '184495', texto: 'VERIFICAR EL DESPEJE DE LA LINEA DE TRABAJO ANTES DE INICIAR EL PROCESO.', tipo: 443, depId: o.a1 || 'd2' },
      { id: 'a2', codigo: '30', texto: 'OPERACION N 1', tipo: S, depId: o.a2 || '' },
      { id: 'a3', codigo: '31', texto: 'ENCENDER LA ENCAJADORA.', tipo: 442, depId: o.a3 === undefined ? 'a1' : o.a3 },
      { id: 'a4', codigo: '32', texto: 'REGISTRAR VELOCIDAD.', tipo: 438, depId: o.a4 === undefined ? 'a3' : o.a4 },
      { id: 'a5', codigo: '33', texto: 'EN CASO DE FALLA AVISAR.', tipo: 442, depId: '' },
      { id: 'a6', codigo: '34', texto: 'EL PERSONAL DE CALIDAD EN OPERACIONES REALIZA EL CONTROL INSPECTIVO.', tipo: 439, depId: '' }] },
    { nombre: 'RENDIMIENTO', orden: 5, pasos: [{ id: 'r1', codigo: '40', texto: 'CANTIDAD MUESTREADA (CJA):', tipo: 449, depId: '' }, { id: 'r2', codigo: '41', texto: 'CALCULO.', tipo: 445, depId: '' }] }] }];
const LIMA_ACO = { planta: 'LIMA', etapa: 'ACONDICIONADO' };
const por = (cs) => Object.fromEntries(cs.map((c) => [c.id, c]));
let c = por(PPN.predAutorizados(sap(), LIMA_ACO));
ok('Despeje de línea (LIMA ACO) → «REVISAR TODOS LOS MATERIALES…» (133111)', c.a1 && c.a1.nota === 'n3' && c.a1.notaCodigo === '133111' && c.a1.regla === 'despeje', JSON.stringify(c.a1));
ok('Primer paso de NOTAS → último de PRECAUCIONES', c.n1 && c.n1.nota === 'pr2' && c.n1.regla === 'notas', JSON.stringify(c.n1));
ok('Nada más cambia en un RMD que ya cumple', Object.keys(c).sort().join() === 'a1,n1', Object.keys(c).join());
c = por(PPN.predAutorizados(sap({ n1: 'pr2', a1: 'n3' }), LIMA_ACO));
ok('Ya cumple: sin cambios', !Object.keys(c).length, Object.keys(c).join());
c = por(PPN.predAutorizados(sap({ n1: 'pr2' }), { planta: 'ATE', etapa: 'ACONDICIONADO' }));
ok('En ATE el despeje no se toca', !c.a1, JSON.stringify(c.a1));
c = por(PPN.predAutorizados(sap({ n1: 'pr2' }), { planta: 'LIMA', etapa: 'ENVASE' }));
ok('En ENVASE de LIMA el despeje no se toca', !c.a1);
c = por(PPN.predAutorizados(sap({ n1: 'pr2', a1: 'n3', a2: 'a1', a3: 'a2' }), LIMA_ACO));
ok('Título con predecesor → sin predecesor', c.a2 && c.a2.nota === '' && c.a2.regla === 'titulo', JSON.stringify(c.a2));
ok('Paso que dependía del título → paso anterior al título', c.a3 && c.a3.nota === 'a1' && c.a3.regla === 'trastitulo', JSON.stringify(c.a3));
c = por(PPN.predAutorizados(sap({ n1: 'pr2', a1: 'n3', a4: '' }), LIMA_ACO));
ok('Sin predecesor en medio de la lista → anterior con tipo de dato', c.a4 && c.a4.nota === 'a3' && c.a4.regla === 'medio', JSON.stringify(c.a4));
ok('Condicional («EN CASO DE») y Calidad en Operaciones no se tocan', !c.a5 && !c.a6);
ok('RENDIMIENTO no se toca', !c.r1 && !c.r2);
ok('Primer paso de la lista sin predecesor no se toca (regla «medio»)', !c.d1);
// la regla de NOTAS de la 1.187.0 manda: primer paso de DOCUMENTACION sin predecesor no lo toma «medio»
c = por(PPN.predAutorizados(sap({ n1: 'pr2', a1: 'n3' }).map((e) => e), LIMA_ACO));
const sinDoc = sap({ n1: 'pr2', a1: 'n3' }); sinDoc[2].etiquetas[0].pasos[0].depId = '';
ok('El primer paso de DOCUMENTACION lo maneja la regla de NOTAS (1.187.0), no esta', !por(PPN.predAutorizados(sinDoc, LIMA_ACO)).d1);
// despeje con 98667 y sin el código: por texto
const otro = sap({ n1: 'pr2' }); otro[1].pasos[2].codigo = '99999';
ok('Despeje: reconoce «REVISAR TODOS LOS MATERIALES A…» por el texto', por(PPN.predAutorizados(otro, LIMA_ACO)).a1.nota === 'n3');
// editor (dt.tipo / dt.dep): aviso
const ed = { estructuras: [
  { id: 'P', nombre: 'PROCEDIMIENTO', pasos: [], etiquetas: [{ id: 'T', orden: 1, nombre: 'FABRICACION', pasos: [
    { id: 'f1', codigo: '50', texto: 'PESAR.', tipo: 442, dt: { tipo: 442, dep: '' } },
    { id: 'f2', codigo: '51', texto: 'MEZCLAR.', tipo: 442, dt: { tipo: 442, dep: '' } }] }] }] };
const av = PPN.avisos(ed, { dt: true, planta: 'LIMA', etapa: 'FABRICACION' }).get('f2') || [];
ok('Editor: avisa la regla automática', av.some((x) => /regla automática/.test(x.texto)), JSON.stringify(av));
// portal
ok('Se aplica en notasDependerPrep (Configurar el RMD y tras el ingreso)', /PPN\.predAutorizados\(ests, ctxPred\)/.test(fuente) && /on\('notasprep'\) \|\| on\('predauto'\)\) \{ setTxt\(prog/.test(fuente));
ok('Opción en el panel', /\['predauto', 'Predecesores de los últimos autorizados'/.test(fuente));
console.log(fallas ? `\n${fallas} falla(s)` : '\nTodo pasa'); process.exit(fallas ? 1 : 0);
