// v1.188.0: «Vigentes» más inteligente. Búsqueda del producto sin etapa ni presentación, palabras que distinguen productos, producto recordado,
// ensayo ↔ columna (mismo ensayo con otro nombre, mismo texto, aprendido, cada columna una vez), «Equivalente» y palabras que cambian.
// Sin portal: node tampermonkey/pruebas/qa_espvig_inteligente.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const aqui = path.dirname(fileURLToPath(import.meta.url));
const fuente = fs.readFileSync(path.join(aqui, '..', 'rmd-ui-mejoras.user.js'), 'utf8');
const bloque = (ini, fin) => { const a = fuente.indexOf(ini), b = fuente.indexOf(fin, a); if (a < 0 || b < a) throw new Error('no encuentro ' + ini); return fuente.slice(a, b); };
const E = new Function(bloque('// ==ESPVIG-INICIO==', '// ==ESPVIG-FIN==') + '\nreturn EspVig;')();
let fallas = 0;
const ok = (n, c, d = '') => { console.log((c ? 'PASA  ' : 'FALLA ') + n + (c || !d ? '' : ' — ' + d)); if (!c) fallas++; };

// 1. consulta limpia
ok('1a. sin presentación', E.consultaLimpia('KALYUM CLORATUM 20% INY PEBD AMP10mL CJA x50 CDI') === 'KALYUM CLORATUM 20 INYECTABLE', E.consultaLimpia('KALYUM CLORATUM 20% INY PEBD AMP10mL CJA x50 CDI'));
ok('1b. sin etapa al inicio', E.consultaLimpia('ENVASE IBUMEJORAL MUJER 200mg TAB CJA x100').startsWith('IBUMEJORAL MUJER 200'), E.consultaLimpia('ENVASE IBUMEJORAL MUJER 200mg TAB CJA x100'));
ok('1c. tubo', E.consultaLimpia('MUCOVIT CRM TUB10g CJA x1 MG') === 'MUCOVIT CREMA', E.consultaLimpia('MUCOVIT CRM TUB10g CJA x1 MG'));

// 2. búsqueda: el producto exacto antes que sus variantes
const prod = (nombre) => ({ n: '1', nombre, fila: 5, valores: {} });
const hoja = { nombre: 'TABLETAS', activa: true, columnas: [], productos: ['LEVODANTINA 500 mg TABLETAS', 'LEVODANTINA FORTE 750 mg TABLETAS', 'LEVODANTINA 500 mg TABLETAS RECUBIERTAS PEDIATRICO', 'IBUMEJORAL 400 mg TABLETAS', 'IBUMEJORAL MUJER 200 mg TABLETAS', 'IBUMEJORAL 200 mg TABLETAS'].map(prod) };
const indice = [{ archivo: 'PCC-001-05 TABLAS SOLIDOS.xlsx', tabla: 'PCC-001-05', hojas: [hoja] }];
const primero = (q) => (E.buscar(indice, q, 5)[0] || { producto: {} }).producto.nombre;
ok('2a. LEVODANTINA 500 mg TAB NUCLEO', primero('LEVODANTINA 500 mg TAB NUCLEO') === 'LEVODANTINA 500 mg TABLETAS', primero('LEVODANTINA 500 mg TAB NUCLEO'));
ok('2b. IBUMEJORAL MUJER no toma el IBUMEJORAL simple', primero('ENVASE IBUMEJORAL MUJER 200mg TAB CJA x100') === 'IBUMEJORAL MUJER 200 mg TABLETAS', primero('ENVASE IBUMEJORAL MUJER 200mg TAB CJA x100'));
ok('2c. IBUMEJORAL 200 sin MUJER toma el simple', primero('IBUMEJORAL 200mg TAB BLT x10') === 'IBUMEJORAL 200 mg TABLETAS', primero('IBUMEJORAL 200mg TAB BLT x10'));

// 3. recordado aunque la tabla cambie de revisión
const ind2 = [{ archivo: 'PCC-001-06 TABLAS SOLIDOS.xlsx', tabla: 'PCC-001-06', hojas: [hoja] }];
const r = E.recordado(ind2, { archivo: 'PCC-001-05 TABLAS SOLIDOS.xlsx', hoja: 'TABLETAS', nombre: 'LEVODANTINA FORTE 750 mg TABLETAS' });
ok('3. recordado con otra revisión de la tabla', r && r.recordado && r.producto.nombre === 'LEVODANTINA FORTE 750 mg TABLETAS');

// 4. ensayo ↔ columna
const cols = [
  { c: 3, titulo: 'DESCRIPCION', grupo: 'DESCRIPCION', muestreo: false },
  { c: 4, titulo: 'PESO DEL CONTENIDO', grupo: 'PESO DEL CONTENIDO', muestreo: false },
  { c: 5, titulo: 'TIEMPO DE DESINTEGRACION', grupo: 'TIEMPO DE DESINTEGRACION', muestreo: false },
  { c: 6, titulo: 'RESISTENCIA A LA RUPTURA', grupo: 'RESISTENCIA A LA RUPTURA', muestreo: false },
  { c: 7, titulo: 'PERDIDA POR SECADO', grupo: 'PERDIDA POR SECADO', muestreo: false },
  { c: 8, titulo: 'ESPESOR', grupo: 'ESPESOR', muestreo: false },
  { c: 9, titulo: 'BULK', grupo: 'BULK', muestreo: true },
  { c: 10, titulo: 'TERMINADO', grupo: 'TERMINADO', muestreo: true },
];
const valores = { 3: 'Tableta redonda, biconvexa, color blanco', 4: '550 mg ± 5 %', 5: 'NMT 15 minutos', 6: '8 - 14 kp', 7: 'NMT 3.0 %', 8: '4.5 - 5.5 mm' };
const filas = [
  { ensayo: 'ASPECTO', texto: 'Tableta redonda biconvexa de color blanco' },
  { ensayo: 'PESO PROMEDIO', texto: '550 mg +/- 5%' },
  { ensayo: 'DESINTEGRACION', texto: 'NMT 15 min' },
  { ensayo: 'DUREZA', texto: '8 a 14 kp' },
  { ensayo: 'HUMEDAD', texto: 'NMT 3%' },
  { ensayo: 'GROSOR', texto: '' },
  { ensayo: 'IDENTIFICACION', texto: 'Positivo' },
];
const a = E.emparejarTodo(filas, cols, valores, {}, []);
const t = (i) => (a[i].k ? a[i].k.titulo : null);
ok('4a. ASPECTO → DESCRIPCION', t(0) === 'DESCRIPCION', `${t(0)} (${a[0].por})`);
ok('4b. PESO PROMEDIO → PESO DEL CONTENIDO', t(1) === 'PESO DEL CONTENIDO', t(1));
ok('4c. DESINTEGRACION → TIEMPO DE DESINTEGRACION', t(2) === 'TIEMPO DE DESINTEGRACION', t(2));
ok('4d. DUREZA → RESISTENCIA A LA RUPTURA', t(3) === 'RESISTENCIA A LA RUPTURA', t(3));
ok('4e. HUMEDAD → PERDIDA POR SECADO', t(4) === 'PERDIDA POR SECADO', t(4));
ok('4f. GROSOR → ESPESOR', t(5) === 'ESPESOR', t(5));
ok('4g. IDENTIFICACION sin columna (nunca una de muestreo)', t(6) === null, t(6));
const ap = E.emparejarTodo([{ ensayo: 'ASPECTO', texto: '' }, { ensayo: 'CARACTERISTICAS', texto: '' }], cols, valores, { CARACTERISTICAS: { titulo: 'DESCRIPCION' } }, []);
ok('4h. aprendido gana y la columna no se repite', ap[1].k && ap[1].k.titulo === 'DESCRIPCION' && ap[1].por === 'aprendido' && (!ap[0].k || ap[0].k.titulo !== 'DESCRIPCION'), JSON.stringify(ap.map((x) => x.k && x.k.titulo)));
const fx = E.emparejarTodo(filas.slice(0, 2), cols, valores, {}, [8, undefined]);
ok('4i. elegida a mano se respeta', fx[0].k.titulo === 'ESPESOR' && fx[0].por === 'a mano' && fx[1].k.titulo === 'PESO DEL CONTENIDO');

// 5. comparar y diferencias
ok('5a. igual', E.comparar('NMT 15 minutos.', 'NMT 15 minutos') === 'igual');
ok('5b. equivalente ± y espacios', E.comparar('550 mg +/- 5%', '550 mg ± 5 %') === 'equivalente', E.comparar('550 mg +/- 5%', '550 mg ± 5 %'));
ok('5c. equivalente NO MAS DE / NMT y coma decimal', E.comparar('No más de 3,0 %', 'NMT 3.0%') === 'equivalente', E.comparar('No más de 3,0 %', 'NMT 3.0%'));
ok('5d. distinta', E.comparar('8 a 14 kp', '8 - 14 kp') === 'distinta');
const d = E.diferencias('NMT 15 minutos', 'NMT 30 minutos');
ok('5e. resalta solo lo que cambia', d.a.filter((x) => x.dif).map((x) => x.t).join() === '15' && d.b.filter((x) => x.dif).map((x) => x.t).join() === '30', JSON.stringify(d));

// 5f-5i. (prueba en el portal) unidades escritas de otra forma y celdas con varias partes
ok('5f. mg/cap = mg/Cápsula y espacio antes de «)»', E.comparar('630.00 ± 5.0 % (598.50 - 661.50 ) mg/ cap.', '630.00 ± 5.0 % (598.50 - 661.50) mg/Cápsula') === 'equivalente', E.comparar('630.00 ± 5.0 % (598.50 - 661.50 ) mg/ cap.', '630.00 ± 5.0 % (598.50 - 661.50) mg/Cápsula'));
ok('5g. Máximo 30 minutos = No más de 30 min', E.comparar('Máximo 30 minutos', 'No más de 30 min') === 'equivalente');
const celda = 'Núcleo: 10.0 - 20.0 kp\nTableta recubierta: 12.0 - 24.0 kp\nRango de seguridad: 11 - 19 kp';
const m1 = E.compararMejor('10.0 - 20.0 kp', celda, { nucleo: true });
ok('5h. núcleo: igual a su parte de la celda', m1.estado === 'igual' && !m1.entera, JSON.stringify(m1));
const m2 = E.compararMejor('9 - 18 kp', celda, { nucleo: true });
ok('5i. núcleo distinta: muestra y usa solo la parte NÚCLEO', m2.estado === 'distinta' && m2.parte === '10.0 - 20.0 kp', JSON.stringify(m2));

// 6. muestreo de la etapa
ok('6. etapa', E.muestreoDeEtapa('FABRICACION', cols[6]) && E.muestreoDeEtapa('ACONDICIONADO', cols[7]) && !E.muestreoDeEtapa('ENVASE', cols[7]));

console.log(fallas ? `\n${fallas} falla(s)` : '\nTodo pasa.');
process.exit(fallas ? 1 : 0);
