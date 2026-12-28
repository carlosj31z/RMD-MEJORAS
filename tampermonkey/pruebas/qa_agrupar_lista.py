"""Lista principal agrupada por versiones (1.247.0, 1.249.0) sobre OpenUI5 real con una maqueta de la lista del portal (sin portal ni sesión).

Preparación (OpenUI5 1.120 de npm, sin compilar el tema):
    mkdir -p ui5/res && cd ui5 && npm pack @openui5/sap.ui.core@1.120.0 @openui5/sap.m@1.120.0 @openui5/sap.ui.layout@1.120.0 @openui5/sap.ui.unified@1.120.0
    for f in *.tgz; do mkdir -p x && tar xzf $f -C x && cp -rn x/package/src/* res/ ; rm -rf x; done
Luego:
    RMD_UI5_RES=ui5/res python tampermonkey/pruebas/qa_agrupar_lista.py

La maqueta: botón «Exportar» (su controlador = el de la lista), barra con «Codigo RMD», tabla idTblConfigurationRmd ligada a listMD y un
mainModelv2 simulado que responde /MD/$count y /MD por páginas. El onGetMd «del portal» trae solo la primera página (como la lista sin agrupar).
"""
import os, pathlib, json, tempfile
from playwright.sync_api import sync_playwright
RES = pathlib.Path(os.environ.get('RMD_UI5_RES', 'ui5/res'))
SCRIPT = (pathlib.Path(__file__).resolve().parents[1] / 'rmd-ui-mejoras.user.js').read_text(encoding='utf-8')
OUT = pathlib.Path(tempfile.gettempdir()) / 'qa_agrupar_lista'; OUT.mkdir(exist_ok=True)
CHROME = os.environ.get('RMD_CHROME') or None

def md(i, codigo, version, estado, desc, etapa, ant=None, planta=1):
    return dict(mdId=f'md{i}', codigo=codigo, version=version, estadoIdRmd={'contenido': estado}, estadoIdRmd_iMaestraId={'Autorizado': 465, 'Ingresado': 467, 'Suspendido': 468, 'Cancelado': 466}[estado],
                descripcion=desc, nivelTxt=etapa, areaRmdTxt='LIQUIDOS', sucursalId_iMaestraId=planta, fechaRegistro=f'2026-{(i % 12) + 1:02d}-01T00:00:00Z', mdIdVersionAnt=ant, observacion='')
H = 'HIERBA LUISA FILTRANTE x 25'
MDS = [
    md(1, '2202500001', '1', 'Suspendido', H, 'FABRICACION'), md(2, '2202500100', '2', 'Suspendido', H, 'FABRICACION', 'md1'), md(3, '2202609001', '3', 'Autorizado', H, 'FABRICACION', 'md2'),
    md(4, '2202500002', '1', 'Suspendido', H, 'ENVASE'), md(5, '2202609002', '2', 'Ingresado', H, 'ENVASE', 'md4'),
    md(6, '2202500003', '1', 'Autorizado', H, 'ACONDICIONADO'),
    md(7, '2202400010', '1', 'Suspendido', 'MANZANILLA x 20', 'FABRICACION'), md(8, '2202600010', '2', 'Ingresado', 'MANZANILLA FILTRANTE x 20', 'FABRICACION', 'md7'),
]
# 1.249.0: versión nueva del ACO con otra descripción y el mismo código; la búsqueda no la trae (solo llega al completar por código)
FUERA = md(9, '2202500003', '2', 'Ingresado', 'HB LUISA FILT x25 SOBRES', 'ACONDICIONADO'); FUERA['fuera'] = True; MDS.append(FUERA)
PAGE = r"""<!doctype html><html><head><meta charset="utf-8"><title>lista</title>
<script id="sap-ui-bootstrap" src="/resources/sap-ui-core.js" data-sap-ui-theme="sap_fiori_3" data-sap-ui-libs="sap.m" data-sap-ui-async="true" data-sap-ui-compatVersion="edge"></script>
<script>
sap.ui.getCore().attachInit(function () {
  sap.ui.require(['sap/m/Table','sap/m/Column','sap/m/Text','sap/m/Button','sap/m/ColumnListItem','sap/m/Label','sap/m/VBox','sap/m/Page','sap/ui/model/json/JSONModel'], function (Table, Column, Text, Button, CLI, Label, VBox, Page, JSONModel) {
    var DATOS = window.__MDS, lecturas = window.__lecturas = [];
    var mainModelv2 = { read: function (ruta, o) { lecturas.push({ ruta: ruta, n: (o.filters || []).length, p: o.urlParameters || {} });
      setTimeout(function () {
        if (/\$count$/.test(ruta)) return o.success(String(window.__total || DATOS.filter(function (x) { return !x.fuera; }).length));
        var skip = +((o.urlParameters || {}).$skip || 0), top = +((o.urlParameters || {}).$top || 1000);
        var o_ = (o.filters || []).find(function (f) { return f && f.aFilters && f.aFilters.length && /^(codigo|mdId)$/.test(f.aFilters[0].sPath); });
        var base = o_ ? DATOS.filter(function (x) { return o_.aFilters.some(function (f) { return String(x[f.sPath]) === String(f.oValue1); }); }) : DATOS.filter(function (x) { return !x.fuera; });
        if (o_) window.__completar = (window.__completar || 0) + 1;
        o.success({ results: base.slice(skip, skip + top).map(function (x) { return JSON.parse(JSON.stringify(x)); }) });
      }, (o.urlParameters || {}).$top === '1000' && window.__lento ? window.__lento : 5); } };
    var modelos = { listMD: new JSONModel([]), oDataFilter: new JSONModel({ code: '', description: 'HIERBA' }), mainModelv2: mainModelv2 };
    var tabla = new Table('cont--idTblConfigurationRmd', { growing: true, growingThreshold: 50, columns: ['Código', 'Versión', 'Descripción', 'Etapa', 'Estado'].map(function (t) { return new Column({ header: new Text({ text: t }) }); }),
      items: { path: 'listMD>/', template: new CLI({ cells: [new Text({ text: '{listMD>codigo}' }), new Text({ text: '{listMD>version}' }), new Text({ text: '{listMD>descripcion}' }), new Text({ text: '{listMD>nivelTxt}' }), new Text({ text: '{listMD>estadoIdRmd/contenido}' })] }) } });
    Object.keys(modelos).forEach(function (k) { if (k !== 'mainModelv2') tabla.setModel(modelos[k], k); });
    var vista = { getModel: function (n) { return modelos[n]; }, byId: function (id) { return id === 'idTblConfigurationRmd' ? tabla : null; } };
    var ctrl = window.__ctrl = { getView: function () { return vista; },
      onGetMd: function (filtros) { return new Promise(function (ok) { setTimeout(function () { ok({ results: DATOS.slice(0, 3) }); }, 5); }); },   // el portal: una página
      onSearch: async function () { var r = await this.onGetMd([{ f: 1 }], '', '', true); modelos.listMD.setData(r.results); },
      onExportXLS: function () {} };
    var exportar = new Button({ text: 'Exportar', tooltip: 'Exportar', press: [ctrl.onExportXLS, ctrl] });
    var barra = new VBox('cont--filterbar', { items: [new Label({ text: 'Codigo RMD' })] }); barra.addStyleClass('sapUiCompFilterBar');
    barra.getFilterGroupItems = function () { return []; };
    barra.attachEvent('search', function () { return ctrl.onSearch(); }, ctrl); barra.search = function () { return barra.mEventRegistry.search[0].fFunction.call(ctrl, { getSource: function () { return barra; } }); };
    new Page({ title: 'Configuración', content: [barra, exportar, tabla] }).placeAt(document.body);
    window.__listo = true;
  });
});
</script></head><body class="sapUiBody"></body></html>"""
res = []
def ok(n, c, d=''): res.append((n, bool(c))); print(('PASA  ' if c else 'FALLA ') + n + (' — ' + str(d) if d else ''), flush=True)
def ruta(route):
    u = route.request.url
    if '/resources/' in u:
        p = RES / u.split('/resources/', 1)[1].split('?')[0]
        return route.fulfill(path=str(p)) if p.exists() else route.fulfill(status=404, body='')
    return route.fulfill(body=PAGE, content_type='text/html')
FILAS = "[...sap.ui.getCore().byId('cont--idTblConfigurationRmd').getItems()].map((it) => { const o = it.getBindingContext('listMD').getObject(); return o.codigo + (it.hasStyleClass('rmd-fila-anterior') ? '*' : ''); })"
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=CHROME); pg = b.new_page(viewport={'width': 1500, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/*', ruta); pg.add_init_script('window.__MDS = ' + json.dumps(MDS) + "; localStorage.setItem('rmdUiMejoras', JSON.stringify({ buscarequipo: false, columnas: false, saludo: false, agruparversiones: true }));")
    pg.goto('https://x.hana.ondemand.com/cp.portal/ui5appruntime.html')
    pg.wait_for_function('window.__listo', timeout=60000); pg.wait_for_timeout(500)
    pg.add_script_tag(content=SCRIPT); pg.wait_for_timeout(2500)
    ok('onGetMd envuelto', pg.evaluate('!!window.__ctrl.__rmdOnGetMd'))
    pg.evaluate("sap.ui.getCore().byId('cont--filterbar').search()"); pg.wait_for_timeout(1500)
    filas = pg.evaluate(FILAS)
    ok('4 masters, última versión de cada uno; el producto junto (FAB, ENV, ACO)', filas == ['2202609001', '2202609002', '2202500003', '2202600010'], filas)
    ok('leyó $count y todo', any(l['ruta'].endswith('$count') for l in pg.evaluate('window.__lecturas')))
    ok('columna Anteriores visible', pg.evaluate("sap.ui.getCore().byId('cont--idTblConfigurationRmd').getColumns().some((c) => c.data('rmdVer') && c.getVisible())"))
    botones = pg.evaluate("[...document.querySelectorAll('.rmd-ver-ant')].map((x) => x.textContent)")
    ok('botones «N anteriores»', botones == ['2 anteriores', '1 anterior', '1 anterior', '1 anterior'], botones)
    ok('completa por código: el ACO renombrado es la cabeza', pg.evaluate("window.__rmdStats.agrupa.completadas") == 1 and pg.evaluate("window.__rmdStats.agruparVersiones.estado.grupos.cabezas.some((c) => c.mdId === 'md9')"))
    pg.screenshot(path=str(OUT / '1-plegada.png'))
    pg.locator('.rmd-ver-ant', has_text='2 anteriores').click(); pg.wait_for_timeout(600)
    filas = pg.evaluate(FILAS)
    ok('desplegada: v2 y v1 debajo de la FAB v3', filas == ['2202609001', '2202500100*', '2202500001*', '2202609002', '2202500003', '2202600010'], filas)
    ok('botón desplegado marcado', pg.evaluate("document.querySelectorAll('.rmd-ver-ant.abierto').length") == 1)
    ok('filas anteriores con su marca', pg.evaluate("document.querySelectorAll('.rmd-ver-de').length") == 2)
    pg.screenshot(path=str(OUT / '2-desplegada.png'))
    # refresco (latido): se conserva lo desplegado
    completas = "window.__lecturas.filter((l) => l.p.$top === '1000').length"
    antes = pg.evaluate(completas)
    pg.evaluate("sap.ui.getCore().byId('cont--filterbar').search()"); pg.wait_for_timeout(1200)
    ok('tras volver a buscar sigue desplegada', pg.evaluate(FILAS) == filas, pg.evaluate(FILAS))
    ok('refresco sin cambios: reusa la lectura (solo $count y la última actualización)', pg.evaluate(completas) == antes, (antes, pg.evaluate(completas)))
    pg.locator('.rmd-ver-ant.abierto').click(); pg.wait_for_timeout(500)
    ok('Ocultar vuelve a plegar', pg.evaluate(FILAS) == ['2202609001', '2202609002', '2202500003', '2202600010'])
    # búsqueda por código: sin agrupar (lo del portal)
    pg.evaluate("window.__ctrl.getView().getModel('oDataFilter').setProperty('/code', '2202500001')"); pg.evaluate("sap.ui.getCore().byId('cont--filterbar').search()"); pg.wait_for_timeout(1000)
    ok('con código: lo del portal, sin agrupar', pg.evaluate(FILAS) == ['2202500001', '2202500100', '2202609001'], pg.evaluate(FILAS))
    ok('columna oculta sin grupos', pg.evaluate("sap.ui.getCore().byId('cont--idTblConfigurationRmd').getColumns().some((c) => c.data('rmdVer') && !c.getVisible())"))
    # respuesta atrasada: una lectura agrupada lenta termina después de una búsqueda por código y no la pisa
    pg.evaluate("window.__ctrl.getView().getModel('oDataFilter').setProperty('/code', ''); window.__rmdStats.agruparVersiones.estado.cache = null; window.__lento = 1500")
    pg.evaluate("sap.ui.getCore().byId('cont--filterbar').search()"); pg.wait_for_timeout(200)
    pg.evaluate("window.__ctrl.getView().getModel('oDataFilter').setProperty('/code', '2202500001'); sap.ui.getCore().byId('cont--filterbar').search()"); pg.wait_for_timeout(2500)
    ok('respuesta atrasada no pisa la búsqueda nueva', pg.evaluate(FILAS) == ['2202500001', '2202500100', '2202609001'], pg.evaluate(FILAS))
    pg.evaluate("window.__lento = 0")
    # más del límite: lo del portal
    pg.evaluate("window.__ctrl.getView().getModel('oDataFilter').setProperty('/code', ''); window.__total = 9999"); pg.evaluate("sap.ui.getCore().byId('cont--filterbar').search()"); pg.wait_for_timeout(1000)
    ok('más de 3000: lo del portal', pg.evaluate(FILAS) == ['2202500001', '2202500100', '2202609001'], pg.evaluate(FILAS))
    ok('aviso del límite', 'se agrupan por versiones hasta' in pg.evaluate("document.body.innerText"))
    # opción apagada
    pg.evaluate("window.__total = 0; localStorage.setItem('rmdUiMejoras', JSON.stringify({ ...JSON.parse(localStorage.getItem('rmdUiMejoras')), agruparversiones: false }))")
    pg.evaluate("window.__total = undefined")
    ok('sin errores de página', not errs, errs)
    print(f"{sum(1 for _, c in res if c)} de {len(res)} pasan; capturas en {OUT}")
    b.close()
