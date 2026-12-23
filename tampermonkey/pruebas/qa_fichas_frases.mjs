// Lectura de los pasos de encajado y paletizado (FichaLog.datosRmd) y contraste con una ficha. Uso: node qa_fichas_frases.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../rmd-ui-mejoras.user.js', import.meta.url), 'utf8');
const bloque = src.slice(src.indexOf('// ==FICHALOG-INICIO=='), src.indexOf('// ==FICHALOG-FIN=='));
const F = new Function(`${bloque}; return FichaLog;`)();
// cada paso: 'texto' o ['texto del paso', 'proceso menor', …]
const leer = (...pasos) => F.datosRmd(pasos.flatMap((p, i) => [].concat(p).map((texto, j) => ({ num: `4.4.${i + 1}${j ? '.' + j : ''}`, texto, pm: j > 0 }))));
let fallas = 0, n = 0;
const ver = (nombre, r, esperado) => { n++; const mal = Object.entries(esperado).filter(([k, v]) => JSON.stringify(r[k] ?? null) !== JSON.stringify(v)); if (mal.length) { fallas++; console.log('FALLA', nombre, mal.map(([k, v]) => `${k}: esperaba ${JSON.stringify(v)} y dio ${JSON.stringify(r[k] ?? null)}`).join('; ')); } else console.log('OK   ', nombre); };

ver('faja con distribución', leer('LAS CAJAS VAN POR LA FAJA TRANSPORTADORA HASTA EL FINAL DE LA LINEA DONDE SERAN EMBALADAS CONSIDERANDO LA DISTRIBUCION INDICADA: 06 DE LARGO, 03 DE ANCHO, 02 DE ALTO'), { dist: [6, 3, 2], porNivel: null, niveles: null });
ver('alto, ancho y largo', leer('CONSIDERANDO LA DISTRIBUCION INDICADA: 02 DE ALTO, POR 04 DE ANCHO POR 05 DE LARGO'), { dist: [5, 4, 2] });
ver('apilamiento LIMA', leer(['VERIFICAR EL APILAMIENTO:', 'CANTIDAD DE CAJAS DE EMBALAJE POR NIVEL: 08 CAJAS', 'NIVEL MAXIMO DE APILAMIENTO : 09 NIVELES']), { porNivel: 8, niveles: 9 });
ver('parihuela con número y dos puntos', leer(['COLOCAR LAS CAJAS EN PARIHUELAS:', 'N° DE CAJAS POR PISO: 10 CAJAS', 'N° DE PISOS POR PARIHUELA: 06 PISOS', 'N° TOTAL DE CAJAS DE EMBALAJE POR PARIHUELA: 60 CAJAS']), { porNivel: 10, niveles: 6, porPlataforma: 60, varios: {} });
ver('distribución en un proceso menor', leer(['EMBALAR EN CAJAS DE EMBALAJE:', '06 CAJAS DE LARGO 03 CAJAS DE ANCHO 02 NIVELES']), { dist: [6, 3, 2], niveles: null });
ver('NIVEL en singular', leer(['EMBALAR EN CAJAS DE EMBALAJE:', '08 CAJAS DE LARGO 06 CAJAS DE ANCHO 01 NIVEL']), { dist: [8, 6, 1] });
ver('NIVEL en singular, un proceso menor cada uno', leer(['EMBALAR EN CAJAS DE EMBALAJE:', '08 CAJAS DE LARGO', '06 CAJAS DE ANCHO', '03 NIVEL']), { dist: [8, 6, 3] });
ver('ALTO sin DE', leer(['EMBALAR EN CAJAS DE EMBALAJE:', '06 CAJAS DE LARGO 05 CAJAS DE ANCHO 02 ALTO']), { dist: [6, 5, 2] });
ver('CAJAS DE ALTO', leer(['EMBALAR EN CAJAS DE EMBALAJE:', '06 CAJAS DE LARGO 05 CAJAS DE ANCHO 02 CAJAS DE ALTO']), { dist: [6, 5, 2] });
ver('piso y pisos por parihuela', leer(['COLOCAR LAS CAJAS ACONDICIONADAS EN PARIHUELAS DISTRIBUIDAS EN:', '14 CAJAS POR PISO 05 PISOS POR PARIHUELA']), { porNivel: 14, niveles: 5, dist: null });
ver('un piso por parihuela', leer(['COLOCAR LAS CAJAS EN PARIHUELAS DISTRIBUIDAS EN:', '14 CAJAS POR PISO', '01 PISO POR PARIHUELA']), { porNivel: 14, niveles: 1 });
ver('todo en una línea', leer(['COLOCAR LAS CAJAS EN PARIHUELAS:', '14 CAJAS POR PISO / 05 PISOS POR PARIHUELA = 70 CAJAS POR PARIHUELA']), { porNivel: 14, niveles: 5, porPlataforma: 70 });
ver('NIVELES solos en la parihuela', leer(['COLOCAR LAS CAJAS DE EMBALAJE EN PARIHUELAS:', '10 CAJAS POR PISO', '05 NIVELES']), { porNivel: 10, niveles: 5, dist: null });
ver('a razón de, hasta una altura de', leer('COLOCAR LAS CAJAS DE EMBALAJE EN PARIHUELAS LIMPIAS, A RAZON DE 07 CAJAS POR PISO, HASTA UNA ALTURA DE 04 PISOS.TOTAL DE CAJAS DE EMBALAJE POR PARIHUELAS: 28 CAJAS'), { porNivel: 7, niveles: 4, porPlataforma: 28 });
ver('cajas de embalaje por piso', leer('COLOCAR LAS CAJAS DE EMBALAJE ACONDICIONADAS EN PARIHUELAS DE PLASTICO LIMPIAS, A RAZON DE 10 CAJAS DE EMBALAJE POR PISO, HASTA UNA ALTURA DE 4 PISOS'), { porNivel: 10, niveles: 4 });
ver('packs', leer(['LOS PACKS SON RECIBIDOS POR EL PERSONAL ENCARGADO DE ORDENARLOS EN PARIHUELAS A RAZON DE 15 PACKS POR PISO, HASTA UNA ALTURA DE 6 PISOS', 'TOTAL 90 PACKS POR PARIHUELA']), { porNivel: 15, niveles: 6, porPlataforma: 90 });
ver('pisos de dentro de la caja', leer('ARMAR LAS CAJAS DE EMBALAJE MANUALMENTE. COLOCAR 80 CAJAS DEL PRODUCTO POR CAJA DE EMBALAJE, DISTRIBUIDAS EN 2 PISOS DE 40 CAJAS POR PISO (5 x 8)', 'COLOCAR LAS CAJAS DE EMBALAJE EN PARIHUELAS LIMPIAS, A RAZON DE 07 CAJAS POR PISO, HASTA UNA ALTURA DE 04 PISOS.'), { contiene: 80, dist: [5, 8, 2], baseLibre: true, porNivel: 7, niveles: 4, varios: {} });
ver('cada piso', leer('COLOCAR 80 CAJAS DEL PRODUCTO POR CAJA DE EMBALAJE, DISTRIBUIDAS EN 2 PISOS DE 40 CAJAS CADA PISO (5 X 8) Y CERRAR.'), { contiene: 80, dist: [5, 8, 2], porNivel: null });
ver('un piso sin detalle', leer('COLOCAR 40 CAJAS DEL PRODUCTO POR CAJA DE EMBALAJE, DISTRIBUIDAS EN 1 PISO (8 X 5)'), { contiene: 40, dist: [8, 5, 1], porNivel: null });
ver('encajado con cajas por piso', leer(['PROCEDER AL ENCAJADO:', '36 CAJAS POR PISO'], ['COLOCAR LAS CAJAS DE EMBALAJE EN PARIHUELAS:', '10 CAJAS POR PISO', '05 PISOS POR PARIHUELA']), { porNivel: 10, niveles: 5, varios: {} });
ver('contiene', leer('CADA CAJA DE EMBALAJE CONTIENE 1,200 CAJAS POR UNA AMPOLLA'), { contiene: 1200 });
ver('contiene potes', leer('CADA CAJA DE EMBALAJE CONTIENE 24 POTES POR 250 G'), { contiene: 24 });
ver('total por caja de embalaje', leer(['EMBALAR:', 'TOTAL 480 CAJAS POR 6 OVULOS POR CAJA DE EMBALAJE']), { contiene: 480 });
ver('total: por cada caja', leer(['EMBALAR:', 'TOTAL: 108 CAJAS POR 3 OVULOS POR CADA CAJA DE EMBALAJE']), { contiene: 108 });
ver('total cajas por caja', leer(['EMBALAR:', 'TOTAL 70 CAJAS POR CAJA DE EMBALAJE']), { contiene: 70 });
ver('por cada caja', leer(['EMBALAR:', '24 CAJAS POR CADA CAJA DE EMBALAJE']), { contiene: 24 });
ver('son de', leer('LAS CAJAS DE EMBALAJE SON DE 9 CAJAS POR 300 CAPSULAS CADA UNO'), { contiene: 9 });
ver('dentro de una caja', leer('EMBALADO: COLOCAR 35 CAJAS DENTRO DE UNA CAJA DE EMBALAJE (07 DE LARGO, 05 DE ANCHO Y 01 DE ALTO)'), { contiene: 35, dist: [7, 5, 1] });
ver('dentro de la caja', leer('EMBALADO: COLOCAR 20 FRASCOS DENTRO DE LA CAJA DE EMBALAJE, LA DISTRIBUCION INTERNA ES (05 DE LARGO, 04 DE ANCHO, 01 DE ALTO)'), { contiene: 20, dist: [5, 4, 1] });
ver('paquetes', leer(['EMBALAR EN CAJAS DE EMBALAJE:', '02 PAQUETES x 80 CAJAS']), { contiene: 160 });
ver('suma en el ancho', leer('EMBALADAS CON LA DISTRIBUCION INDICADA: 06 DE LARGO, 18 + 12 DE ANCHO, 04 DE ALTO'), { dist: null, combinada: { texto: '06 de largo, 18 + 12 de ancho, 04 de alto', num: '4.4.1', paso: 'EMBALADAS CON LA DISTRIBUCION INDICADA: 06 DE LARGO, 18 + 12 DE ANCHO, 04 DE ALTO' } });
ver('costado en procesos menores', leer(['EMBALAR EN CAJAS DE EMBALAJE:', '12 CAJAS DE LARGO', '02 CAJAS DE ANCHO + 03 DE COSTADO', '04 NIVELES']).combinada, { texto: '12 cajas de largo / 02 cajas de ancho + 03 de costado / 04 niveles' });
ver('ancho más ocho de costado', leer(['EMBALAR EN CAJAS DE EMBALAJE:', '15 CAJAS DE LARGO', '05 CAJAS DE ANCHO + 8 (COSTADO)', '02 NIVELES']).combinada, { texto: '15 cajas de largo / 05 cajas de ancho + 8 (costado) / 02 niveles' });
ver('suma al final del ancho', leer('DISTRIBUCION INDICADA: 2 DE LARGO, 11 DE ANCHO + 6, 09 DE ALTO').combinada, { texto: '2 de largo, 11 de ancho + 6, 09 de alto' });
ver('ancho por largo por nivel', leer(['EMBALAR EN CAJAS DE EMBALAJE:', '09 CAJAS DE ANCHO POR 13 CAJAS DE LARGO POR NIVEL CON LA SOLAPA HACIA ARRIBA. CANTIDAD POR NIVEL: 117 CAJAS COMPLETAR 03 NIVELES POR CAJA DE EMBALAJE']), { dist: [13, 9, 3], porNivel: null, niveles: null });
ver('cajas estuche', leer('EMBALADO: COLOCAR 50 CAJAS ESTUCHE DENTRO DE UNA CAJA DE EMBALAJE'), { contiene: 50 });
ver('colocar dentro', leer('ARMAR LAS CAJAS DE EMBALAJE, COLOCAR DENTRO 25 FRASCOS (5 X 5) + 1 FOLLETO'), { contiene: 25 });
ver('la caja del producto no es la de embalaje', leer('ARMAR CADA CAJA x 1 MANUALMENTE EN LA LINEA Y COLOCAR DENTRO 1 FRASCO ETIQUETADO E IMPRESO + 1 FOLLETO', 'ARMAR LA CAJA, COLOCAR DENTRO 1 FRASCO ETIQUETADO Y 1 FOLLETO', 'ARMAR EL DISPLAY Y COLOCAR DENTRO 34 CAJAS x 3 OVULOS', 'CADA CAJA DE EMBALAJE CONTIENE 80 CAJAS POR 1 FRASCO'), { contiene: 80, varios: {} });
ver('cada parihuela debe tener', leer('CONSIDERAR QUE CADA PARIHUELA DEBE TENER UN TOTAL DE 72 BOLSAS'), { porPlataforma: 72 });
ver('manda el paso de la parihuela', leer(['ARMAR LAS CAJAS DE EMBALAJE:', '06 CAJAS POR PISO 03 PISOS POR PARIHUELA'], ['COLOCAR LAS CAJAS EN PARIHUELAS:', '07 CAJAS POR PISO 04 PISOS POR PARIHUELA']), { porNivel: 7, niveles: 4, varios: { porNivel: [{ valor: 6, num: '4.4.1' }], niveles: [{ valor: 3, num: '4.4.1' }] } });
ver('costado', leer('CON LA DISTRIBUCION INDICADA: 05 DE LARGO + 02 DE COSTADO, 04 DE ANCHO, 02 DE ALTO').combinada, { texto: '05 de largo + 02 de costado, 04 de ancho, 02 de alto' });
ver('dos presentaciones', leer(['COLOCAR LAS CAJAS EN PARIHUELAS:', 'CAJA X 24: COLOCAR 10 CAJAS POR PISO, HASTA UNA ALTURA DE 12 PISOS. TOTAL DE CAJAS POR PARIHUELA: 120 CAJAS', 'CAJA X 72: COLOCAR 08 CAJAS POR PISO, HASTA UNA ALTURA DE 06 PISOS. TOTAL DE CAJAS POR PARIHUELA: 48 CAJAS']),
  { porNivel: 10, niveles: 12, porPlataforma: 120, varios: { porNivel: [{ valor: 8, num: '4.4.1' }], niveles: [{ valor: 6, num: '4.4.1' }], porPlataforma: [{ valor: 48, num: '4.4.1' }], contiene: [{ valor: 72, num: '4.4.1.2' }] } });
ver('cruzar', leer('APILAR LAS CAJAS EN LA PARIHUELA Y CRUZAR DESDE LA QUINTA CAMA'), { cruzar: 5 });
ver('nada que leer', leer('REALIZAR LA LIMPIEZA DE LA MESA.', 'CADA CAJA CONTIENE 10 BLISTERS POR 10 TABLETAS'), { dist: null, contiene: null, porNivel: null, niveles: null, porPlataforma: null });

const ficha = { dist: { largo: 8, ancho: 5, alto: 2 }, masterU: 80, bultosCama: 7, camadas: 4, bultosPallet: 28, cruzar: 3, emb: {} };
const est = (r, f = ficha) => Object.fromEntries(F.comparar(f, r, []).map((x) => [x.clave, x.estado]));
ver('contraste: base sin orden', est(leer('COLOCAR 80 CAJAS DEL PRODUCTO POR CAJA DE EMBALAJE, DISTRIBUIDAS EN 2 PISOS DE 40 CAJAS POR PISO (5 x 8)', 'COLOCAR EN PARIHUELAS, A RAZON DE 07 CAJAS POR PISO, HASTA UNA ALTURA DE 04 PISOS')), { dist: 'igual', contiene: 'igual', porNivel: 'igual', niveles: 'igual', porPlataforma: 'igual', cruzar: 'info' });
ver('contraste: el orden sí importa cuando el RMD lo dice', est(leer('DISTRIBUCION INDICADA: 05 DE LARGO, 08 DE ANCHO, 02 DE ALTO')), { dist: 'distinto', contiene: 'igual', porNivel: 'falta', niveles: 'falta', porPlataforma: 'info' });
ver('contraste: más de un valor', est(leer(['COLOCAR EN PARIHUELAS:', '07 CAJAS POR PISO', '04 PISOS POR PARIHUELA'], ['COLOCAR EN PARIHUELAS:', '09 CAJAS POR PISO'])), { porNivel: 'revisar', niveles: 'igual' });
ver('contraste: combinada', est(leer('DISTRIBUCION INDICADA: 06 DE LARGO, 18 + 12 DE ANCHO, 04 DE ALTO')), { dist: 'revisar', contiene: 'falta' });
const DOS = [['COLOCAR LOS FRASCOS EN CAJAS DE EMBALAJE:', 'CAJA X 24 FRASCOS: DISTRIBUIR LOS FRASCOS EN 1 SOLO PISO A RAZON DE 24 FRASCOS POR CAJA (6X4)', 'CAJA X 72 FRASCOS: DISTRIBUIR LOS FRASCOS EN 3 PISOS A RAZON DE 72 FRASCOS POR CAJA'],
  ['COLOCAR LAS CAJAS EN PARIHUELAS:', 'CAJA X 24: COLOCAR 21 CAJAS POR PISO, HASTA UNA ALTURA DE 12 PISOS. TOTAL DE CAJAS POR PARIHUELA: 252 CAJAS', 'CAJA X 72: COLOCAR 07 CAJAS POR PISO, HASTA UNA ALTURA DE 08 PISOS. TOTAL DE CAJAS POR PARIHUELA: 56 CAJAS']];
ver('contraste: la presentación de la ficha', est(leer(...DOS), { dist: {}, masterU: 72, bultosCama: 7, camadas: 8, bultosPallet: 56, emb: {} }), { contiene: 'igual', porNivel: 'igual', niveles: 'igual', porPlataforma: 'igual' });
ver('contraste: ninguna presentación es la de la ficha', est(leer(...DOS), { dist: {}, masterU: 36, bultosCama: 7, camadas: 8, bultosPallet: 56, emb: {} }), { contiene: 'revisar', porNivel: 'revisar' });
ver('contraste: el total del RMD no cuadra', est(leer('COLOCAR EN PARIHUELAS, A RAZON DE 07 CAJAS POR PISO, HASTA UNA ALTURA DE 05 PISOS. TOTAL DE CAJAS DE EMBALAJE POR PARIHUELA: 28 CAJAS')), { porNivel: 'igual', niveles: 'distinto', porPlataforma: 'revisar' });
console.log(`${n - fallas}/${n} pasan`); process.exit(fallas ? 1 : 0);
