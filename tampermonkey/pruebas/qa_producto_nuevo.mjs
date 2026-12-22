// Producto nuevo: RMD base sugerido, avisos de lo que quedó de la base y copia de la estructura al RMD nuevo. Solo Node 18+ (sin portal).
//     node tampermonkey/pruebas/qa_producto_nuevo.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const aqui = path.dirname(fileURLToPath(import.meta.url)), fuente = fs.readFileSync(path.join(aqui, '..', 'rmd-ui-mejoras.user.js'), 'utf8');
const corte = (a, b) => { const i = fuente.indexOf(a), j = fuente.indexOf(b, i); if (i < 0 || j < 0) throw new Error('no encuentro ' + a); return fuente.slice(i, j); };
const PPN = new Function(corte('  function ppNucleo() {', '  const PPN = ppNucleo();') + '\nreturn ppNucleo();')();
const PN = new Function(corte('  // ==PRODNUEVO==', '  // ==/PRODNUEVO==') + '\nreturn ProdNuevo;')();
let fallas = 0; const ok = (n, c, d) => { console.log((c ? 'PASA  ' : 'FALLA ') + n + (c || d === undefined ? '' : ' — ' + JSON.stringify(d))); if (!c) fallas++; };

const m = (codigo, descripcion, etapa = 'ACONDICIONADO', planta = '68', version = 1) => ({ mdId: codigo + version, codigo, version, descripcion, etapa, planta, fecha: '2026-10-01' });
const lista = [m('1', 'ALERGICAL 10mg TAB CJA x100'), m('2', 'IBUPROFENO 400mg TAB F10 CJA x30'), m('3', 'SIMETICONA 80mg/mL SUS FCO 15mL CJA x1'), m('4', 'ALERGICAL LP SOL FCO60mL CJAx1'), m('5', 'ALERGICAL 10mg TAB CJA x100', 'ACONDICIONADO', '68', 3), m('6', 'ALERGICAL NEO TAB', 'ENVASE'), m('7', 'REACONDICIONADO GENERICO TAB CJA')];
const b = PN.basesPara(lista, { descripcion: 'ALERGICAL NEO 10mg+4mg TAB F2 CJA x2 MM', etapa: 'ACONDICIONADO', planta: '68' });
ok('N1 primero el mismo producto y forma, en su versión más alta', b[0] && b[0].codigo === '5', b.map((x) => [x.codigo, x.puntos]));
ok('N2 no sugiere otra etapa ni reacondicionados', !b.some((x) => ['6', '7', '1'].includes(x.codigo)), b.map((x) => x.codigo));
ok('N3 nombre del producto sin dosis, forma ni envase', PN.nombre('SIMETICONA 80mg/mL SUS FCO').join() === 'SIMETICONA' && PN.nombre('TRI AZIT 200mg/5mL PVO SUS').join() === 'AZIT', PN.nombre('TRI AZIT 200mg/5mL PVO SUS'));
ok('N4 las palabras comunes no se marcan', PN.palabrasBase('ALERGICAL LP 5mg SOL', 'ALERGICAL NEO 10mg TAB').length === 0 && PN.palabrasBase('SIMETICONA 80mg SUS', 'GASEOPLUS 80mg SUS').join() === 'SIMETICONA');

const base = { estructuras: [{ id: 'E', estructuraId: 'EP', nombre: 'PROCEDIMIENTO', pasos: [], etiquetas: [{ id: 'T', etiquetaId: 'ET', nombre: 'FABRICACION', pasos: [
  { id: 'a', codigo: '1', texto: 'PESAR LA SIMETICONA.', tipo: 446, pm: [{ id: 'i1', insumo: true, comp: '000100', mat: 'SIMETICONA USP', cant: '6', um: 'KG' }, { id: 'i2', insumo: true, comp: '200', mat: 'AGUA', cant: '9', um: 'L' }] },
  { id: 'b', codigo: '2', texto: 'AGITAR.', tipo: 443, vi: '10', vf: '15', pm: [] }] }] }] };
const N = (comps) => ({ palabras: ['SIMETICONA'], comps }), W = () => JSON.parse(JSON.stringify(base)), kb = (w, n, modo) => [...PPN.avisos(w, { base: base.estructuras, nuevo: n, modo }).entries()].flatMap(([id, l]) => l.filter((x) => x.k === 'base').map((x) => id + '|' + x.sub)).sort().join();
ok('N5 sin receta: nombre, insumos y rangos por confirmar (también en la plantilla)', kb(W(), N(null), 'produccion') === 'a|nombre,b|rango,i1|insumo,i2|insumo', kb(W(), N(null), 'produccion'));
ok('N6 con receta: solo el insumo que no está en ella', kb(W(), N(['200'])) === 'a|nombre,b|rango,i1|insumo', kb(W(), N(['200'])));
{ const w = W(); w.baseOk = ['b|rango']; const p = w.estructuras[0].etiquetas[0].pasos; p[0].texto = 'PESAR EL GASEOPLUS.'; p[0].pm[0].cant = '7'; ok('N7 lo cambiado y lo confirmado ya no avisan', kb(w, N(null)) === 'i2|insumo', kb(w, N(null))); }
ok('N8 sin producto nuevo no hay avisos de la base', kb(W(), undefined) === '');
{ const w = W(), f = PN.sinInsumosFuera(w, new Set(['200'])); ok('N9 los insumos ajenos a la receta salen del borrador y se informan', f.length === 1 && f[0].comp === '100' && w.estructuras[0].etiquetas[0].pasos[0].pm.length === 1, f); }

const R = (...x) => ({ results: x }), est = [
  { mdEstructuraId: 'EI', orden: 1, estructuraId_estructuraId: 'SI', estructuraId: { descripcion: 'INSUMOS' }, activo: true },
  { mdEstructuraId: 'E1', orden: 2, estructuraId_estructuraId: 'SP', estructuraId: { descripcion: 'PROCEDIMIENTO' }, activo: true, aEtiqueta: R({ mdEsEtiquetaId: 'T1', etiquetaId_etiquetaId: 'ET', orden: 1 }),
    aPaso: R({ mdEstructuraPasoId: 'P1', mdEsEtiquetaId_mdEsEtiquetaId: 'T1', pasoId_pasoId: 'X1', orden: 1, aFormula: R() }, { mdEstructuraPasoId: 'P2', mdEsEtiquetaId_mdEsEtiquetaId: 'T1', pasoId_pasoId: 'X2', orden: 2, depende: '1', dependeMdEstructuraPasoId: 'P1', tipoDatoId_iMaestraId: 445,
      aFormula: R({ __metadata: {}, mdFormulaPaso: 'F1', pasoPadreId_mdEstructuraPasoId: 'P2', esPaso: true, pasoFormulaId_mdEstructuraPasoId: 'P1', valor: '1', orden: 0, pasoFormulaId: { __deferred: {} } }, { mdFormulaPaso: 'F2', pasoPadreId_mdEstructuraPasoId: 'P2', esPaso: true, bFlagPM: true, pasoFormulaIdPM_mdEstructuraPasoInsumoPasoId: 'M1', orden: 1 }) }, { mdEstructuraPasoId: 'P9', activo: false, aFormula: R() }),
    aPasoInsumoPaso: R({ mdEstructuraPasoInsumoPasoId: 'M1', pasoId_mdEstructuraPasoId: 'P1', pasoHijoId_pasoId: 'Y1', mdEsEtiquetaId_mdEsEtiquetaId: 'T1', orden: 1 }, { mdEstructuraPasoInsumoPasoId: 'M2', pasoId_mdEstructuraPasoId: 'P1', Component: '000200', cantidadInsumo: '4.5', estructuraRecetaInsumoId_estructuraRecetaInsumoId: 'RV' }, { mdEstructuraPasoInsumoPasoId: 'M3', pasoId_mdEstructuraPasoId: 'P1', Component: '100', Maktx: 'SIMETICONA' }),
    aEquipo: R({ equipoId_equipoId: 'Q', orden: 1 }), aUtensilio: R(), aEspecificacion: R({ ensayoHijo: 'ASPECTO', orden: 1 }) }];
let n = 0; const c = PN.armarCopia(est, { mdId: 'NUEVO', usuario: 'U', insumos: [{ estructuraRecetaInsumoId: 'RN', Component: '200', Matnr: 'MAT', Maktx: 'AGUA', CompUnit: 'L' }], uuid: () => 'u' + (++n), esInsumos: (e) => e.estructuraId.descripcion === 'INSUMOS' });
const e = c.estructuras[0], [p1, p2] = e.aPaso;
ok('N10 copia todo menos INSUMOS y lo inactivo, con el RMD nuevo en cada fila', c.estructuras.length === 1 && e.aPaso.length === 2 && ['aPaso', 'aEtiqueta', 'aPasoInsumoPaso', 'aEquipo', 'aEspecificacion'].every((k) => e[k].every((x) => x.mdId_mdId === 'NUEVO' && x.mdEstructuraId_mdEstructuraId === e.mdEstructuraId)), c.cuenta);
ok('N11 rehace los enlaces: etiqueta, predecesor y paso padre', p1.mdEsEtiquetaId_mdEsEtiquetaId === e.aEtiqueta[0].mdEsEtiquetaId && p2.dependeMdEstructuraPasoId === p1.mdEstructuraPasoId && e.aPasoInsumoPaso.every((x) => x.pasoId_mdEstructuraPasoId === p1.mdEstructuraPasoId));
ok('N12 el insumo toma la fila de la receta nueva; el ajeno no se copia', e.aPasoInsumoPaso.length === 2 && e.aPasoInsumoPaso[1].estructuraRecetaInsumoId_estructuraRecetaInsumoId === 'RN' && e.aPasoInsumoPaso[1].Matnr === 'MAT' && c.omitidos[0].insumo === 'SIMETICONA' && c.cantidades[0].id === 'RN' && c.cantidades[0].cant === 4.5, c.omitidos);
ok('N13 las fórmulas apuntan a las filas nuevas y van sin objetos anidados', c.aFormula.length === 2 && c.aFormula[0].pasoPadreId_mdEstructuraPasoId === p2.mdEstructuraPasoId && c.aFormula[0].pasoFormulaId_mdEstructuraPasoId === p1.mdEstructuraPasoId && c.aFormula[1].pasoFormulaIdPM_mdEstructuraPasoInsumoPasoId === e.aPasoInsumoPaso[0].mdEstructuraPasoInsumoPasoId && !('__metadata' in c.aFormula[0]) && !('pasoFormulaId' in c.aFormula[0]), c.aFormula);
ok('N14 ningún id de la base queda en la copia', !/"(P1|P2|T1|E1|M1|M2|F1|F2|RV)"/.test(JSON.stringify(c.estructuras) + JSON.stringify(c.aFormula)));
{ const dt = (o) => ({ tipo: 438, dec: '0', dep: '', depTxt: '', ...o }), hacer = (p) => ({ estructuras: [{ id: p + 'E', estructuraId: 'EP', nombre: 'PROCEDIMIENTO', pasos: [], etiquetas: [{ id: p + 'T', etiquetaId: 'ET', nombre: 'RENDIMIENTO', pasos: [
    { id: p + '1', codigo: '1', texto: 'UNO', orden: 1, tipo: 438, dt: dt({}), pm: [] }, { id: p + '2', codigo: '2', texto: 'DOS', orden: 2, tipo: 438, dt: dt({ dep: p + '1', depTxt: '1' }), pm: [] },
    { id: p + '3', codigo: '3', texto: 'TRES', orden: 3, tipo: 445, dt: dt({ tipo: 445, dep: p + '2', depTxt: '2', fx: [{ k: 'p', id: p + '1', v: '1' }, { k: 'op', v: '+' }, { k: 'p', id: p + '2', v: '2' }] }), pm: [] }] }] }] });
  const B = hacer('b'), D = hacer('d'), mapa = new Map(['E', 'T', '1', '2', '3'].map((x) => ['b' + x, 'd' + x])), igual = PPN.imponer(B, hacer('b'), D, mapa).trabajo;
  ok('N15 sin cambios de Producción, la copia no da cambios (predecesores y fórmulas pasan a las filas nuevas)', PPN.cambios(D, igual).length === 0, PPN.cambios(D, igual));
  const W2 = hacer('b'); W2.estructuras[0].etiquetas[0].pasos[0].quitado = true; const q = PPN.cambios(D, PPN.imponer(B, W2, D, mapa).trabajo);
  ok('N16 quitar un paso no cambia el predecesor de los que dependían de él (lo avisa la revisión)', q.length === 1 && q[0].accion === 'quitar', q); }
console.log(fallas ? `\n${fallas} falla(s)` : '\nTodo pasa'); process.exit(fallas ? 1 : 0);
