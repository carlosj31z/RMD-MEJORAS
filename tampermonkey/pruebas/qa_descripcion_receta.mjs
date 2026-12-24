// Pruebas de la v1.243.0: aviso cuando en SAP cambia la descripción de la receta o de un componente (mismo código).
//     node tampermonkey/pruebas/qa_descripcion_receta.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const fuente = fs.readFileSync(path.join(aqui, '..', 'rmd-ui-mejoras.user.js'), 'utf8');
const a = fuente.indexOf('  const cantidadNum = '), b = fuente.indexOf('  const textoCabEtapa = ');
const S = new Function(`const norm = (t) => (t || '').replace(/\\s+/g, ' ').trim(); const conLectura = null;\n${fuente.slice(a, b)}\nreturn { diferenciasBom, difNombreReceta, conNombreReceta, descClave };`)();
const n1 = fuente.indexOf('  function ppNucleo() {'), n2 = fuente.indexOf('  const PPN = ppNucleo();');
const PPN = new Function(fuente.slice(n1, n2) + '\nreturn ppNucleo();')();

let fallas = 0;
const ok = (nombre, cond, detalle = '') => { console.log((cond ? 'PASA  ' : 'FALLA ') + nombre + (cond || !detalle ? '' : ' — ' + detalle)); if (!cond) fallas++; };
const c = (Component, Maktx, CompQty = '1', CompUnit = 'KG') => ({ Component, Maktx, CompQty, CompUnit });

const tipos = (d) => d.map((x) => x.tipo + ':' + x.comp);
let d = S.diferenciasBom([c('100', 'TALCO MALLA 200'), c('200', 'ALMIDON DE MAIZ')], [c('100', 'TALCO'), c('200', 'ALMIDON DE MAIZ')]);
ok('misma cantidad, otra descripción → desc', JSON.stringify(tipos(d)) === '["desc:100"]', JSON.stringify(d));
ok('desc lleva antes y ahora', d[0].descAntes === 'TALCO' && d[0].desc === 'TALCO MALLA 200');
d = S.diferenciasBom([c('100', 'almidón  de maíz')], [c('100', 'ALMIDON DE MAIZ')]);
ok('solo mayúsculas, tildes o espacios: sin aviso', d.length === 0, JSON.stringify(d));
d = S.diferenciasBom([c('100', 'TALCO MALLA 200', '2')], [c('100', 'TALCO', '1')]);
ok('otra cantidad y otra descripción → cambia con descAntes', d.length === 1 && d[0].tipo === 'cambia' && d[0].descAntes === 'TALCO' && /descripción/.test(d[0].texto), JSON.stringify(d));
d = S.diferenciasBom([c('100', '')], [c('100', 'TALCO')]);
ok('SAP sin descripción: sin aviso', d.length === 0);
d = S.diferenciasBom([c('110', 'CJA PRODUCTO x25 H v.1')], [c('100', 'CJA PRODUCTO x25')]);
ok('reemplazo sigue igual', JSON.stringify(tipos(d)) === '["reemplazo:110"]', JSON.stringify(tipos(d)));

const rc = { Matnr: '6000000951', Text1: 'GRANEL PRODUCTO X 500MG' };
ok('receta con otra descripción', (S.difNombreReceta(rc, { Text1: 'GRANEL PRODUCTO X 500 MG TAB' }) || {}).tipo === 'nombre');
ok('receta igual salvo mayúsculas: nada', S.difNombreReceta(rc, { Text1: 'granel producto x 500mg' }) === null);
ok('receta que solo pierde un espacio (GRAVAMIN «PEBD 5mL» → «PEBD5mL»): nada', S.difNombreReceta({ Matnr: '5000000222', Text1: 'GRAVAMIN 50mg/5mL INY PEBD 5mL' }, { Text1: 'GRAVAMIN 50mg/5mL INY PEBD5mL' }) === null);
ok('AMOXIDIN «(LATAM)» → «(LATAM) EC»: sí', !!S.difNombreReceta({ Matnr: '6000001653', Text1: 'AMOXIDIN CL 400 PVO SUS FCO105mL CJAx1 (LATAM)' }, { Text1: 'AMOXIDIN CL 400 PVO SUS FCO105mL CJAx1 (LATAM) EC' }));
ok('SAP sin Text1: nada', S.difNombreReceta(rc, {}) === null && S.difNombreReceta(rc, null) === null);
d = S.conNombreReceta([{ tipo: 'nuevo', comp: '1' }], rc, { Text1: 'OTRA' });
ok('nombre va primero en las diferencias', d[0].tipo === 'nombre' && d[0].descAntes === rc.Text1 && d[0].desc === 'OTRA' && d.length === 2);

// Edición rápida: aviso con la lista de materiales vigente (ctx.lm)
const trabajo = { estructuras: [{ id: 'E', estructuraId: 'E', nombre: 'INSUMOS', insumos: [{ id: 'r1', comp: '100', desc: 'TALCO', cant: '1', um: 'KG' }, { id: 'r2', comp: '200', desc: 'ALMIDON DE MAIZ', cant: '1', um: 'KG' }], pasos: [] }] };
const av = []; PPN.avisos(trabajo, { base: [], lm: { matnr: '', comps: { 100: { um: 'KG', q: 1, d: 'TALCO MALLA 200' }, 200: { um: 'KG', q: 1, d: 'almidón de maíz' } } } }).forEach((l) => l.forEach((x) => av.push(x)));
const desc = av.filter((x) => /Descripción cambiada en SAP/.test(x.t || x.texto || x.msg || JSON.stringify(x)));
ok('Edición rápida avisa solo el componente con otra descripción', desc.length === 1 && /TALCO MALLA 200/.test(JSON.stringify(desc[0])), JSON.stringify(av));

console.log(fallas ? `\n${fallas} falla(s)` : '\nTodo pasa'); process.exit(fallas ? 1 : 0);
