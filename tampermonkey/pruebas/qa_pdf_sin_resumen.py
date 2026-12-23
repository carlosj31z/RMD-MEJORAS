"""PDF de la plantilla para Producción: sin resumen al final, con los datos de la solicitud en la primera hoja, y su importación de punta a punta.

Genera la plantilla, le aplica cambios de todo tipo, la imprime en PDF y la importa dos veces: el PDF tal cual (trae los datos) y el mismo PDF
escaneado (solo imágenes: los cambios se leen de las marcas de cada fila). SAP simulado, sin escrituras, datos inventados. Necesita pdftoppm y Pillow.

    python tampermonkey/pruebas/qa_pdf_sin_resumen.py [carpeta para guardar el PDF y sus páginas]
"""
import io, json, os, subprocess, sys, tempfile
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from qa_importar_escaneado import RMD, SAP_JS, SCRIPT, URL, VENDOR
from PIL import Image
from playwright.sync_api import sync_playwright

LARGO = "TRASLADAR EL GRANULADO AL CONTENEDOR DE ACERO INOXIDABLE CORRECTAMENTE ROTULADO, VERIFICANDO QUE LA TAPA QUEDE CERRADA Y REGISTRAR SEGUN EL PROCEDIMIENTO"
_rmd = json.loads(json.dumps(RMD)); _fab = _rmd["estructuras"][2]["etiquetas"][1]["pasos"]
_fab += [{"codigo": 3004, "texto": LARGO + " PDOC-207 VIGENTE.", "pm": [{"codigo": 3020, "texto": "PESO DEL CONTENEDOR (KG):", "tipo": 438}, {"codigo": 3021, "texto": "NUMERO DE CONTENEDORES:", "tipo": 438}, {"codigo": 3022, "texto": "RESPONSABLE DEL TRASLADO:"}]},
         {"codigo": 3005, "texto": "LIMPIAR EL TAMIZ CON AIRE COMPRIMIDO."}, {"codigo": 3006, "texto": "ROTULAR LOS CONTENEDORES CON LA ETIQUETA DE IDENTIFICACION."}]
_fab += [{"codigo": 3050 + i, "texto": f"{v} DE LA OPERACION Y ANOTAR EL RESULTADO EN EL REGISTRO DEL AREA."} for i, v in enumerate(["VERIFICAR LA PRESION", "VERIFICAR LA HUMEDAD", "REVISAR EL AVANCE", "MEDIR EL TIEMPO", "CONFIRMAR EL CIERRE", "COMPROBAR EL ORDEN"] * 5)]
for i, x in enumerate(_fab[6:]): x["texto"] = x["texto"].replace("REGISTRO", f"REGISTRO {i + 1}"); x["codigo"] = 3050 + i

# (cambios sobre el árbol) Devuelve el trabajo del borrador, como lo deja el editor
CAMBIAR_JS = r"""(arbol) => { const W = JSON.parse(JSON.stringify(arbol)), [N, Q, P] = W.estructuras, [prep, fab] = P.etiquetas; let n = 0;
  const nuevo = (texto, o) => ({ id: 'n:' + ++n, texto, codigo: null, pasoId: null, nuevo: true, tipo: null, comentario: '', rpor: false, vb: false, pm: [], ...o }), pm = (texto, o) => { const x = nuevo(texto, o); delete x.pm; return x; };
  N.pasos[1].quitado = true; N.pasos.push(nuevo('NO USAR CELULAR EN EL AREA DE TRABAJO.', { registro: 'leer', tipo: 446 }));
  Q.equipos.push({ id: 'n:eq', equipoId: 'Q10100224', codigo: '10100224', ref: 'SOL-E181', desc: 'DESEMPOLVADOR' });
  prep.pasos[1].quitado = true; Object.assign(prep.pasos[2], { texto: 'PREPARAR EL MEZCLADOR SEGUN EL PROCEDIMIENTO VIGENTE Y LA GUIA DEL AREA.', codigo: null, nuevo: true, comentario: 'Ajuste pedido por el supervisor' });
  const p = fab.pasos; Object.assign(p[0], { texto: 'MEZCLAR LOS POLVOS DURANTE 15 MINUTOS.', codigo: null, nuevo: true, vb: false });
  p[0].pm.splice(1, 0, pm('TEMPERATURA DEL MEZCLADOR:', { registro: 'rango', tipo: 443, vi: '20', vf: '25' }));
  p[3].pm[1].quitado = true; Object.assign(p[3].pm[2], { texto: 'NOMBRE DEL RESPONSABLE DEL TRASLADO:', codigo: null, nuevo: true });
  p.splice(3, 0, nuevo('TAMIZAR EL GRANULADO POR MALLA 20.', { codigo: '3100', nuevo: false, tipo: 446, pm: [pm('HORA DE TAMIZADO:', { registro: 'hora', tipo: 437 })] }));
  const m = p.splice(6, 1)[0]; p.splice(1, 0, m); return W; }"""


def main(carpeta=None):
    carpeta = Path(carpeta or tempfile.mkdtemp()); carpeta.mkdir(parents=True, exist_ok=True)
    exe = os.environ.get("CHROMIUM") or ("/opt/pw-browsers/chromium" if Path("/opt/pw-browsers/chromium").exists() else None); mal = 0

    def di(n, ok, extra=""):
        nonlocal mal; mal += not ok; print("PASA " if ok else "FALLA", n, "" if ok else extra)
    with sync_playwright() as p:
        br = p.chromium.launch(headless=True, **({"executable_path": exe} if exe else {"channel": "chrome"})); errores = []

        def portal():
            pg = br.new_page(viewport={"width": 1400, "height": 1000}); pg.on("pageerror", lambda e: errores.append(str(e)[:300]))
            pg.route("**/ui5appruntime.html", lambda r: r.fulfill(status=200, content_type="text/html; charset=utf-8", body="<!doctype html><body><div id='app'></div></body>"))
            pg.route("**/vendor/ocr/**", lambda r: r.fulfill(status=200, headers={"Access-Control-Allow-Origin": "*"}, content_type="application/octet-stream", body=(VENDOR / r.request.url.split("/")[-1]).read_bytes()))
            pg.add_init_script("window.__rmdSinInicio = true"); pg.goto(URL); pg.evaluate(SCRIPT.read_text(encoding="utf-8")); pg.wait_for_timeout(400)
            pg.evaluate(SAP_JS, {**_rmd, "nueva": None, "PROCESOS": pg.evaluate("() => window.__rmdStats.plantilla.nucleo.TIPO.PROCESOS")})
            pg.evaluate("() => { window.__sim.bd.MD_ESTRUCTURA[1].estructuraId.tipoEstructuraId_iMaestraId = window.__rmdStats.plantilla.nucleo.TIPO.EQUIPOS; }"); return pg
        pg = portal()
        r = pg.evaluate("""async (cambiar) => { const P = window.__rmdStats.plantilla, g = await P.generar('2202000001', {}), q = g.paquete, W = (0, eval)(cambiar)(q.arbol);
          const prop = { formato: 1, tipo: 'borrador-rmd', base: { mdId: q.rmd.mdId, codigo: q.rmd.codigo, version: q.rmd.version, huella: q.huella }, guardado: new Date().toISOString(), solicitud: { nombre: 'Ana Prueba', area: 'SOLIDOS', motivo: 'MEJORA DEL PROCESO DE MEZCLA', cc: '26-100-CC', observacion: 'Revisar con el area' }, trabajo: W };
          return { html: P.html(await P.empacar(q), prop, 'Borrador RMD 2202000001 v3 - FABRICACION - PRODUCTO PRUEBA 10mg TAB'), cambios: P.nucleo.cambios(q.arbol, W, { tipos: q.tipos }).map((c) => [c.accion, c.numero || '', c.despues || c.antes || (c.campos || []).map((x) => x.campo + ' ' + x.despues).join()]) }; }""", CAMBIAR_JS)
        e = br.new_page(); e.on("pageerror", lambda x: errores.append(str(x)[:300])); e.set_content(r["html"]); e.wait_for_selector(".pp-doc"); e.wait_for_timeout(900)
        pantalla = e.evaluate("() => ({ imp: [...document.querySelectorAll('.pp-imp, .pp-solo-impresion')].filter((x) => x.offsetParent).length, resumen: /Resumen del borrador/.test(document.body.textContent) })")
        di("en pantalla no cambia nada (lo del PDF no se ve)", pantalla == {"imp": 0, "resumen": False}, pantalla)
        pdf = carpeta / "borrador.pdf"; pdf.write_bytes(e.pdf(prefer_css_page_size=True, print_background=True)); e.close()
        for x in carpeta.glob("pag-*.png"): x.unlink()
        subprocess.run(["pdftoppm", "-r", "200", "-gray", "-png", str(pdf), str(carpeta / "pag")], check=True, stderr=subprocess.DEVNULL)
        textos = subprocess.run(["pdftotext", "-layout", str(pdf), "-"], check=True, capture_output=True, text=True).stdout.split("\f")[:-1]; todo = "\n".join(textos)
        di("sin resumen al final ni hoja de más", "Resumen del borrador" not in todo and "N.°" not in todo and "REGISTRO 30 DEL AREA" in textos[-1] and "NOTAS IMPORTANTES" in textos[0], textos[-1][:300])
        di("solicitud completa en la primera hoja y solo ahí", all(t in textos[0] for t in ["Solicitado por: Ana Prueba", "Área: SOLIDOS", "Motivo: MEJORA", "26-100-CC", "Fecha:", "RMD 2202000001 v3"]) and todo.count("Solicitado por") == 1, textos[0][:900])
        imgs = [Image.open(x).convert("L").rotate(0.25, fillcolor=255) for x in sorted(carpeta.glob("pag-*.png"))]; esc = io.BytesIO(); imgs[0].save(esc, "PDF", save_all=True, append_images=imgs[1:], resolution=200, quality=80); (carpeta / "escaneado.pdf").write_bytes(esc.getvalue())
        esperado = {tuple(c) for c in r["cambios"]}

        def importar(pg, nombre, datos):
            pg.evaluate("() => window.__rmdStats.plantilla.abrir('2202000001')"); pg.click("[data-p=importar]")
            with pg.expect_file_chooser() as fc: pg.click(".rmd-pp-soltar")
            fc.value.set_files({"name": nombre, "mimeType": "application/pdf", "buffer": datos})
            pg.wait_for_function("() => document.querySelector('.rmd-pp-checks, .rmd-progreso.error')", timeout=400000)
            return pg.evaluate("""() => { const u = window.__rmdStats.plantilla.ultimo, m = document.querySelector('.rmd-modal'); if (!u) return { error: m.innerText };
              return { cambios: u.an.cambios.map((c) => [c.accion, c.numero || '', c.despues || c.antes || (c.campos || []).map((x) => x.campo + ' ' + x.despues).join()]), sol: u.prop.solicitud, ocr: u.prop.ocr || null, coment: JSON.stringify(u.prop.trabajo).includes('Ajuste pedido por el supervisor'), escrituras: window.__sim.escrituras }; }""")
        a = importar(pg, "borrador.pdf", pdf.read_bytes()); hay = {tuple(c) for c in a.get("cambios", [])}
        di("PDF tal cual: todos los cambios, por los datos que lleva", hay == esperado and not a["ocr"] and a["sol"]["nombre"] == "Ana Prueba", json.dumps(a, ensure_ascii=False)[:1500])
        b = importar(portal(), "escaneado.pdf", esc.getvalue()); hay = {tuple(c) for c in b.get("cambios", [])}
        di("escaneado: todos los cambios, leídos de las marcas", hay == esperado and b["ocr"]["pendientes"] == [], json.dumps({"faltan": sorted(esperado - hay), "sobran": sorted(hay - esperado), "pend": (b.get("ocr") or {}).get("pendientes"), "error": b.get("error")}, ensure_ascii=False, indent=1))
        sol = b.get("sol") or {}; di("escaneado: solicitud y comentario", sol.get("nombre") == "Ana Prueba" and sol.get("area") == "SOLIDOS" and "MEZCLA" in sol.get("motivo", "") and sol.get("cc") == "26-100-CC" and b.get("coment"), json.dumps([sol, b.get("coment")], ensure_ascii=False))
        di("sin escrituras ni errores", a.get("escrituras") == 0 and b.get("escrituras") == 0 and not errores, errores)
        br.close()
    print("PDF y páginas en", carpeta); return 1 if mal else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else None))
