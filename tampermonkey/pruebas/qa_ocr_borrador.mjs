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
  linea([[X.n, '4.4.3 >'], [X.c, 'Quitar'], [X.a, 'VERIFICAR LA LIMPIEZA DEL AREA']]),
  linea([[X.n, 'proceso'], [X.c, 'PROCEDIMIENTO >']]),
  linea([[X.n, 'menor'], [X.c, 'FABRICACION']]),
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
const mk = OcrN.marcas(paginas);
t('marcas con texto en la misma línea y en la anterior', () => {
  assert.equal(mk.length, 2); assert.equal(mk[0].codigo, '170001'); assert.match(mk[0].texto, /^MEZCLAR LOS POLVOS/); assert.equal(mk[1].estado, 'Nuevo'); assert.match(mk[1].texto, /^TAMIZAR/); assert.equal(mk[1].lugar, '4.4.2');
});
t('limpieza: N°, °C, tildes y códigos partidos', () => {
  assert.equal(OcrN.limpiar('N* 5 A 50”C EN EL FORMATO FPRO- 327'), 'N° 5 A 50°C EN EL FORMATO FPRO-327');
  assert.equal(OcrN.limpiar('RIVA NO SERIE 285, DISOLUCIÓN DEL AÑO'), 'RIVA N° SERIE 285, DISOLUCION DEL AÑO');
});
t('lo que se leyó igual en «Antes» y «Después» vale como está en SAP', () => {
  const voc = new Map(['PREPARAR', 'EL', 'MOLINO', 'TIPO', 'DE', 'SEGUN', 'LIMPIO'].map((w) => [w, 50]));
  assert.equal(OcrN.acomodar('PREPARAR EL MOLIN0 N9 1 (TIPO: DE), LIMPIO SEGUN POE', 'PREPARAR EL MOLIN0 N9 1 (TIPO: DE), SEGUN POE', 'PREPARAR EL MOLINO N° 1 (TIPO: D6), SEGUN POE', voc), 'PREPARAR EL MOLINO N° 1 (TIPO: D6), LIMPIO SEGUN POE');
});

// ---- ida y vuelta: borrador -> resumen impreso -> lectura -> borrador, con el mismo núcleo que usa la plantilla ----
const corte = (x, z) => { const i = src.indexOf(x), j = src.indexOf(z, i); return src.slice(i, j); };
const PPN = new Function(corte('  function ppNucleo() {', '  const PPN = ppNucleo();') + '\nreturn ppNucleo();')();
const VERBO = ['MEZCLAR', 'TAMIZAR', 'SECAR', 'PESAR', 'VERIFICAR', 'REGISTRAR', 'AGITAR', 'ROTULAR', 'LIMPIAR', 'TRASLADAR'], COSA = ['EL GRANULADO', 'LA SOLUCION', 'EL EQUIPO', 'LOS POLVOS', 'LA BALANZA', 'EL CONTENEDOR', 'LA MALLA', 'EL TANQUE'], COMO = ['POR MINUTOS SEGUN EL PROCEDIMIENTO', 'HASTA HOMOGENEIDAD COMPLETA', 'CON AYUDA DEL AGITADOR', 'ANTES DE INICIAR LA OPERACION', 'EN EL AREA ASIGNADA', 'BAJO LA CAMPANA EXTRACTORA'];
const azar = (n) => () => { n = (n * 1103515245 + 12345) % 2147483648; return n / 2147483648; };
const ACC = { agregar: 'Agregar', quitar: 'Quitar', cambiar: 'Cambiar texto', valores: 'Rango', casillas: 'Casillas', mover: 'Mover', comentario: 'Comentario' };
function escenario(semilla) {
  const r = azar(semilla), de = (l) => l[Math.floor(r() * l.length)], filas = []; let id = 0, cod = 100000;
  const texto = () => `${de(VERBO)} ${de(COSA)} ${de(COMO)} ${de(COSA)} ${10 + Math.floor(r() * 80)}`, enCat = (t, etq) => { const f = { codigo: String(++cod), texto: t, estr: 'E4', etq, tipo: 446 }; filas.push(f); return f; };
  const item = (etq, esPm) => { const f = enCat(texto(), etq); return { id: 'x' + ++id, texto: f.texto, codigo: f.codigo, pasoId: 'p' + id, tipo: 446, etqCat: etq, rpor: false, vb: false, ...(esPm ? {} : { pm: Array.from({ length: Math.floor(r() * 4) }, () => item(etq, true)) }) }; };
  const numerar = (l) => l.forEach((p, i) => { p.orden = i + 1; });
  const arbol = { estructuras: [{ id: 'N', estructuraId: 'E1', nombre: 'NOTAS IMPORTANTES DURANTE EL PROCESO', numeracion: false, orden: 1, tipo: 1, etiquetas: [], pasos: [item('T0'), item('T0'), item('T0')], equipos: [], utensilios: [], insumos: [], espec: [] },
    { id: 'Q', estructuraId: 'E2', nombre: 'EQUIPOS / INSTRUMENTOS / MATERIALES', numeracion: true, orden: 2, tipo: 2, etiquetas: [], pasos: [], utensilios: [], insumos: [], espec: [], equipos: [{ id: 'q1', equipoId: 'eq1', codigo: '40000001', ref: 'SOL-BAL-23', desc: 'BALANZA A12', orden: 1 }] },
    { id: 'P', estructuraId: 'E4', nombre: 'PROCEDIMIENTO', numeracion: true, orden: 4, tipo: PPN.TIPO.PROCESOS, pasos: [], equipos: [], utensilios: [], insumos: [], espec: [], etiquetas: ['PREPARACION DE LAS MAQUINAS', 'FABRICACION', 'RENDIMIENTO'].map((n, i) => { const pasos = Array.from({ length: 12 }, () => item('T' + (i + 1))); numerar(pasos); return { id: 'T' + (i + 1), etiquetaId: 'T' + (i + 1), nombre: n, orden: i + 1, pasos }; }) }] };
  arbol.estructuras[0].pasos.forEach((p) => { filas.find((f) => f.codigo === p.codigo).estr = 'E1'; });
  const W = JSON.parse(JSON.stringify(arbol)); let n = 0;
  const nuevo = (etq, esPm, estr) => { const t = texto() + ' NUEVA', existe = r() < 0.5, f = existe ? enCat(t, etq) : null; if (f) f.estr = estr; return { id: 'n:' + ++n, texto: t, codigo: f ? f.codigo : null, pasoId: null, nuevo: !f, tipo: null, comentario: '', rpor: false, vb: false, ...(esPm ? {} : { pm: [] }) }; };
  [W.estructuras[0], ...W.estructuras[2].etiquetas].forEach((g) => { const estr = g.id === 'N' ? 'E1' : 'E4', etq = g.etiquetaId || 'T0';
    const vivo = () => de(g.pasos.filter((p) => !p.quitado && !String(p.id).startsWith('n:')));
    vivo().quitado = true; if (g.id !== 'N') { vivo().quitado = true; const m = vivo(); g.pasos.splice(g.pasos.indexOf(m), 1); g.pasos.splice(Math.floor(r() * g.pasos.length), 0, m); m.__mov = 1; }
    g.pasos.splice(1 + Math.floor(r() * (g.pasos.length - 1)), 0, nuevo(etq, false, estr)); g.pasos.splice(1 + Math.floor(r() * (g.pasos.length - 1)), 0, nuevo(etq, false, estr));
    let c = vivo(); c.texto = c.texto.replace(/\d+$/, (x) => String(+x + 100)) + ' LIMPIO'; c.codigo = null; c.nuevo = true;
    if (g.id !== 'N') { c = vivo(); c.vb = true; }
    if (g.id === 'N') return; const p = vivo(); (p.pm || []).slice(0, 1).forEach((m) => { m.quitado = true; }); p.pm.push(nuevo(etq, true, estr)); });
  W.estructuras.forEach((e) => [e.pasos, ...e.etiquetas.map((x) => x.pasos)].forEach((l) => l.forEach((p) => { delete p.__mov; })));
  W.estructuras[1].equipos[0].quitado = true; W.estructuras[1].equipos.push({ id: 'n:eq', equipoId: 'eq2', codigo: '10000002', ref: 'SOL-E181', desc: 'DESEMPOLVADOR' });
  return { arbol, W, filas };
}
function imprimir(arbol, W, ruido) {
  let y2 = 0; const lin = (celdas) => { y2 += 40; return { palabras: celdas.flatMap(([x, ws]) => ws.map((w, i) => ({ t: w, x0: x + i * 30, y0: y2, x1: x + i * 30 + 25, y1: y2 + 30 }))) }; };
  const partir = (txt, k) => { const ws = String(txt || '').split(' ').filter(Boolean), out = []; for (let i = 0; i < ws.length; i += k) out.push(ws.slice(i, i + k)); return out; };
  const nW = PPN.numerar(W.estructuras, arbol.estructuras), cuerpo = [lin([[100, ['Borrador', 'RMD', '2202000001', 'v3', '-', 'FABRICACION', '-', 'PRUEBA']]])];
  W.estructuras[2].etiquetas.forEach((g) => g.pasos.filter((p) => !p.quitado).forEach((p) => cuerpo.push(lin([[100, [nW.get(p.id) + '.-', ...p.texto.split(' ')]]]))));
  const tabla = [lin([[100, ['Resumen', 'del', 'borrador']]]), lin([[100, ['N.º']], [300, ['Cambio']], [800, ['Antes']], [1500, ['Después']], [2200, ['Comentario']]])];
  PPN.cambios(arbol, W, {}).forEach((c) => {
    const col = [partir(String(c.numero || '').replace('4.', '4').replace(' › ', ' > '), c.numero.includes('›') ? 2 : 1), [ACC[c.accion].split(' '), ...partir(c.lugar.replace(' › ', ' > '), 3)], partir(ruido(c.antes || ''), 4),
      partir(ruido(c.despues || (c.campos ? c.campos.map((x) => `${x.campo}: ${x.antes || '—'} > ${x.despues || '—'}`).join('; ') : c.accion === 'mover' ? 'después de: ' + ((c.trasDe && c.trasDe.texto) || 'al inicio') : c.texto || '')), 4), []];
    for (let i = 0; i < Math.max(...col.map((x) => x.length)); i++) tabla.push(lin([100, 300, 800, 1500, 2200].map((x, k) => [x, col[k][i] || []])));
  });
  return [{ numero: 1, lineas: cuerpo }, { numero: 2, lineas: tabla }];
}
const firma = (arbol, W) => PPN.cambios(arbol, W, {}).map((c) => [c.accion, c.numero, c.antes || '', c.despues || '', c.accion === 'agregar' && c.clase === 'equipo' ? '' : c.codigo || '', !!c.nuevo, JSON.stringify(c.campos || '')].join('|')).sort();
const leer = (arbol, filas, pags) => OcrN.aplicar(arbol, OcrN.resumen(pags), { numeros: PPN.numerar(arbol.estructuras), filas, equipos: [{ clase: 'equipos', equipoId: 'eq2', codigo: '10000002', ref: 'SOL-E181', desc: 'DESEMPOLVADOR' }, { clase: 'equipos', equipoId: 'eq3', codigo: '10000003', ref: 'SOL-E182', desc: 'DETECTOR' }], registros: PPN.REGISTROS, conEdit: PPN.DT_TIPOS_CON_EDIT, marcas: OcrN.marcas(pags), cuerpo: OcrN.cuerpo(pags) });
t('ida y vuelta: 40 borradores salen idénticos tras leer su resumen', () => {
  for (let s = 1; s <= 40; s++) { const { arbol, W, filas } = escenario(s * 7919), x = leer(arbol, filas, imprimir(arbol, W, (v) => v)); assert.deepEqual(x.pendientes.map((p) => [p.lugar, p.accion, p.nota]), [], `semilla ${s}`); assert.deepEqual(firma(arbol, x.trabajo), firma(arbol, W), `semilla ${s}`); }
});
t('ida y vuelta con errores de lectura: nada mal ubicado y lo dudoso queda avisado', () => {
  for (let s = 1; s <= 20; s++) { const { arbol, W, filas } = escenario(s * 104729); let k = 0; const ruido = (v) => v.replace(/[A-Z]{6,}/g, (w) => (++k % 9 ? w : w.replace(/O/, '0').replace(/E(?=.$)/, 'F')));
    const x = leer(arbol, filas, imprimir(arbol, W, ruido)), clave = (a, w) => PPN.cambios(a, w, {}).map((c) => `${c.accion} ${c.numero}`).sort(), obtenido = clave(arbol, x.trabajo), esperado = clave(arbol, W);
    assert.deepEqual(obtenido.filter((y) => !esperado.includes(y)), [], `semilla ${s}: cambios que el borrador no tenía`); assert.ok(x.pendientes.length <= 2, `semilla ${s}: ${JSON.stringify(x.pendientes)}`); }
});
// Formato sin resumen: las mismas marcas que imprime la plantilla en cada fila
const SECCIONES = (arbol) => arbol.estructuras.flatMap((e) => [{ nombre: e.nombre, donde: e.nombre, tipo: e.equipos.length ? 'equipos' : e.etiquetas.length ? '' : 'cuadro' }, ...e.etiquetas.map((g) => ({ nombre: g.nombre, donde: `${e.nombre} ${g.nombre}`, tipo: '', num: PPN.numerar(arbol.estructuras).get(g.id) }))]);
function imprimirFilas(arbol, W, ruido) {
  const out = ['Borrador RMD 2202000001 v3 - FABRICACION - PRUEBA', 'Solicitado por: Ana Prueba · Área: SOLIDOS · Motivo: MEJORA DEL', 'PROCESO · Fecha: 01/01/2026 10:00 · RMD 2202000001 v3'], C = PPN.cambios(arbol, W, {}), nW = PPN.numerar(W.estructuras, arbol.estructuras), nB = PPN.numerar(arbol.estructuras), base = new Map(); arbol.estructuras.forEach((e) => [e.pasos, ...e.etiquetas.map((g) => g.pasos)].forEach((l) => l.forEach((p) => { base.set(p.id, p); (p.pm || []).forEach((m) => base.set(m.id, m)); })));
  const partir = (t) => { const w = t.split(' '), r = []; for (let i = 0; i < w.length; i += 9) r.push(w.slice(i, i + 9).join(' ')); return r; };
  const fila = (x, ini) => { const c = C.filter((y) => y.id === x.id), b = base.get(x.id), hay = (a) => c.some((y) => y.accion === a), det = c.find((y) => y.accion === 'casillas'); out.push(...partir(`${ini}${ruido(x.texto)}`));
    const m = [!b && 'Nuevo', hay('quitar') && 'Quitado', hay('cambiar') && 'Cambiado', hay('casillas') && 'Casillas', hay('mover') && 'Movido', x.nuevo && !x.quitado && '* Paso nuevo', (!b || hay('cambiar')) && !x.nuevo && `Paso ${x.codigo}`].filter(Boolean); if (c.length || !b) out.push(m.join(' '));
    if (hay('cambiar')) out.push(...partir(`Antes: ${ruido(b.texto)} (paso ${b.codigo})`)); if (det) out.push(`Cambio de casillas: ${det.campos.map((y) => `${y.campo}: ${y.antes} > ${y.despues}`).join('; ')}`); };
  const lista = (l, num) => l.forEach((p) => { fila(p, num ? `${(p.quitado ? nB : nW).get(p.id)}.- ` : '- '); if (p.quitado) return; let k = 0; const pb = (base.get(p.id) || {}).pm || [];
    (p.pm || []).forEach((m) => { const n = m.quitado ? pb.findIndex((y) => y.id === m.id) + 1 : ++k; fila(m, C.some((y) => y.id === m.id) || !base.has(p.id) ? `${nW.get(p.id)} (${n}) ` : ''); }); });
  const [N, Q, P] = W.estructuras; out.push(N.nombre); lista(N.pasos, false); out.push('1.-' + Q.nombre); Q.equipos.forEach((q) => { out.push(`${q.desc} ${q.codigo} ${q.ref}`); const c = C.find((y) => y.id === q.id); if (c) out.push(c.accion === 'quitar' ? 'Quitado' : 'Nuevo'); });
  out.push('2.-' + P.nombre); P.etiquetas.forEach((g) => { out.push(`${nW.get(g.id)}.-${g.nombre}`); lista(g.pasos, true); }); return [{ numero: 1, lineas: out.map((texto) => ({ texto, palabras: [] })) }];
}
const leerFilas = (arbol, filas, pags) => { const { cambios, marcas, cuerpo } = OcrN.delCuerpo(pags, SECCIONES(arbol)); return OcrN.aplicar(arbol, cambios, { numeros: PPN.numerar(arbol.estructuras), filas, equipos: [{ clase: 'equipos', equipoId: 'eq2', codigo: '10000002', ref: 'SOL-E181', desc: 'DESEMPOLVADOR' }], registros: PPN.REGISTROS, conEdit: PPN.DT_TIPOS_CON_EDIT, marcas, cuerpo, deCuerpo: true }); };
t('sin resumen: 40 borradores salen idénticos tras leer las marcas de sus filas', () => {
  for (let s = 1; s <= 40; s++) { const { arbol, W, filas } = escenario(s * 7919), x = leerFilas(arbol, filas, imprimirFilas(arbol, W, (v) => v)); assert.deepEqual(x.pendientes.map((p) => [p.lugar, p.accion, p.nota]), [], `semilla ${s}`); assert.deepEqual(firma(arbol, x.trabajo), firma(arbol, W), `semilla ${s}`); }
});
t('sin resumen, con errores de lectura: nada mal ubicado', () => {
  for (let s = 1; s <= 20; s++) { const { arbol, W, filas } = escenario(s * 104729); let k = 0; const ruido = (v) => v.replace(/[A-Z]{6,}/g, (w) => (++k % 9 ? w : w.replace(/O/, '0').replace(/E(?=.$)/, 'F')));
    const x = leerFilas(arbol, filas, imprimirFilas(arbol, W, ruido)), clave = (w) => PPN.cambios(arbol, w, {}).map((c) => `${c.accion} ${c.numero}`).sort(), esperado = clave(W);
    assert.deepEqual(clave(x.trabajo).filter((y) => !esperado.includes(y)), [], `semilla ${s}: cambios que el borrador no tenía`); assert.ok(x.pendientes.length <= 2, `semilla ${s}: ${JSON.stringify(x.pendientes)}`); }
});
t('sin resumen: solicitud de la primera hoja', () => { const { arbol, W } = escenario(7), s = OcrN.solicitud(imprimirFilas(arbol, W, (v) => v)); assert.equal(s.nombre, 'Ana Prueba'); assert.equal(s.area, 'SOLIDOS'); assert.equal(s.motivo, 'MEJORA DEL PROCESO'); });
const base1 = { estructuras: [{ id: 'P', estructuraId: 'E4', nombre: 'PROCEDIMIENTO', numeracion: true, orden: 1, tipo: PPN.TIPO.PROCESOS, pasos: [], equipos: [], utensilios: [], insumos: [], etiquetas: [{ id: 'T', etiquetaId: 'T', nombre: 'FABRICACION', orden: 1, pasos: [{ id: 'a', orden: 1, codigo: '1', texto: 'MEZCLAR LOS POLVOS', tipo: 446, rpor: false, vb: true, pm: [] }] }] }] };
const op1 = { numeros: PPN.numerar(base1.estructuras), filas: [], equipos: [], registros: PPN.REGISTROS, conEdit: PPN.DT_TIPOS_CON_EDIT };
const fila = (o) => ({ lugar: '1.1.1', accion: '', proceso: false, pm: null, donde: 'PROCEDIMIENTO FABRICACION', antes: '', despues: '', comentario: '', ...o });
t('lo que no cuadra con SAP no se aplica', () => {
  const x = OcrN.aplicar(base1, [fila({ accion: 'Cambiar texto', antes: 'SECAR EL LECHO DEL EQUIPO', despues: 'SECAR EL LECHO' }), fila({ accion: 'Casillas', despues: 'Realizado por: Sí > No' }), fila({ accion: 'Configuración', despues: 'Depende: 4.4.1' })], op1);
  assert.deepEqual(x.pendientes.map((y) => y.accion).sort(), ['Cambiar texto', 'Configuración']); assert.equal(x.trabajo.estructuras[0].etiquetas[0].pasos[0].texto, 'MEZCLAR LOS POLVOS'); assert.equal(x.trabajo.estructuras[0].etiquetas[0].pasos[0].rpor, false);
});
t('«Anota» de Producción pasa al paso nuevo y los números nuevos piden confirmación', () => {
  const x = OcrN.aplicar(base1, [fila({ accion: 'Cambiar texto', antes: 'MEZCLAR LOS POLVOS', despues: 'MEZCLAR LOS POLVOS 15 MINUTOS', comentario: 'Anota: Firma «Realizado por»' })], op1), p = x.trabajo.estructuras[0].etiquetas[0].pasos[0];
  assert.equal(p.nuevo, true); assert.equal(p.registro, 'rpor'); assert.equal(p.rpor, true); assert.equal(p.vb, false); assert.ok(x.dudas.a.some((y) => /15/.test(y)));
});
t('líneas distintas de SAP (escaneo sin resumen)', () => {
  const est = [{ etiquetas: [{ pasos: [{ id: 'a', texto: 'MEZCLAR LOS POLVOS DURANTE 5 MINUTOS' }, { id: 'b', texto: 'GRANULAR' }] }] }];
  assert.deepEqual(OcrN.lineasDistintas([p1], est, new Map([['a', '4.4.1'], ['b', '4.4.2']])).map((x) => x.lugar), ['4.4.1', '4.4.2']);
});
t('cifra leída como letra y punto de más: vale el texto de SAP', () => {
  assert.equal(OcrN.acomodar('MOLINO (TIPO: DE / N° 29), MANUALMENTE POR NO MENOS. DE 10 MINUTOS', 'MOLINO (TIPO: D6 / N° 29), POR NO MENOS DE 10 MINUTOS', 'MOLINO (TIPO: D6 / N° 29), POR NO MENOS DE 10 MINUTOS', new Map()), 'MOLINO (TIPO: D6 / N° 29), MANUALMENTE POR NO MENOS DE 10 MINUTOS');
});
t('equipo repetido en el catálogo de SAP: se toma; dos distintos con el mismo puntaje, no', () => {
  const arbol = { estructuras: [{ id: 'Q', estructuraId: 'E2', nombre: 'EQUIPOS', numeracion: true, orden: 1, tipo: 2, etiquetas: [], pasos: [], equipos: [], utensilios: [], insumos: [], espec: [] }] };
  const c = [{ lugar: '1', accion: 'Agregar', proceso: false, pm: null, donde: 'EQUIPOS', antes: '', despues: 'DESEMPOLVADOR - 10000002 - SOL-E181', comentario: '' }], q = (id, desc = 'DESEMPOLVADOR') => ({ clase: 'equipos', equipoId: id, codigo: '10000002', ref: 'SOL-E181', desc });
  const leido = (equipos) => OcrN.aplicar(arbol, c.map((x) => ({ ...x })), { ...op1, numeros: PPN.numerar(arbol.estructuras), equipos });
  assert.equal(leido([q('a'), q('b'), q('c')]).trabajo.estructuras[0].equipos.length, 1); assert.equal(leido([q('a', 'TAMIZADOR'), q('b', 'TAMIZADOS')]).trabajo.estructuras[0].equipos.length, 0);
});
console.log(`${ok} pruebas OK`);
