// Lector de borradores impresos o escaneados (bloque ==OCRN== del userscript): resumen, marcas, cabecera y cotejo con SAP.
// Las páginas se arman con palabras y cajas como las devuelve el OCR; los textos son inventados.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const src = fs.readFileSync(new URL('../rmd-ui-mejoras.user.js', import.meta.url), 'utf8');
const a = src.indexOf('// ==OCRN-INICIO=='), b = src.indexOf('// ==OCRN-FIN==');
const OcrN = new Function(src.slice(a, b) + '\nreturn OcrN;')();
let ok = 0; const t = (n, f) => { f(); ok++; console.log('ok', n); };

let y = 100; const linea = (celdas) => { y += 40; return { palabras: celdas.flatMap(([x, txt]) => txt.split(' ').map((w, i) => ({ t: w, x0: x + i * 60, y0: y, x1: x + i * 60 + 50, y1: y + 30 }))) }; };
const X = { n: 100, c: 300, a: 800, d: 1500, m: 2200 };
const p1 = { numero: 1, ancho: 2550, alto: 3300, lineas: [
  linea([[100, 'Borrador RMD 2202000001 v3 - FABRICACION - PRODUCTO PRUEBA 10mg TAB']]),
  linea([[100, '4.4.1 - MEZCLAR LOS POLVOS DURANTE 10 MINUTOS Cambiado Paso 170001']]),
  linea([[100, '4.4.2 - TAMIZAR EL GRANULADO POR MALLA 20']]),
  linea([[200, 'Nuevo Paso 170002']]),
] };
y = 100;
const p2 = { numero: 2, ancho: 2550, alto: 3300, lineas: [
  linea([[100, 'Resumen del borrador']]),
  linea([[X.n, 'N.º'], [X.c, 'Cambio'], [X.a, 'Antes'], [X.d, 'Después'], [X.m, 'Comentario']]),
  linea([[X.n, '44.1'], [X.c, 'Cambiar texto'], [X.a, 'MEZCLAR LOS POLVOS DURANTE 5 MINUTOS'], [X.d, 'MEZCLAR LOS POLVOS DURANTE 10 MINUTOS']]),
  linea([[X.n, '4.4.2'], [X.c, 'Agregar paso'], [X.d, 'TAMIZAR EL GRANULADO POR MALLA 20']]),
  linea([[X.n, '4.4.3'], [X.c, 'Quitar proceso menor'], [X.a, 'VERIFICAR LA LIMPIEZA DEL AREA']]),
  linea([[X.n, '3']]),
  linea([[X.n, '4.4.9'], [X.c, 'Cambiar texto'], [X.a, 'LOS V*B* SERAN REGISTRADOS POR EL JEFE']]),
  linea([[X.c, 'Cambiar texto NOTAS IMPORTANTES'], [X.a, 'PROTEGER DE LA LUZ'], [X.d, 'PROTEGER DE LA LUZ DIRECTA']]),
  linea([[100, 'PASO NUEVO (NO EXISTE EN SAP)']]),
  linea([[X.n, '4.4.7'], [X.c, 'Cambiar texto'], [X.a, 'NO DEBE LEERSE']]),
] };
const paginas = [p1, p2];

t('lugar normaliza números leídos', () => { assert.equal(OcrN.lugar('44.17'), '4.4.17'); assert.equal(OcrN.lugar('4.458'), '4.4.58'); assert.equal(OcrN.lugar('441>'), '4.4.1'); assert.equal(OcrN.lugar('3'), '3'); });
t('cabecera', () => assert.deepEqual(OcrN.cabecera(paginas), { codigo: '2202000001', version: 3, etapa: 'FABRICACION', producto: 'PRODUCTO PRUEBA 10mg TAB' }));
const res = OcrN.resumen(paginas);
t('resumen: filas y corte al final de la tabla', () => { assert.equal(res.length, 5); assert.deepEqual(res.map((r) => r.lugar), ['4.4.1', '4.4.2', '4.4.3', '4.4.9', '']); });
t('resumen: proceso menor con su número en la línea siguiente', () => { assert.equal(res[2].accion, 'Quitar'); assert.equal(res[2].proceso, true); assert.equal(res[2].pm, 3); });
t('resumen: V°B° bien escrito', () => assert.equal(res[3].antes, 'LOS V°B° SERAN REGISTRADOS POR EL JEFE'));
t('resumen: fila sin número (NOTAS)', () => { assert.equal(res[4].accion, 'Cambiar texto'); assert.equal(res[4].despues, 'PROTEGER DE LA LUZ DIRECTA'); });
const mk = OcrN.marcas(paginas).filter((m) => m.pagina === 1);
t('marcas con texto en la misma línea y en la anterior', () => {
  assert.equal(mk.length, 2); assert.equal(mk[0].codigo, '170001'); assert.match(mk[0].texto, /^MEZCLAR LOS POLVOS/); assert.equal(mk[1].estado, 'Nuevo'); assert.match(mk[1].texto, /^TAMIZAR/);
});
const est = [{ etiquetas: [{ pasos: [
  { id: 'a', codigo: '160001', texto: 'MEZCLAR LOS POLVOS DURANTE 5 MINUTOS', pm: [] },
  { id: 'b', codigo: '160002', texto: 'GRANULAR', pm: [] },
  { id: 'c', codigo: '160003', texto: 'SECAR', pm: [{ codigo: '1', texto: 'A' }, { codigo: '2', texto: 'B' }, { codigo: '3', texto: 'VERIFICAR LA LIMPIEZA DEL AREA' }] },
  { id: 'd', codigo: '160009', texto: 'OTRO TEXTO DISTINTO', pm: [] },
] }] }];
const num = new Map([['a', '4.4.1'], ['b', '4.4.2'], ['c', '4.4.3'], ['d', '4.4.9']]);
const co = OcrN.cotejar(res, est, num, mk);
t('cotejo: coincide y trae el código del cuerpo', () => { assert.equal(co[0].estado, 'coincide'); assert.equal(co[0].sapCodigo, '160001'); assert.equal(co[0].codigoNuevo, '170001'); });
t('cotejo: proceso menor ubicado por su número', () => { assert.equal(co[2].estado, 'coincide'); assert.equal(co[2].sap, 'VERIFICAR LA LIMPIEZA DEL AREA'); });
t('cotejo: «Antes» distinto de SAP pide revisar', () => { assert.equal(co[3].estado, 'revisar'); assert.ok(co[3].nota); });
t('cotejo: paso agregado es nuevo y trae su código', () => { assert.equal(co[1].estado, 'nuevo'); assert.equal(co[1].codigoNuevo, '170002'); });
t('líneas distintas de SAP (escaneo sin resumen)', () => {
  const d = OcrN.lineasDistintas([p1], est, num); assert.deepEqual(d.map((x) => x.lugar), ['4.4.1', '4.4.2']);
});
console.log(`${ok} pruebas OK`);
