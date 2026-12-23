"""Fichas logísticas (v1.233.0) sin portal: lector de PDF, datos del RMD, ventana de contraste y revisión de los acondicionados.

Las fichas son inventadas y se generan aquí como PDF; SAP y SharePoint están simulados. Deja capturas en QA_CAPTURAS (/tmp).

    python tampermonkey/pruebas/qa_fichas_logisticas.py
"""
import base64, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from util import SCRIPT
from playwright.sync_api import sync_playwright

src = SCRIPT.read_text(encoding="utf-8")
bloque = lambda n: src[src.index(f"  // =={n}-INICIO=="):src.index(f"  // =={n}-FIN==")]
c0 = src.index("const CSS = `") + len("const CSS = `"); CSS = src[c0:src.index("\n  `;", c0)]
CAP = os.environ.get("QA_CAPTURAS", "/tmp")


def ficha_html(num, desc, us, apil, emb, dist, obs, codigos, desc_partida=False):
    """Plantilla «Actualizado al»: dos columnas en la página 1 y los códigos en la 2."""
    y, p = [40], []
    def linea(*cs):
        p.extend(f'<span style="left:{x}px;top:{y[0]}px">{t}</span>' for x, t in cs if t); y[0] += 20
    linea((500, "Actualizado al 2026-05-06")); linea((230, f"FICHA LOGÍSTICA N° {num}"))
    if desc_partida: linea((280, desc)); linea((60, "DESCRIPCIÓN")); linea((280, "SEGUNDA LINEA"))
    else: linea((60, "DESCRIPCIÓN"), (280, desc))
    linea((60, "TIPO DE EMBALAJE"), (360, "GENÉRICO"))
    linea((140, "DIMENSIONES (U.stock)"), (420, "APILAMIENTO"))
    der = [("Bultos por cama", apil[0]), ("Camadas por pallet", apil[1]), ("Bultos por pallet", apil[2]), ("Master Stock. Por Paleta", apil[3])]
    for i, (a, b) in enumerate([("Código", us[0]), ("Versión", us[1]), ("Largo (cm)", us[2]), ("Ancho (cm)", us[3]), ("Alto (cm)", us[4]), ("Peso Total (Kg)", us[5]), ("Unidad Stock", "CJA"), ("Master U. Stock", us[6])]):
        linea((60, a), (230, b), *([(400, der[i][0]), (600, der[i][1])] if i < 4 else []))
    linea((160, "EMBALAJE"))
    for a, b in zip(["Código", "Versión", "Largo (cm)", "Ancho (cm)", "Alto (cm)", "Peso Total (Kg)"], emb): linea((60, a), (230, b))
    linea((120, "DISTRIBUCIÓN EN MASTER PACK"))
    for a, b in zip(["Largo", "Ancho", "Alto"], dist): linea((60, a), (230, b))
    linea((380, "DIMENSIONES PALETIZADO (CARGA ÚTIL)"))
    for a, b in [("Largo (cm)", "115.5"), ("Ancho (cm)", "97.5"), ("Alto (cm)", "99.0")]: linea((400, a), (600, b))
    linea((300, "OBSERVACIÓN"))
    for i, o in enumerate(obs): linea((60, f"{i + 1}.- {o}"))
    p2 = '<span style="left:60px;top:40px">La Ficha Logística N° %s aplica para los siguientes productos:</span><span style="left:100px;top:60px">CÓDIGO</span><span style="left:360px;top:60px">DESCRIPCIÓN</span>' % num
    p2 += "".join(f'<span style="left:90px;top:{80 + 20 * i}px">{c}</span><span style="left:180px;top:{80 + 20 * i}px">{desc}</span>' for i, c in enumerate(codigos))
    return ('<style>@page{size:A4;margin:0}body{margin:0;font:12px Arial}div{position:relative;height:1100px;page-break-after:always}span{position:absolute;white-space:nowrap}</style>'
            f'<div>{"".join(p)}</div><div style="page-break-after:auto">{p2}</div>')


SIM = r"""
window.__rmdStats = {}; window.bajados = [];
const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const norm = (t) => String(t == null ? '' : t).replace(/\s+/g, ' ').trim(), SIN_ACENTOS = (t) => norm(t).normalize('NFD').replace(/[\u0300-\u036f]/g, ''), spQ = (t) => t, on = () => true;
const setTxt = (e, t) => { if (e.textContent !== t) e.textContent = t; }, diaLocal = (d) => d, toast = (t) => { window.ultimoToast = t; };
const CONT_SITIO = 'https://x/sites/DOCUMENTACIONMEDIFARMA', SIN_CARGADOR_15 = 'cargador', SELECT_MD_EQ = '', TIPO_XLSX = 'x', ACCIONES_FILA = { configurar: 'Configurar el RMD' };
const alm = window.alm = {}, Almacen = { leer: async (k) => alm[k], guardar: async (k, v) => { alm[k] = v; } };
const plantaDe = (t) => (/ATE/.test(t) ? 'ATE' : 'LIMA'), modeloListaPrincipal = () => ({}), controladorPrincipal = () => ({ getView: () => ({ getModel: () => ({ getData: () => window.abierto }) }) });
const abierta = (d) => d.getClientRects().length > 0, dialogos = () => [...document.querySelectorAll('.sapMDialog:not(.sapMMessageDialog)')], cabecera = (d) => norm((d.querySelector('h2') || {}).textContent);
const mdParaEquipos = (m) => m, leerEntidadCompleta = async () => MDS, leerPorIds = async (m, ent, campo, ids, p, x, avisar) => { if (avisar) avisar(1, 1); return (BD[ent] || []).filter((r) => ids.includes(r[campo])); };
const mdIdAbierto = () => (window.abierto || {}).mdId || null, ARCHN = window.ARCHN = ARCH.length;
const copiarAlPortapapeles = async (t) => { window.copiado = t; return true; };
window.sap = { ui: { require: () => function () {}, model: {} } };
const Xlsx = { crearLibro: () => { const hojas = window.hojas = {}; return { hoja: (n) => { hojas[n] = []; return { poner: ({ c, r }, v) => { (hojas[n][r] = hojas[n][r] || [])[c] = v; } }; }, generar: async () => new Uint8Array(1) }; } };
const descargarArchivo = (n) => { window.descargado = n; };
const spPedir = async (m, u) => {
  if (m !== 'GET') throw new Error('escritura'); const ruta = u.split("@a='")[1].split("'")[0];
  if (/\/Files\?/.test(u)) return { estado: 200, texto: JSON.stringify({ value: ARCH.map((a) => ({ Name: a.n, ServerRelativeUrl: ruta + '/' + a.n, TimeLastModified: a.m, Length: a.b.length })) }) };
  const a = ARCH.find((x) => ruta.endsWith('/' + x.n)); window.bajados.push(a.n); return { estado: 200, bytes: Uint8Array.from(atob(a.b), (c) => c.charCodeAt(0)).buffer };
};
"""

BD = r"""
const BD = {}, MDS = []; const pon = (e, r) => (BD[e] = BD[e] || []).push(r);
function rmd(id, codigo, descr, estado, planta, matnr, caja, pasos) {
  MDS.push({ mdId: id, codigo, version: 2, descripcion: descr, nivelTxt: 'ACONDICIONADO', estadoIdRmd_iMaestraId: estado, estado: estado === 465 ? 'Autorizado' : 'Ingresado', planta });
  pon('MD_ESTRUCTURA', { mdEstructuraId: id + 'E', mdId_mdId: id, orden: 1, estructuraId: { numeracion: true } }); pon('MD_ES_ETIQUETA', { mdEsEtiquetaId: id + 'T', mdId_mdId: id, orden: 4 });
  if (matnr) pon('MD_RECETA', { mdId_mdId: id, recetaId: { Matnr: '00000000' + matnr } }); if (caja) pon('MD_ES_RE_INSUMO', { mdId_mdId: id, Component: caja, Maktx: 'CAJA DE EMBALAJE' });
  pasos.forEach(([t, ...h], i) => { pon('MD_ES_PASO', { mdEstructuraPasoId: id + i, mdId_mdId: id, orden: i + 1, mdEstructuraId_mdEstructuraId: id + 'E', mdEsEtiquetaId_mdEsEtiquetaId: id + 'T', pasoId: { descripcion: t } });
    h.forEach((x, j) => pon('MD_ES_PASO_INSUMO_PASO', { mdId_mdId: id, orden: j + 1, pasoId_mdEstructuraPasoId: id + i, pasoHijoId: { descripcion: x } })); });
}
const PASOS = (niv, caj) => [['REALIZAR LA LIMPIEZA DE LA MESA.'], ['EMBALAR EN CAJAS DE EMBALAJE CON LA DISTRIBUCION INDICADA:', '06 CAJAS DE LARGO', '03 CAJAS DE ANCHO', '02 NIVELES'], ['CADA CAJA DE EMBALAJE CONTIENE 36 CAJAS.'],
  ['COLOCAR LAS CAJAS DE EMBALAJE EN PARIHUELAS DISTRIBUIDAS EN:', caj + ' CAJAS POR PISO', niv + ' PISOS POR PARIHUELA'], ['VERIFICAR CON LA FICHA LOGISTICA EL EMBALAJE Y EL APILAMIENTO DEL PRODUCTO.']];
rmd('A', '2200000001', 'PRODUCTO UNO TAB CJA X 100', 465, 'PLANTA LIMA', '6000000001', '1100000001', PASOS('07', '08'));
rmd('B', '2200000002', 'PRODUCTO DOS CAP CJA X 60', 467, 'PLANTA ATE', '6000000002', '1100000009', PASOS('04', '10'));
rmd('C', '2200000003', 'PRODUCTO TRES SOL', 467, 'PLANTA ATE', '6000000009', null, [['LIMPIAR.']]);
"""

fallas = []
def ver(nombre, ok, detalle=""):
    print(("OK   " if ok else "FALLA"), nombre, "" if ok else detalle)
    if not ok: fallas.append(nombre)


with sync_playwright() as pw:
    nav = pw.chromium.launch(executable_path=os.environ.get("QA_CHROMIUM") or None); pg = nav.new_page(viewport={"width": 1400, "height": 860}); pg.set_default_timeout(6000)
    def pdf(*a, **k): pg.set_content(ficha_html(*a, **k)); return base64.b64encode(pg.pdf(prefer_css_page_size=True)).decode()
    OBS = ["Los embalajes deben apilarse de tal forma que coincidan las aristas.", "Cruzar desde quinta cama.", "Código SAP caja de embalaje (0991): 1100000001", "ECT caja de embalaje: Min. 600"]
    A = dict(us=("1100002353", "05", "8.5", "1.5", "3.5", "0.007", "36"), apil=("8", "9", "72", "2,592"), emb=("1100000001", "03", "40.5", "31.5", "20.0", "1.920"), dist=("6", "3", "2"))
    archivos = [
        {"n": "FICHA LOGÍSTICA N°100_PRODUCTO UNO_6000000001.pdf", "m": "2024-01-02T10:00:00Z", "b": pdf("100", "PRODUCTO UNO", **{**A, "apil": ("8", "7", "56", "2,016")}, obs=OBS, codigos=["6000000001"])},
        {"n": "FICHA LOGÍSTICA N°101-V2_PRODUCTO UNO_(Códigos Varios).pdf", "m": "2026-05-06T10:00:00Z", "b": pdf("101-V2", "PRODUCTO UNO", obs=OBS, codigos=["6000000001", "6000000005"], **A)},
        {"n": "FICHA LOGÍSTICA N°102_PRODUCTO DOS.pdf", "m": "2026-05-06T10:00:00Z", "b": pdf("102", "PRODUCTO DOS", ("", "", "4,3", "1,5", "3,5", "0,033", "36"), ("10", "4", "40", "7.680"), ("1100000001", "03", "40,5", "31,5", "20,0", "6,763"), ("6", "3", "2"), ["Los embalajes deben apilarse.", "Realizar trabado en tercera cama."], ["6000000002"], desc_partida=True)},
    ]
    pg.set_content(f"<!DOCTYPE html><html><head><style>body{{margin:0}}{CSS.replace('${','$ {')}</style></head><body></body></html>")
    import json
    u0 = src.index("  function ventana(titulo, opciones = {}) {"); util_v = src[u0:src.index("  const esc = (t) =>", u0)]
    pg.add_script_tag(content="(() => {" + f"const ARCH = {json.dumps(archivos)};" + SIM + BD + util_v + bloque("FICHALOG") + bloque("FICHAPORTAL") + "})();")
    f = pg.evaluate("async () => { const F = __rmdStats.fichas; const l = await F.listar(); await F.leerVarias(l); return l.map((a) => F.estado.leidas.get(a.clave)); }")
    a, b, c = f
    ver("F1 lee la ficha", b["bultosCama"] == 8 and b["camadas"] == 9 and b["unidPallet"] == 2592 and b["dist"] == {"largo": 6, "ancho": 3, "alto": 2} and b["cruzar"] == 5 and b["emb"]["codigo"] == "1100000001" and b["pal"]["l"] == 115.5, b)
    ver("F2 coma decimal y punto de miles", c["us"]["l"] == 4.3 and c["us"]["peso"] == 0.033 and c["emb"]["peso"] == 6.763 and c["unidPallet"] == 7680, c)
    ver("F3 celda de valor vacía no corre los rótulos", c["bultosCama"] == 10 and c["camadas"] == 4 and not c["us"].get("codigo"), c)
    ver("F4 descripción en varias líneas", c["descripcion"] == "PRODUCTO DOS SEGUNDA LINEA", c["descripcion"])
    ver("F8 «trabado» también es cruce", c["cruzar"] == 3, c["cruzar"])
    ver("F5 el código de la página 2 no es del paletizado", "codigo" not in b["pal"] and [x["codigo"] for x in b["codigos"]] == ["6000000001", "6000000005"], b)
    ver("F6 manda la ficha más reciente", pg.evaluate("__rmdStats.fichas.de(['6000000001']).map((x) => x.f.numero)")[0] == "101-V2" and pg.evaluate("__rmdStats.fichas.de(['6000000001']).length") == 2)
    r = pg.evaluate("async () => { const F = __rmdStats.fichas, m = await F.rmds(['A', 'B', 'C']); return ['A', 'B'].map((k, i) => F.comparar(F.de(m.get(k).codigos).find((x) => x.f.numero !== '100').f, m.get(k)).map((x) => [x.clave, x.estado, x.ficha, x.rmd, x.fuente && x.fuente.num])); }")
    ra, rb = [{x[0]: x[1:] for x in y} for y in r]
    ver("C1 contraste del primero", ra["dist"][0] == "igual" and ra["contiene"][0] == "igual" and ra["porNivel"][0] == "igual" and ra["niveles"] == ["distinto", 9, 7, "1.4.4"] and ra["caja"][0] == "igual" and ra["cruzar"][0] == "info", ra)
    ver("C2 contraste del segundo", rb["niveles"][0] == "igual" and rb["porPlataforma"][0] == "igual" and rb["caja"][0] == "distinto", rb)
    pg.evaluate("() => { __rmdStats.fichas.estado.lista = null; bajados.length = 0; return __rmdStats.fichas.listar().then((l) => __rmdStats.fichas.leerVarias(__rmdStats.fichas.porLeer())); }")
    ver("F7 lo leído no se vuelve a bajar", pg.evaluate("bajados.length") == 0)
    pg.evaluate("() => { __rmdStats.fichas.abrir({ mdId: 'A', codigo: '2200000001', version: 2, descripcion: 'PRODUCTO UNO TAB CJA X 100' }); }")
    pg.wait_for_selector(".rmd-fl-tabla"); pg.select_option(".rmd-fl-cab select", index=[i for i, t in enumerate(pg.locator(".rmd-fl-cab option").all_inner_texts()) if "101" in t][0]); pg.wait_for_timeout(200)
    ver("V1 cuatro dibujos o su aviso", pg.locator(".rmd-fl-dibs figure").count() == 4 and pg.locator(".rmd-fl-dibs svg").count() == 4)
    ver("V2 pasos del RMD sobre encajado y paletizado", pg.locator(".rmd-fl-pasos > li").count() == 4)
    pg.screenshot(path=f"{CAP}/fichas_dibujos.png")
    pg.evaluate("document.documentElement.classList.add('sapUiTheme-sap_fiori_3_dark')"); pg.screenshot(path=f"{CAP}/fichas_oscuro.png"); pg.evaluate("document.documentElement.classList.remove('sapUiTheme-sap_fiori_3_dark')")
    pg.click(".rmd-fl-tabla tr.distinto [data-paso]"); ver("V3 va al paso", pg.locator(".rmd-fl-pasos > li.aqui .num").inner_text() == "1.4.4")
    pg.screenshot(path=f"{CAP}/fichas_contraste.png")
    pg.get_by_role("button", name="Copiar diferencias").click(); pg.wait_for_function("window.copiado")
    ver("V7 copia las diferencias", "- Niveles de apilamiento (camadas por pallet): ficha 9, RMD 7 (paso 1.4.4)" in pg.evaluate("window.copiado") and "coincide" not in pg.evaluate("window.copiado").lower(), pg.evaluate("window.copiado"))
    pg.click("[data-v=pdf]"); pg.wait_for_selector(".rmd-fl-panel iframe"); ver("V4 PDF dentro de la ventana", True)
    pg.keyboard.press("Escape"); ver("V6 Escape cierra", pg.locator(".rmd-modal").count() == 0)
    # Un RMD sin ficha con su código: se elige a mano y se recuerda
    pg.evaluate("() => { __rmdStats.fichas.abrir({ mdId: 'C', codigo: '2200000003', version: 1, descripcion: 'PRODUCTO DOS SOL' }); }"); pg.wait_for_selector("[data-f]")
    ver("M1 sugiere las de nombre parecido", "PRODUCTO DOS" in pg.locator("[data-f]").first.inner_text(), pg.locator("[data-f]").all_inner_texts())
    pg.screenshot(path=f"{CAP}/fichas_buscar.png")
    pg.fill(".rmd-fl-buscar input", "101 uno"); ver("M2 busca por número y producto", pg.locator("[data-f]").count() == 1)
    pg.click("[data-f]"); pg.wait_for_selector(".rmd-fl-tabla"); ver("M3 avisa que se eligió a mano", "Elegida a mano: no incluye el código SAP" in pg.locator(".rmd-fl-cab").inner_text())
    pg.keyboard.press("Escape"); pg.evaluate("() => { __rmdStats.fichas.abrir({ mdId: 'C', codigo: '2200000003', version: 1, descripcion: 'PRODUCTO DOS SOL' }); }"); pg.wait_for_selector(".rmd-fl-tabla")
    ver("M4 la recuerda", "101-V2" in pg.locator(".rmd-fl-cab").inner_text()); pg.keyboard.press("Escape")
    # Con el navegador vacío solo se bajan antes las fichas del producto
    pg.evaluate("() => { const F = __rmdStats.fichas; F.estado.leidas.clear(); bajados.length = 0; window.primeras = null; F.abrir({ mdId: 'B', codigo: '2200000002', version: 2, descripcion: 'PRODUCTO DOS CAP CJA X 60' }); }")
    pg.wait_for_selector(".rmd-fl-tabla"); ver("N1 la del producto primero", "PRODUCTO DOS" in pg.evaluate("bajados[0]") and "102" in pg.locator(".rmd-fl-cab").inner_text(), pg.evaluate("bajados"))
    pg.wait_for_function("bajados.length === ARCHN"); pg.keyboard.press("Escape")
    # Desde la Edición rápida: manda lo que está en la edición
    pg.evaluate("""() => { document.querySelectorAll('.rmd-modal-fondo').forEach((x) => x.remove()); window.ido = null;
      __rmdStats.fichas.abrir({ mdId: 'A', codigo: '2200000001', version: 2, descripcion: 'PRODUCTO UNO' }, { cambios: () => 1, irA: (x) => { window.ido = x; }, lineas: () => window.lineasEd = window.lineasEd || [
        { id: 'p1', num: '1.4.4', texto: 'COLOCAR LAS CAJAS DE EMBALAJE EN PARIHUELAS DISTRIBUIDAS EN:', pm: false }, { id: 'm1', num: '1.4.4.1', texto: '08 CAJAS POR PISO', pm: true }, { id: 'm2', num: '1.4.4.2', texto: '09 PISOS POR PARIHUELA', pm: true }] }); }""")
    pg.wait_for_selector(".rmd-fl-tabla"); t = pg.locator(".rmd-fl-tabla tr", has_text="Camadas por pallet").inner_text()
    ver("E1 usa los pasos de la edición", "Coincide" in t and "cambios sin guardar" in pg.locator(".rmd-fl-cab").inner_text(), t)
    pg.screenshot(path=f"{CAP}/fichas_edicion.png")
    pg.evaluate("() => document.body.insertAdjacentHTML('beforeend', '<div class=\"rmd-vista-fondo\" style=\"position:fixed;inset:0;background:#e9ebee\"></div>')")
    pg.click("[data-ir]"); ver("E2 vuelve al paso y la ficha queda a un lado", pg.evaluate("window.ido") == "p1" and pg.locator(".rmd-fl-lado .rmd-fl-tabla").is_visible() and pg.locator(".rmd-modal-fondo").count() == 0)
    pg.evaluate("() => { window.lineasEd = window.lineasEd.map((l) => l.id === 'm2' ? { ...l, texto: '06 PISOS POR PARIHUELA' } : l); }"); pg.wait_for_timeout(1500)
    t = pg.locator(".rmd-fl-tabla tr", has_text="Camadas por pallet").inner_text(); ver("E3 sigue lo que se edita", "Distinto" in t and "6" in t, t)
    pg.screenshot(path=f"{CAP}/fichas_lado.png")
    a = pg.locator(".rmd-fl-lado").bounding_box(); pg.mouse.move(a["x"] + 60, a["y"] + 20); pg.mouse.down(); pg.mouse.move(200, 300, steps=4); pg.mouse.up(); b2 = pg.locator(".rmd-fl-lado").bounding_box()
    ver("E4 se arrastra por el título", b2["x"] < a["x"] - 200 and b2["y"] > a["y"] + 100, (a, b2))
    pg.keyboard.press("Escape"); ver("E5 a un lado, Escape no la cierra", pg.locator(".rmd-fl-lado").count() == 1)
    pg.get_by_role("button", name="Ampliar").click(); ver("E6 vuelve a su tamaño", pg.locator(".rmd-modal-fondo .rmd-fl-pasos").is_visible())
    pg.get_by_role("button", name="Dejar a un lado").click(); pg.evaluate("() => document.querySelector('.rmd-vista-fondo').remove()"); pg.wait_for_timeout(1500); ver("E7 se cierra con la Edición rápida", pg.locator(".rmd-modal").count() == 0)
    # Botón en «Configurar el RMD»
    pg.evaluate("""() => { document.querySelectorAll('.rmd-modal-fondo').forEach((x) => x.remove());
      document.body.insertAdjacentHTML('beforeend', '<div class="sapMDialog" role="dialog"><h2>2200000001 - PRODUCTO UNO</h2><div class="sapMListHdr"><span class="sapMTBSpacer"></span></div></div>');
      window.abierto = { mdId: 'A', codigo: '2200000001', version: 2, descripcion: 'PRODUCTO UNO TAB CJA X 100', nivelTxt: 'Acondicionado' }; const g = __rmdStats.fichas.boton; g(); g(); }""")
    ver("B1 un solo botón en un acondicionado", pg.locator(".sapMListHdr .rmd-ficha-logistica").count() == 1)
    pg.click(".rmd-ficha-logistica"); pg.wait_for_selector(".rmd-fl-ventana .rmd-fl-tabla"); ver("B2 abre el contraste del RMD abierto", "2200000001" in pg.locator(".rmd-fl-ventana").inner_text() or pg.locator(".rmd-fl-pasos > li").count() == 4)
    pg.keyboard.press("Escape"); ver("B3 al cerrar queda «Configurar el RMD»", pg.locator(".sapMDialog").count() == 1 and pg.locator(".rmd-modal").count() == 0)
    pg.click(".rmd-ficha-logistica"); pg.wait_for_selector(".rmd-fl-tabla"); pg.get_by_role("button", name="Dejar a un lado").click(); pg.wait_for_timeout(1400)
    ver("B5 a un lado mientras se configura", pg.locator(".rmd-fl-lado").count() == 1); pg.evaluate("() => { window.abierto = { ...window.abierto, mdId: 'B' }; }"); pg.wait_for_timeout(1400); ver("B6 se cierra al abrir otro RMD", pg.locator(".rmd-fl-lado").count() == 0)
    # Lugar del panel: entre la barra y el pie de la ventana de arriba; movido a mano, se queda donde lo dejan
    pg.evaluate("""() => { __rmdStats.fichas.estado.sitio = null; document.querySelectorAll('.sapMDialog').forEach((x) => x.remove()); window.abierto = { ...window.abierto, mdId: 'A' };
      const d = (z, alto) => `<div class="sapMDialog" role="dialog" style="position:fixed;inset:20px;z-index:${z};background:#fff"><h2>2200000001 - PRODUCTO UNO</h2><div class="sapMListHdr" style="height:${alto}px"><span class="sapMTBSpacer"></span></div><table><tr><td class="sapMTB">x</td></tr></table><footer style="position:absolute;bottom:0;height:48px;width:100%"></footer></div>`;
      window.otra = () => document.body.insertAdjacentHTML('beforeend', d(200, 160)); document.body.insertAdjacentHTML('beforeend', d(100, 48)); __rmdStats.fichas.boton(); }""")
    pg.click(".rmd-ficha-logistica"); pg.wait_for_selector(".rmd-fl-tabla"); pg.get_by_role("button", name="Dejar a un lado").click()
    libre = """() => { const p = document.querySelector('.rmd-fl-lado').getBoundingClientRect(), d = [...document.querySelectorAll('.sapMDialog')].pop(), a = d.querySelector('.sapMListHdr').getBoundingClientRect(), f = d.querySelector('footer').getBoundingClientRect(); return [p.top, p.bottom, a.bottom, f.top]; }"""
    x = pg.evaluate(libre); ver("L1 no tapa la barra ni el pie", x[0] >= x[2] and x[1] <= x[3], x)
    pg.evaluate("window.otra()"); pg.wait_for_timeout(1400); x = pg.evaluate(libre); ver("L2 se aparta al abrirse otra ventana", x[0] >= x[2] and x[1] <= x[3], x)
    a = pg.locator(".rmd-fl-lado").bounding_box(); pg.mouse.move(a["x"] + 60, a["y"] + 20); pg.mouse.down(); pg.mouse.move(120, 40, steps=4); pg.mouse.up(); b2 = pg.locator(".rmd-fl-lado").bounding_box(); pg.wait_for_timeout(1400)
    ver("L3 se queda donde lo dejan", b2["x"] < 100 and pg.locator(".rmd-fl-lado").bounding_box() == b2, b2)
    # Ventanas con las medidas del portal: el panel no tapa ni la barra ni el pie, y minimizado no tapa la ventana
    pg.get_by_role("button", name="Ampliar").click(); ver("L4 al ampliar olvida el lugar elegido", pg.evaluate("__rmdStats.fichas.estado.sitio") is None); pg.get_by_role("button", name="Dejar a un lado").click()
    pg.evaluate("""() => { window.poner = (l, t, r, b, largo) => { document.querySelectorAll('.prueba').forEach((x) => x.remove());
      document.body.insertAdjacentHTML('beforeend', `<div class="sapMDialog prueba" role="dialog" style="position:fixed;left:${l}px;top:${t}px;width:${r - l}px;height:${b - t}px;z-index:900;background:#fff"><h2 style="display:none">2200000001 - PRODUCTO UNO</h2><div class="sapMListHdr" style="height:40px;background:#cde"></div><table style="width:100%"><tbody>${`<tr style="height:40px"><td style="width:${largo ? '20%' : 'auto'}"><span>PASO</span></td>${largo ? '' : '<td style="width:22%"><span>22/12/2026 10:15:33 CARLOS</span></td>'}${largo ? '<td class="desc" style="width:34%"><span>COLOCAR LAS CAJAS EN LA PARIHUELA SEGUN LA DISTRIBUCION DE LA FICHA LOGISTICA DEL PRODUCTO Y REGISTRAR LA CANTIDAD</span></td><td><button class="sapMBtn">Tipo</button></td><td><button class="sapMBtn">Puesto</button></td>' : ''}<td style="width:60px"><button class="sapMBtn">Editar</button></td><td class="sapMListTblNavCol" style="width:40px">›</td></tr>`.repeat(6)}</tbody></table><footer style="position:absolute;bottom:0;height:40px;width:100%;background:#cde"></footer></div>`); }; }""")
    medir = """() => { const r = (e) => { const c = e.getBoundingClientRect(); return [c.left, c.top, c.right, c.bottom].map(Math.round); }, d = document.querySelector('.prueba'); return { p: r(document.querySelector('.rmd-fl-lado')), d: r(d), a: r(d.querySelector('.sapMListHdr')), f: r(d.querySelector('footer')), b: [...d.querySelectorAll('.sapMBtn, .sapMListTblNavCol')].map(r), w: innerWidth, h: innerHeight, alto: document.querySelector('.rmd-fl-izq').clientHeight }; }"""
    toca = lambda p, c: p[0] < c[2] and p[2] > c[0] and p[1] < c[3] and p[3] > c[1]
    for (w, h), cajas in {(1366, 768): {"etiquetas": (69, 170, 1297, 554), "editar-paso": (410, 22, 956, 703), "pasos": (14, 8, 1352, 716), "configurar": (69, 53, 1297, 672)}, (1920, 1080): {"etiquetas": (96, 326, 1824, 710), "editar-paso": (576, 212, 1344, 1034), "pasos": (19, 8, 1901, 1028), "configurar": (96, 209, 1824, 828)}}.items():
        pg.set_viewport_size({"width": w, "height": h})
        for nombre, caja in cajas.items():
            pg.evaluate("(c) => window.poner(...c)", [*caja, nombre == 'pasos']); pg.wait_for_timeout(1400); x = pg.evaluate(medir); p = x["p"]
            ver(f"L5 {nombre} a {w}: barra y pie libres", not toca(p, x["a"]) and not toca(p, x["f"]) and p[0] >= 0 and p[1] >= 0 and p[2] <= w and p[3] <= h and x["alto"] > 60 and (nombre != "editar-paso" or not toca(p, x["d"])), x)
            b = pg.evaluate("() => [...document.querySelectorAll('.prueba .sapMListTblNavCol, .prueba .desc span')].map((e) => { const c = e.getBoundingClientRect(); return [c.left, c.top, c.right, c.bottom]; })") if nombre == "pasos" else x["b"]
            ver(f"L7 {nombre} a {w}: {'flecha y descripción' if nombre == 'pasos' else 'botones'} de las filas libres", not any(toca(p, y) for y in b), (p, b[:2]))
            pg.screenshot(path=f"{CAP}/lugar_{w}_{nombre}.png")
            pg.evaluate("""() => document.body.insertAdjacentHTML('beforeend', '<div class="sapMDialog sapMMessageDialog" role="alertdialog" style="position:fixed;left:38%;top:39%;width:24%;height:130px;z-index:950;background:#fff"></div>')"""); pg.wait_for_timeout(1400)
            p = pg.evaluate(medir)["p"]; av = pg.evaluate("() => { const c = document.querySelector('.sapMMessageDialog').getBoundingClientRect(); return [c.left, c.top, c.right, c.bottom]; }"); ver(f"L8 {nombre} a {w}: un mensaje del portal queda libre", not toca(p, av) and p[3] <= h, (p, av))
            pg.evaluate("() => document.querySelector('.sapMMessageDialog').remove()"); pg.wait_for_timeout(1400)
            pg.get_by_role("button", name="Minimizar").click(); x = pg.evaluate(medir); p = x["p"]; ver(f"L6 {nombre} a {w}: minimizado no tapa la ventana", not toca(p, x["d"]) and p[3] <= h and p[3] - p[1] < 50 and p[2] == w - 16, x)
            if nombre == "pasos": pg.screenshot(path=f"{CAP}/mini_{w}.png")
            pg.get_by_role("button", name="Mostrar").click()
    pg.set_viewport_size({"width": 1400, "height": 860}); pg.evaluate("() => document.querySelectorAll('.prueba').forEach((x) => x.remove())")
    pg.get_by_role("button", name="Cerrar").click(); pg.evaluate("() => { const d = document.querySelectorAll('.sapMDialog'); d[1].remove(); }")
    pg.evaluate("() => { window.abierto = { mdId: 'Z', nivelTxt: 'FABRICACION' }; __rmdStats.fichas.boton(); }"); ver("B4 no sale fuera de acondicionado", pg.locator(".rmd-ficha-logistica").count() == 0)
    nav.close()
print("Fallas:", fallas or "ninguna"); sys.exit(1 if fallas else 0)
