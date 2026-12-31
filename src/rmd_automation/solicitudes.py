"""Ejecutor de las solicitudes del asistente de configuraciones (chatbot de status-rmd).

El asistente (status-rmd, `/chatbot`) registra en Supabase (tabla `chatbot_solicitudes`) los pedidos de Producción
y Calidad en Operaciones. Los que entiende con seguridad («habilitar el paso» = cambiar el predecesor, y decimales)
quedan en estado `lista`; este módulo los toma, entra a SAP con la cuenta del analista, los aplica con el mismo
motor de `cambios` (lee el RMD, planifica, aplica, pulsa «Actualizar RMD en Línea» y vuelve a leer para verificar)
y deja el resultado en la solicitud. Si el dato pedido no cuadra con el RMD (paso que no existe, nombre repetido, lote
de otra etapa) pasa a `corregir`: quien pidió recibe el motivo y las opciones, y corrige sin pasar por el analista. Solo
los fallos técnicos y las verificaciones con diferencias pasan a `revisar`, para el analista.

Estados: nueva (para el analista) → lista (para ejecutar) → ejecutando → ejecutada | corregir | revisar.
Solo se tocan RMD Ingresados o Autorizados y solo con las acciones cambiar_predecesor y configurar_decimal.

Pedidos de solo lectura (2026-11-17, pedido de Carlos): estado del RMD (última versión y vigente), plantilla para
Producción (la misma «Generar plantilla» del userscript, inyectado en la app) y PDF del master (el mismo «Descargar
master» que usa la contingencia). Los archivos se suben al Storage de Supabase (bucket privado) y se entrega un enlace
firmado válido por 7 días. No escriben nada en SAP.
"""
from __future__ import annotations

import json
import os
import re
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from typing import Any, Callable, Dict, List, Optional

from . import cambios as cb

SUPABASE_URL = os.environ.get("SUPABASE_URL", "https://govkmqahpvnlmllboqsh.supabase.co")
ESTADOS_RMD = ("Ingresado", "Autorizado")
ACCIONES_LECTURA = {"estado_rmd": "estado", "revisar_paso": "estado", "plantilla": "documento", "pdf_master": "documento"}
BUCKET = "chatbot-archivos"
DIAS_ENLACE = 7
TIPOS_CON_DECIMAL = ("Números", "Rango", "Fórmula", "Entrega", "MuestraCC", "Cantidad")


def _clave() -> str:
    # Las tablas del chatbot no aceptan la clave pública (anon): solo la service_role, guardada como secreto.
    clave = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    if not clave:
        raise RuntimeError("Falta SUPABASE_SERVICE_ROLE_KEY (clave service_role de Supabase de status-rmd).")
    return clave


def _sb(ruta: str, method: str = "GET", body: Any = None, prefer: str = "") -> Any:
    clave = _clave()
    req = urllib.request.Request(
        f"{SUPABASE_URL}/rest/v1/{ruta}",
        method=method,
        data=None if body is None else json.dumps(body).encode("utf-8"),
        headers={
            "apikey": clave,
            "Authorization": f"Bearer {clave}",
            "Content-Type": "application/json",
            **({"Prefer": prefer} if prefer else {}),
        },
    )
    with urllib.request.urlopen(req, timeout=30) as r:
        texto = r.read().decode("utf-8")
    return json.loads(texto) if texto else None


def pendientes(limite: int = 5) -> List[dict]:
    return _sb(f"chatbot_solicitudes?estado=eq.lista&select=*&order=prioridad.asc,id.asc&limit={limite}")


def tomar(sol_id: int) -> Optional[dict]:
    """Pasa la solicitud de `lista` a `ejecutando` solo si sigue en `lista` (dos ejecutores no la toman a la vez)."""
    filas = _sb(
        f"chatbot_solicitudes?id=eq.{sol_id}&estado=eq.lista",
        "PATCH",
        {"estado": "ejecutando", "ejecucion_inicio": datetime.now(timezone.utc).isoformat()},
        "return=representation",
    )
    return filas[0] if filas else None


def terminar(sol_id: int, estado: str, resultado: str) -> None:
    _sb(
        f"chatbot_solicitudes?id=eq.{sol_id}",
        "PATCH",
        {"estado": estado, "resultado": resultado[:4000], "ejecutado_en": datetime.now(timezone.utc).isoformat(),
         "ejecutado_por": os.environ.get("RMD_USERNAME", "") or os.environ.get("USERNAME", "")},
    )


def notificar(sol_id: int, avance: bool = False) -> None:
    """Pide a status-rmd que avise del resultado (WhatsApp a quien pidió y al analista), o solo del avance a quien
    pidió (`avance`). Si no está configurado, nada."""
    url, clave = os.environ.get("CHATBOT_URL", "").rstrip("/"), os.environ.get("CHATBOT_CLAVE_ANALISTA", "")
    if not (url and clave):
        return
    req = urllib.request.Request(
        f"{url}/api/chatbot",
        method="POST",
        data=json.dumps({"accion": "notificar", "id": sol_id, **({"avance": True} if avance else {})}).encode("utf-8"),
        headers={"Content-Type": "application/json", "x-clave-analista": clave},
    )
    try:
        urllib.request.urlopen(req, timeout=30).read()
    except Exception as e:  # el aviso no debe tumbar la ejecución
        print(f"  (no se pudo avisar por status-rmd: {e})")


def avisar_avance(sol_id: int, texto: str, log: Callable[[str], None] = print) -> None:
    """Mientras se atiende: deja el avance en `resultado` (sigue «ejecutando») y avisa a quien pidió, para que sepa
    qué RMD se ubicó y no espere a ciegas. Un fallo aquí no frena la solicitud."""
    try:
        _sb(f"chatbot_solicitudes?id=eq.{sol_id}&estado=eq.ejecutando", "PATCH", {"resultado": texto[:1000]})
        notificar(sol_id, avance=True)
    except Exception as e:
        log(f"  (no se pudo avisar el avance: {e})")


def texto_avance(m: dict, sol: dict, que: str) -> str:
    """«Ubiqué el RMD … (descripción). Estoy preparando …»: lo que ve quien pidió apenas se ubica el RMD."""
    lote = f", el del lote {sol['op_lote']}" if sol.get("op_lote") else ", su última versión Autorizada"
    desc = (m.get("descripcion") or "").strip()
    return (f"Ubiqué el RMD {m['codigo']}{f' - {desc}' if desc else ''} (v{m['version']} {m['estado']}{lote}). "
            f"{que}")


def a_spec(sol: dict) -> cb.Spec:
    """Traduce los cambios del chatbot al formato de `cambios`."""
    out: List[Dict[str, Any]] = []
    for c in sol.get("cambios") or []:
        if c.get("accion") == "cambiar_predecesor":
            x = {k: c[k] for k in ("lista", "paso", "orden_paso", "predecesor", "predecesor_orden", "predecesor_lista", "sin_predecesor") if k in c}
            out.append({"accion": "cambiar_predecesor", **x})
        elif c.get("accion") == "configurar_decimal":
            out.append({"accion": "configurar_paso", "lista": c["lista"], "paso": c.get("paso") or "",
                        "orden_paso": c.get("orden_paso"), "decimal": int(c["decimal"])})
        else:
            raise ValueError(f"acción no automática: {c.get('accion')!r}")
    if not out:
        raise ValueError("la solicitud no trae cambios aplicables")
    return cb.Spec(str(sol["rmd"]), f"Solicitud #{sol['id']}: {sol.get('resumen', '')}", out)


def _revisar_decimales(plan: List[cb.Accion], snap: dict) -> None:
    """Los decimales solo tienen sentido en datos numéricos: si no, que lo vea el analista."""
    for a in plan:
        if a.tipo != "configurar_paso" or a.estado == cb.ERROR:
            continue
        lst = cb._lista(snap, a.params["lista"])
        p = cb._paso_unico(lst, str(a.params.get("paso") or ""), a.params.get("orden_paso"))[0] if lst else None
        if p is not None and p.get("td") not in TIPOS_CON_DECIMAL:
            a.estado, a.mensajes = cb.ERROR, [f"el paso es de tipo {p.get('td')!r}, no es un dato numérico"]


def _sin_tildes(t: str) -> str:
    import unicodedata

    return "".join(c for c in unicodedata.normalize("NFD", str(t or "").upper()) if unicodedata.category(c) != "Mn").strip()


def elegir_rmd(masters: List[dict], ops: List[dict], etapa: str, lote: str = "") -> tuple[Optional[dict], str]:
    """Del material + etapa (y el lote, si se dio) saca el RMD a configurar. Devuelve (master, error).

    Con lote: el RMD cuya «Ver OP» tiene ese lote (así se confirma que es el que está en proceso).
    Sin lote: la última versión Autorizada (vigente); si hay varios masters distintos, lo ve el analista.
    """
    cand = [m for m in masters if not etapa or _sin_tildes(m.get("etapa")) == _sin_tildes(etapa)]
    if not cand:
        return None, (f"no hay RMD del material en la etapa {etapa}" if etapa else f"el lote {lote} no aparece en «Ver OP» de ningún RMD")
    if lote:
        ids = {o["md_id"] for o in ops}
        con_lote = [m for m in cand if m["md_id"] in ids]
        if len(con_lote) == 1:
            return con_lote[0], ""
        if not con_lote:
            return None, f"el lote {lote} no aparece en «Ver OP» de los RMD de ese material y etapa"
        return None, f"el lote {lote} aparece en varios RMD: " + ", ".join(f"{m['codigo']} v{m['version']}" for m in con_lote)
    aut = [m for m in cand if m.get("estado") == "Autorizado"]
    if not aut:
        return None, "el material no tiene un RMD Autorizado en esa etapa; indica el lote para ubicar el RMD"
    familias = {m.get("principal") or m["codigo"] for m in aut}
    if len(familias) > 1:
        return None, "hay varios RMD Autorizados de ese material y etapa (" + ", ".join(sorted(familias)) + "); indica el lote"
    return max(aut, key=lambda m: m["version"]), ""


def depurar_familia(familia: List[dict], etapa: str = "") -> List[dict]:
    """Versiones de un código de RMD sin lo que confunde: SAP repite a veces el código en masters distintos (caso
    2202609647), así que con la etapa se queda la de esa etapa, y las Canceladas salen si hay otras."""
    fam = list(familia or [])
    if etapa:
        misma = [m for m in fam if _sin_tildes(m.get("etapa")) == _sin_tildes(etapa)]
        fam = misma or fam
    vivas = [m for m in fam if m.get("estado") != "Cancelado"]
    if vivas and len({m.get("principal") or m.get("codigo") for m in vivas}) < len({m.get("principal") or m.get("codigo") for m in fam}):
        fam = [m for m in fam if (m.get("principal") or m.get("codigo")) in {x.get("principal") or x.get("codigo") for x in vivas}]
    return vivas or fam


def elegir_de_codigo(familia: List[dict], ops: List[dict], etapa: str, lote: str = "",
                     lectura: bool = False) -> tuple[Optional[dict], str]:
    """El asistente ya ubicó el código del RMD (con los datos de SAP de Status RMD): falta la versión.

    Con lote: la versión cuya «Ver OP» tiene ese lote. Sin lote: la vigente (última Autorizada); para los pedidos de
    lectura (plantilla, PDF), si aún no tiene una Autorizada, la última Ingresada.
    """
    cand = depurar_familia(familia, etapa)
    if not cand:
        return None, "no encontré ese código de RMD en el portal"
    if lote:
        ids = {o["md_id"] for o in ops}
        con_lote = [m for m in cand if m["md_id"] in ids]
        if len(con_lote) == 1:
            return con_lote[0], ""
        if not con_lote:
            return None, f"el lote {lote} no aparece en «Ver OP» de ninguna versión de ese RMD"
        return None, f"el lote {lote} aparece en varias versiones: " + ", ".join(f"v{m['version']}" for m in con_lote)
    aut = [m for m in cand if m.get("estado") == "Autorizado"]
    if aut:
        return max(aut, key=lambda m: m["version"]), ""
    ing = [m for m in cand if m.get("estado") == "Ingresado"]
    if lectura and ing:
        return max(ing, key=lambda m: m["version"]), ""
    return None, "no tiene una versión Autorizada" + ("" if lectura else "; indique el lote para ubicar la versión de la OP")


def _script_ubicar(page) -> None:
    from importlib import resources

    from .pages import base

    base.esperar_app(page)
    if not page.evaluate("() => typeof window.__familiaRmd === 'function'"):
        page.evaluate(resources.files("rmd_automation").joinpath("js/ubicar.js").read_text(encoding="utf-8"))


def _familia(page, codigo: str) -> List[dict]:
    _script_ubicar(page)
    return page.evaluate("(c) => window.__familiaRmd(c)", str(codigo))


def _datos_ubicar(page, material: str, lote: str) -> dict:
    from importlib import resources

    from .pages import base

    script = resources.files("rmd_automation").joinpath("js/ubicar.js").read_text(encoding="utf-8")
    base.esperar_app(page)
    page.evaluate(script)
    return page.evaluate("([m, l]) => window.__ubicarRmd(m, l)", [material, lote])


def _ubicar(page, sol: dict, lectura: bool = False) -> tuple[Optional[dict], str]:
    """Master de la solicitud: con lote, el de su «Ver OP»; sin lote, la última versión Autorizada. Solo lectura.

    Si el asistente ya ubicó el código del RMD (`rmd`), se usa ese código: así no se confunde con otro master del mismo
    material (dos líneas, reacondicionados)."""
    if sol.get("rmd"):
        codigo, lote = str(sol["rmd"]).strip(), sol.get("op_lote") or ""
        ops = _datos_ubicar(page, "", lote)["ops"] if lote else []
        m, err = elegir_de_codigo(_familia(page, codigo), ops, sol.get("etapa") or "", lote, lectura)
        if m is None:
            return None, f"RMD {codigo}: {err}."
        cual = f", lote {lote} confirmado en Ver OP" if lote else (" (última versión Autorizada)" if m.get("estado") == "Autorizado" else " (última versión Ingresada)")
        return m, f"RMD {m['codigo']} v{m['version']} {m['estado']} ({m['descripcion']}){cual}."
    if not (sol.get("material") and sol.get("etapa")) and not sol.get("op_lote"):
        return None, "la solicitud no trae RMD, lote ni material y etapa"
    datos = _datos_ubicar(page, str(sol.get("material") or ""), sol.get("op_lote") or "")
    m, err = elegir_rmd(datos["masters"], datos["ops"], sol.get("etapa") or "", sol.get("op_lote") or "")
    if m is None:
        quien = f"Material {sol['material']}, etapa {sol['etapa']}" if sol.get("material") else f"Lote {sol['op_lote']}"
        return None, f"{quien}: {err}."
    lote = f", lote {sol['op_lote']} confirmado en Ver OP" if sol.get("op_lote") else " (última versión Autorizada)"
    return m, f"RMD {m['codigo']} v{m['version']} {m['estado']} ({m['descripcion']}){lote}."


def ubicar_rmd(page, sol: dict) -> tuple[Optional[str], str]:
    """Si la solicitud no trae código de RMD, lo busca con material + etapa (+ lote en «Ver OP»). Solo lectura."""
    if sol.get("rmd"):
        return str(sol["rmd"]), ""
    m, texto = _ubicar(page, sol)
    return (m["codigo"] if m else None), texto


# ---------------------------------------------------------------- pedidos de solo lectura

def _fecha(iso: str) -> str:
    return f"{iso[8:10]}/{iso[5:7]}/{iso[:4]}" if iso and len(iso) >= 10 else ""


def texto_estado(familia: List[dict], en_op: Optional[dict] = None, lote: str = "") -> str:
    """Estado de un RMD: su última versión y la vigente (última Autorizada); con lote, la versión de su OP."""
    if not familia:
        return "No encontré versiones de ese RMD."
    ult = max(familia, key=lambda m: m["version"])
    aut = [m for m in familia if m.get("estado") == "Autorizado"]
    vig = max(aut, key=lambda m: m["version"]) if aut else None
    lugar = ", ".join(x for x in (ult.get("etapa"), ult.get("planta")) if x)
    t = f"RMD {ult['codigo']} - {ult.get('descripcion', '').strip()}{f' ({lugar})' if lugar else ''}: la última versión es la v{ult['version']}, {ult.get('estado') or 'sin estado'}."
    if vig is None:
        t += " No tiene una versión Autorizada."
    else:
        fecha = _fecha(vig.get("fecha_autorizacion", ""))
        cuando = f", autorizada el {fecha}" if fecha else ""
        t += f" Es la vigente{cuando}." if vig is ult else f" La vigente (última Autorizada) es la v{vig['version']}{cuando}."
    if en_op is not None and lote:
        t += f" El lote {lote} se trabaja con la v{en_op['version']}."
    return t


def codigos_de(masters: List[dict], etapa: str) -> List[str]:
    """Códigos de RMD (sin repetir) de un material en una etapa, para dar el estado de cada uno."""
    vistos: List[str] = []
    for m in sorted(masters, key=lambda m: -m["version"]):
        if (not etapa or _sin_tildes(m.get("etapa")) == _sin_tildes(etapa)) and m["codigo"] not in vistos:
            vistos.append(m["codigo"])
    return vistos


def _seguro(nombre: str) -> str:
    import re
    import unicodedata

    plano = "".join(c for c in unicodedata.normalize("NFD", nombre) if unicodedata.category(c) != "Mn")
    return re.sub(r"[^A-Za-z0-9._-]+", "_", plano).strip("_")[:120] or "archivo"


def _storage(ruta: str, data: bytes, tipo: str = "application/json", extra: Optional[Dict[str, str]] = None) -> Any:
    clave = _clave()
    req = urllib.request.Request(
        f"{SUPABASE_URL}/storage/v1/{ruta}", method="POST", data=data,
        headers={"apikey": clave, "Authorization": f"Bearer {clave}", "Content-Type": tipo, **(extra or {})})
    with urllib.request.urlopen(req, timeout=120) as r:
        texto = r.read().decode("utf-8")
    return json.loads(texto) if texto else None


def subir_archivo(sol_id: int, nombre: str, contenido: bytes, tipo: str) -> str:
    """Sube el archivo al bucket privado del chatbot (lo crea si falta) y devuelve un enlace firmado de 7 días."""
    import urllib.error

    try:
        _storage("bucket", json.dumps({"id": BUCKET, "name": BUCKET, "public": False}).encode())
    except urllib.error.HTTPError as e:
        if e.code not in (400, 409):  # ya existe
            raise
    ruta = f"{sol_id}/{_seguro(nombre)}"
    _storage(f"object/{BUCKET}/{urllib.parse.quote(ruta)}", contenido, tipo, {"x-upsert": "true"})
    firmado = _storage(f"object/sign/{BUCKET}/{urllib.parse.quote(ruta)}",
                       json.dumps({"expiresIn": DIAS_ENLACE * 24 * 3600}).encode())
    url = firmado.get("signedURL") or firmado.get("signedUrl") or ""
    url = url if url.startswith("http") else f"{SUPABASE_URL}/storage/v1{url}"
    # Supabase sirve el .html como texto plano (por seguridad): con «download» el enlace baja el archivo con su nombre
    # y se abre en el navegador del equipo como la plantilla de siempre.
    return f"{url}{'&' if '?' in url else '?'}download={urllib.parse.quote(_seguro(nombre))}"


def _frame_app(page):
    from .pages import base

    base.esperar_app(page)
    for fr in page.frames:
        if "ui5appruntime" in (fr.url or ""):
            return fr
    raise RuntimeError("no encontré la app Configuración RMD")


def _inyectar_mejoras(frame) -> None:
    """Carga el userscript de mejoras (el del repo) en la app, como el Chrome de pruebas: trae «Generar plantilla»."""
    from pathlib import Path

    if frame.evaluate("() => !!(window.__rmdStats && window.__rmdStats.plantilla)"):
        return
    ruta = Path(os.environ.get("RMD_USERSCRIPT") or Path(__file__).resolve().parents[2] / "tampermonkey" / "rmd-ui-mejoras.user.js")
    frame.evaluate(ruta.read_text(encoding="utf-8"))
    frame.wait_for_function("() => !!(window.__rmdStats && window.__rmdStats.plantilla)", timeout=30000)


_JS_PLANTILLA = """async (c) => { const r = await window.__rmdStats.plantilla.generar(c, {}); return { nombre: r.nombre, html: r.html }; }"""


def atender_lectura(page, sol: dict, simular: bool = False, log: Callable[[str], None] = print) -> tuple[str, str]:
    """Estado del RMD, plantilla para Producción o PDF del master. No escribe nada en SAP."""
    import base64

    accion = ((sol.get("cambios") or [{}])[0] or {}).get("accion")
    if not sol.get("automatica") or ACCIONES_LECTURA.get(accion) != sol.get("tipo"):
        return "revisar", "La solicitud no está marcada como pedido automático: la revisa el analista."
    lote = sol.get("op_lote") or ""

    if accion == "estado_rmd":
        if sol.get("rmd") and not lote:
            fam = depurar_familia(_familia(page, str(sol["rmd"])), sol.get("etapa") or "")
            return "ejecutada", texto_estado(fam)
        if sol.get("rmd"):
            codigos, en_op = [str(sol["rmd"])], None
        else:
            datos = _datos_ubicar(page, str(sol.get("material") or ""), lote)
            if lote:
                en_op, err = elegir_rmd(datos["masters"], datos["ops"], sol.get("etapa") or "", lote)
                if en_op is None:
                    return "corregir", f"Lote {lote}: {err}."
                codigos = [en_op["codigo"]]
            else:
                en_op, codigos = None, codigos_de(datos["masters"], sol.get("etapa") or "")
                if not codigos:
                    return "corregir", f"Material {sol.get('material')}: no hay RMD en la etapa {sol.get('etapa')}."
        lineas = [texto_estado(depurar_familia(_familia(page, c), sol.get("etapa") or ""), en_op, lote) for c in codigos[:5]]
        if len(codigos) > 5:
            lineas.append(f"Hay {len(codigos) - 5} RMD más de ese material y etapa; indique el lote para ubicar el suyo.")
        return "ejecutada", "\n".join(lineas)

    m, ubicado = _ubicar(page, sol, lectura=accion != "revisar_paso")
    if m is None:
        return "corregir", ubicado
    log(ubicado)
    if accion == "revisar_paso":
        return revisar_paso(page, sol, m, simular)
    if not simular:
        doc = "la plantilla para Producción" if accion == "plantilla" else "el PDF del master"
        avisar_avance(sol["id"], texto_avance(m, sol, f"Estoy preparando {doc}; en uno o dos minutos le envío el enlace."), log)
    frame = _frame_app(page)
    if accion == "plantilla":
        _inyectar_mejoras(frame)
        r = frame.evaluate(_JS_PLANTILLA, m["codigo"])
        archivos = [(r["nombre"], r["html"].encode("utf-8"), "text/html; charset=utf-8")]
        titulo = f"Plantilla para Producción del RMD {m['codigo']} ({m['descripcion'].strip()}), con su última versión"
    else:
        from .contingencia_diaria import _JS_PDF_MASTER

        docs = frame.evaluate(_JS_PDF_MASTER, m["md_id"])
        archivos = [(f"{m['codigo']} v{m['version']} master{(' ' + d['receta']) if d.get('receta') else ''}.pdf",
                     base64.b64decode(d["b64"]), "application/pdf") for d in docs]
        titulo = f"PDF del master del RMD {m['codigo']} v{m['version']} {m['estado']} ({m['descripcion'].strip()})"
    if simular:
        return "lista", f"Simulación (no se subió nada): {titulo}; " + ", ".join(f"{n} ({len(b) // 1024} KB)" for n, b, _ in archivos)
    enlaces = [subir_archivo(sol["id"], n, b, t) for n, b, t in archivos]
    if not sol.get("rmd"):
        _sb(f"chatbot_solicitudes?id=eq.{sol['id']}", "PATCH", {"rmd": m["codigo"]})
    return "ejecutada", f"{titulo}. Puede descargarlo aquí (el enlace vence en {DIAS_ENLACE} días):\n" + "\n".join(enlaces)


def atender_una(page, sol: dict, simular: bool = False, log: Callable[[str], None] = print) -> tuple[str, str]:
    """Aplica una solicitud ya tomada. Devuelve (estado_final, resultado_en_texto)."""
    from .actions import RmdAutomation
    from .extraer import extraer

    if sol.get("tipo") in ("estado", "documento"):
        return atender_lectura(page, sol, simular, log)
    if not sol.get("automatica") or sol.get("tipo") != "cambio":
        return "revisar", "La solicitud no está marcada como cambio automático: la revisa el analista."
    # Siempre se ubica el master (con su versión) si hay lote o material: las versiones comparten el código del RMD.
    m, ubicado = None, ""
    if sol.get("op_lote") or (sol.get("material") and sol.get("etapa")) or sol.get("rmd"):
        m, ubicado = _ubicar(page, sol)
        if m is None:
            return "corregir", ubicado
        log(ubicado)
        if not simular:
            if not sol.get("rmd"):
                _sb(f"chatbot_solicitudes?id=eq.{sol['id']}", "PATCH", {"rmd": m["codigo"]})
            avisar_avance(sol["id"], texto_avance(m, sol, "Estoy aplicando el cambio en SAP (guardar y «Actualizar RMD en Línea»); "
                                                          "le aviso apenas termine."), log)
    elif not sol.get("rmd"):
        return "revisar", "La solicitud no trae lote, material ni RMD."
    rmd, version = (m["codigo"], m["version"]) if m else (str(sol["rmd"]), None)
    sol = {**sol, "rmd": rmd}
    if any(c.get("numero") or c.get("nombre") for c in sol.get("cambios") or []):
        if m is None:
            return "revisar", "Para ubicar el paso por su número hace falta el RMD, el lote o el material y la etapa."
        return atender_por_numero(page, sol, m, ubicado, simular, log)
    sp = a_spec(sol)
    sp.version = version
    snap = extraer(page, sp.rmd, procesos_menores=False, version=version)
    estado_rmd = snap.get("estado")
    if estado_rmd not in ESTADOS_RMD:
        return "corregir", f"El RMD {sp.rmd} está {estado_rmd!r}: solo se cambian Ingresados o Autorizados."
    return _planificar_y_aplicar(page, sol, sp, snap, ubicado, simular, log)


def _planificar_y_aplicar(page, sol: dict, sp: cb.Spec, snap: dict, ubicado: str, simular: bool,
                          log: Callable[[str], None]) -> tuple[str, str]:
    """Predecesor y decimales con el editor del portal (planifica, aplica, «Actualizar RMD en Línea» y verifica)."""
    from .actions import RmdAutomation
    from .extraer import extraer

    estado_rmd = snap.get("estado")
    plan = cb.planificar(sp, snap)
    _revisar_decimales(plan, snap)
    texto_plan = cb.plan_a_texto(sp, plan)
    log(texto_plan)
    if any(a.estado == cb.ERROR for a in plan):
        return "corregir", "No se pudo aplicar solo:\n" + texto_plan
    if simular:
        return "lista", "Simulación (no se tocó SAP):\n" + texto_plan

    aviso = cb.ejecutar(sp, plan, RmdAutomation(page), actualizar_en_linea=True)
    despues = cb.planificar(sp, extraer(page, sp.rmd, procesos_menores=False, version=sp.version))
    ok = all(a.estado == cb.APLICADO for a in despues)
    cb.auditar(os.environ.get("RMD_AUDITORIA", "data/auditoria.jsonl"), sp, despues,
               f"chatbot #{sol['id']}: " + ("verificado" if ok else "verificación con diferencias"))
    final = cb.plan_a_texto(sp, despues)
    linea = f"\nActualizar RMD en Línea: {aviso or 'sin aviso del portal'}"
    pre = ubicado + "\n" if ubicado else ""
    if not ok:
        return "revisar", pre + "Se aplicó pero la verificación encontró diferencias:\n" + final + linea
    return "ejecutada", pre + f"Aplicado y verificado en el RMD {sp.rmd} ({estado_rmd}):\n" + final + linea


# ---------------------------------------------------------------- pasos por su número («4.4.11», «4.4.11.1»)

TIPOS_DECIMAL_ID = {434, 438, 443, 445, 448, 450}   # Cantidad, Números, Rango, Fórmula, MuestraCC, Entrega
_RE_NUM = re.compile(r"^\d{1,2}(?:\.\d{1,3}){1,3}$")


def normalizar_numero(texto: Any) -> str:
    """«4.4.11.-», « 4.4.11. » → «4.4.11»; los ceros a la izquierda no cuentan (4.04.011 → 4.4.11)."""
    t = re.sub(r"[\s.\-:]+$", "", str(texto or "").strip())
    if not _RE_NUM.match(t):
        return ""
    return ".".join(str(int(x)) for x in t.split("."))


def _datos_pasos(page, md_id: str) -> List[dict]:
    from importlib import resources

    from .pages import base

    script = resources.files("rmd_automation").joinpath("js/pasos.js").read_text(encoding="utf-8")
    base.esperar_app(page)
    page.evaluate(script)
    return page.evaluate("(id) => window.__pasosRmd(id)", md_id)


def _corto(f: dict) -> str:
    d = " ".join(str(f.get("descr") or "").split())
    return f"{f['num']} ({d[:60]}{'…' if len(d) > 60 else ''})" if d else f["num"]


def _lista_de(snap: dict, f: dict) -> tuple[Optional[str], Optional[int]]:
    """Lista del editor (p. ej. «PROCEDIMIENTO>FABRICACION») y orden de un paso, por su código y su orden."""
    for l in cb.listas(snap):
        for i, p in enumerate(l.pasos):
            o = p.get("o")
            orden = int(o) if str(o or "").isdigit() else i + 1
            if str(p.get("cod")) == f["codigo"] and orden == f["orden"]:
                return l.nombre, orden
    return None, None


def plan_por_numero(cambios: List[dict], filas: List[dict]) -> tuple[list, list, list, list]:
    """Decide qué escribir. Devuelve (escrituras, ya_estaban, errores, predecesores):
    escrituras = [(fila, datos, texto)], predecesores = [(fila, fila_predecesor | None)]."""
    por_num = {f["num"]: f for f in filas if f.get("num")}
    escribir, ya, errores, preds = [], [], [], []
    for c in cambios:
        num = normalizar_numero(c.get("numero"))
        f = por_num.get(num)
        if not num:
            errores.append(f"el número de paso {c.get('numero')!r} no es válido (debe ser como 4.4.11)")
            continue
        if f is None:
            errores.append(f"no hay un paso {num} en este RMD")
            continue
        acc = c.get("accion")
        if acc == "quitar_cc":
            if f["cc"]:
                escribir.append((f, {"estadoCC": False}, f"{_corto(f)}: se quitó la casilla Estado CC (ahora lo registra Producción)"))
            else:
                ya.append(f"{_corto(f)}: ya no tenía la casilla Estado CC")
        elif acc == "configurar_decimal":
            dec = int(c.get("decimal"))
            if f.get("tipo") not in TIPOS_DECIMAL_ID:
                errores.append(f"el paso {num} no es un dato numérico: no lleva decimales")
            elif f.get("dec") == dec:
                ya.append(f"{_corto(f)}: ya tenía {dec} decimales")
            else:
                escribir.append((f, {"decimales": dec}, f"{_corto(f)}: decimales {f.get('dec') if f.get('dec') is not None else '(vacío)'} → {dec}"))
        elif acc == "cambiar_predecesor":
            if f["pm"]:
                errores.append(f"el {num} es un proceso menor: no tiene predecesor (se puede quitar su casilla Estado CC)")
                continue
            if c.get("sin_predecesor"):
                preds.append((f, None))
                continue
            pn = normalizar_numero(c.get("predecesor_numero"))
            fp = por_num.get(pn)
            if fp is None or fp["pm"]:
                errores.append(f"no hay un paso {pn or c.get('predecesor_numero')} en este RMD para usarlo como predecesor")
                continue
            preds.append((f, fp))
        else:
            errores.append(f"acción no automática: {acc!r}")
    return escribir, ya, errores, preds


def _palabras(t: Any) -> List[str]:
    return re.findall(r"[a-z0-9]+", _sin_tildes(str(t or "")).lower())


def _opciones(filas: List[dict], limite: int = 8) -> List[dict]:
    return [{"num": f["num"], "texto": " ".join(str(f.get("descr") or "").split())[:80]} for f in filas[:limite]]


def buscar_por_nombre(nombre: str, filas: List[dict], con_decimales: bool = True) -> List[dict]:
    """Pasos cuyo texto tiene todas las palabras del nombre («peso promedio»). Con decimales, solo datos numéricos: si el
    nombre es el del paso y el dato está en sus procesos menores, esos. Si uno se llama exactamente así, solo ese."""
    pals = _palabras(nombre)
    if not pals:
        return []
    sirve = lambda f: bool(f.get("num")) and (not con_decimales or f.get("tipo") in TIPOS_DECIMAL_ID)
    con = [f for f in filas if f.get("num") and set(pals) <= set(_palabras(f.get("descr")))]
    hallados = [f for f in con if sirve(f)]
    if not hallados and con_decimales:
        padres = {f["num"] for f in con if not f["pm"]}
        hallados = [f for f in filas if f["pm"] and sirve(f) and f["num"].rsplit(".", 1)[0] in padres]
    exactos = [f for f in hallados if _palabras(f.get("descr")) == pals]
    return exactos if len(exactos) == 1 else hallados


def _cercanos(num: str, filas: List[dict], con_decimales: bool) -> List[dict]:
    """Qué ofrecer cuando el número no sirve: sus procesos menores, o los del mismo paso, o los pasos vecinos."""
    sirve = [f for f in filas if f.get("num") and (not con_decimales or f.get("tipo") in TIPOS_DECIMAL_ID)]
    hijos = [f for f in sirve if f["num"].startswith(num + ".")]
    if hijos:
        return hijos
    padre, _, ult = num.rpartition(".")
    vecinos = [f for f in sirve if f["num"].rpartition(".")[0] == padre and f["num"] != num]
    if not vecinos and num.count(".") == 3:
        vecinos = [f for f in sirve if f["num"] == padre]
    return sorted(sorted(vecinos, key=lambda f: abs(int(f["num"].rpartition(".")[2]) - int(ult)))[:5],
                  key=lambda f: int(f["num"].rpartition(".")[2]))


def comprobar_cambios(cambios: List[dict], filas: List[dict]) -> tuple[List[dict], List[str]]:
    """Ubica los pasos pedidos por nombre y revisa cada cambio antes de tocar SAP. Devuelve (cambios, fallas): el cambio
    que no cuadra lleva `error`, `campo` (el dato por corregir) y `opciones`, para que quien pidió elija."""
    out, fallas = [], []
    for c0 in cambios:
        c = {k: v for k, v in c0.items() if k not in ("error", "campo", "opciones")}
        dec = c.get("accion") == "configurar_decimal"
        error, campo, opciones = "", "numero", []
        if not c.get("numero") and c.get("nombre"):
            hay = buscar_por_nombre(c["nombre"], filas, dec)
            if len(hay) == 1:
                c["numero"] = hay[0]["num"]
            elif hay:
                error, opciones = f"hay {len(hay)} pasos con «{c['nombre']}»", hay
            else:
                error = f"no hay un {'dato numérico' if dec else 'paso'} con el nombre «{c['nombre']}» en este RMD"
        if not error:
            errores = plan_por_numero([c], filas)[2]
            if errores:
                error, num = errores[0], normalizar_numero(c.get("numero"))
                if "como predecesor" in error:
                    campo, num, dec = "predecesor_numero", normalizar_numero(c.get("predecesor_numero")), False
                opciones = _cercanos(num, filas, dec) if num else []
        if error:
            c = {**c, "error": error, "campo": campo, "opciones": _opciones(opciones)}
            fallas.append(error)
        out.append(c)
    return out, fallas


SIN_TIPO = 446


def texto_revision(f: dict, filas: List[dict]) -> str:
    """Por qué un paso no se deja registrar, según su configuración en el RMD, y qué se puede pedir."""
    por_num = {x["num"]: x for x in filas if x.get("num")}
    num, causas, pedir = f["num"], [], []
    if f.get("tipo") in (None, SIN_TIPO):
        causas.append("No tiene tipo de dato: es un texto informativo y no lleva registro." +
                      (" Lo que se registra son sus procesos menores." if any(x["pm"] and x["num"].startswith(num + ".") and x.get("tipo") not in (None, SIN_TIPO) for x in filas) else ""))
    if f.get("cc"):
        causas.append("Tiene la casilla Estado CC: lo registra Control de Calidad, por eso a Producción no se le habilita.")
        pedir.append(f"Si lo debe registrar Producción, escriba «habilitar el {num} para Producción».")
    base = por_num.get(num.rsplit(".", 1)[0]) if f["pm"] else f
    if base and (base.get("depNum") or base.get("dep")):
        p = por_num.get(base.get("depNum") or "")
        quien = _corto(p) if p else base.get("depNum") or f"paso de código {base['dep']}"
        causas.append(f"{'Su paso' if f['pm'] else 'Depende'} {'depende ' if f['pm'] else ''}del {quien}: se activa recién cuando ese queda registrado."
                      + (" Ese paso lo registra Control de Calidad (tiene Estado CC)." if p and p.get("cc") else ""))
        pedir.append(f"Si debe registrarse antes, escriba «que el {base['num']} se registre desde el» y el número del paso.")
    if not causas:
        causas.append("En el RMD está bien configurado: tiene tipo de dato, no depende de otro paso y lo registra Producción. "
                      "Cierre la orden y vuelva a abrirla para que tome la configuración.")
        pedir.append("Si sigue igual, escriba «consultar al analista» y cuénteme qué aparece en la pantalla.")
    return "\n".join([f"Paso {_corto(f)}."] + [f"- {c}" for c in causas] + pedir)


def revisar_paso(page, sol: dict, m: dict, simular: bool = False) -> tuple[str, str]:
    """«No se activa el paso 4.4.18»: lee su configuración y dice la causa. No escribe nada en SAP."""
    filas = _datos_pasos(page, m["md_id"])
    cambios, textos, fallas = [], [], []
    for c0 in sol.get("cambios") or []:
        c = {k: v for k, v in c0.items() if k not in ("error", "campo", "opciones")}
        num = normalizar_numero(c.get("numero"))
        f = next((x for x in filas if num and x.get("num") == num), None)
        hay = buscar_por_nombre(c.get("nombre"), filas, False) if not c.get("numero") else []
        if f or len(hay) == 1:
            textos.append(texto_revision(f or hay[0], filas))
        elif not c.get("numero"):
            c.update(error=(f"hay {len(hay)} pasos" if hay else "no hay un paso") + f" con «{c.get('nombre')}»" + ("" if hay else " en este RMD"),
                     campo="numero", opciones=_opciones(hay))
            fallas.append(c["error"])
        else:
            c.update(error=f"no hay un paso {num or c.get('numero')} en este RMD", campo="numero",
                     opciones=_opciones(_cercanos(num, filas, False)) if num else [])
            fallas.append(c["error"])
        cambios.append(c)
    if fallas:
        if not simular:
            _sb(f"chatbot_solicitudes?id=eq.{sol['id']}", "PATCH", {"cambios": cambios})
        return "corregir", "No se pudo revisar:\n" + _con_x(fallas)
    return "ejecutada", f"Revisé el RMD {m['codigo']} v{m['version']} {m['estado']} ({m['descripcion'].strip()}).\n" + "\n".join(textos)


def _con_x(errores: List[str], accion: str = "paso") -> str:
    # Mismo formato que plan_a_texto: status-rmd saca de aquí el motivo en palabras simples (líneas «✗»).
    return "\n".join(f" ✗ {i}. {accion}: {e} [error]" for i, e in enumerate(errores, 1))


def actualizar_en_linea(page, m: dict) -> str:
    """Abre la versión ubicada y pulsa «Actualizar RMD en Línea» (regla de Carlos: así llega a la OP en proceso)."""
    from .actions import RmdAutomation

    editor = RmdAutomation(page).editor_de_rmd(m["codigo"], m["version"])
    try:
        return editor.actualizar_rmd_en_linea()
    finally:
        editor.cerrar_editor()


def atender_por_numero(page, sol: dict, m: dict, ubicado: str, simular: bool,
                       log: Callable[[str], None]) -> tuple[str, str]:
    """Pasos indicados por su número del registro. Estado CC y decimales se escriben como el Grabar del portal
    (MERGE de la fila de MD_ES_PASO / MD_ES_PASO_INSUMO_PASO); el predecesor, con el editor."""
    from .extraer import extraer

    if m.get("estado") not in ESTADOS_RMD:
        return "corregir", f"El RMD {m['codigo']} v{m['version']} está {m.get('estado')!r}: solo se cambian Ingresados o Autorizados."
    pre = ubicado + "\n" if ubicado else ""
    filas = _datos_pasos(page, m["md_id"])
    cambios, fallas = comprobar_cambios(sol.get("cambios") or [], filas)
    if not simular and (fallas or cambios != sol.get("cambios")):  # el error de cada uno, o el paso que se halló por su nombre
        _sb(f"chatbot_solicitudes?id=eq.{sol['id']}", "PATCH", {"cambios": cambios})
    if fallas:
        return "corregir", pre + "No se pudo aplicar solo:\n" + _con_x(fallas)
    escribir, ya, errores, preds = plan_por_numero(cambios, filas)
    if errores:
        return "revisar", pre + "No se pudo aplicar solo:\n" + _con_x(errores)
    if preds:  # predecesor: al editor, con la lista y el orden de cada paso
        snap = extraer(page, m["codigo"], procesos_menores=False, version=m["version"])
        legado, faltan = [], []
        for f, fp in preds:
            lista, orden = _lista_de(snap, f)
            if not lista:
                faltan.append(f"no ubiqué el paso {f['num']} en el editor del RMD")
                continue
            c: Dict[str, Any] = {"accion": "cambiar_predecesor", "lista": lista, "paso": "", "orden_paso": orden}
            if fp is None:
                c["sin_predecesor"] = True
            else:
                lp, op = _lista_de(snap, fp)
                if not lp:
                    faltan.append(f"no ubiqué el paso {fp['num']} en el editor del RMD")
                    continue
                c["predecesor_orden"] = op
                if lp != lista:
                    c["predecesor_lista"] = lp
            legado.append(c)
        if faltan:
            return "revisar", pre + "No se pudo aplicar solo:\n" + _con_x(faltan)
        sp = a_spec({**sol, "cambios": legado})
        sp.version = m["version"]
        return _planificar_y_aplicar(page, sol, sp, snap, ubicado, simular, log)

    lineas = [t for _, _, t in escribir] + ya
    log("\n".join(lineas) or "nada que cambiar")
    if simular:
        return "lista", "Simulación (no se tocó SAP):\n" + "\n".join(lineas)
    if not escribir:
        return "ejecutada", pre + f"No hizo falta cambiar nada en el RMD {m['codigo']} v{m['version']}:\n" + "\n".join(ya)
    for f, datos, _ in escribir:
        page.evaluate("([t, i, d]) => window.__escribirPaso(t, i, d)", [f["tabla"], f["id"], datos])
    despues = {f["id"]: f for f in _datos_pasos(page, m["md_id"])}
    mal = [f["num"] for f, datos, _ in escribir
           if any((despues.get(f["id"]) or {}).get({"estadoCC": "cc", "decimales": "dec"}[k]) != v for k, v in datos.items())]
    aviso = actualizar_en_linea(page, m)
    cb.auditar(os.environ.get("RMD_AUDITORIA", "data/auditoria.jsonl"), cb.Spec(m["codigo"], sol.get("resumen", ""), []), [],
               f"chatbot #{sol['id']} v{m['version']}: " + "; ".join(lineas) + (f"; sin verificar: {', '.join(mal)}" if mal else "; verificado"))
    linea = f"\nActualizar RMD en Línea: {aviso or 'sin aviso del portal'}"
    if mal:
        return "revisar", pre + _con_x([f"se guardó el paso {n} pero al volver a leerlo no quedó como se pidió" for n in mal]) + linea
    return "ejecutada", pre + f"Aplicado y verificado en el RMD {m['codigo']} v{m['version']} ({m['estado']}):\n" + "\n".join(lineas) + linea


def atender(limite: int = 5, simular: bool = False, log: Callable[[str], None] = print, esperar: int = 0) -> int:
    """Toma las solicitudes `lista`, inicia sesión una sola vez y las aplica. Devuelve cuántas atendió.

    Con `esperar` (segundos), después de atender sigue atento con la sesión abierta: lo que se pida en ese rato se
    atiende en segundos, sin volver a preparar el servidor ni a iniciar sesión (cada espera vuelve a empezar al atender
    algo; tope de 20 minutos en total, antes de que venza la sesión del portal)."""
    import time

    from .browser import rmd_session
    from .config import load_config

    filas = pendientes(limite)
    if not filas:
        log("No hay solicitudes listas para ejecutar.")
        return 0
    atendidas = 0
    inicio = time.monotonic()
    with rmd_session(load_config()) as page:
        while True:
            atendidas += _atender_filas(page, filas, simular, log)
            if not esperar or simular:
                break
            filas = []
            hasta = time.monotonic() + esperar
            while not filas and time.monotonic() < hasta and time.monotonic() - inicio < 20 * 60:
                time.sleep(4)
                try:
                    filas = pendientes(limite)
                except Exception:
                    filas = []
            if not filas:
                break
            log(f"#atento: {len(filas)} solicitud(es) nueva(s)")
    return atendidas


def _atender_filas(page, filas: List[dict], simular: bool, log: Callable[[str], None]) -> int:
    atendidas = 0
    for fila in filas:
        sol = fila if simular else tomar(fila["id"])
        if sol is None:
            continue  # la tomó otro ejecutor
        log(f"Solicitud #{sol['id']} — RMD {sol.get('rmd')}: {sol.get('resumen', '')}")
        for intento in (1, 2):  # un tropiezo del portal se reintenta una vez: cada intento relee el RMD y no repite lo ya hecho
            try:
                estado, resultado = atender_una(page, sol, simular, log)
                break
            except Exception as e:
                estado, resultado = "revisar", f"Error al aplicar: {str(e)[:500]}"
                try:  # deja el portal en la pantalla principal
                    from .pages.rmd_editor import RmdEditor

                    RmdEditor(page).cerrar_editor()
                except Exception:
                    pass
                if intento == 1:
                    log(f"#{sol['id']}: reintento")
        log(f"#{sol['id']} → {estado}")
        if not simular:
            terminar(sol["id"], estado, resultado)
            notificar(sol["id"])
        atendidas += 1
    return atendidas


RMD_PRUEBA = "2202609013"  # RMD de pruebas (Fabricación)


def autoprueba(codigo: str = RMD_PRUEBA, log: Callable[[str], None] = print) -> bool:
    """Prueba de punta a punta sin escribir nada en SAP ni en Supabase: inicia sesión, ubica el RMD por su código, lee
    la numeración de sus pasos y por qué se activan o no, y arma en memoria la plantilla para Producción y el PDF del master (no se suben).
    Solo imprime el nombre de cada prueba, si pasó y cuánto tardó (el registro de GitHub Actions es público)."""
    import time

    from .browser import rmd_session
    from .config import load_config
    from .pages import base

    resultado = {"ok": True}

    def exigir(cond: Any, motivo: str) -> Any:
        if not cond:
            raise RuntimeError(motivo)
        return cond

    def medir(nombre: str, fn: Callable[[], Any]) -> Any:
        t = time.monotonic()
        try:
            r = fn()
            log(f"#autoprueba {nombre}: ok ({time.monotonic() - t:.1f} s)")
            return r
        except Exception as e:
            resultado["ok"] = False
            log(f"#autoprueba {nombre}: falló, {type(e).__name__} ({time.monotonic() - t:.1f} s)")
            return None

    t0 = time.monotonic()
    try:
        with rmd_session(load_config()) as page:
            log(f"#autoprueba inicio de sesión: ok ({time.monotonic() - t0:.1f} s)")
            medir("app Configuración", lambda: base.esperar_app(page))
            fam = medir("ubicar el RMD por su código", lambda: exigir(_familia(page, codigo), "sin versiones"))
            # Para leer da igual el estado: la vigente, la última Ingresada o, si no hay, la versión más alta.
            m = medir("elegir la versión", lambda: exigir(elegir_de_codigo(fam or [], [], "", "", lectura=True)[0]
                                                         or max(fam or [], key=lambda x: x["version"], default=None), "sin versión"))
            if m:
                estado = m.get("estado") if m.get("estado") in ("Autorizado", "Ingresado", "Suspendido", "Inactivo") else "otro"
                log(f"#autoprueba versión usada: {estado}")
            if m:
                filas = medir("numeración de los pasos", lambda: exigir(_datos_pasos(page, m["md_id"]), "sin pasos")) or []
                medir("predecesor de los pasos", lambda: exigir(any(f.get("depNum") for f in filas), "sin predecesores"))
                medir("revisión de cada paso", lambda: [exigir(texto_revision(f, filas), "vacía") for f in filas if f.get("num")])
                medir("pasos por su nombre", lambda: exigir(all(f in buscar_por_nombre(f["descr"], [f]) for f in filas
                                                                if f.get("num") and f.get("tipo") in TIPOS_DECIMAL_ID and _palabras(f.get("descr"))), "sin hallar"))
                frame = medir("marco de la app", lambda: _frame_app(page))
                if frame:
                    medir("mejoras de interfaz", lambda: _inyectar_mejoras(frame))
                    medir("plantilla para Producción, en memoria",
                          lambda: exigir(len((frame.evaluate(_JS_PLANTILLA, m["codigo"]) or {}).get("html") or "") > 1000, "plantilla vacía"))
                    from .contingencia_diaria import _JS_PDF_MASTER

                    medir("PDF del master, en memoria",
                          lambda: exigir(all(len(d.get("b64") or "") > 1000 for d in exigir(frame.evaluate(_JS_PDF_MASTER, m["md_id"]), "sin PDF")), "PDF vacío"))
    except Exception as e:
        log(f"#autoprueba inicio de sesión: falló, {type(e).__name__} ({time.monotonic() - t0:.1f} s)")
        return False
    log(f"#autoprueba total: {'todo ok' if resultado['ok'] else 'con fallas'} ({time.monotonic() - t0:.1f} s)")
    return resultado["ok"]


def probar_login(log: Callable[[str], None] = print) -> bool:
    """Solo inicia sesión y comprueba que carga la app Configuración (no lee ni escribe ningún RMD)."""
    from .browser import rmd_session
    from .config import load_config
    from .pages import base

    try:
        with rmd_session(load_config()) as page:
            try:
                base.esperar_app(page)
            except Exception as e:
                log(f"#login → falló: {type(e).__name__}: {str(e).splitlines()[0][:200]}")
                for linea in describir_pantalla(page):
                    log(f"#login   {linea}")
                return False
            log("#login → ok: la app Configuración cargó con la cuenta configurada")
            return True
    except Exception as e:
        log(f"#login → falló: {type(e).__name__}: {str(e).splitlines()[0][:300]}")
        return False


def describir_pantalla(page) -> List[str]:
    """Dónde se quedó el navegador, sin datos personales: dominio y ruta (sin parámetros), título,
    mensajes de error visibles y qué campos/botones hay (solo sus etiquetas). Para el registro público."""
    import re

    out: List[str] = []
    try:
        u = urllib.parse.urlsplit(page.url)
        out.append(f"pantalla: {u.netloc}{u.path}")
        out.append(f"título: {page.title()[:120]}")
        js = """() => {
          const vis = (e) => e.getClientRects().length > 0;
          const txt = (e) => (e.innerText || e.value || e.getAttribute('aria-label') || e.getAttribute('placeholder') || '').trim().replace(/\\s+/g, ' ').slice(0, 90);
          const avisos = [...document.querySelectorAll('[role=alert],.error,.errorMessage,[class*=rror],[id*=rror],[class*=message],h1,h2')]
            .filter(vis).map(txt).filter(Boolean);
          const campos = [...document.querySelectorAll('input:not([type=hidden])')].filter(vis)
            .map((e) => `${e.type}:${e.getAttribute('placeholder') || e.getAttribute('aria-label') || e.name || ''}`);
          const botones = [...document.querySelectorAll('button,input[type=submit],a[role=button]')].filter(vis).map(txt).filter(Boolean);
          const iframes = [...document.querySelectorAll('iframe')].map((f) => { try { return new URL(f.src).host; } catch (e) { return ''; } });
          return { avisos: [...new Set(avisos)].slice(0, 6), campos: campos.slice(0, 8), botones: [...new Set(botones)].slice(0, 10), iframes };
        }"""
        d = page.evaluate(js)
        correo = re.compile(r"[\w.+-]+@[\w-]+(\.[\w-]+)+")
        limpiar = lambda t: correo.sub("<correo>", t)
        out += [f"aviso: {limpiar(t)}" for t in d["avisos"]]
        out.append("campos: " + ", ".join(d["campos"]))
        out.append("botones: " + limpiar(", ".join(d["botones"])))
        out.append("iframes: " + ", ".join(d["iframes"]))
    except Exception as e:  # el diagnóstico no debe tapar el error original
        out.append(f"(no se pudo describir la pantalla: {type(e).__name__})")
    return out
