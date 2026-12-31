"""Rendimiento del script sobre OpenUI5 real (sin portal): cuánto trabaja en reposo, al abrir una ventana de pasos grande, al desplazarla,
al pasar el ratón por las filas y al escribir. Sirve para comparar dos versiones del script con los mismos datos (no reemplaza la prueba en el portal).

Preparación (OpenUI5 1.120 de npm con el tema compilado; ver qa_agrupar_lista.py y qa_controles_cambio.py):
    mkdir -p ui5/res && cd ui5 && npm pack @openui5/sap.ui.core@1.120.0 @openui5/sap.m@1.120.0 @openui5/sap.ui.layout@1.120.0 @openui5/sap.ui.unified@1.120.0 @openui5/themelib_sap_fiori_3@1.120.0
    for f in *.tgz; do mkdir -p x && tar xzf $f -C x && cp -rn x/package/src/* res/ ; rm -rf x; done
    npm i less-openui5@0.11   y compilar sap/ui/core, sap/m, sap/ui/layout, sap/ui/unified (themes/sap_fiori_3_dark/library.source.less -> library.css)
Uso:
    RMD_UI5_RES=ui5/res python tampermonkey/pruebas/qa_rendimiento.py                 # script del repo
    RMD_UI5_RES=ui5/res RMD_SCRIPT=otra.user.js python tampermonkey/pruebas/qa_rendimiento.py
    RMD_UI5_RES=ui5/res QA_SIN_SCRIPT=1 python tampermonkey/pruebas/qa_rendimiento.py # el «portal» solo, para comparar
    QA_TRAZA="abrir pasos" ...                                                      # y la traza de ese tramo en <tmp>/qa_rendimiento/traza-*.json
Salida: JSON con métricas del navegador (ms de script, estilo y diseño) por tramo, pasadas del script y sus funciones más costosas.
"""
import os, sys, json, pathlib, tempfile
from playwright.sync_api import sync_playwright

RES = pathlib.Path(os.environ.get('RMD_UI5_RES', 'ui5/res'))
SCRIPT_P = pathlib.Path(os.environ['RMD_SCRIPT']) if os.environ.get('RMD_SCRIPT') else pathlib.Path(__file__).resolve().parents[1] / 'rmd-ui-mejoras.user.js'
SCRIPT = SCRIPT_P.read_text(encoding='utf-8')
SIN = os.environ.get('QA_SIN_SCRIPT') == '1'
CHROME = os.environ.get('RMD_CHROME') or None
FILAS_PASOS = int(os.environ.get('QA_FILAS', '150'))
PERFIL = os.environ.get('QA_PERFIL', '')                                # nombre de un tramo: perfil de CPU de ese tramo, funciones del script por tiempo propio
TRAZA = os.environ.get('QA_TRAZA', '')                                  # nombre de un tramo: guarda la traza de Chrome de ese tramo (estilos y diseño forzados con su pila)
OUT = pathlib.Path(tempfile.gettempdir()) / 'qa_rendimiento'; OUT.mkdir(exist_ok=True)

PAGE = r"""<!doctype html><html><head><meta charset="utf-8"><title>Configuración RMD</title>
<script id="sap-ui-bootstrap" src="/resources/sap-ui-core.js" data-sap-ui-theme="sap_fiori_3_dark" data-sap-ui-libs="sap.m" data-sap-ui-async="true" data-sap-ui-compatVersion="edge"></script>
<script>
sap.ui.getCore().attachInit(function () {
  sap.ui.require(['sap/m/Table','sap/m/Column','sap/m/Text','sap/m/Button','sap/m/ColumnListItem','sap/m/Label','sap/m/Page','sap/m/Dialog','sap/m/Bar','sap/m/Title','sap/m/Input','sap/m/ComboBox','sap/m/CheckBox',
    'sap/m/OverflowToolbar','sap/m/ToolbarSpacer','sap/m/MenuButton','sap/m/Menu','sap/m/MenuItem','sap/ui/core/Item','sap/ui/model/json/JSONModel','sap/m/VBox'],
  function (Table, Column, Text, Button, CLI, Label, Page, Dialog, Bar, Title, Input, ComboBox, CheckBox, OTB, Spacer, MenuButton, Menu, MenuItem, Item, JSONModel, VBox) {
    var ETAPAS = ['FABRICACION', 'ENVASE', 'ACONDICIONADO'], ESTADOS = ['Autorizado', 'Ingresado', 'Suspendido'];
    var lista = []; for (var i = 0; i < 50; i++) lista.push({ mdId: 'md' + i, codigo: String(2202609000 + i), version: 1 + (i % 7), descripcion: 'PRODUCTO DE PRUEBA ' + i + ' 500 mg TAB x 100 CAJA',
      nivelTxt: ETAPAS[i % 3], areaRmdTxt: 'SOLIDOS', estadoIdRmd: { contenido: ESTADOS[i % 3] }, estadoIdRmd_iMaestraId: [465, 467, 468][i % 3], sucursalId_iMaestraId: 67 + (i % 2),
      fechaRegistro: '2026-12-0' + (1 + i % 9), usuarioRegistro: 'USUARIO' + (i % 5), observacion: '20261201CJ F1 Nueva version', produccion: 'PENDIENTE' });
    var TIPOS = ['Sin tipo de dato', 'Fecha', 'Hora', 'Número', 'Rango', 'Texto', 'Realizado por y Visto bueno', 'Notificación', 'Fórmula'];
    var pasos = []; for (var k = 0; k < window.__FILAS; k++) pasos.push({ orden: k + 1, depende: k ? (100000 + k - 1) + ' (' + k + ')' : '', codigo: String(100000 + k),
      descripcion: 'VERIFICAR QUE EL EQUIPO SE ENCUENTRE LIMPIO Y CON SU ETIQUETA DE LIMPIEZA VIGENTE SEGUN EL PROCEDIMIENTO PDOC-207 VIGENTE PASO ' + (k + 1),
      tipo: TIPOS[k % TIPOS.length], dec: k % 4 === 3 ? '2' : '', vi: k % 9 === 4 ? '10' : '', vf: k % 9 === 4 ? '20' : '', margen: '', clave: k % 9 === 7 ? 'PROCESO' : '', puesto: '', cc: k % 5 === 0, edit: k % 3 === 0, rpor: k % 6 === 0, vb: k % 6 === 0, formato: '', pm: String(k % 4) });
    var estructura = ['PRECAUCIONES', 'NOTAS IMPORTANTES DURANTE EL PROCESO', 'EQUIPOS', 'INSUMOS', 'CONDICIONES AMBIENTALES', 'PROCEDIMIENTO', 'DOCUMENTACION', 'PREPARACION DE LAS MAQUINAS O EQUIPOS', 'PREPARACION DEL MATERIAL', 'FABRICACION', 'RENDIMIENTO'].map(function (d, i) { return { orden: i + 1, descripcion: d, n: d === 'FABRICACION' ? window.__FILAS : 5 + i }; });
    var modelos = { listMD: new JSONModel(lista), asociarDatos: new JSONModel({ mdId: 'md1', codigo: '2202609001', version: 2, estadoIdRmd_iMaestraId: 465, nivelTxt: 'FABRICACION', sucursalId_iMaestraId: 67, aEstructura: { results: [] } }),
      localModel: new JSONModel({}), pasos: new JSONModel(pasos), estructura: new JSONModel(estructura) };
    modelos.pasos.setSizeLimit(5000);                                    // JSONModel muestra 100 filas si no
    modelos.mainModelv2 = { read: function (ruta, o) { setTimeout(function () { if (o && o.success) o.success({ results: [] }); }, 20); }, getServiceUrl: function () { return '/odata/v2/'; } };
    var vista = { getModel: function (n) { return modelos[n]; }, byId: function (id) { return sap.ui.getCore().byId('cont--' + id); }, getController: function () { return ctrl; } };
    var ctrl = window.__ctrl = { getView: function () { return vista; }, onExportXLS: function () {}, onPressConfigurar: function () { abrirRaiz(); } };
    var accion = function (t) { return new MenuItem({ text: t, press: function () { if (t === 'Configurar el RMD') abrirRaiz(); } }); };
    var tabla = new Table('cont--idTblConfigurationRmd', { growing: true, growingThreshold: 50, mode: 'None',
      headerToolbar: new OTB({ content: [new Title({ text: 'RMD (50)' }), new Spacer(), new Button('cont--btnExportar', { icon: 'sap-icon://excel-attachment', tooltip: 'Exportar', press: [ctrl.onExportXLS, ctrl] })] }),
      columns: ['Código', 'Versión', 'Descripción', 'Etapa', 'Área', 'Estado', 'Planta', 'Fecha Registro', 'Usuario', 'A/F', 'Producción Estatus', 'Acciones'].map(function (t) { return new Column({ header: new Text({ text: t }) }); }),
      items: { path: 'listMD>/', template: new CLI({ cells: [new Text({ text: '{listMD>codigo}' }), new Text({ text: '{listMD>version}' }), new Text({ text: '{listMD>descripcion}' }), new Text({ text: '{listMD>nivelTxt}' }),
        new Text({ text: '{listMD>areaRmdTxt}' }), new Text({ text: '{listMD>estadoIdRmd/contenido}' }), new Text({ text: 'PLANTA ATE' }), new Text({ text: '{listMD>fechaRegistro}' }), new Text({ text: '{listMD>usuarioRegistro}' }),
        new Text({ text: 'A' }), new Button({ icon: 'sap-icon://activity-2', tooltip: 'Flujo de Aprobación' }),
        new MenuButton({ icon: 'sap-icon://overflow', menu: new Menu({ items: ['Configurar el RMD', 'Asociar fórmulas', 'Ver master', 'Ver OP', 'Trazabilidad RMD'].map(accion) }) })] }) } });
    tabla.setModel(modelos.listMD, 'listMD');
    new Page('cont--page', { title: 'Configuración Manufactura Digital', content: [new VBox('cont--filterbar', { items: [new Label({ text: 'Codigo RMD' }), new Input()] }), tabla] }).placeAt(document.body);
    var titulo = function (t) { return new Bar({ contentMiddle: [new Title({ text: t, level: 'H2' })] }); };
    function abrirRaiz() {
      var t = new Table({ mode: 'None', headerToolbar: new OTB({ content: [new Title({ text: 'Estructura de RMD' }), new Spacer(), new Button({ icon: 'sap-icon://print', tooltip: 'Imprimir' })] }),
        columns: ['Orden', 'Descripción', 'Pasos', 'Ver'].map(function (x) { return new Column({ header: new Text({ text: x }) }); }),
        items: { path: 'estructura>/', template: new CLI({ cells: [new Text({ text: '{estructura>orden}' }), new Text({ text: '{estructura>descripcion}' }), new Text({ text: '{estructura>n}' }),
          new Button({ text: 'Ver', press: function (e) { if (e.getSource().getBindingContext('estructura').getObject().descripcion === 'FABRICACION') abrirPasos(); } })] }) } });
      t.setModel(modelos.estructura, 'estructura');
      var d = window.__raiz = new Dialog({ customHeader: titulo('2202609001 - PRODUCTO DE PRUEBA 1 500 mg TAB x 100 CAJA'), contentWidth: '90%', content: [t], endButton: new Button({ text: 'Cerrar', press: function () { d.close(); } }) });
      d.open();
    }
    function abrirPasos() {
      var c = function (x) { return new Column({ header: new Text({ text: x }) }); };
      var cols = ['Orden', 'Depende', 'Código', 'Descripción', 'Tipo Dato', 'Decimal', 'Val. Inicial', 'Val. Final', 'Margen', 'Clave Modelo', 'Puesto Trabajo', 'Estado CC', 'Edit', 'R. Por', 'V.B.', 'Formato', 'Proc. Men.', 'Estado'].map(c);
      var combo = function (path, opciones) { return new ComboBox({ value: path, items: opciones.map(function (o) { return new Item({ key: o, text: o }); }) }); };
      var t = window.__pasos = new Table({ mode: 'MultiSelect', growing: false, headerToolbar: new OTB({ content: [new Title({ text: 'Pasos (' + window.__FILAS + ')' }), new Spacer(),
          new Button({ icon: 'sap-icon://print', tooltip: 'Imprimir' }), new Button({ icon: 'sap-icon://add', tooltip: 'Adicionar Pasos RMD' }), new Button({ icon: 'sap-icon://save', tooltip: 'Guardar' }), new Button({ icon: 'sap-icon://delete', tooltip: 'Eliminar' })] }),
        columns: cols,
        items: { path: 'pasos>/', template: new CLI({ cells: [new Input({ value: '{pasos>orden}' }), new Input({ value: '{pasos>depende}' }), new Text({ text: '{pasos>codigo}' }), new Text({ text: '{pasos>descripcion}' }),
          combo('{pasos>tipo}', TIPOS), new Input({ value: '{pasos>dec}' }), new Input({ value: '{pasos>vi}' }), new Input({ value: '{pasos>vf}' }), new Input({ value: '{pasos>margen}' }),
          combo('{pasos>clave}', ['SETPRE', 'PROCESO', 'SETPOST']), combo('{pasos>puesto}', ['PUESTO 1', 'PUESTO 2']), new CheckBox({ selected: '{pasos>cc}' }), new CheckBox({ selected: '{pasos>edit}' }),
          new CheckBox({ selected: '{pasos>rpor}' }), new CheckBox({ selected: '{pasos>vb}' }), new Input({ value: '{pasos>formato}' }), new Button({ text: '{pasos>pm}' }), new Text({ text: 'Activo' })] }) } });
      t.setModel(modelos.pasos, 'pasos');
      var d = window.__dlgPasos = new Dialog({ customHeader: titulo('2202609001 - PRODUCTO DE PRUEBA 1 500 mg TAB x 100 CAJA'), contentWidth: '95%', content: [t],
        endButton: new Button({ text: 'Cancelar', press: function () { d.close(); } }), afterClose: function () { d.destroy(); } });
      d.open();
    }
    window.__abrirRaiz = abrirRaiz; window.__abrirPasos = abrirPasos;
    window.__listo = true;
  });
});
</script></head><body class="sapUiBody"></body></html>"""


def ruta(route):
    u = route.request.url
    if '/resources/' in u:
        p = RES / u.split('/resources/', 1)[1].split('?')[0]
        return route.fulfill(path=str(p)) if p.exists() else route.fulfill(status=404, body='')
    if u.endswith('.user.js'):
        return route.fulfill(body=SCRIPT, content_type='application/javascript')
    if 'ui5appruntime' in u:
        return route.fulfill(body=PAGE, content_type='text/html')
    return route.fulfill(status=404, body='')


def resumen_perfil(pr):
    """Tiempo propio por función (ms) de los nodos del script, total por origen y lecturas que fuerzan estilo/diseño con la función del script que las pide."""
    nodos = {n['id']: n for n in pr['nodes']}
    padre = {}
    for n in pr['nodes']:
        for c in n.get('children', []): padre[c] = n['id']
    dt = {}
    muestras, deltas = pr.get('samples', []), pr.get('timeDeltas', [])
    for i, sid in enumerate(muestras):
        dt[sid] = dt.get(sid, 0) + (deltas[i] if i < len(deltas) else 0)
    def corto(cf):
        url = cf.get('url') or ''
        return 'script' if 'rmd-ui-mejoras' in url else ('ui5' if '/resources/' in url else (url.split('/')[-1][:20] or cf.get('functionName') or '?'))
    def nombre(cf): return '%s:%s' % (cf.get('functionName') or '(anónima)', cf.get('lineNumber', 0) + 1)
    NATIVAS = {'getClientRects', 'getPropertyValue', 'get offsetWidth', 'get offsetHeight', 'getBoundingClientRect', 'get clientWidth', 'get clientHeight', 'get scrollWidth', 'get scrollHeight', 'getComputedStyle', 'get offsetTop', 'get offsetLeft', 'get scrollTop'}
    propio, porUrl, forzado = {}, {}, {}
    for nid, us in dt.items():
        cf = nodos[nid]['callFrame']; o = corto(cf)
        porUrl[o] = porUrl.get(o, 0) + us
        if o == 'script': propio[nombre(cf)] = propio.get(nombre(cf), 0) + us
        if cf.get('functionName') in NATIVAS:
            x, quien = padre.get(nid), None
            while x is not None:
                c2 = nodos[x]['callFrame']
                if corto(c2) == 'script': quien = 'script ' + nombre(c2); break
                if corto(c2) == 'ui5' and quien is None: quien = 'ui5 ' + nombre(c2)
                x = padre.get(x)
                if quien and quien.startswith('ui5'):
                    # sigue subiendo por si UI5 fue llamado desde el script
                    pass
            k = '%s <- %s' % (cf.get('functionName'), quien or '?')
            forzado[k] = forzado.get(k, 0) + us
    r = lambda d, n: sorted(((k, round(v / 1000, 1)) for k, v in d.items()), key=lambda x: -x[1])[:n]
    return {'porOrigen': r(porUrl, 8), 'script': r(propio, 25), 'forzado': r(forzado, 20)}


METRICAS = ['ScriptDuration', 'RecalcStyleDuration', 'LayoutDuration', 'TaskDuration', 'RecalcStyleCount', 'LayoutCount']


def main():
    salida = {'script': 'ninguno' if SIN else SCRIPT_P.name, 'filas': FILAS_PASOS, 'tramos': []}
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=CHROME, args=['--disable-gpu'])
        pg = b.new_page(viewport={'width': 1600, 'height': 900})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.route('**/*', ruta)
        pg.add_init_script("window.__FILAS = %d; localStorage.setItem('rmdUiMejoras', JSON.stringify({ saludo: false }));" % FILAS_PASOS)
        cdp = pg.context.new_cdp_session(pg); cdp.send('Performance.enable')

        def met():
            m = {x['name']: x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
            return {k: m.get(k, 0) for k in METRICAS}

        def stats():
            return pg.evaluate("""() => { const s = window.__rmdStats, p = s && s.perf; if (!p) return null; const fn = {}; p.fn.forEach((x, k) => { fn[k] = [x.n, x.ms, x.max]; });
              return { pasadas: p.pasadas, parciales: p.parciales, propias: p.propias, total: s.ajusteTotalMs || 0, fn }; }""")

        def tramo(nombre, accion):
            traza = TRAZA and nombre.startswith(TRAZA)
            if traza: b.start_tracing(page=pg, path=str(OUT / ('traza-%s.json' % ('sin' if SIN else SCRIPT_P.stem))), screenshots=False,
                                      categories=['devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.stack', 'v8.execute'] + (['disabled-by-default-blink.debug'] if os.environ.get('QA_SELECTORES') else []))
            perfil = PERFIL and nombre.startswith(PERFIL)
            if perfil: cdp.send('Profiler.enable'); cdp.send('Profiler.setSamplingInterval', {'interval': 100}); cdp.send('Profiler.start')
            m0, s0 = met(), stats()
            extra = accion() or {}
            m1, s1 = met(), stats()
            if traza: b.stop_tracing()
            if perfil: extra['perfil'] = resumen_perfil(cdp.send('Profiler.stop')['profile'])
            r = {'tramo': nombre, **{k: round((m1[k] - m0[k]) * (1000 if k.endswith('Duration') else 1), 1) for k in METRICAS}, **extra}
            if s1:
                r['pasadas'] = s1['pasadas'] - ((s0 or {}).get('pasadas') or 0)
                fns = []
                for k, (n, ms, mx) in s1['fn'].items():
                    n0, ms0 = ((s0 or {}).get('fn') or {}).get(k, [0, 0, 0])[:2]
                    if ms - ms0 > 0.3: fns.append((k, n - n0, round(ms - ms0, 1)))
                r['top'] = sorted(fns, key=lambda x: -x[2])[:12]
            salida['tramos'].append(r); print(json.dumps(r, ensure_ascii=False), flush=True)

        pg.goto('https://x.hana.ondemand.com/cp.portal/ui5appruntime.html')
        pg.wait_for_function('window.__listo', timeout=90000); pg.wait_for_timeout(1500)
        if not SIN:
            def cargar():
                t = pg.evaluate("""(src) => { const t0 = performance.now(); const s = document.createElement('script'); s.textContent = src + '\\n//# sourceURL=rmd-ui-mejoras.user.js'; document.head.appendChild(s); return performance.now() - t0; }""", SCRIPT)
                pg.wait_for_timeout(3000)
                return {'msEval': round(t), 'inicioScript': pg.evaluate("window.__rmdStats && window.__rmdStats.perf.listo != null ? Math.round(window.__rmdStats.perf.listo - window.__rmdStats.perf.inicio) : null")}
            tramo('carga del script', cargar)
        tramo('reposo lista 10 s', lambda: pg.wait_for_timeout(10000))

        def abrir_raiz():
            pg.evaluate('window.__abrirRaiz()'); pg.wait_for_timeout(1500)
        tramo('abrir ventana raíz', abrir_raiz)

        def abrir_pasos():
            t0 = pg.evaluate('performance.now()')
            pg.evaluate('window.__abrirPasos()')
            pg.wait_for_function("document.querySelectorAll('.sapMDialog tbody tr').length > %d" % (FILAS_PASOS - 5), timeout=30000)
            t1 = pg.evaluate('performance.now()')
            pg.wait_for_timeout(3000)
            return {'msHastaFilas': round(t1 - t0)}
        tramo('abrir pasos (%d filas)' % FILAS_PASOS, abrir_pasos)
        tramo('reposo con ventana 10 s', lambda: pg.wait_for_timeout(10000))

        def desplazar():
            return {'cuadros': pg.evaluate("""() => new Promise((ok) => { const sc = [...document.querySelectorAll('.sapMDialog section')].pop(); const ts = []; const t0 = performance.now();
              const paso = (t) => { ts.push(t); sc.scrollTop += 40; if (t - t0 < 4000) requestAnimationFrame(paso); else { const d = ts.slice(1).map((x, i) => x - ts[i]).sort((a, b) => a - b);
                ok({ n: d.length, mediana: Math.round(d[Math.floor(d.length / 2)]), p95: Math.round(d[Math.floor(d.length * 0.95)]), max: Math.round(d[d.length - 1]) }); } }; requestAnimationFrame(paso); })""")}
        tramo('desplazar 4 s', desplazar)

        def ratón():
            pg.evaluate("[...document.querySelectorAll('.sapMDialog section')].pop().scrollTop = 0"); pg.wait_for_timeout(300)
            filas = pg.locator('.sapMDialog tbody tr.sapMLIB')
            for i in range(0, 30):
                bb = filas.nth(i).bounding_box()
                if bb: pg.mouse.move(bb['x'] + 300, bb['y'] + bb['height'] / 2)
                pg.wait_for_timeout(30)
            pg.wait_for_timeout(500)
        tramo('ratón por 30 filas', ratón)

        def escribir():                                                     # casilla «Decimal» de la 3.ª fila de la ventana de pasos (la última abierta)
            dlg = pg.locator('.sapMDialog').last
            i = dlg.evaluate("(d) => [...d.querySelectorAll('thead th')].findIndex((th) => th.textContent.trim() === 'Decimal')")
            inp = dlg.locator('tbody tr.sapMLIB').nth(2).locator(':scope > td').nth(i).locator('input')
            inp.click(); pg.keyboard.type('12345', delay=80); pg.keyboard.press('Tab'); pg.wait_for_timeout(1000)
        tramo('escribir 5 teclas', escribir)

        def cerrar():
            pg.evaluate('window.__dlgPasos.close()'); pg.wait_for_timeout(800); pg.evaluate('window.__raiz.close()'); pg.wait_for_timeout(1500)
        tramo('cerrar ventanas', cerrar)
        pg.screenshot(path=str(OUT / 'final.png'))
        salida['errores'] = errs + (pg.evaluate('(window.__rmdStats && window.__rmdStats.errores) || []') or [])
        salida['dom'] = pg.evaluate("document.getElementsByTagName('*').length")
        b.close()
    (OUT / ('resultado-%s.json' % ('sin' if SIN else SCRIPT_P.stem))).write_text(json.dumps(salida, ensure_ascii=False, indent=1), encoding='utf-8')
    print('errores:', salida['errores'])


if __name__ == '__main__':
    main()
