"""Masters del portal en vivo para el asistente de RMD (status-rmd, `/asistente`).

Status RMD guarda el maestro completo cuando alguien pulsa «Enviar a Status RMD». Este módulo lee SAP y deja en Supabase
solo las versiones que cambiaron desde esa sincronización; el asistente las pone encima de lo guardado. Mientras haya
alguien usando el asistente vuelve a leer cada pocos segundos; al dejar de usarse, termina. Solo lectura en SAP.

Se guarda en `chatbot_conversaciones` (cerrada a la clave pública), en tres filas que no son conversaciones:
- `sistema-masters`        los cambios, comprimidos: { v, base, generado, __gz }
- `sistema-masters-pulso`  hora de la última lectura de SAP
- `sistema-masters-uso`    hora en que alguien usó el asistente por última vez (la escribe el asistente)
"""
from __future__ import annotations

import base64
import gzip
import json
import re
import time
from datetime import datetime, timezone
from typing import Any, Callable, Optional

from .solicitudes import _frame_app, _sb

FILA, PULSO, USO = "sistema-masters", "sistema-masters-pulso", "sistema-masters-uso"
CADA_S = 5              # entre lecturas de lo que cambió
COMPLETO_S = 2 * 60     # entre comparaciones de todo el maestro
PULSO_S = 15            # entre anotaciones de la hora de lectura, si no hay cambios
SIN_USO_S = 4 * 60      # sin nadie en el asistente: termina
SESION_S = 25 * 60      # el portal cierra la sesión a los 35-40 min: se entra de nuevo antes
MAX_FALLAS = 3


def _ahora() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def _segundos_desde(iso: Optional[str]) -> float:
    if not iso:
        return float("inf")
    return (datetime.now(timezone.utc) - datetime.fromisoformat(iso.replace("Z", "+00:00"))).total_seconds()


def _guardar(contacto: str, mensajes: Any) -> None:
    _sb("chatbot_conversaciones", "POST", {"contacto": contacto, "huella": "masters", "mensajes": mensajes, "actualizado": _ahora()},
        "resolution=merge-duplicates")


def _visto(contacto: str) -> float:
    filas = _sb(f"chatbot_conversaciones?contacto=eq.{contacto}&select=actualizado")
    return _segundos_desde(filas[0]["actualizado"]) if filas else float("inf")


def hace_falta() -> bool:
    """Alguien está usando el asistente y nadie más está leyendo SAP."""
    return _visto(USO) < SIN_USO_S and _visto(PULSO) > 60


def descomprimir(v: Any) -> Any:
    if isinstance(v, dict) and isinstance(v.get("__gz"), str):
        return json.loads(gzip.decompress(base64.b64decode(v["__gz"])).decode("utf-8"))
    return v


def comprimir(v: Any) -> dict:
    return {"__gz": base64.b64encode(gzip.compress(json.dumps(v, ensure_ascii=False, separators=(",", ":")).encode("utf-8"), mtime=0)).decode("ascii")}


def _version_base() -> str:
    filas = _sb("rmd_dashboard_kv?select=key,updated_at&key=in.(val_rmd_preciso,val_rmd_autorizados_detalle)")
    return "|".join(sorted(f"{f['key']}={f['updated_at']}" for f in filas or []))


def base_para_comparar(preciso: Any, detalle: Any) -> dict:
    """[[clave, estado, Producción Estado]…] de lo que tiene Status RMD, y cuándo se leyó de SAP."""
    filas = (preciso or {}).get("filas") or []
    generado = (preciso or {}).get("generado")
    if not filas or not generado:
        raise RuntimeError("Status RMD no tiene el maestro de SAP («Enviar a Status RMD»)")
    prod = {}
    for d in detalle or []:
        prod[f"{d.get('codigo') or ''}|{d.get('solicitud') or ''}|{d.get('version') or 0}|{d.get('etapa') or ''}"] = d.get("produccionEstado") or ""
    salida = []
    for f in filas:
        clave = f"{f[0] or ''}|{f[10] or ''}|{f[2] or 0}|{f[4] or ''}"
        salida.append([clave, f[3] or "", prod.get(clave, "")])
    return {"filas": salida, "generado": int(datetime.fromisoformat(str(generado).replace("Z", "+00:00")).timestamp() * 1000)}


def _leer_base() -> dict:
    valores = {f["key"]: descomprimir(f["value"]) for f in _sb("rmd_dashboard_kv?select=key,value&key=in.(val_rmd_preciso,val_rmd_autorizados_detalle)")}
    return base_para_comparar(valores.get("val_rmd_preciso"), valores.get("val_rmd_autorizados_detalle"))


def _script() -> str:
    """El lector y, del userscript, las funciones con que «Enviar a Status RMD» arma el flujo y los nombres."""
    from importlib import resources
    from pathlib import Path

    us = (Path(__file__).resolve().parents[2] / "tampermonkey" / "rmd-ui-mejoras.user.js").read_text(encoding="utf-8")

    def tramo(patron: str) -> str:
        m = re.search(patron, us, re.S)
        if not m:
            raise RuntimeError("el userscript cambió: no encuentro las funciones del flujo de Producción")
        return m.group(0)

    piezas = [
        "const norm = (t) => (t || '').replace(/\\s+/g, ' ').trim();",
        tramo(r"  const USUARIOS_VISIBLES = .*?\n  const usuarioVisible = [^\n]*\n"),
        tramo(r"  function nombreDe\(u\) \{.*?\n  \}\n"),
        tramo(r"  // ==FLUJO-PROD-INICIO==.*?// ==FLUJO-PROD-FIN=="),
        "window.__nombreDe = nombreDe; window.flujoProdDeMD = flujoProdDeMD;",
    ]
    lector = resources.files("rmd_automation").joinpath("js/masters.js").read_text(encoding="utf-8")
    return "(() => {\n" + "\n".join(piezas) + "\n})();\n" + lector


def _publicar(r: dict, base: str) -> bool:
    """Guarda los cambios si hay algo nuevo. Anota la hora de la lectura (sin cambios, cada tanto)."""
    nuevo = r.get("filas") is not None
    if nuevo:
        _guardar(FILA, {"v": 1, "base": base, "generado": _ahora(), **comprimir({"filas": r["filas"], "quitadas": r["quitadas"]})})
    if nuevo or r.get("pulso", True):
        _guardar(PULSO, {"total": r["total"]})
    return nuevo


def _sesion(frame, log: Callable[[str], None], una_vez: bool) -> bool:
    """Lee SAP hasta que nadie use el asistente (True) o toque renovar la sesión (False)."""
    frame.evaluate(_script())
    inicio, completo, version, base, enviado, pulso = time.monotonic(), float("-inf"), "", {}, None, float("-inf")
    while True:
        ahora, actual = time.monotonic(), _version_base()
        if actual != version or ahora - completo > COMPLETO_S:
            if actual != version:  # la base pesa: solo se baja cuando alguien sincronizó Status RMD
                base, version, enviado = _leer_base(), actual, None
            r = frame.evaluate("(b) => window.__masters.comparar(b)", base)
            completo = ahora
            contenido = [r["filas"], r["quitadas"]]
            if contenido == enviado:
                r["filas"] = None
            else:
                enviado = contenido
                log(f"#masters comparación completa: {r['total']} leídos, {len(r['filas'])} distintos ({time.monotonic() - ahora:.1f} s)")
        else:
            r = frame.evaluate("() => window.__masters.cambios()")
            if r["filas"] is not None:
                enviado = [r["filas"], r["quitadas"]]
                log(f"#masters {r['leidas']} con cambios ({time.monotonic() - ahora:.1f} s)")
        r["pulso"] = ahora - pulso > PULSO_S
        if _publicar(r, version) or r["pulso"]:
            pulso = ahora
        if una_vez or _visto(USO) > SIN_USO_S:
            return True
        if time.monotonic() - inicio > SESION_S:
            return False
        time.sleep(CADA_S)


def en_vivo(una_vez: bool = False, max_horas: float = 5.3, log: Callable[[str], None] = print) -> bool:
    from .browser import rmd_session
    from .config import load_config

    tope, fallas = time.monotonic() + max_horas * 3600, 0
    while time.monotonic() < tope:
        inicio = time.monotonic()
        try:
            with rmd_session(load_config()) as page:
                if _sesion(_frame_app(page), log, una_vez):
                    log("#masters termina: nadie está usando el asistente" if not una_vez else "#masters listo")
                    return True
            fallas = 0
        except Exception as e:
            fallas = 1 if time.monotonic() - inicio > 5 * 60 else fallas + 1
            log(f"#masters falló, {type(e).__name__} (intento {fallas})")
            if fallas >= MAX_FALLAS:
                return False
            time.sleep(5 * fallas)
    return True


def probar(log: Callable[[str], None] = print) -> bool:
    """Lee SAP y Status RMD y dice cuánto cambió y cuánto tarda, sin guardar nada (registro público: solo cuentas)."""
    from .browser import rmd_session
    from .config import load_config

    try:
        with rmd_session(load_config()) as page:
            frame = _frame_app(page)
            frame.evaluate(_script())
            base = _leer_base()
            dias = (time.time() - base["generado"] / 1000) / 86400
            log(f"#masters base de Status RMD: {len(base['filas'])} versiones, de hace {dias:.1f} días")
            for nombre in ("comparación completa", "comparación completa, otra vez", "solo lo que cambió"):
                t = time.monotonic()
                r = frame.evaluate("([c, b]) => (c ? window.__masters.cambios() : window.__masters.comparar(b))",
                                   [nombre.startswith("solo"), None if nombre.startswith("solo") else base])
                filas = r["filas"] or []
                estados: dict = {}
                for f in filas:
                    estados[f["estado"]] = estados.get(f["estado"], 0) + 1
                log(f"#masters {nombre}: {time.monotonic() - t:.1f} s; {r['total']} en SAP, {r['leidas']} leídos en detalle, {len(filas)} distintos {estados}, "
                    f"{len(r['quitadas'])} ya no están; {len(comprimir({'filas': filas})['__gz']) // 1024} KB; con flujo {sum(1 for f in filas if f['flujo'])}, sin planta {sum(1 for f in filas if not f['planta'])}")
        return True
    except Exception as e:
        linea = re.sub(r"https?://\S+|[\w.+-]+@\S+", "…", str(e).splitlines()[0])[:160] if str(e) else ""
        log(f"#masters falló, {type(e).__name__}: {linea}")
        return False
