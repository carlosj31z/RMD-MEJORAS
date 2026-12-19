// Pruebas de la carga en SoftExpert sin salir del portal (v1.198.0 + cargador 1.8.0): node tampermonkey/pruebas/qa_softexpert_carga.mjs
// (1) qué deja pasar el cargador hacia SoftExpert y (2) cómo arma el userscript los pedidos (sin portal ni SoftExpert).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('..', import.meta.url));
const src = readFileSync(raiz + 'rmd-ui-mejoras.user.js', 'utf8'), car = readFileSync(raiz + 'rmd-ui-mejoras-cargador.user.js', 'utf8');
const N = new Function(src.slice(src.indexOf('  const SoftExpertN = (() => {'), src.indexOf('  // ==SOFTEXPERT-FIN==')) + '\nreturn SoftExpertN;')();
const P = new Function(car.slice(car.indexOf("  const SE = 'https://"), car.indexOf('  function permitido(metodo, url, cab, d) {')) + '\nreturn permitidoSe;')();
let ok = 0, mal = 0;
const igual = (n, a, b) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { mal++; console.log('FALLA', n, '\n  obtenido:', a, '\n  esperado:', b); } };
const SE = N.SE_URL;
// -- formulario de la acción (pares como los da FormData) --
const html = `<form id="form" action="https://medifarmaperu.softexpert.app/se/v52184/timecontrol/act/act_action.php?action=2&amp;classSrc=action&amp;classname=task&amp;cdprod=174&amp;cdprofile=1&amp;isWidgetPendency=" method="post"></form>
<iframe src="https://medifarmaperu.softexpert.app/se/v52184/ui/reactor/dist/reactor.php?reactCmp=reactorCmps/generic/genAttachmentGrid&amp;class=rImY2Dj8ETXwwlC%252FTlLKEY8Pif0b70VD&amp;view=BEq6%252BtqRtvWWpiK1x043Vw%253D%253D&amp;cdassoc=TGl%252BjM30I0x2YhXu3%252B%252BJFA%253D%253D&amp;action=PH52hWoGjNyLz8RzUrf9iQ%253D%253D&amp;cdprod=shJ1%252BJuqNLsmjfbW1jDQrA%253D%253D"></iframe>`;
const accion = 'https://medifarmaperu.softexpert.app/se/v52184/timecontrol/act/act_action.php?action=2&classSrc=action&classname=task&cdprod=174&cdprofile=1&isWidgetPendency=';
const pares = [['created', '17/08/2026'], ['dtstartact', ''], ['tmstartact', ''], ['dtfinishact', ''], ['tmfinishact', ''], ['vlpercentagem', ''], ['dsactivity', ''], ['cdtasktype', '65'], ['fgtypeaction', '2'], ['nmgnactivity', 'Asociar los RMD']];
const d = { inicio: '2026-12-01', hIni: '08:00', fin: '2026-12-12', hFin: '10:30', avance: '100', resultado: 'Se asociaron los RMD á ñ & = ?' };
const nuevos = N.conDatosGenerales(pares, d);
igual('F1', nuevos.filter(([k]) => /act$|^tm|^vl|^ds/.test(k)), [['dtstartact', '01/12/2026'], ['tmstartact', '08:00'], ['dtfinishact', '12/12/2026'], ['tmfinishact', '10:30'], ['vlpercentagem', '100'], ['dsactivity', 'Se asociaron los RMD á ñ & = ?']]);
igual('F2', nuevos.length, pares.length);
igual('F3', N.datosDeFormulario(nuevos), d);
igual('F4', N.difDatosGenerales(N.datosDeFormulario(nuevos), d), []);
igual('F5', N.difDatosGenerales({ ...d, avance: '100,00', resultado: 'Se asociaron los RMD á ñ & = ?  ' }, d), []);
igual('F6', N.difDatosGenerales({ ...d, hFin: '' }, d), ['hFin']);
let e = null; try { N.conDatosGenerales([['x', '1']], d); } catch (x) { e = x.message; } igual('F7', /no trae/.test(e || ''), true);
igual('F8', new URLSearchParams(N.cuerpoForm(nuevos)).get('dsactivity'), d.resultado);
// revisión previa
igual('V1', N.erroresDatosGenerales(d, '2026-12-12'), []);
igual('V2', N.erroresDatosGenerales({ ...d, fin: '2026-11-30' }, '2026-12-12'), ['el fin es anterior al inicio']);
igual('V3', N.erroresDatosGenerales({ ...d, fin: '2026-12-13' }, '2026-12-12'), ['la fecha de fin es futura']);
igual('V4', N.erroresDatosGenerales({ ...d, avance: '120', resultado: ' ' }, '2026-12-12'), ['el % realizado va de 0 a 100', 'falta el Resultado']);
igual('V5', N.erroresDatosGenerales({ ...d, hIni: '' }, '2026-12-12'), ['falta la hora de inicio']);
// URL de guardar / enviar
const ug = N.urlGuardar(accion, pares, '2550'), ue = N.urlGuardar(accion, pares, '2550', true);
igual('U1', ug, 'se/v52184/timecontrol/act/act_action.php?action=2&classSrc=action&classname=task&cdprod=174&cdprofile=1&isWidgetPendency=&windowTitle=Acci%C3%B3n&cdtasktype=65&fgtypeaction=2&type=2&actmode=execution&cdgenactivity=2550');
igual('U2', ue.endsWith('&type=3&actmode=execution&sendnextstep=1&cdgenactivity=2550'), true);
e = null; try { N.urlGuardar('https://otro/act.php?', pares, 1); } catch (x) { e = x.message; } igual('U3', !!e, true);
igual('U4', N.urlEjecucion(2550), 'se/timecontrol/act/act_data.php?classSrc=action&cdgenactivity=2550&actmode=execution&action=2&readonly=&view=&classname=/TimeControl/Act/Action/ActionData');
// Adjunto
const props = N.adjuntoDeHtml(html);
igual('A1', props.map(([k]) => k), ['reactCmp', 'class', 'view', 'cdassoc', 'action', 'cdprod']);
const us = N.urlSubir(props);
igual('A2', us, 'se/generic/gn_attachment/2.0/attachment_action.php?windowTitle=Anexo&reactCmp=reactorCmps%2Fgeneric%2FgenAttachmentGrid&class=rImY2Dj8ETXwwlC%252FTlLKEY8Pif0b70VD&view=BEq6%252BtqRtvWWpiK1x043Vw%253D%253D&cdassoc=TGl%252BjM30I0x2YhXu3%252B%252BJFA%253D%253D&cdprod=shJ1%252BJuqNLsmjfbW1jDQrA%253D%253D&action=1&deleteTempFiles=1');
igual('A3', JSON.parse(N.cuerpoAdjuntos(props))[1], { field: 'class', filter: [{ operator: 'lk', value: 'rImY2Dj8ETXwwlC%2FTlLKEY8Pif0b70VD' }] });
igual('A4', N.adjuntosDe({ success: true, total: 1, results: [{ ATTACHMENTCODE: '77', NMATTACHMENT: 'FASC.xlsx', NMUSER: 'Carlos' }] }), [{ codigo: '77', nombre: 'FASC.xlsx', fecha: '', por: 'Carlos' }]);
e = null; try { N.adjuntosDe(null); } catch (x) { e = x.message; } igual('A5', !!e, true);
igual('A6', N.resultadoSubida('{"success":true}'), { ok: true, mensaje: '' });
igual('A7', N.resultadoSubida('{"success":false,"message":"Extensión no permitida"}'), { ok: false, mensaje: 'Extensión no permitida' });
igual('A8', N.resultadoSubida('').ok, false);
const ub = N.urlBorrar(props);
igual('A9', ub.endsWith('&action=3') && !/action=PH52/.test(ub), true);
igual('A10', new URLSearchParams(N.cuerpoBorrar('77')).get('attachmentcode'), '77');
// -- cargador 1.8.0 --
const bytes = new Uint8Array([1, 2, 3]), arch = { campo: 'userfile', nombre: 'a.pdf', tipo: 'application/pdf', bytes };
const cf = 'application/x-www-form-urlencoded; charset=UTF-8';
igual('C1', P('GET', SE + N.urlEjecucion(2550), {}), true);
igual('C2', P('GET', SE + 'se/timecontrol/act/act_data.php?classSrc=action&cdgenactivity=2550&view=1&action=2&classname=/TimeControl/Act/Action/ActionData', {}), true);
igual('C3', P('GET', SE + 'se/timecontrol/act/act_data.php?classSrc=action&cdgenactivity=2550&actmode=execution&action=1&classname=/TimeControl/Act/Action/ActionData', {}), false);
igual('C4', P('POST', SE + ug, { 'Content-Type': cf }, { cuerpo: N.cuerpoForm(nuevos) }), true);
igual('C5', P('POST', SE + ue, { 'Content-Type': cf }, { cuerpo: N.cuerpoForm(nuevos) }), true);
igual('C6', P('POST', SE + ug.replace('type=2', 'type=3'), {}, { cuerpo: '' }), false);   // type=3 sin sendnextstep
igual('C7', P('POST', SE + ug + '&sendnextstep=1', {}, { cuerpo: '' }), false);            // type=2 con sendnextstep
igual('C8', P('POST', SE + ug, {}, { cuerpo: N.cuerpoForm(nuevos) + '&type=3' }), false);
igual('C9', P('POST', SE + ug.replace('action=2', 'action=1'), {}, { cuerpo: '' }), false);
igual('C10', P('POST', SE + us, {}, { archivo: arch, campos: {} }), true);
igual('C11', P('POST', SE + us, {}, {}), false);                                            // subida sin archivo
igual('C12', P('POST', SE + us.replace('action=1', 'action=2'), {}, { archivo: arch }), false);
igual('C13', P('POST', SE + us, {}, { archivo: { ...arch, campo: 'otro' } }), false);
igual('C14', P('POST', SE + us, {}, { archivo: { ...arch, bytes: new Uint8Array(0) } }), false);
igual('C15', P('POST', SE + ub, { 'Content-Type': cf }, { cuerpo: N.cuerpoBorrar('77') }), true);
igual('C16', P('POST', SE + ub, {}, { cuerpo: N.cuerpoBorrar('77') + '&attachmentcode=78' }), false);
igual('C17', P('POST', SE + ub, {}, { cuerpo: '' }), false);
igual('C18', P('POST', SE + ub, {}, { cuerpo: N.cuerpoBorrar('77'), archivo: arch }), false);
igual('C19', P('POST', SE + ub.replace('action=3', 'action=2'), {}, { cuerpo: N.cuerpoBorrar('77') }), false);
// cargador 1.14.0: attachmentcode real de SoftExpert (base64 url-codificado), visto el 18/12/2026 en 26-504-CC Acción 1
const REAL1 = '8Clbn7EvcdohAfqOGGoEZQ%253D%253D', REAL2 = '6wnENIwhW5pUU%252BmHxcMoDg%253D%253D';
igual('C19a', P('POST', SE + ub, { 'Content-Type': cf }, { cuerpo: N.cuerpoBorrar(REAL1) }), true);
igual('C19b', P('POST', SE + ub, { 'Content-Type': cf }, { cuerpo: N.cuerpoBorrar(REAL2) }), true);
igual('C19c', N.cuerpoBorrar(REAL2).split('&attachmentcode=')[1], '6wnENIwhW5pUU%25252BmHxcMoDg%25253D%25253D');   // igual que el «Eliminar» de SoftExpert
igual('C19d', P('POST', SE + ub, {}, { cuerpo: N.cuerpoBorrar('77&action=2') }), false);
igual('C19e', P('POST', SE + ub, {}, { cuerpo: N.cuerpoBorrar('a b') }), false);
igual('C19f', P('POST', SE + ub, {}, { cuerpo: N.cuerpoBorrar('x'.repeat(121)) }), false);
igual('C20', P('POST', SE + N.URL_ADJUNTOS, { 'Content-Type': 'application/json' }, { cuerpo: N.cuerpoAdjuntos(props) }), true);
igual('C21', P('GET', SE + ug, {}), false);
igual('C22', P('POST', SE + 'se/ws/dc_ws.php', { SOAPAction: 'urn:document#deleteDocument' }, {}), false);
igual('C23', P('POST', SE + 'se/ws/tmc_ws.php', {}, { archivo: arch }), false);
igual('C24', P('POST', SE + 'se/ws/dc_ws.php', { SOAPAction: 'urn:document#searchDocument' }, { archivo: arch }), false);
// cargador 1.12.0: leer el archivo de un documento (abrir en PDF); nada más del SOAP de documentos
igual('C24e', P('GET', SE + 'se/v52184/document/dc_view_document/api_view_document.php?cddocument=7517&nrrev=00'), true);
igual('C24f', P('GET', SE + 'se/v52184/generic/gn_eletronicfile_view/1.1/view_eletronic_file.php?cdisosystem=21&resource=document&action=4&cddocument=7517&cdrevision=16577&view=1'), true);
igual('C24g', P('GET', SE + 'se/v52184/generic/gn_eletronicfile_view/1.1/view_eletronic_file.php?resource=document&action=4&cddocument=7517'), false);
igual('C24h', P('GET', SE + 'se/v52184/temp/tys99zfh7a.jnlp'), true);
igual('C24i', P('GET', SE + 'se/v52184/temp/0004507415446822027963504400.doc.gz'), true);
igual('C24j', P('POST', SE + 'se/v52184/temp/x.doc.gz'), false);
igual('C24k', P('GET', SE + 'se/v52184/temp/../ws/x.gz'), false);
igual('C24l', P('GET', SE + 'se/v52184/generic/gn_eletronicfile_view/1.1/gn_select_files_list.php?1=1&cddocument=3281&cdrevision=17273&action=1&cdprod=gn&permission=2&cdcomplexfilecont=23816&complex_ver=1.1&cdisosystem=21&resource=document&container_view='), true);
igual('C24m', P('GET', SE + 'se/v52184/generic/gn_eletronicfile_view/1.1/view_eletronic_file.php?cdisosystem=21&resource=document&action=4&cddocument=3281&cdrevision=17273&view=1&type_screen=2&cdfile=53781'), true);
igual('C24b', P('POST', SE + 'se/ws/dc_ws.php', { SOAPAction: 'urn:document#downloadEletronicFile' }), true);
igual('C24c', P('POST', SE + 'se/ws/dc_ws.php', { SOAPAction: 'urn:document#uploadEletronicFile' }), false);
igual('C24d', P('POST', SE + 'se/ws/dc_ws.php', { SOAPAction: 'urn:document#deleteDocument' }), false);
// -- v1.200.0 + cargador 1.9.0: licencia de acceso e inicio de sesión --
const STAFF = '2c9088ff532ce4fb01532cf2b5841241', VIEW = '2c9088ff532ce4fb01532cf373631246';
const lic = N.licenciasDe({ success: true, results: [{ checked: false, text: 'Staff', id: STAFF }, { checked: true, text: 'View', id: VIEW }] });
igual('L1', [lic.actual.texto, lic.staff.id, lic.lista.length], ['View', STAFF, 2]);
igual('L2', N.licenciasDe({ results: [{ checked: true, text: 'View', id: VIEW }, { text: 'Staff', id: 'x"}' }] }).staff, null);
igual('L3', N.licenciasDe(null).lista, []);
igual('L4', new URLSearchParams(N.cuerpoLicencia(STAFF)).get('json'), `[{"outherLicenseKey":"${STAFF}"}, {"logout":"undefined"}]`);
igual('L5', N.URL_LOGIN, 'softexpert/sso?domain=ADMedifarma&accessType=DESKTOP');
igual('C25', P('POST', SE + N.URL_LICENCIAS, {}, {}), true);
igual('C26', P('POST', SE + N.URL_LICENCIAS, {}, { cuerpo: 'x=1' }), false);
igual('C27', P('POST', SE + N.URL_CAMBIAR_LICENCIA, {}, { cuerpo: N.cuerpoLicencia(STAFF) }), true);
igual('C28', P('POST', SE + N.URL_CAMBIAR_LICENCIA, {}, { cuerpo: 'json=' + encodeURIComponent(`[{"outherLicenseKey":"${STAFF}"}, {"logout":"true"}]`) }), false);
igual('C29', P('POST', SE + N.URL_CAMBIAR_LICENCIA, {}, { cuerpo: N.cuerpoLicencia(STAFF) + '&otro=1' }), false);
igual('C30', P('GET', SE + N.URL_CAMBIAR_LICENCIA, {}, {}), false);
igual('C31', P('POST', SE + 'softexpert/json/ADUserLogic/changeLanguage', {}, { cuerpo: 'json=[]' }), false);
igual('C32', P('GET', SE + N.URL_LOGIN, {}, {}), false);   // el inicio de sesión va en una ventana del propio SoftExpert, nunca por el cargador
console.log(`${ok} pasan, ${mal} fallan`); if (mal) process.exit(1);
