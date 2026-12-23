"""«Importar borrador» con un documento impreso o escaneado, de punta a punta: imagen -> lectura de texto -> borrador -> misma revisión e «Ingresar en SAP».

SAP simulado (sin escrituras) y datos inventados. El lector sale de tampermonkey/vendor/ocr. No necesita portal ni sesión.

    python tampermonkey/pruebas/qa_importar_escaneado.py [captura.png]
"""
import json, os, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from util import SCRIPT
from playwright.sync_api import sync_playwright

URL = "https://maqueta.local/cp.portal/ui5appruntime.html"
VENDOR = SCRIPT.parent / "vendor" / "ocr"
SAP_JS = r"""(rmd) => {
  function F(a, b, c) { this.path = a; this.op = b; this.value = c; if (a && a.filters) { this.filters = a.filters; this.and = a.and; } }
  const pasa = (r, f) => f.filters ? (f.and === false ? f.filters.some((y) => pasa(r, y)) : f.filters.every((y) => pasa(r, y))) : !(f.path in r) && !/^tolower/.test(f.path) ? f.value == null : /^tolower\((\w+)\)$/.test(f.path) ? String(r[RegExp.$1] || '').toLowerCase() === String(f.value).replace(/^'|'$/g, '') : String(r[f.path]) === String(f.value);
  const bd = { MD: [{ mdId: 'M1', codigo: rmd.codigo, version: rmd.version, descripcion: rmd.descripcion, nivelTxt: 'FABRICACION', areaRmdTxt: 'SOLIDOS', sucursalId: { contenido: 'PLANTA ATE' }, sucursalId_iMaestraId: 67, estadoIdRmd: { contenido: 'Ingresado' }, estadoIdRmd_iMaestraId: 467, codigoversionprincipal: String(rmd.codigo), fechaRegistro: new Date(), activo: true }],
    PASO: [], ESTRUCTURA: [], ETIQUETA: [], EQUIPO: [], UTENSILIO: [], UTENSILIO_CLASIFICACION: [], MD_ESTRUCTURA: [], MD_ES_ETIQUETA: [], MD_ES_PASO: [], MD_ES_PASO_INSUMO_PASO: [], MD_ES_EQUIPO: [],
    MAESTRA: [[432, 'Verificación Check'], [433, 'Texto'], [438, 'Numérico'], [439, 'Realizado por'], [441, 'Realizado por y Visto bueno'], [443, 'Rango'], [446, 'Sin tipo de dato']].map(([iMaestraId, contenido]) => ({ iMaestraId, contenido })) };
  const cat = (x, estr, etq) => { const p = { pasoId: 'P' + x.codigo, codigo: +x.codigo, descripcion: x.texto, estructuraId_estructuraId: estr, etiquetaId_etiquetaId: etq, estadoId_iMaestraId: 2, tipoDatoId_iMaestraId: x.tipo || 446, activo: true }; if (!bd.PASO.some((y) => y.codigo === p.codigo)) bd.PASO.push(p); return p; };
  rmd.estructuras.forEach((e, i) => { const ee = 'S' + (i + 1), me = 'E' + (i + 1); bd.ESTRUCTURA.push({ estructuraId: ee, descripcion: e.nombre });
    bd.MD_ESTRUCTURA.push({ mdEstructuraId: me, mdId_mdId: 'M1', estructuraId_estructuraId: ee, orden: i + 1, activo: true, estructuraId: { descripcion: e.nombre, numeracion: !!e.num, tipoEstructuraId_iMaestraId: e.etiquetas ? rmd.PROCESOS : 1 } });
    const pasos = (l, etq, mt) => (l || []).forEach((x, k) => { const id = `${me}${mt || ''}p${k + 1}`, c = cat(x, ee, etq);
      bd.MD_ES_PASO.push({ mdEstructuraPasoId: id, mdId_mdId: 'M1', mdEstructuraId_mdEstructuraId: me, mdEsEtiquetaId_mdEsEtiquetaId: mt || null, pasoId_pasoId: c.pasoId, pasoId: c, orden: k + 1, tipoDatoId_iMaestraId: x.tipo || 446, rpor: !!x.rpor, vb: !!x.vb, activo: true });
      (x.pm || []).forEach((m, j) => { const h = cat(m, ee, etq); bd.MD_ES_PASO_INSUMO_PASO.push({ mdEstructuraPasoInsumoPasoId: `${id}m${j + 1}`, mdId_mdId: 'M1', pasoId_mdEstructuraPasoId: id, pasoHijoId_pasoId: h.pasoId, pasoHijoId: h, orden: j + 1, tipoDatoId_iMaestraId: m.tipo || 446, activo: true }); }); });
    pasos(e.pasos, null, null);
    (e.etiquetas || []).forEach((t, k) => { const mt = `${me}T${k + 1}`, et = `G${i + 1}${k + 1}`; bd.ETIQUETA.push({ etiquetaId: et, descripcion: t.nombre }); bd.MD_ES_ETIQUETA.push({ mdEsEtiquetaId: mt, mdId_mdId: 'M1', mdEstructuraId_mdEstructuraId: me, etiquetaId_etiquetaId: et, etiquetaId: { descripcion: t.nombre }, orden: k + 1, activo: true }); pasos(t.pasos, et, mt); (t.catalogo || []).forEach((x) => cat(x, ee, et)); });
    (e.catalogo || []).forEach((x) => cat(x, ee, null));
    (e.equipos || []).forEach((q, k) => bd.MD_ES_EQUIPO.push({ mdEstructuraEquipoId: `${me}q${k + 1}`, mdId_mdId: 'M1', mdEstructuraId_mdEstructuraId: me, equipoId_equipoId: 'Q' + q[0], equipoId: { equnr: q[0], CodigoGaci: q[1], eqktx: q[2] }, orden: k + 1, activo: true })); });
  [...(rmd.equipos || []), ...rmd.estructuras.flatMap((e) => e.equipos || [])].forEach((q) => bd.EQUIPO.push({ equipoId: 'Q' + q[0], equnr: q[0], CodigoGaci: q[1], eqktx: q[2], activo: true }));
  if (rmd.nueva) {   // el documento es de la v3 (Suspendida) y se ingresa en la v4, con otros ids
    const otra = (t, f) => bd[t].push(...bd[t].map((x) => ({ ...x, ...f(x) }))), m1 = bd.MD[0]; m1.estadoIdRmd = { contenido: 'Suspendido' }; m1.estadoIdRmd_iMaestraId = 468;
    bd.MD.push({ ...m1, mdId: 'M2', codigo: rmd.nueva, version: rmd.version + 1, mdIdVersionAnt: 'M1', estadoIdRmd: { contenido: 'Ingresado' }, estadoIdRmd_iMaestraId: 467 });
    const n = (v) => (v == null ? v : 'x' + v), E = 'mdEstructuraId_mdEstructuraId';
    otra('MD_ESTRUCTURA', (x) => ({ mdId_mdId: 'M2', mdEstructuraId: n(x.mdEstructuraId) })); otra('MD_ES_ETIQUETA', (x) => ({ mdId_mdId: 'M2', mdEsEtiquetaId: n(x.mdEsEtiquetaId), [E]: n(x[E]) }));
    otra('MD_ES_PASO', (x) => ({ mdId_mdId: 'M2', mdEstructuraPasoId: n(x.mdEstructuraPasoId), [E]: n(x[E]), mdEsEtiquetaId_mdEsEtiquetaId: n(x.mdEsEtiquetaId_mdEsEtiquetaId) }));
    otra('MD_ES_PASO_INSUMO_PASO', (x) => ({ mdId_mdId: 'M2', mdEstructuraPasoInsumoPasoId: n(x.mdEstructuraPasoInsumoPasoId), pasoId_mdEstructuraPasoId: n(x.pasoId_mdEstructuraPasoId) })); otra('MD_ES_EQUIPO', (x) => ({ mdId_mdId: 'M2', mdEstructuraEquipoId: n(x.mdEstructuraEquipoId), [E]: n(x[E]) }));
  }
  window.__sim = { bd, escrituras: 0 }; const esc = () => { window.__sim.escrituras++; };
  const modelo = { read: (ruta, o) => { const m = /^\/([A-Z_]+)(\/\$count)?/.exec(ruta), l = (bd[m[1]] || []).filter((r) => (o.filters || []).every((f) => pasa(r, f))); setTimeout(() => o.success(m[2] ? String(l.length) : { results: +(o.urlParameters || {}).$skip > 0 ? [] : l }), 2); }, create: esc, update: esc, remove: esc, callFunction: esc, getServiceMetadata: () => ({}), metadataLoaded: () => Promise.resolve() };
  const vista = { getModel: (n) => (n === 'mainModelv2' ? modelo : null) }, reg = { btnExpPdf: { mEventRegistry: { press: [{ oListener: { getView: () => vista } }] } } };
  window.sap = { ui: { getCore: () => ({ byId: (id) => reg[id] }), require: Object.assign((n) => (n === 'sap/ui/model/Filter' ? F : n === 'sap/ui/model/FilterOperator' ? { EQ: 'EQ' } : null), { toUrl: (x) => x }) } };
  document.getElementById('app').insertAdjacentHTML('afterbegin', '<button id="btnExpPdf" title="Exportar">E</button>');
}"""
RMD = {"codigo": 2202000001, "version": 3, "descripcion": "PRODUCTO PRUEBA 10mg TAB", "equipos": [["10100224", "SOL-E181", "DESEMPOLVADOR"]], "estructuras": [
    {"nombre": "NOTAS IMPORTANTES DURANTE EL PROCESO", "pasos": [{"codigo": 1001, "texto": "PROTEGER DE LA LUZ DURANTE EL PROCESO."}, {"codigo": 1002, "texto": "USAR GUANTES DE NITRILO."}]},
    {"nombre": "EQUIPOS / INSTRUMENTOS / MATERIALES", "num": True, "equipos": [["40001169", "SOL-BAL-23", "BALANZA A12"]]},
    {"nombre": "PROCEDIMIENTO", "num": True, "etiquetas": [
        {"nombre": "PREPARACION DE LAS MAQUINAS", "pasos": [{"codigo": 2001, "texto": "PREPARAR LA BALANZA."}, {"codigo": 2002, "texto": "PREPARAR EL TAMIZ."}, {"codigo": 2003, "texto": "PREPARAR EL MEZCLADOR SEGUN EL PROCEDIMIENTO VIGENTE."}]},
        {"nombre": "FABRICACION", "catalogo": [{"codigo": 3100, "texto": "TAMIZAR EL GRANULADO POR MALLA 20."}], "pasos": [
            {"codigo": 3001, "texto": "MEZCLAR LOS POLVOS DURANTE 5 MINUTOS.", "tipo": 441, "rpor": True, "vb": True, "pm": [{"codigo": 3010, "texto": "VELOCIDAD DEL MEZCLADOR:"}, {"codigo": 3011, "texto": "HORA DE INICIO:"}]},
            {"codigo": 3002, "texto": "SECAR EL GRANULADO EN EL LECHO FLUIDO."}, {"codigo": 3003, "texto": "PESAR EL GRANULADO SECO."}]}]}]}
PINTAR_JS = """async (h) => { const c = document.createElement('canvas'); c.width = 2300; c.height = 1500; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 2300, 1500); g.fillStyle = '#000'; g.font = '28px Arial';
  let y = 60; h.forEach((l) => { l.forEach(([x, t]) => g.fillText(t, x, y)); y += 46; }); const b = await new Promise((r) => c.toBlob(r, 'image/png')); let s = ''; new Uint8Array(await b.arrayBuffer()).forEach((v) => { s += String.fromCharCode(v); }); return btoa(s); }"""
N, C, A, D, M = 40, 260, 640, 1220, 1880
HOJA = [[[40, "Borrador RMD 2202000001 v3 - FABRICACION - PRODUCTO PRUEBA 10mg TAB"]], [[40, "Resumen del borrador - RMD 2202000001 v3"]], [[40, "Solicitado por Ana Prueba"], [1220, "Área SOLIDOS"]], [[40, "Motivo MEJORA DEL PROCESO"]],
        [[N, "N.º"], [C, "Cambio"], [A, "Antes"], [D, "Después"], [M, "Comentario"]],
        [[C, "Quitar"], [A, "USAR GUANTES DE NITRILO."]], [[C, "NOTAS IMPORTANTES"]], [[C, "DURANTE EL"]], [[C, "PROCESO"]],
        [[N, "1"], [C, "Agregar"], [D, "DESEMPOLVADOR - 10100224 -"]], [[C, "EQUIPOS /"], [D, "SOL-E181"]], [[C, "INSTRUMENTOS /"]], [[C, "MATERIALES"]],
        [[N, "2.1.2"], [C, "Quitar"], [A, "PREPARAR EL TAMIZ."]], [[C, "PROCEDIMIENTO >"]], [[C, "PREPARACION DE LAS"]], [[C, "MAQUINAS"]],
        [[N, "2.2.1"], [C, "Cambiar texto"], [A, "MEZCLAR LOS POLVOS"], [D, "MEZCLAR LOS POLVOS"], [M, "Anota: Firma"]], [[C, "PROCEDIMIENTO >"], [A, "DURANTE 5 MINUTOS."], [D, "DURANTE 15 MINUTOS."], [M, "«Realizado por»"]], [[C, "FABRICACION"]],
        [[N, "2.2.1 >"], [C, "Agregar"], [D, "TEMPERATURA DEL"]], [[N, "proceso"], [C, "PROCEDIMIENTO >"], [D, "MEZCLADOR:"]], [[N, "menor 2"], [C, "FABRICACION"]],
        [[N, "2.2.3"], [C, "Agregar"], [D, "TAMIZAR EL GRANULADO"]], [[C, "PROCEDIMIENTO >"], [D, "POR MALLA 20."]], [[C, "FABRICACION"]],
        [[N, "2.2.4"], [C, "Configuración"], [D, "Depende: 2.2.1"]], [[C, "PROCEDIMIENTO >"]], [[C, "FABRICACION"]]]


def correr(nueva, captura=None):
    print("- versión nueva Ingresada" if nueva else "- misma versión")
    exe = os.environ.get("CHROMIUM") or ("/opt/pw-browsers/chromium" if Path("/opt/pw-browsers/chromium").exists() else None)
    with sync_playwright() as p:
        br = p.chromium.launch(headless=True, **({"executable_path": exe} if exe else {"channel": "chrome"})); pg = br.new_page(viewport={"width": 1400, "height": 1000})
        errores = []; pg.on("pageerror", lambda e: errores.append(str(e)[:300]))
        pg.route("**/ui5appruntime.html", lambda r: r.fulfill(status=200, content_type="text/html; charset=utf-8", body="<!doctype html><body><div id='app'></div></body>"))
        pg.route("**/vendor/ocr/**", lambda r: r.fulfill(status=200, headers={"Access-Control-Allow-Origin": "*"}, content_type="application/octet-stream", body=(VENDOR / r.request.url.split("/")[-1]).read_bytes()))
        pg.add_init_script("window.__rmdSinInicio = true"); pg.goto(URL); pg.evaluate(SCRIPT.read_text(encoding="utf-8")); pg.wait_for_timeout(500)
        pg.evaluate(SAP_JS, {**RMD, "nueva": nueva, "PROCESOS": pg.evaluate("() => window.__rmdStats.plantilla.nucleo.TIPO.PROCESOS")})
        png = pg.evaluate(PINTAR_JS, HOJA)
        pg.evaluate("() => window.__rmdStats.plantilla.abrir('2202000001')"); pg.click("[data-p=importar]")
        with pg.expect_file_chooser() as fc: pg.click(".rmd-pp-soltar")
        import base64
        fc.value.set_files({"name": "escaneado.png", "mimeType": "image/png", "buffer": base64.b64decode(png)})
        pg.wait_for_function("() => document.querySelector('.rmd-pp-checks, .rmd-progreso.error')", timeout=240000)
        r = pg.evaluate("""() => { const u = window.__rmdStats.plantilla.ultimo, m = document.querySelector('.rmd-modal'); if (!u) return { error: m.innerText };
          return { titulo: m.querySelector('h3').textContent, cambios: u.an.cambios.map((c) => [c.accion, c.numero || '', c.codigo || '', !!c.nuevo, c.despues || c.antes || (c.campos || []).map((x) => x.campo + ' ' + x.despues).join()]), pend: u.prop.ocr.pendientes.map((c) => [c.lugar, c.accion]), sol: u.prop.solicitud, lect: Object.values(u.an.avisos instanceof Map ? Object.fromEntries(u.an.avisos) : {}).filter((l) => l.some((a) => a.k === 'lectura')).length,
            pie: [...m.querySelectorAll('.rmd-modal-pie button')].filter((b) => b.offsetParent).map((b) => [b.textContent, b.disabled]), texto: m.innerText, escrituras: window.__sim.escrituras }; }""")
        if captura: pg.screenshot(path=captura)
        if "error" in r: print("FALLA", r["error"], errores); br.close(); return 1
        esperado = {("quitar", "", "USAR GUANTES DE NITRILO."), ("agregar", "1", "DESEMPOLVADOR · 10100224 · SOL-E181"), ("quitar", "2.1.2", "PREPARAR EL TAMIZ."), ("cambiar", "2.2.1", "MEZCLAR LOS POLVOS DURANTE 15 MINUTOS."), ("casillas", "2.2.1", "Visto bueno No"),
                    ("agregar", "2.2.1 › proceso menor 2", "TEMPERATURA DEL MEZCLADOR:"), ("agregar", "2.2.3", "TAMIZAR EL GRANULADO POR MALLA 20.")}
        hay = {(c[0], c[1], c[4]) for c in r["cambios"]}; ing = next((b for b in r["pie"] if b[0].startswith("Ingresar en SAP")), None)
        pruebas = [("misma ventana que un borrador normal", r["titulo"] == "Borrador de Producción" and ing is not None), ("«Ingresar en SAP…» habilitado", bool(ing) and not ing[1]), ("cambios leídos = cambios del borrador", hay == esperado), ("paso existente con su código", any(c[4].startswith("TAMIZAR") and c[2] == "3100" and not c[3] for c in r["cambios"])),
                   ("lo que no se puede llevar queda a la vista", r["pend"] == [["2.2.4", "Configuración"]] and "no se pudo llevar" in r["texto"]), ("el número nuevo pide confirmación", "Confirma en el documento los números leídos: 15" in r["texto"]), ("«Por confirmar» conserva sus avisos", r["lect"] == 2), ("solicitante leído", r["sol"]["nombre"] == "Ana Prueba"), ("sin escrituras ni errores", r["escrituras"] == 0 and not errores)]
        for n, ok in pruebas: print("PASA " if ok else "FALLA", n)
        if not all(ok for _, ok in pruebas): print(json.dumps(r, ensure_ascii=False, indent=1)[:5000], errores, sorted(hay ^ esperado))
        br.close(); return 0 if all(ok for _, ok in pruebas) else 1


if __name__ == "__main__":
    sys.exit(correr(None, sys.argv[1] if len(sys.argv) > 1 else None) + correr(2202000009))
