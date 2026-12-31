"""Lista principal estable (1.251.0): «Más» y el refresco de 30 s sobre OpenUI5 real con el código de la lista del portal (onSearch, onGetDataInitial,
onGetMd, getItemsbyFilter copiados del controlador de mif.rmd.configuracion, solo formateados) y un mainModelv2 simulado.

Preparación igual que qa_agrupar_lista.py (OpenUI5 1.120 de npm en RMD_UI5_RES). Luego:
    RMD_UI5_RES=ui5/res python tampermonkey/pruebas/qa_lista_estable.py

Se mide en cada caso: filas mostradas, si la tabla quedó vacía en algún momento, cuántas filas <tr> se quitaron del DOM (redibujado) y la posición.
Con la opción apagada se reproduce el fallo del portal (tras «Más», el refresco vacía la lista y vuelve a 50 filas arriba).
"""
import os, pathlib, json, tempfile
from playwright.sync_api import sync_playwright
RES = pathlib.Path(os.environ.get('RMD_UI5_RES', 'ui5/res'))
SCRIPT = (pathlib.Path(__file__).resolve().parents[1] / 'rmd-ui-mejoras.user.js').read_text(encoding='utf-8')
OUT = pathlib.Path(tempfile.gettempdir()) / 'qa_lista_estable'; OUT.mkdir(exist_ok=True)
CHROME = os.environ.get('RMD_CHROME') or None

ESTADOS = [465, 467, 468]
def md(i):
    e = ESTADOS[i % 3]
    return dict(mdId=f'md{i:04d}', codigo=str(2202600000 + i), version='1', estadoIdRmd={'contenido': {465: 'Autorizado', 467: 'Ingresado', 468: 'Suspendido'}[e]}, estadoIdRmd_iMaestraId=e,
                estadoIdProceso={'iMaestraId': 456}, estadoIdProceso_iMaestraId=456, descripcion=f'PRODUCTO {"PAR" if i % 2 == 0 else "IMPAR"} {i:04d}', nivelTxt='FABRICACION',
                areaRmdTxt='LIQUIDOS', sucursalId_iMaestraId=1, sucursalId={'contenido': 'ATE'}, fechaRegistro=f'2026-01-01T00:00:00Z', fechaActualiza=f'2026-01-01T00:00:00Z',
                mdIdVersionAnt=None, observacion='', activo=True, aTrazabilidad={'results': []}, aReceta={'results': []}, codigoSolicitud=None, orden=i)
MDS = [md(i) for i in range(330)]

PAGE = r"""<!doctype html><html><head><meta charset="utf-8"><title>lista</title>
<style>/* el tema no se compila: lo mínimo de sap.m.Page para que el contenido tenga su propia barra */ #pagina{height:100%;position:relative} #pagina-cont{position:absolute;top:40px;bottom:0;left:0;right:0;overflow-y:auto}</style>
<script id="sap-ui-bootstrap" src="/resources/sap-ui-core.js" data-sap-ui-theme="sap_fiori_3" data-sap-ui-libs="sap.m" data-sap-ui-async="true" data-sap-ui-compatVersion="edge"></script>
<script>
sap.ui.getCore().attachInit(function () {
  sap.ui.require(['sap/m/Table','sap/m/Column','sap/m/Text','sap/m/Button','sap/m/ColumnListItem','sap/m/Label','sap/m/VBox','sap/m/Page','sap/ui/model/json/JSONModel','sap/ui/model/Filter','sap/ui/model/FilterOperator','sap/ui/core/BusyIndicator'],
  function (Table, Column, Text, Button, CLI, Label, VBox, Page, n, o, r, I) {
    var DATOS = window.__MDS, lecturas = window.__lecturas = [];
    function cumple(x, f) {
      if (f.aFilters) return f.bAnd ? f.aFilters.every(function (y) { return cumple(x, y); }) : f.aFilters.some(function (y) { return cumple(x, y); });
      var v = x[f.sPath], w = f.oValue1;
      if (f.sPath === 'tolower(descripcion)') { v = (x.descripcion || '').toLowerCase(); w = String(w).replace(/^'|'$/g, ''); }
      switch (f.sOperator) { case 'EQ': return String(v) === String(w); case 'NE': return String(v) !== String(w);
        case 'Contains': return String(v == null ? '' : v).toLowerCase().indexOf(String(w).toLowerCase()) >= 0; default: return true; }
    }
    function filtrar(fs) {
      // el portal manda los estados por defecto sueltos (OData los une con OR por ruta)
      var porRuta = {}; (fs || []).forEach(function (f) { var k = f.aFilters ? '__' + Math.random() : f.sPath; (porRuta[k] = porRuta[k] || []).push(f); });
      return DATOS.filter(function (x) { return Object.keys(porRuta).every(function (k) { return porRuta[k].some(function (f) { return cumple(x, f); }); }); });
    }
    var mainModelv2 = { read: function (ruta, op) { var p = op.urlParameters || {}; lecturas.push({ ruta: ruta, p: p, f: (op.filters || []).length });
      setTimeout(function () {
        var base = filtrar(op.filters).sort(function (a, b) { return b.orden - a.orden; });
        if (/\$count$/.test(ruta)) return op.success(String(base.length));
        var skip = +(p.$skiptoken || p.$skip || 0), top = +(p.$top || 1000);
        if (p.$orderby === 'fechaActualiza desc') base = base.slice().sort(function (a, b) { return a.fechaActualiza < b.fechaActualiza ? 1 : -1; });
        op.success({ results: base.slice(skip, skip + top).map(function (x) { return JSON.parse(JSON.stringify(x)); }) });
      }, window.__lento || 5); } };
    var u = { onGetDataGeneralFiltersExpand: function (e, t, nn, rr, s, a, c) { var up = { $expand: rr }; if (s) up.$top = s; if (a) up.$skiptoken = a; if (c) up.$orderby = c;
      return new Promise(function (ok, mal) { e.read('/' + t, { filters: nn, urlParameters: up, success: function (d) { ok({ results: d.results }); }, error: mal }); }); } };
    var k = 467, _ = 465, re = 468, H = 466, ge = 0, A;
    var modelos = { oDataFilter: new n({ code: '', description: '', stageProcess: '', productid: '', level: '', statusRMD: '', area: '', planta: '', formula: '' }) };
    var tabla;
    var vista = { getModel: function (x) { return modelos[x]; }, setModel: function (m, x) { modelos[x] = m; tabla.setModel(m, x); }, byId: function (id) { return id === 'idTblConfigurationRmd' ? tabla : null; } };
    // --- controlador: métodos del portal en el prototipo (como Controller.extend) ---
    var P = {
      getView: function () { return vista; },
      onExportXLS: function () {},
      onGetDataInitial: async function (e, t, a, o_, i) {
        try {
          if (i) { I.show(0); }
          let d;
          if (e) { d = e.getParameter("reason"); } else if (e === false) { d = "Filter"; } else { d = "Initial"; }
          let l, c;
          if (A.getView().getModel("listMD")) { c = A.getView().getModel("listMD"); l = A.getView().getModel("listMD").getData(); if (!l) { l = []; } } else { l = []; }
          if (d === "Growing" || l.length === 0 || d === "Filter") {
            let e = await A.onGetMd(t, a, o_, i);
            e.results.forEach(function (e) { if (e.codigoSolicitud) { if (e.aTrazabilidad.results.length > 0) { e.aTrazabilidad.results.sort(function (e, t) { return e.fechaRegistro - t.fechaRegistro; }); e.fechaRegistro = e.aTrazabilidad.results[0].fechaRegistro; e.usuarioRegistro = e.aTrazabilidad.results[0].usuarioRegistro; } } });
            if (d === "Initial" || d === "Filter") {
              var r_ = new n(e.results); r_.setSizeLimit(999999999);
              var s = r_.getData().filter((e) => e.codigo !== "" && e.codigo !== null); r_.setData(s);
              if (A.getView().getModel("listMD")) { A.getView().getModel("listMD").setData(s); } else { A.getView().setModel(r_, "listMD"); }
            } else if (d === "Growing") { c.setData(c.getData().concat(e.results)); }
            A.localModel.setProperty("/listMDTemp", s);
            A.localModel.setProperty("/listMDCompare", s);
          }
          if (i) { sap.ui.core.BusyIndicator.hide(); }
        } catch (e) { sap.ui.core.BusyIndicator.hide(); window.__erroresPortal.push(String(e)); }
      },
      onSearch: async function (e) {
        try {
          var t = e && e.sId == "search" ? true : false;
          var a = A.getView().byId("idTblConfigurationRmd");
          var i = A.getView().getModel("oDataFilter");
          let nn = A.localModel.getProperty("/listMDTemp");
          if (A.getView().getModel("listMD")) { A.getView().getModel("listMD").setData(nn); }
          var s = [];
          if (i.getData().code) s.push(new o("codigo", r.Contains, i.getData().code));
          if (i.getData().description) s.push(new o({ path: "descripcion", operator: r.Contains, value1: i.getData().description, caseSensitive: false }));
          if (!i.getData().statusRMD || i.getData().statusRMD === "") { s.push(new o("estadoIdRmd_iMaestraId", r.NE, H)); } else { s.push(new o("estadoIdRmd_iMaestraId", r.EQ, i.getData().statusRMD)); }
          let d = false; if (i.getData().formula) { d = true; }
          s.push(new o("activo", r.EQ, true));
          ge = 0;
          await A.onGetDataInitial(false, s, d, i.getData().formula, t);
          let l = a.getBinding("items");
          await A.getItemsbyFilter(l, i.getData());
        } catch (e) { sap.ui.core.BusyIndicator.hide(); window.__erroresPortal.push('onSearch: ' + e); }
      },
      getItemsbyFilter: async function (e, t) {
        let a = e.aIndices; let o_ = A.localModel.getProperty("/listMDTemp"); let i = []; let r_ = [];
        a.reduce((e, t) => i.push(o_[t]), i);
        if (t.formula.length > 0) { i = r_; }
        const s = "current['codigo']|current['version']";
        i = await this.onDeleteDuplicatesAllFields(i, s);
        this.getView().getModel("listMD").setData(i);
        this.getView().getModel("listMD").refresh();
      },
      onDeleteDuplicatesAllFields: async function (e) { let t = []; let a = []; e.forEach((e) => { if (!t.includes(e.codigo + e.version)) { t.push(e.codigo + e.version); a.push(e); } }); return a; },
      onGetMd: function (e, t, a, s) {
        return new Promise(async function (nn, d) {
          if (s) { sap.ui.core.BusyIndicator.show(0); }
          e ? e : (e = []);
          if (e.length === 0) { e.push(new o("estadoIdRmd_iMaestraId", "EQ", k)); e.push(new o("estadoIdRmd_iMaestraId", "EQ", _)); e.push(new o("estadoIdRmd_iMaestraId", "EQ", re)); }
          let l = ge; let g = 100; ge = ge + 100;
          let f = "estadoIdRmd,estadoIdProceso,sucursalId,motivoId,destinatariosMD/usuarioId,aStatusProceso/estadoIdProceso,aStatusProceso/mdId,aReceta/recetaId,aTrazabilidad/estadoTrazab";
          await u.onGetDataGeneralFiltersExpand(A.mainModelv2, "MD", e, f, g, l, "fechaRegistro desc")
            .then(async function (e) { await e.results.sort((e, t) => t.codigo - e.codigo || t.version - e.version); nn(e); })
            .catch(function (e) { d(e); });
        });
      },
    };
    window.__erroresPortal = [];
    A = window.__ctrl = Object.create(P); A.localModel = new n({}); A.mainModelv2 = mainModelv2;
    modelos.mainModelv2 = mainModelv2; modelos.localModel = A.localModel;
    tabla = new Table('cont--idTblConfigurationRmd', { growing: true, growingThreshold: 50, sticky: ['ColumnHeaders'], columns: ['Código', 'Versión', 'Estado', 'Descripción'].map(function (t) { return new Column({ header: new Text({ text: t }) }); }),
      items: { path: 'listMD>/', template: new CLI({ cells: [new Text({ text: '{listMD>codigo}' }), new Text({ text: '{listMD>version}' }), new Text({ text: '{listMD>estadoIdRmd/contenido}' }), new Text({ text: '{listMD>descripcion}' })] }) },
      updateStarted: [P.onGetDataInitial, A] });
    tabla.setModel(modelos.oDataFilter, 'oDataFilter');
    var exportar = new Button({ text: 'Exportar', tooltip: 'Exportar', press: [A.onExportXLS, A] });
    var barra = new VBox('cont--filterbar', { items: [new Label({ text: 'Codigo RMD' })] }); barra.addStyleClass('sapUiCompFilterBar');
    barra.getFilterGroupItems = function () { return []; };
    barra.attachEvent('search', function (ev) { return A.onSearch(ev); }, A);
    barra.search = function () { return barra.mEventRegistry.search[0].fFunction.call(A, { sId: 'search', getSource: function () { return barra; } }); };
    new Page('pagina', { title: 'Configuración', enableScrolling: true, content: [barra, exportar, tabla] }).placeAt('raiz');
    window.__latido = function () { return A.onSearch(); };   // IntervalTrigger: e.onSearch() sin evento
    window.__listo = true;
  });
});
</script></head><body class="sapUiBody" style="margin:0"><div id="raiz" style="height:100vh"></div></body></html>"""

res = []
def ok(n, c, d=''): res.append((n, bool(c))); print(('PASA  ' if c else 'FALLA ') + n + (' — ' + str(d) if d else ''), flush=True)
def ruta(route):
    u = route.request.url
    if '/resources/' in u:
        p = RES / u.split('/resources/', 1)[1].split('?')[0]
        return route.fulfill(path=str(p)) if p.exists() else route.fulfill(status=404, body='')
    return route.fulfill(body=PAGE, content_type='text/html')

TABLA = "sap.ui.getCore().byId('cont--idTblConfigurationRmd')"
VIGIA = """(() => { const tb = document.querySelector('#cont--idTblConfigurationRmd tbody'); window.__quitadas = 0; window.__minFilas = 1e9;
  if (window.__obs) window.__obs.disconnect();
  window.__obs = new MutationObserver((ms) => { ms.forEach((m) => m.removedNodes.forEach((x) => { if (x.tagName === 'TR' && !/NoData|Growing/.test(x.className)) window.__quitadas++; }));
    const n = tb.querySelectorAll('tr.sapMLIB:not(.sapMListTblNoDataRow)').length; window.__minFilas = Math.min(window.__minFilas, n); });
  window.__obs.observe(tb, { childList: true }); })()"""
SCROLLER = "document.querySelector('#pagina-cont')"
def estado(pg):
    return pg.evaluate("""(() => { const t = %s, it = t.getItems(), sc = %s; return { filas: it.length, quitadas: window.__quitadas, min: window.__minFilas, top: Math.round(sc.scrollTop),
      datos: (t.getModel('listMD').getData() || []).length, primero: it[0] && it[0].getCells()[0].getText(), err: window.__erroresPortal.slice() }; })()""" % (TABLA, SCROLLER))
def mas(pg):
    pg.locator('#cont--idTblConfigurationRmd-trigger').scroll_into_view_if_needed(); pg.click('#cont--idTblConfigurationRmd-trigger'); pg.wait_for_timeout(700)
def bajar(pg):
    pg.evaluate(SCROLLER + ".scrollTop = " + SCROLLER + ".scrollHeight"); pg.wait_for_timeout(200)

def escenario(pg, opciones, nombre):
    pg.goto('https://x.hana.ondemand.com/cp.portal/ui5appruntime.html')
    pg.evaluate("localStorage.setItem('rmdUiMejoras', JSON.stringify(%s))" % json.dumps(opciones)); pg.reload()
    pg.wait_for_function('window.__listo', timeout=60000); pg.wait_for_timeout(300)
    pg.add_script_tag(content=SCRIPT); pg.wait_for_timeout(2500)
    pg.evaluate("window.__ctrl.getView().getModel('oDataFilter').setProperty('/description', 'PRODUCTO')")
    pg.evaluate("sap.ui.getCore().byId('cont--filterbar').search()"); pg.wait_for_timeout(1500)
    return estado(pg)

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=CHROME); pg = b.new_page(viewport={'width': 1400, 'height': 800})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/*', ruta); pg.add_init_script('window.__MDS = ' + json.dumps(MDS) + ';')
    base = {'buscarequipo': False, 'columnas': False, 'saludo': False, 'carpetaobs': False, 'matrazreceta': False}

    # --- A. opción apagada: el fallo del portal ---
    e = escenario(pg, {**base, 'agruparversiones': False, 'listaestable': False}, 'portal')
    ok('A0 portal: 50 de 100 filas tras «Ir»', e['filas'] == 50 and e['datos'] == 100, e)
    mas(pg); e = estado(pg)
    ok('A1 portal: «Más» trae la página siguiente sin el filtro', e['filas'] == 100, e)
    bajar(pg); pg.evaluate(VIGIA); antes = estado(pg)
    pg.evaluate('window.__latido()'); pg.wait_for_timeout(1200); e = estado(pg)
    ok('A2 portal: el refresco rehace la lista y vuelve a 50 filas arriba (fallo reproducido)', e['quitadas'] >= 50 and e['filas'] == 50 and e['top'] < antes['top'], (antes, e))

    # --- B. sin agrupar, opción encendida ---
    e = escenario(pg, {**base, 'agruparversiones': False, 'listaestable': True}, 'estable')
    ok('B0 50 de 100 tras «Ir»', e['filas'] == 50 and e['datos'] == 100, e)
    mas(pg); e = estado(pg)
    ok('B1 «Más»: 100 filas visibles', e['filas'] == 100, e)
    mas(pg); mas(pg); e = estado(pg)
    datos = pg.evaluate("window.__ctrl.getView().getModel('listMD').getData()")
    ok('B2 «Más» sigue con los filtros de la búsqueda (todas «PRODUCTO», sin repetidas)', all('PRODUCTO' in x['descripcion'] for x in datos) and len({x['mdId'] for x in datos}) == len(datos), (e['filas'], len(datos)))
    bajar(pg); pg.evaluate(VIGIA); antes = estado(pg)
    pg.evaluate('window.__latido()'); pg.wait_for_timeout(1500); e = estado(pg)
    ok('B3 refresco: no se vacía ni redibuja (0 filas quitadas)', e['min'] > 0 and e['quitadas'] == 0, e)
    ok('B4 refresco: conserva filas cargadas y posición', e['filas'] == antes['filas'] and abs(e['top'] - antes['top']) <= 2, (antes, e))
    st = pg.evaluate('window.__rmdStats.listaEstable')
    ok('B5 refresco relee las páginas ya cargadas', st['paginasRelectura'] >= 2 and st['previosEvitados'] >= 1, st)
    # cambio de una fila en SAP: solo esa fila se redibuja
    pg.evaluate("(() => { const x = window.__MDS.find((m) => m.mdId === 'md0300'); x.estadoIdRmd = { contenido: 'Cancelado' }; x.fechaActualiza = '2026-12-30T00:00:00Z'; })()")
    pg.evaluate(VIGIA); pg.evaluate('window.__latido()'); pg.wait_for_timeout(1500); e = estado(pg)
    txt = pg.evaluate("%s.getItems().find((it) => it.getCells()[0].getText() === '2202600300').getCells()[2].getText()" % TABLA)
    ok('B6 cambio en SAP: se ve y solo se redibuja esa fila', txt == 'Cancelado' and e['quitadas'] <= 2 and e['min'] > 0, (txt, e))
    # relectura de un RMD (Agregar recetas / Guardar de Asociar fórmulas): la lista no queda con una fila
    pg.evaluate(VIGIA)
    pg.evaluate("(async () => { const F = sap.ui.require('sap/ui/model/Filter'); await window.__ctrl.onGetDataInitial(false, [new F('mdId', 'EQ', 'md0310')]); })()"); pg.wait_for_timeout(800); e = estado(pg)
    ok('B7 relectura de un RMD: la lista sigue completa, sin redibujar', e['filas'] == antes['filas'] and e['min'] > 0 and e['quitadas'] <= 2, e)
    pg.screenshot(path=str(OUT / 'B-sin-agrupar.png'))

    # --- C. agrupada por versiones, opción encendida ---
    e = escenario(pg, {**base, 'agruparversiones': True, 'listaestable': True}, 'agrupada')
    ok('C0 agrupada: 50 filas de 330 masters', e['filas'] == 50 and e['datos'] == 330, e)
    mas(pg); mas(pg); e = estado(pg)
    ok('C1 «Más» muestra 150 sin volver a leer', e['filas'] == 150 and e['datos'] == 330, e)
    bajar(pg); pg.evaluate(VIGIA); antes = estado(pg)
    pg.evaluate('window.__latido()'); pg.wait_for_timeout(1500); e = estado(pg)
    ok('C2 refresco agrupado: sin vaciar, sin redibujar, mismas filas y posición', e['min'] > 0 and e['quitadas'] == 0 and e['filas'] == 150 and abs(e['top'] - antes['top']) <= 2, (antes, e))
    pg.evaluate('window.__latido()'); pg.wait_for_timeout(1500); e2 = estado(pg)
    ok('C3 segundo refresco igual de estable', e2['quitadas'] == 0 and e2['filas'] == 150 and abs(e2['top'] - antes['top']) <= 2, e2)
    pg.screenshot(path=str(OUT / 'C-agrupada.png'))

    ok('sin errores de página ni del portal', not errs and not e2['err'], (errs, e2['err']))
    print(f"{sum(1 for _, c in res if c)} de {len(res)} pasan; capturas en {OUT}")
    b.close()
