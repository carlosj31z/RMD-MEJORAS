// Prueba en el portal de la carga en SoftExpert (v1.198.0; v1.220.0: attachmentcode con la forma real, base64 url-codificado; v1.200.0: inicio de sesión y licencia con __rmdSinSesion = true / __rmdLicencia = 'View' antes de pegar) SIN escribir: cortafuegos del portal + SoftExpert emulado (las escrituras se registran
// en __rmdPrueba.escrituras y nunca salen) + permitidoSe del cargador 1.8.0 real. Pegar en la consola de la página del portal (marco ui5appruntime).
(async () => {
const fr = [...document.querySelectorAll('iframe')].find((f) => /ui5appruntime/.test(f.src)); const w = fr ? fr.contentWindow : window;
if (w.__rmdPrueba) return 'ya';
w.__rmdPrueba = { escrituras: [], bloqueadas: [], se: [] };
// cortafuegos del portal: nada que no sea GET (salvo $batch solo con GET)
const F = w.fetch; w.fetch = function (u, o) { const m = ((o && o.method) || 'GET').toUpperCase(); if (m !== 'GET' && !(/\$batch/.test(String(u)) && !/(POST|PUT|MERGE|PATCH|DELETE) /.test(String(o && o.body || '')))) { w.__rmdPrueba.bloqueadas.push(m + ' ' + u); return Promise.reject(new Error('cortafuegos')); } return F.apply(this, arguments); };
const X = w.XMLHttpRequest.prototype, xo = X.open, xs = X.send; X.open = function (m, u) { this.__m = String(m).toUpperCase(); this.__u = u; return xo.apply(this, arguments); };
X.send = function (b) { const body = typeof b === 'string' ? b : ''; if (this.__m !== 'GET' && !(/\$batch/.test(this.__u) && !/(POST|PUT|MERGE|PATCH|DELETE) /.test(body))) { w.__rmdPrueba.bloqueadas.push(this.__m + ' ' + this.__u); throw new Error('cortafuegos'); } return xs.apply(this, arguments); };
w.document.documentElement.setAttribute('data-rmd-cargador', '1.9.0');
// puente emulado de SoftExpert
const est = { datos: {}, adjuntos: [], enviada: false, sesion: !window.__rmdSinSesion, licencia: window.__rmdLicencia || 'Staff' };
// v1.200.0: «Iniciar sesión» abre la ventana real de SoftExpert; el emulador da la sesión por iniciada a los 4 s
const abrir = w.open; w.open = function (u) { if (/softexpert\/sso/.test(String(u))) { w.__rmdPrueba.login = String(u); setTimeout(() => { est.sesion = true; }, 4000); } return abrir.apply(this, arguments); };
const LIC = { Staff: '2c9088ff532ce4fb01532cf2b5841241', View: '2c9088ff532ce4fb01532cf373631246' };
const form = () => `<form id="form" action="https://medifarmaperu.softexpert.app/se/v52184/timecontrol/act/act_action.php?action=2&amp;classSrc=action&amp;classname=task&amp;cdprod=174&amp;cdprofile=1&amp;isWidgetPendency=" method="post">
<input name="dtstartact" value="${est.datos.dtstartact || ''}"><input name="tmstartact" value="${est.datos.tmstartact || ''}"><input name="dtfinishact" value="${est.datos.dtfinishact || ''}"><input name="tmfinishact" value="${est.datos.tmfinishact || ''}"><input name="vlpercentagem" value="${est.datos.vlpercentagem || ''}"><textarea name="dsactivity">${est.datos.dsactivity || ''}</textarea><input name="cdtasktype" value="65"><input name="fgtypeaction" value="2"></form>
<iframe src="reactor.php?reactCmp=reactorCmps/generic/genAttachmentGrid&amp;class=AAA%252FBBB&amp;cdassoc=CCC%253D&amp;action=DDD%253D%253D"></iframe>`;
const tarea = (id, idap, acc, tit, fin) => ({ cdgenactivity: id, idactionplan: idap, idactivity: acc, nmactivity: tit, dtstartplan: '17/08/2026', dtfinishplan: fin, nmdeadline: 'En plazo' });
w.addEventListener('message', (e) => {
  const d = e.data; if (!d || d.tipo !== 'rmd-sp-pedido' || !/softexpert/.test(d.url)) return;
  const r = (estado, texto) => w.postMessage({ tipo: 'rmd-sp-respuesta', id: d.id, estado, texto }, w.location.origin);
  const u = d.url; w.__rmdPrueba.se.push(d.metodo + ' ' + u.replace('https://medifarmaperu.softexpert.app/', '').slice(0, 90) + (d.archivo ? ' [archivo ' + d.archivo.nombre + ' ' + d.archivo.bytes.byteLength + ' B]' : ''));
  setTimeout(() => {
    if (w.__P && !w.__P(d.metodo, d.url, d.cabeceras, d)) { w.__rmdPrueba.rechazadasCargador = (w.__rmdPrueba.rechazadasCargador || []).concat(d.metodo + ' ' + u); return r(400, 'pedido no permitido por el cargador'); }
    if (!est.sesion) return r(403, '');
    if (/getMenuChangeKeyLogin/.test(u)) return r(200, JSON.stringify({ success: true, results: Object.entries(LIC).map(([text, id]) => ({ checked: est.licencia === text, text, id })) }));
    if (/COLicenseKeyLogic\/changeLicense/.test(u)) { const j = new URLSearchParams(d.cuerpo).get('json') || ''; const nueva = Object.keys(LIC).find((k) => j.includes(LIC[k])); w.__rmdPrueba.licencia = (w.__rmdPrueba.licencia || []).concat(est.licencia + ' -> ' + nueva); est.licencia = nueva; return r(200, '{"size":0,"success":true,"type":"RESPONSE","results":[]}'); }
    if (/ext_grid_json/.test(u) && est.licencia !== 'Staff') return r(200, JSON.stringify({ results: [] }));
    if (/defaultframe_list/.test(u)) return r(200, "extraParams: { gridobject: 'g', sqlExtGrid: 's', cdFields: 'c', fields: 'f' } }");
    if (/ext_grid_json/.test(u)) return r(200, JSON.stringify({ results: est.enviada ? [tarea('2550', '26-279-CC', '000005', 'Asociar los RMD en la etapa de fabricación', '29/01/2027')] : [tarea('2550', '26-279-CC', '000005', 'Asociar los RMD en la etapa de fabricación', '29/01/2027'), tarea('3044', '26-327-CC', '000006', 'Elaboración de los registros de manufactura digital', '15/01/2027')] }));
    if (/act_data\.php/.test(u)) return r(200, form());
    if (/genAttachmentGrid\.php/.test(u)) return r(200, JSON.stringify({ success: true, total: est.adjuntos.length, results: est.adjuntos }));
    // escrituras: se registran, nunca llegan a SoftExpert
    w.__rmdPrueba.escrituras.push({ metodo: d.metodo, url: u, cuerpo: (d.cuerpo || '').slice(0, 300), archivo: d.archivo && d.archivo.nombre });
    if (/act_action\.php/.test(u)) { const p = new URLSearchParams(d.cuerpo); ['dtstartact', 'tmstartact', 'dtfinishact', 'tmfinishact', 'vlpercentagem', 'dsactivity'].forEach((k) => { est.datos[k] = p.get(k); }); if (/type=3/.test(u)) est.enviada = true; return r(200, '<html><script>parent.x()</script></html>'); }
    if (/attachment_action\.php/.test(u) && d.archivo) { est.adjuntos.push({ ATTACHMENTCODE: 'q' + (100 + est.adjuntos.length) + 'Clbn7Ev%252BohAfqOGGoEZQ%253D%253D', NMATTACHMENT: d.archivo.nombre, NMUSER: 'CARLOS' }); return r(200, '{"success":true}'); }
    if (/attachment_action\.php/.test(u)) { const c = new URLSearchParams(d.cuerpo).get('attachmentcode'); est.adjuntos = est.adjuntos.filter((a) => a.ATTACHMENTCODE !== c); return r(200, '{"success":true}'); }
    r(400, 'pedido no permitido por el cargador');
  }, 150);
});
const c = await (await F('https://raw.githubusercontent.com/carlosj31z/RMD-MEJORAS/' + (window.__rmdRef || 'claude/softexpert-carga-1198') + '/tampermonkey/rmd-ui-mejoras-cargador.user.js')).text();
w.__P = new Function(c.slice(c.indexOf("  const SE = 'https://"), c.indexOf('  function permitido(metodo, url, cab, d) {')) + '\nreturn permitidoSe;')();
const t = await (await F('https://raw.githubusercontent.com/carlosj31z/RMD-MEJORAS/' + (window.__rmdRef || 'claude/softexpert-carga-1198') + '/tampermonkey/rmd-ui-mejoras.user.js')).text();
w.__rmdDesdeCargador = true; w.eval(t);   // un <script> en línea no corre en el portal (CSP); sin esperar 10 s al cargador
return 'inyectado ' + t.length;
})()
