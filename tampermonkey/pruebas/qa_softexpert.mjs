// Pruebas de la parte sin portal de SoftExpert (v1.197.0): node tampermonkey/pruebas/qa_softexpert.mjs [salida.xlsx]
import { readFileSync, writeFileSync } from 'node:fs';
import { inflateRawSync, deflateRawSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('..', import.meta.url));
const src = readFileSync(raiz + 'rmd-ui-mejoras.user.js', 'utf8');
const ini = src.indexOf('  const SoftExpertN = (() => {'), fin = src.indexOf('  // ==SOFTEXPERT-FIN==');
const N = new Function(src.slice(ini, fin) + '\nreturn SoftExpertN;')();
const b64 = /const FASC_PLANTILLA_B64 = '([^']+)'/.exec(src)[1];
let ok = 0, mal = 0;
const igual = (n, a, b) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { mal++; console.log('FALLA', n, '\n  obtenido:', a, '\n  esperado:', b); } };
// -- Resultado propuesto --
const R = N.resultadoPorDefecto;
igual('R1', R('Elaboración de los registros de manufactura digital'), 'Se elaboraron los registros de manufactura digital.');
igual('R2', R('Asociar los RMD a la nueva receta'), 'Se asociaron los RMD a la nueva receta.');
igual('R3', R('Actualizar el RMD de fabricación'), 'Se actualizó el RMD de fabricación.');
igual('R4', R('Elaboración del registro de manufactura'), 'Se elaboró el registro de manufactura.');
igual('R5', R('Revisión de las recetas en SAP'), 'Se revisaron las recetas en SAP.');
igual('R6', R('Crear y activar las nuevas versiones'), 'Se crearon y se activaron las nuevas versiones.');
igual('R7', R('Incluir el paso de control'), 'Se incluyó el paso de control.');
igual('R8', R('Modificación de RMD de envase'), 'Se modificó RMD de envase.');
igual('R9', R('Inclusión de la nota en los RMD.'), 'Se incluyó la nota en los RMD.');
igual('R10', R('Capacitación al personal de producción'), 'Se capacitó al personal de producción.');
igual('R11', R('RMD actualizados'), 'Se realizó: RMD actualizados.');
igual('R12', R('Verificación de la impresión'), 'Se verificó la impresión.');
// -- documentos --
const xml = `<SOAP-ENV:Envelope><SOAP-ENV:Body><ns1:searchDocumentResponse><return><RESULTARRAY><item><IDDOCUMENT>PDOC-207</IDDOCUMENT><NMTITLE>Buenas pr&#225;cticas &amp; documentaci&#243;n</NMTITLE><IDREVISION>05</IDREVISION><DTDOCUMENT>2026-10-01</DTDOCUMENT><IDCATEGORY>PROC</IDCATEGORY><NMCATEGORY>PROCEDIMIENTO</NMCATEGORY></item><item><IDDOCUMENT>fasc-205-03</IDDOCUMENT><NMTITLE>Formato</NMTITLE><IDREVISION>1</IDREVISION></item></RESULTARRAY></return></ns1:searchDocumentResponse></SOAP-ENV:Body></SOAP-ENV:Envelope>`;
const docs = N.docsDeXml(xml);
igual('D1', docs.length, 2); igual('D2', docs[0].NMTITLE, 'Buenas prácticas & documentación');
const l = N.listaVigentes({ 2: docs, 3: [{ IDDOCUMENT: 'PDOC-207', NMTITLE: 'x' }, { IDDOCUMENT: 'IDOC-1', NMTITLE: 'y' }] });
igual('D3', l.n, 3); igual('D4', l.estados, { Homologado: 2, 'En revisión': 1 }); igual('D5', l.docs[1][0], 'FASC-205-03');
igual('D6', l.docs[0], ['PDOC-207', 'Buenas prácticas & documentación', '05', 'Homologado', 'PROCEDIMIENTO', '2026-10-01', '']);
let err = ''; try { N.docsDeXml('<html>login</html>'); } catch (e) { err = e.message; } igual('D7', /sesión/.test(err), true);
igual('D8', /<urn:STATUS>2<\/urn:STATUS>/.test(N.sobreBuscar(2)) && /<urn:IDDOCUMENT>%<\/urn:IDDOCUMENT>/.test(N.sobreBuscar(2)), true);
// -- v1.213.0: PDF de un documento citado --
igual('P1', /<urn:IDDOCUMENT>IPRO-P123<\/urn:IDDOCUMENT><urn:STATUS>2<\/urn:STATUS>/.test(N.sobreBuscarCodigo('IPRO-P123', 2)), true);
igual('P2', /<urn:downloadEletronicFile>.*<urn:iddocument>A&amp;B<\/urn:iddocument><urn:idrevision>05<\/urn:idrevision>.*<urn:fgconverttopdf>1<\/urn:fgconverttopdf>/.test(N.sobreDescargar('A&B', '05')), true);
igual('P3', N.elegirDocumento([{ IDDOCUMENT: 'PDOC-2070', IDREVISION: '9' }, { IDDOCUMENT: 'pdoc-207', IDREVISION: '04' }, { IDDOCUMENT: 'PDOC-207', IDREVISION: '05' }], 'PDOC-207').IDREVISION, '05');
igual('P4', N.elegirDocumento([{ IDDOCUMENT: 'PDOC-2070' }], 'PDOC-207'), null);
const pdfXml = `<SOAP-ENV:Body><ns1:downloadEletronicFileResponse><return><item><NMFILE>PDOC-207.docx</NMFILE><BINFILE>UEsDBA==</BINFILE></item><item><NMFILE>PDOC-207.pdf</NMFILE><BINFILE>JVBE
Ri0x</BINFILE></item></return></ns1:downloadEletronicFileResponse></SOAP-ENV:Body>`;
igual('P5', N.archivosDeXml(pdfXml), { nombre: 'PDOC-207.pdf', b64: 'JVBERi0x' });
err = ''; try { N.archivosDeXml('<ns1:downloadEletronicFileResponse><return><ERROR>Documento sin archivo</ERROR></return></ns1:downloadEletronicFileResponse>'); } catch (e) { err = e.message; } igual('P6', err, 'SoftExpert: Documento sin archivo');
err = ''; try { N.archivosDeXml('<html>login</html>'); } catch (e) { err = e.message; } igual('P7', /sesión/.test(err), true);
err = ''; try { N.archivosDeXml('<ns1:downloadEletronicFileResponse><return></return></ns1:downloadEletronicFileResponse>'); } catch (e) { err = e.message; } igual('P8', /no tiene un archivo/.test(err), true);
igual('P9', N.urlVisorDeXml('<ns1:viewDocumentDataResponse><return><URL>https://medifarmaperu.softexpert.app/se/v52184/document/dc_view_document/api_view_document.php?cddocument=7517&amp;nrrev=00</URL><ELECTRONICFILE><item><FILENAME>Plantilla.doc</FILENAME></item></ELECTRONICFILE></return></ns1:viewDocumentDataResponse>'),
  { url: 'https://medifarmaperu.softexpert.app/se/v52184/document/dc_view_document/api_view_document.php?cddocument=7517&nrrev=00', archivo: 'Plantilla.doc' });
igual('P10', N.sinPermisoArchivo('SoftExpert: 0: El registro seleccionado no contiene archivo electrónico o usted no tiene permiso para visualizarlo.'), true);
igual('P11', /<urn:viewDocumentData><urn:iddocument>PDOC-207<\/urn:iddocument><urn:idrevision><\/urn:idrevision>/.test(N.sobreVer('PDOC-207')), true);
err = ''; try { N.urlVisorDeXml('<URL>https://otro.com/x</URL>'); } catch (e) { err = e.message; } igual('P12', /enlace/.test(err), true);
// -- visor de SoftExpert -> .jnlp -> archivo --
const B = 'https://medifarmaperu.softexpert.app/se/v52184/document/dc_view_document/api_view_document.php?cddocument=7517&nrrev=00';
igual('J1', N.urlVerArchivo(`<script>abrir('../../generic/gn_eletronicfile_view/1.1/view_eletronic_file.php?cdisosystem=21&amp;resource=document&amp;action=4&amp;cddocument=7517&amp;cdrevision=16577&amp;view=1')</script>`, B),
  'https://medifarmaperu.softexpert.app/se/v52184/generic/gn_eletronicfile_view/1.1/view_eletronic_file.php?cdisosystem=21&resource=document&action=4&cddocument=7517&cdrevision=16577&view=1');
igual('J2', N.urlVerArchivo('<html>sin visor</html>', B), '');
const b64t = Buffer.from('https://medifarmaperu.softexpert.app/se/v52184/temp/tys99zfh7a').toString('base64');
igual('J3', N.urlJnlp(`location.href = 'sesuite-file-net:${b64t}';`, B), 'https://medifarmaperu.softexpert.app/se/v52184/temp/tys99zfh7a.jnlp');
igual('J4', N.urlJnlp(`sesuite-file-net:${Buffer.from('https://otro.com/x').toString('base64')}`, B), '');
const jn = '<jnlp><application-desc><argument>-arquivo=/se/v52184/temp/0004507415446822027963504400.doc.gz</argument><argument>-watermark=Copia No Controlada</argument></application-desc></jnlp>';
igual('J5', N.archivosJnlp(jn, 'https://medifarmaperu.softexpert.app/se/v52184/temp/tys99zfh7a.jnlp'), [{ url: 'https://medifarmaperu.softexpert.app/se/v52184/temp/0004507415446822027963504400.doc.gz', nombre: '0004507415446822027963504400.doc.gz' }]);
const jn64 = `<jnlp><application-desc><argument>${Buffer.from('-arquivo=/se/v52184/temp/0001.doc.gz').toString('base64')}</argument><argument>${Buffer.from('-watermark=Copia No Controlada').toString('base64')}</argument></application-desc></jnlp>`;
igual('J6', N.archivosJnlp(jn64, 'https://medifarmaperu.softexpert.app/se/v52184/temp/a.jnlp'), [{ url: 'https://medifarmaperu.softexpert.app/se/v52184/temp/0001.doc.gz', nombre: '0001.doc.gz' }]);
// -- varios archivos --
const U1 = 'https://medifarmaperu.softexpert.app/se/v52184/generic/gn_eletronicfile_view/1.1/view_eletronic_file.php?cdisosystem=21&resource=document&action=4&cddocument=3281&cdrevision=17273&acessDoc=1&view=1&permission=2&charset=ISO-8859-1&apiviewlogged=1&selectFile=1&nrfiles=2&apiviewdocument=1';
igual('M1', N.complejoDe('window.__p = {"cdcomplexfilecont":"23816","nrfiles":"2"}'), '23816');
igual('M2', N.urlListaArchivos(U1, '23816'), 'https://medifarmaperu.softexpert.app/se/v52184/generic/gn_eletronicfile_view/1.1/gn_select_files_list.php?1=1&cddocument=3281&cdrevision=17273&action=1&cdprod=gn&permission=2&cdcomplexfilecont=23816&complex_ver=1.1&cdisosystem=21&resource=document&container_view=');
const lista = N.archivosDeLista('<tbody><tr value="53784;2;Plantilla Formatos (Ficha T&eacute;cnica) version 5.doc;0;2"><td/></tr><tr class="x" value="53781;2;FACO-200 - VERIFICACI&#211;N DE DATOS.xlsx;0;2"></tr></tbody>');
igual('M3', lista.map((x) => x.cdfile), ['53784', '53781']);
igual('M4', N.elegirArchivo(lista, 'FACO-200').cdfile, '53781');
igual('M5', N.elegirArchivo([{ cdfile: '7930', nombre: 'FPRO-201-00  Ficha.pdf' }, { cdfile: '321', nombre: 'FPRO-201-00 Etiqueta LIMPIO.xls' }], 'FPRO-201').cdfile, '321');
igual('M7', N.archivosDeLista('<tr valueJoinEspecific=""value="53781;;FACO-200 - X.xlsx;0;2"></tr>').map((x) => x.cdfile).join(), '53781');
igual('T1', N.nombreArchivoDoc('PDOC-207', '123456.doc'), 'PDOC-207.doc');
igual('T2', N.nombreArchivoDoc('FACO-200', 'FACO-200-01 Registro.xlsx'), 'FACO-200-01 Registro.xlsx');
igual('T3', N.tipoArchivo('x.DOCX'), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
igual('T4', N.tipoArchivo('x.xls'), 'application/vnd.ms-excel');
igual('T5', N.tipoArchivo('x'), 'application/octet-stream');
const u2 = new URL(N.urlVerUno(U1, '53781'));
igual('M6', [u2.searchParams.get('cdfile'), u2.searchParams.get('type_screen'), u2.searchParams.has('nrfiles'), u2.searchParams.has('selectFile'), u2.searchParams.get('cddocument')], ['53781', '2', false, false, '3281']);
// -- tareas --
const pag = `Ext.create('x', { store: { proxy: { extraParams: { gridobject: 'G1', sqlExtGrid: 'abc==', cdFields: 'c1,c2', fields: 'f1,f2' } } } })`;
igual('T1', N.parametrosGrid(pag), { gridobject: 'G1', sqlExtGrid: 'abc==', cdFields: 'c1,c2', fields: 'f1,f2' });
igual('T2', N.parametrosGrid('<html></html>'), null);
const t = N.tareasDe({ results: [
  { idactionplan: '26-327-CC', nmactionplan: 'GEL DENTAL', idactivity: '000006', nmactivity: 'Elaboración de los RMD&nbsp;de envase', cdgenactivity: 3044, dtstartplan: '01/12/2026', dtfinishplan: '10/12/2026', nmdeadline: '<span>Atrasado</span>' },
  { idactionplan: '26-279-CC', idactivity: '000005', nmactivity: 'Asociar los RMD', cdgenactivity: 2550, dtfinishplan: '05/12/2026', nmdeadline: 'Atrasado', attachment: '1' },
  { idactionplan: 'x', nmactivity: 'sin id' }] });
igual('T3', t.map((x) => x.cdgenactivity), ['2550', '3044']);
igual('T4', [t[1].titulo, t[1].finPlan, t[1].plazo, t[1].cc, t[0].adjuntos], ['Elaboración de los RMD de envase', '2026-12-10', 'Atrasado', '26-327-CC', true]);
igual('T5', N.urlAccion(3044), 'https://medifarmaperu.softexpert.app/se/timecontrol/act/act_src.php?classSrc=action&cdgenactivity=3044&actmode=execution&action=2');
igual('T6', N.nombreFasc('26-327-CC', '000006'), 'FASC-205-03 EVIDENCIA VISUAL 26-327-CC ACCION 6.xlsx');
igual('T7', N.nombrePdf('26-327-CC', '000006', { codigo: '2202609013', etapa: 'FABRICACION', version: 3, receta: '6000001234' }), '26-327-CC ACCION 6 - 2202609013-FABRICACION-v3 - receta 6000001234.pdf');
igual('T8', N.textoAccion('000006', 'Asociar los RMD'), 'Acción N° 6:  Asociar los RMD');
// -- FASC-205-03 --
const u8 = Buffer.from(b64, 'base64'), dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
let e = u8.length - 22; while (dv.getUint32(e, true) !== 0x06054b50) e--;
const n = dv.getUint16(e + 10, true), arch = {}, orden = []; let p = dv.getUint32(e + 16, true);
for (let i = 0; i < n; i++) {
  const met = dv.getUint16(p + 10, true), tam = dv.getUint32(p + 20, true), ln = dv.getUint16(p + 28, true), le = dv.getUint16(p + 30, true), lc = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
  const nom = u8.subarray(p + 46, p + 46 + ln).toString(), i0 = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true), cr = u8.subarray(i0, i0 + tam);
  const d = met === 8 ? inflateRawSync(cr) : cr; orden.push(nom); arch[nom] = /\.(xml|rels|vml)$/.test(nom) ? d.toString('utf8') : new Uint8Array(d);
  p += 46 + ln + le + lc;
}
// PNG 1x1 válido
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const imgs = [0, 1, 2, 3, 4].map((i) => ({ bytes: new Uint8Array(png), ext: 'png', ancho: 800 + i * 100, alto: 400 }));
const r = N.armarFasc(arch, { cc: '26-327-CC', anexo: '-', seccion: 'DOC', texto: N.textoAccion('000006', 'Elaboración de los RMD de envase'), planta: 1, imagenes: imgs });
igual('F1', r.paginas, 2);
igual('F2', /26-327-CC/.test(r.archivos['xl/sharedStrings.xml']) && /Acción N° 6:  Elaboración/.test(r.archivos['xl/sharedStrings.xml']), true);
igual('F3', (r.archivos['xl/drawings/drawing1.xml'].match(/<xdr:pic>/g) || []).length, 5);
igual('F4', /<dimension ref="A1:L85"\/>/.test(r.archivos['xl/worksheets/sheet1.xml']) && /<rowBreaks count="1"/.test(r.archivos['xl/worksheets/sheet1.xml']), true);
igual('F5', /<c r="J6" s="3" t="s"><v>0<\/v>/.test(r.archivos['xl/worksheets/sheet1.xml']), true);
// zip de salida (como Xlsx.zip) para abrirlo con openpyxl
if (process.argv[2]) {
  const crcT = new Int32Array(256).map((_, k) => { let c = k; for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (b) => { let c = -1; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const partes = [], cent = []; let off = 0;
  for (const nom of [...orden, ...Object.keys(r.archivos).filter((k) => !orden.includes(k))]) {
    const dat = Buffer.from(typeof r.archivos[nom] === 'string' ? Buffer.from(r.archivos[nom], 'utf8') : r.archivos[nom]), z = deflateRawSync(dat), nb = Buffer.from(nom);
    const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(8, 8); h.writeUInt32LE(crc(dat), 14); h.writeUInt32LE(z.length, 18); h.writeUInt32LE(dat.length, 22); h.writeUInt16LE(nb.length, 26);
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(8, 10); c.writeUInt32LE(crc(dat), 16); c.writeUInt32LE(z.length, 20); c.writeUInt32LE(dat.length, 24); c.writeUInt16LE(nb.length, 28); c.writeUInt32LE(off, 42);
    partes.push(h, nb, z); cent.push(c, nb); off += 30 + nb.length + z.length;
  }
  const cd = Buffer.concat(cent), fin2 = Buffer.alloc(22); fin2.writeUInt32LE(0x06054b50, 0); fin2.writeUInt16LE(cent.length / 2, 8); fin2.writeUInt16LE(cent.length / 2, 10); fin2.writeUInt32LE(cd.length, 12); fin2.writeUInt32LE(off, 16);
  writeFileSync(process.argv[2], Buffer.concat([...partes, cd, fin2]));
}
// -- v1.221.0: producto y etapa de la acción, búsqueda, filtros y RMD sugeridos (acciones reales del 18/12/2026) --
const PD = N.productoDe;
igual('S1', PD({ planNombre: 'Actualización del RMD (ACO) - FRAMYCORT SOL OFTALMICA', titulo: 'Actualizar el RMD de Acondicionado del producto FRAMYCORT (10 mg + 1 mg) /mL SOLUCION OFTALMICA.' }), { producto: 'FRAMYCORT SOL OFTALMICA', etapa: 'ACONDICIONADO', clave: 'FRAMYCORT' });
igual('S2', PD({ planNombre: 'Cambio en los claims declarados en los rotulados mediato e inmediato del producto ACNOMEL CREMA NOCTURNA (NSOC08787-06PE).', titulo: 'Actualizar RMD etapa de acondicionado producto Acnomel Crema Nocturna con el nuevo rotulado' }), { producto: 'ACNOMEL CREMA NOCTURNA', etapa: 'ACONDICIONADO', clave: 'ACNOMEL' });
igual('S3', PD({ planNombre: 'HOMOLOGACIÓN GEL DENTAL DR. ZAIDMAN TUB 40g CJA x 1 Ecuador - Perú - Bolivia', titulo: 'Elaboración del registro de manufactura etapa de acondicionado para Ecuador y Bolivia' }), { producto: '', etapa: 'ACONDICIONADO', clave: '' });   // sin «RMD» en el plan: no se toma «Bolivia»
igual('S4', PD({ planNombre: 'Homologación del producto MUCOVIT CREMA para Ecuador', titulo: 'Asociar los RMD en la etapa de fabricación' }), { producto: 'MUCOVIT CREMA', etapa: 'FABRICACION', clave: 'MUCOVIT' });
igual('S5', PD({ planNombre: '', titulo: 'Actualizar el RMD de Envase del producto AKAMOXX 0.5% SOLUCION OFTALMICA' }).clave, 'AKAMOXX');
const TB = N.textoBuscable({ plan: '26-504-CC', cc: '26-504-CC', planNombre: 'Actualización del RMD (ACO) - FRAMYCORT SOL OFTALMICA', titulo: 'Actualizar el RMD', accion: '000001' }, ['2202608338']);
igual('S6', [N.coincideBusqueda(TB, 'framycort'), N.coincideBusqueda(TB, '504'), N.coincideBusqueda(TB, 'ACTUALIZACIÓN aco'), N.coincideBusqueda(TB, '2202608338'), N.coincideBusqueda(TB, 'accion 1'), N.coincideBusqueda(TB, 'akamoxx'), N.coincideBusqueda(TB, '')], [true, true, true, true, true, false, true]);
igual('S7', [N.grupoFiltro({ plazo: 'Atrasado', adjuntos: true }, -3), N.grupoFiltro({ plazo: 'En plazo', adjuntos: false }, 5), N.grupoFiltro({ plazo: 'En plazo', adjuntos: true }, 30)],
  [{ atrasadas: true, pronto: false, sinadj: false }, { atrasadas: false, pronto: true, sinadj: true }, { atrasadas: false, pronto: false, sinadj: false }]);
const rm = (codigo, version, etapa, estado) => ({ codigo, version, etapa, estado, mdId: codigo + 'v' + version });
const SG = N.sugerirRmds([rm('2202608338', 3, 'ACONDICIONADO', 'Suspendido'), rm('2202608338', 4, 'ACONDICIONADO', 'Ingresado'), rm('2202608337', 4, 'ENVASE', 'Autorizado'), rm('2202608336', 2, 'ACONDICIONADO', 'Cancelado'), rm('2202500111', 5, 'ACONDICIONADO', 'Autorizado')], 'ACONDICIONADO');
igual('S8', SG.lista.map((r) => r.codigo + ' v' + r.version), ['2202608338 v4', '2202500111 v5']);   // la versión más alta, sin Cancelados ni otra etapa; Ingresado primero
igual('S9', [SG.total, SG.otraEtapa], [2, false]);
const SG2 = N.sugerirRmds([rm('2202608337', 4, 'ENVASE', 'Autorizado')], 'ACONDICIONADO');
igual('S10', [SG2.lista.length, SG2.otraEtapa], [1, true]);   // ninguno de la etapa: se muestran los de otras
const fr = (codigo, version, estado) => ({ ...rm(codigo, version, 'ACONDICIONADO', estado), descripcion: 'FRAMYCORT SOF FCO 2.5mL CJA x1 - AC01-AC02' });
const SG3 = N.sugerirRmds([fr('2202608338', 4, 'Autorizado'), fr('2202505810', 3, 'Suspendido'), fr('2202401709', 2, 'Suspendido'), fr('17465', 1, 'Suspendido'), { ...fr('2202608340', 2, 'Ingresado'), descripcion: 'FRAMYCORT SOF FCO 5mL CJA x1' }], 'ACONDICIONADO');
igual('S11', SG3.lista.map((r) => r.codigo + ' v' + r.version), ['2202608340 v2', '2202608338 v4']);   // una por presentación (su versión más alta), sin las anteriores
console.log(`qa_softexpert: ${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
