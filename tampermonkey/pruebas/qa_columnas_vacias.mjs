// Prueba de las columnas vacías plegables de Pasos / Procesos menores (1.219.0): qué columnas se pliegan según los datos y el tipo de dato.
//     node tampermonkey/pruebas/qa_columnas_vacias.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const src = readFileSync(new URL('../rmd-ui-mejoras.user.js', import.meta.url), 'utf8');
const corte = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return src.slice(i, j); };
const codigo = corte('  const NUMERICOS = ', '\n  const CLAVES') + '\n' + corte('  const PLEGABLES = {', '  // Qué columnas de Pasos / Procesos menores se dibujan');
const { columnasVaciasPlegables } = new Function(codigo + '; return { columnasVaciasPlegables };')();
let n = 0; const t = (nom, f) => { f(); n++; console.log('ok', nom); };
const TODAS = ['ORDEN', 'DESCRIPCIÓN', 'TIPO DATO', 'CLAVE MODELO', 'PUESTO TRABAJO', 'VAL. INICIAL', 'VAL. FINAL', 'MARGEN', 'DECIMAL', 'EDIT'];
const vacio = { valorInicial: null, valorFinal: null, margen: null, decimales: null, clvModelo: null, puestoTrabajo: null, pmop: false };
const fila = (t, o = {}) => ({ t, o: { ...vacio, ...o } });
const pleg = (filas, nombres = TODAS) => columnasVaciasPlegables(filas, nombres).sort();

t('sin datos ni tipos que las pidan: se pliegan las seis', () => assert.deepEqual(pleg([fila('REALIZADO POR'), fila('FECHA Y HORA'), fila('SIN TIPO DE DATO')]),
  ['CLAVE MODELO', 'DECIMAL', 'MARGEN', 'PUESTO TRABAJO', 'VAL. FINAL', 'VAL. INICIAL']));
t('un Rango (aunque esté vacío) mantiene Val. Inicial, Val. Final, Margen y Decimal', () => assert.deepEqual(pleg([fila('REALIZADO POR'), fila('RANGO')]), ['CLAVE MODELO', 'PUESTO TRABAJO']));
t('una Notificación mantiene Clave Modelo y Puesto', () => assert.deepEqual(pleg([fila('NOTIFICACION'), fila('REALIZADO POR')]), ['DECIMAL', 'MARGEN', 'VAL. FINAL', 'VAL. INICIAL']));
t('un tipo numérico mantiene Decimal', () => assert.deepEqual(pleg([fila('FORMULA')]), ['CLAVE MODELO', 'MARGEN', 'PUESTO TRABAJO', 'VAL. FINAL', 'VAL. INICIAL']));
t('decimales 0 es un dato: Decimal se mantiene', () => assert.ok(!pleg([fila('REALIZADO POR', { decimales: 0 })]).includes('DECIMAL')));
t('un dato guardado mantiene la columna aunque el tipo no la pida', () => assert.ok(!pleg([fila('REALIZADO POR', { clvModelo: 'SETPRE' })]).includes('CLAVE MODELO')));
t('texto en blanco cuenta como vacío', () => assert.ok(pleg([fila('REALIZADO POR', { margen: '  ' })]).includes('MARGEN')));
t('una fila sin datos del modelo: no se pliega nada', () => assert.deepEqual(columnasVaciasPlegables([fila('REALIZADO POR'), { t: 'REALIZADO POR', o: null }], TODAS), []));
t('sin filas: no se pliega nada', () => assert.deepEqual(columnasVaciasPlegables([], TODAS), []));
t('solo columnas presentes y plegables', () => assert.deepEqual(pleg([fila('REALIZADO POR')], ['ORDEN', 'MARGEN', 'EDIT']), ['MARGEN']));
t('«DECIM.» de los procesos menores', () => assert.deepEqual(pleg([fila('REALIZADO POR')], ['DECIM.']), ['DECIM.']));
console.log(`${n} pruebas pasan`);
