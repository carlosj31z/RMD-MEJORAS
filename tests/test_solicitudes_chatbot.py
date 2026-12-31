"""«Habilitar el paso» (cambiar_predecesor) y la traducción de las solicitudes del chatbot (sin portal)."""
from __future__ import annotations

import pytest

from rmd_automation import cambios as cb
from rmd_automation import solicitudes as so
from tests.test_comparar_reglas import snap_base


def spec(*cambios):
    return cb.Spec("1", "prueba", list(cambios))


def test_habilitar_paso_con_predecesor_mas_antiguo():
    snap = snap_base()  # MOLER LA MEZCLA (#4) depende de 1002 (2)
    fab = snap["structs"][3]["etq"][1]["p"]
    sp = spec({"accion": "cambiar_predecesor", "lista": "PROCEDIMIENTO>FABRICACION",
               "paso": "FECHA / HORA FINAL DE LA FABRICACION", "predecesor": "INICIO DE LA FABRICACION"})
    a = cb.planificar(sp, snap)[0]
    assert a.estado == cb.PENDIENTE, a.mensajes
    assert a.params["_orden_paso"] == 5 and a.params["_pred"] == (fab[1]["cod"], 2)
    fab[4]["dep"] = f"{fab[1]['cod']} (2)"
    assert cb.planificar(sp, snap)[0].estado == cb.APLICADO


def test_sin_predecesor_y_reglas():
    snap = snap_base()
    sin = spec({"accion": "cambiar_predecesor", "lista": "FABRICACION", "paso": "MOLER LA MEZCLA", "sin_predecesor": True})
    assert cb.planificar(sin, snap)[0].estado == cb.PENDIENTE
    # el predecesor debe ser anterior
    despues = spec({"accion": "cambiar_predecesor", "lista": "FABRICACION", "paso": "MOLER LA MEZCLA",
                    "predecesor": "FINAL DE LA FABRICACION"})
    assert cb.planificar(despues, snap)[0].estado == cb.ERROR
    # un Sin tipo de dato no es predecesor
    sintipo = spec({"accion": "cambiar_predecesor", "lista": "FABRICACION", "paso": "MOLER LA MEZCLA", "predecesor": "MOLIENDA"})
    assert cb.planificar(sintipo, snap)[0].estado == cb.ERROR
    # Rendimiento no lleva predecesor
    rend = spec({"accion": "cambiar_predecesor", "lista": "RENDIMIENTO", "paso": "ENTREGADA", "predecesor": "MUESTRA"})
    assert cb.planificar(rend, snap)[0].estado == cb.ERROR


def test_predecesor_en_otra_etiqueta_y_ambiguo():
    snap = snap_base()
    otra = spec({"accion": "cambiar_predecesor", "lista": "FABRICACION", "paso": "FINAL DE LA FABRICACION",
                 "predecesor": "VERIFICAR DESPEJE"})
    a = cb.planificar(otra, snap)[0]
    assert a.estado == cb.PENDIENTE and a.params["_pred"][1] == 2
    amb = spec({"accion": "cambiar_predecesor", "lista": "FABRICACION", "paso": "MOLER LA MEZCLA", "predecesor": "FECHA / HORA"})
    assert cb.planificar(amb, snap)[0].estado == cb.ERROR  # INICIO y FINAL en la misma lista


def test_paso_por_orden():
    snap = snap_base()
    sp = spec({"accion": "cambiar_predecesor", "lista": "FABRICACION", "paso": "MOLER", "orden_paso": 4,
               "predecesor": "INICIO DE LA FABRICACION", "predecesor_orden": 2})
    assert cb.planificar(sp, snap)[0].estado == cb.APLICADO  # ya depende de (2)
    mal = spec({"accion": "cambiar_predecesor", "lista": "FABRICACION", "paso": "MOLER", "orden_paso": 5, "sin_predecesor": True})
    assert cb.planificar(mal, snap)[0].estado == cb.ERROR  # el #5 no es MOLER


def test_a_spec_traduce_y_rechaza():
    sol = {"id": 7, "rmd": "2202609013", "resumen": "x", "cambios": [
        {"accion": "cambiar_predecesor", "lista": "PROCEDIMIENTO>FABRICACION", "paso": "MOLER", "sin_predecesor": True},
        {"accion": "configurar_decimal", "lista": "RENDIMIENTO", "paso": "ENTREGADA", "decimal": 2},
    ]}
    sp = so.a_spec(sol)
    assert [c["accion"] for c in sp.cambios] == ["cambiar_predecesor", "configurar_paso"]
    assert sp.cambios[1]["decimal"] == 2 and "Solicitud #7" in sp.descripcion
    with pytest.raises(ValueError):
        so.a_spec({"id": 1, "rmd": "1", "cambios": [{"accion": "autorizar"}]})
    with pytest.raises(ValueError):
        so.a_spec({"id": 1, "rmd": "1", "cambios": []})


def test_decimales_solo_en_datos_numericos():
    snap = snap_base()
    sp = so.a_spec({"id": 1, "rmd": "1", "cambios": [
        {"accion": "configurar_decimal", "lista": "FABRICACION", "paso": "MOLER LA MEZCLA", "decimal": 2}]})
    plan = cb.planificar(sp, snap)
    so._revisar_decimales(plan, snap)
    assert plan[0].estado == cb.ERROR and "Realizado por" in plan[0].mensajes[0]


def test_bot_guiado_solo_ordenes_y_otra_lista():
    """El bot guiado manda solo la lista y los números de orden (sin textos)."""
    snap = snap_base()
    fab = snap["structs"][3]["etq"][1]["p"]
    doc = snap["structs"][3]["etq"][0]["p"]
    misma = spec({"accion": "cambiar_predecesor", "lista": "PROCEDIMIENTO>FABRICACION", "paso": "", "orden_paso": 5,
                  "predecesor_orden": 2})
    a = cb.planificar(misma, snap)[0]
    assert a.estado == cb.PENDIENTE, a.mensajes
    assert a.params["_orden_paso"] == 5 and a.params["_pred"] == (fab[1]["cod"], 2)
    otra = spec({"accion": "cambiar_predecesor", "lista": "PROCEDIMIENTO>FABRICACION", "paso": "", "orden_paso": 5,
                 "predecesor_orden": 2, "predecesor_lista": "PROCEDIMIENTO>DOCUMENTACION"})
    a = cb.planificar(otra, snap)[0]
    assert a.estado == cb.PENDIENTE and a.params["_pred"] == (doc[1]["cod"], 2)
    # nombre aproximado de la lista (si es único)
    aprox = spec({"accion": "cambiar_predecesor", "lista": "FABRICA", "paso": "", "orden_paso": 5, "predecesor_orden": 2,
                  "predecesor_lista": "DOCUMENTA"})
    assert cb.planificar(aprox, snap)[0].estado == cb.PENDIENTE
    sin_lista = spec({"accion": "cambiar_predecesor", "lista": "FABRICACION", "paso": "", "orden_paso": 5,
                      "predecesor_orden": 2, "predecesor_lista": "ENVASE"})
    assert cb.planificar(sin_lista, snap)[0].estado == cb.ERROR


def test_decimales_por_orden():
    snap = snap_base()
    sol = {"id": 9, "rmd": "1", "resumen": "x", "cambios": [
        {"accion": "configurar_decimal", "lista": "PROCEDIMIENTO>RENDIMIENTO", "paso": "", "orden_paso": 3, "decimal": 2}]}
    plan = cb.planificar(so.a_spec(sol), snap)
    so._revisar_decimales(plan, snap)
    assert plan[0].estado in (cb.PENDIENTE, cb.APLICADO), plan[0].mensajes
    assert plan[0].params["_orden_paso"] == 3
    malo = {**sol, "cambios": [{"accion": "configurar_decimal", "lista": "PROCEDIMIENTO>FABRICACION", "paso": "",
                                "orden_paso": 4, "decimal": 2}]}
    plan = cb.planificar(so.a_spec(malo), snap)
    so._revisar_decimales(plan, snap)
    assert plan[0].estado == cb.ERROR  # «Realizado por» no es numérico


MASTERS = [
    {"md_id": "a1", "codigo": "2202600001", "version": 3, "etapa": "FABRICACION", "principal": "2202600001", "estado": "Autorizado", "descripcion": "X"},
    {"md_id": "a2", "codigo": "2202600002", "version": 4, "etapa": "FABRICACION", "principal": "2202600001", "estado": "Ingresado", "descripcion": "X"},
    {"md_id": "a0", "codigo": "2202600000", "version": 2, "etapa": "FABRICACION", "principal": "2202600001", "estado": "Suspendido", "descripcion": "X"},
    {"md_id": "b1", "codigo": "2202600010", "version": 1, "etapa": "ENVASE", "principal": "2202600010", "estado": "Autorizado", "descripcion": "X"},
    {"md_id": "c1", "codigo": "2202600020", "version": 1, "etapa": "INSPECCIÓN", "principal": "2202600020", "estado": "Autorizado", "descripcion": "X"},
]


def test_ubicar_rmd_por_material_etapa_y_lote():
    m, err = so.elegir_rmd(MASTERS, [], "FABRICACION")
    assert m["codigo"] == "2202600001" and not err  # vigente = última Autorizada
    m, _ = so.elegir_rmd(MASTERS, [], "INSPECCION")  # sin tilde igual coincide
    assert m["codigo"] == "2202600020"
    # con lote: manda «Ver OP» (aquí la OP corre en la versión Ingresada)
    m, _ = so.elegir_rmd(MASTERS, [{"md_id": "a2", "orden": "2100000001", "lote": "L123"}], "FABRICACION", "L123")
    assert m["codigo"] == "2202600002"
    m, err = so.elegir_rmd(MASTERS, [{"md_id": "b1", "orden": "1", "lote": "L9"}], "FABRICACION", "L9")
    assert m is None and "Ver OP" in err
    assert so.elegir_rmd(MASTERS, [], "ACONDICIONADO")[0] is None
    dos = MASTERS + [{"md_id": "d1", "codigo": "2202600030", "version": 1, "etapa": "ENVASE", "principal": "2202600030", "estado": "Autorizado", "descripcion": "Y"}]
    m, err = so.elegir_rmd(dos, [], "ENVASE")
    assert m is None and "lote" in err


def test_ubicar_rmd_solo_con_lote():
    """Con el lote basta: los masters vienen de las OP de ese lote (sin material ni etapa)."""
    ops = [{"md_id": "a2", "orden": "2100000001", "lote": "L123"}]
    m, err = so.elegir_rmd([x for x in MASTERS if x["md_id"] == "a2"], ops, "", "L123")
    assert m["codigo"] == "2202600002" and not err
    m, err = so.elegir_rmd([], [], "", "L999")
    assert m is None and "Ver OP" in err


def test_estado_del_rmd():
    fam = [
        {"codigo": "2202600001", "version": 3, "estado": "Ingresado", "descripcion": "X", "etapa": "FABRICACION", "planta": "LIMA"},
        {"codigo": "2202600001", "version": 2, "estado": "Autorizado", "descripcion": "X", "fecha_autorizacion": "2026-10-02"},
        {"codigo": "2202600001", "version": 1, "estado": "Suspendido", "descripcion": "X"},
    ]
    t = so.texto_estado(fam, {"version": 2}, "L123")
    assert "última versión es la v3, Ingresado" in t and "vigente (última Autorizada) es la v2, autorizada el 02/10/2026" in t
    assert "lote L123 se trabaja con la v2" in t
    assert "Es la vigente" in so.texto_estado(fam[1:2])
    assert "No tiene una versión Autorizada" in so.texto_estado([fam[0]])
    assert so.codigos_de(MASTERS, "FABRICACION")[0] in {m["codigo"] for m in MASTERS}


class _Pagina:
    """Página falsa: responde a las lecturas de ubicar.js y a «Generar plantilla» / «Descargar master»."""

    def __init__(self):
        self.frames = [self]
        self.url = "https://x/ui5appruntime.html"
        self.inyectado = False

    def evaluate(self, script, arg=None):
        if "__ubicarRmd(m, l)" in script:
            return {"masters": [m for m in MASTERS if m["md_id"] == "a2"], "ops": [{"md_id": "a2", "orden": "1", "lote": arg[1]}]}
        if "__familiaRmd(c)" in script:
            return [m for m in MASTERS if m["codigo"] == arg]
        if "window.__rmdStats.plantilla.generar" in script:
            return {"nombre": "Plantilla 2202600002 v2 2026-11-17.html", "html": "<html></html>"}
        if "!!(window.__rmdStats" in script:
            return self.inyectado
        if "onCompletarAsociarDatos" in script:
            return [{"receta": "", "verid": "", "b64": "JVBERi0="}]
        return None

    def wait_for_function(self, *a, **k):
        return None


def test_pedidos_de_lectura(monkeypatch):
    from rmd_automation.pages import base

    monkeypatch.setattr(base, "esperar_app", lambda page: None)
    subidos, parches = [], []
    monkeypatch.setattr(so, "subir_archivo", lambda i, n, b, t: subidos.append((i, n, b, t)) or f"https://s/{n}")
    monkeypatch.setattr(so, "_sb", lambda ruta, *a, **k: parches.append((ruta, a)))
    monkeypatch.setattr(so, "notificar", lambda i, avance=False: None)
    pg = _Pagina()
    pg.inyectado = True
    base_sol = {"id": 9, "automatica": True, "op_lote": "L123", "material": None, "etapa": None, "rmd": None}

    e, r = so.atender_una(pg, {**base_sol, "tipo": "estado", "cambios": [{"accion": "estado_rmd"}]})
    assert e == "ejecutada" and "RMD 2202600002" in r and "lote L123" in r and not subidos

    e, r = so.atender_una(pg, {**base_sol, "tipo": "documento", "cambios": [{"accion": "pdf_master"}]})
    assert e == "ejecutada" and subidos[-1][1].endswith("master.pdf") and subidos[-1][2] == b"%PDF-"
    assert "vence en 7 días" in r and "https://s/" in r and parches[-1][0] == "chatbot_solicitudes?id=eq.9"
    # antes del enlace, el avance: RMD ubicado con su descripción y versión (sigue «ejecutando»)
    avance = [a[1]["resultado"] for ruta, a in parches if ruta.endswith("estado=eq.ejecutando")]
    assert avance and avance[-1].startswith("Ubiqué el RMD 2202600002") and "lote L123" in avance[-1] and "PDF del master" in avance[-1]

    e, r = so.atender_una(pg, {**base_sol, "tipo": "documento", "cambios": [{"accion": "plantilla"}]})
    assert e == "ejecutada" and subidos[-1][1].endswith(".html") and "Plantilla para Producción" in r

    # sin la marca automática, o con un tipo que no corresponde, no se atiende solo
    assert so.atender_una(pg, {**base_sol, "automatica": False, "tipo": "estado", "cambios": [{"accion": "estado_rmd"}]})[0] == "revisar"
    assert so.atender_una(pg, {**base_sol, "tipo": "estado", "cambios": [{"accion": "pdf_master"}]})[0] == "revisar"


def test_subir_archivo_crea_bucket_y_firma(monkeypatch):
    import urllib.error

    llamadas = []

    def falso(ruta, data, tipo="application/json", extra=None):
        llamadas.append(ruta)
        if ruta == "bucket":
            raise urllib.error.HTTPError(ruta, 400, "ya existe", {}, None)
        if ruta.startswith("object/sign/"):
            return {"signedURL": "/object/sign/chatbot-archivos/9/a.pdf?token=t"}
        return {}

    monkeypatch.setattr(so, "_storage", falso)
    url = so.subir_archivo(9, "RMD 2202 v8 máster.pdf", b"x", "application/pdf")
    assert url.endswith("/storage/v1/object/sign/chatbot-archivos/9/a.pdf?token=t&download=RMD_2202_v8_master.pdf")
    assert llamadas[1] == "object/chatbot-archivos/9/RMD_2202_v8_master.pdf"


# ---------------------------------------------------------------- pasos por su número (pedido de Carlos, 2026-11-18)

FILAS = [
    {"num": "4.4.10", "id": "p10", "pm": False, "tabla": "MD_ES_PASO", "orden": 10, "codigo": "500", "descr": "PASO DIEZ", "tipo": 438, "cc": False, "dec": 3},
    {"num": "4.4.11", "id": "p11", "pm": False, "tabla": "MD_ES_PASO", "orden": 11, "codigo": "501",
     "descr": "EL JEFE O SUPERVISOR DE LA SECCION VERIFICA LA CONFORMIDAD", "tipo": 440, "cc": True, "dec": None},
    {"num": "4.4.11.1", "id": "m1", "pm": True, "tabla": "MD_ES_PASO_INSUMO_PASO", "orden": 1, "codigo": "502",
     "descr": "FECHA / HORA DE VERIFICACION", "tipo": 444, "cc": True, "dec": None},
]


def test_normalizar_numero():
    assert so.normalizar_numero("4.4.11.-") == "4.4.11"
    assert so.normalizar_numero(" 4.04.011.1 ") == "4.4.11.1"
    assert so.normalizar_numero("2100886") == "" and so.normalizar_numero("11") == ""


def test_plan_por_numero():
    esc, ya, err, preds = so.plan_por_numero(
        [{"accion": "quitar_cc", "numero": "4.4.11"}, {"accion": "quitar_cc", "numero": "4.4.11.1"},
         {"accion": "quitar_cc", "numero": "4.4.10"}], FILAS)
    assert [(f["id"], d) for f, d, _ in esc] == [("p11", {"estadoCC": False}), ("m1", {"estadoCC": False})]
    assert len(ya) == 1 and not err and not preds
    _, _, err, _ = so.plan_por_numero([{"accion": "quitar_cc", "numero": "4.4.12"}], FILAS)
    assert err == ["no hay un paso 4.4.12 en este RMD"]
    _, _, err, _ = so.plan_por_numero([{"accion": "configurar_decimal", "numero": "4.4.11", "decimal": 2}], FILAS)
    assert "no es un dato numérico" in err[0]
    esc, _, err, _ = so.plan_por_numero([{"accion": "configurar_decimal", "numero": "4.4.10", "decimal": 2}], FILAS)
    assert esc[0][1] == {"decimales": 2} and not err
    _, _, err, preds = so.plan_por_numero([{"accion": "cambiar_predecesor", "numero": "4.4.11.1", "sin_predecesor": True}], FILAS)
    assert "proceso menor" in err[0] and not preds
    _, _, err, preds = so.plan_por_numero([{"accion": "cambiar_predecesor", "numero": "4.4.11", "predecesor_numero": "4.4.10"}], FILAS)
    assert not err and preds[0][0]["id"] == "p11" and preds[0][1]["id"] == "p10"


class _PaginaPasos(_Pagina):
    def __init__(self):
        super().__init__()
        self.filas = [dict(f) for f in FILAS]
        self.escrito = []

    def evaluate(self, script, arg=None):
        if "__pasosRmd(id)" in script:
            return [dict(f) for f in self.filas]
        if "window.__escribirPaso(t, i, d)" in script:
            tabla, id_, datos = arg
            self.escrito.append((tabla, id_, datos))
            for f in self.filas:
                if f["id"] == id_:
                    f["cc"] = datos.get("estadoCC", f["cc"])
                    f["dec"] = datos.get("decimales", f["dec"])
            return {"usuario": "CJESUSZ"}
        return super().evaluate(script, arg)


def test_quitar_estado_cc_por_numero(monkeypatch, tmp_path):
    from rmd_automation.pages import base

    monkeypatch.setattr(base, "esperar_app", lambda page: None)
    parches = []
    monkeypatch.setattr(so, "_sb", lambda ruta, *a, **k: parches.append((ruta, a)))
    monkeypatch.setattr(so, "notificar", lambda i, avance=False: None)
    monkeypatch.setattr(so, "actualizar_en_linea", lambda page, m: "RMD actualizado en línea")
    monkeypatch.setenv("RMD_AUDITORIA", str(tmp_path / "a.jsonl"))
    pg = _PaginaPasos()
    sol = {"id": 12, "automatica": True, "tipo": "cambio", "op_lote": "2100886", "material": None, "etapa": None, "rmd": None,
           "resumen": "Habilitar para Producción 4.4.11, 4.4.11.1",
           "cambios": [{"accion": "quitar_cc", "numero": "4.4.11"}, {"accion": "quitar_cc", "numero": "4.4.11.1"}]}
    e, r = so.atender_una(pg, sol)
    assert e == "ejecutada", r
    assert [x[1] for x in pg.escrito] == ["p11", "m1"] and all(x[2] == {"estadoCC": False} for x in pg.escrito)
    assert "Aplicado y verificado" in r and "Actualizar RMD en Línea: RMD actualizado en línea" in r
    # repetir: ya no hay nada que cambiar
    e, r = so.atender_una(pg, sol)
    assert e == "ejecutada" and "No hizo falta cambiar nada" in r and len(pg.escrito) == 2
    # un número que no existe vuelve a quien lo pidió, con el motivo en el formato de las líneas «✗»
    e, r = so.atender_una(pg, {**sol, "cambios": [{"accion": "quitar_cc", "numero": "4.4.99"}]})
    assert e == "corregir" and "✗ 1. paso: no hay un paso 4.4.99 en este RMD [error]" in r


# ---- el asistente ya ubicó el código del RMD (datos de SAP de Status RMD) ----

FAMILIA = [
    {"md_id": "f3", "codigo": "2202609013", "version": 9, "etapa": "FABRICACION", "principal": "2202609013", "estado": "Ingresado", "descripcion": "X"},
    {"md_id": "f2", "codigo": "2202609013", "version": 8, "etapa": "FABRICACION", "principal": "2202609013", "estado": "Autorizado", "descripcion": "X"},
    {"md_id": "f1", "codigo": "2202609013", "version": 7, "etapa": "FABRICACION", "principal": "2202609013", "estado": "Suspendido", "descripcion": "X"},
]
REPETIDO = [  # SAP repite el código en dos masters distintos
    {"md_id": "r1", "codigo": "2202609647", "version": 2, "etapa": "ACONDICIONADO", "principal": "2202609647", "estado": "Ingresado", "descripcion": "MUCO"},
    {"md_id": "r2", "codigo": "2202609647", "version": 4, "etapa": "ENVASE", "principal": "19099", "estado": "Cancelado", "descripcion": "BUCO"},
]


def test_elegir_por_codigo():
    m, err = so.elegir_de_codigo(FAMILIA, [], "")
    assert m["md_id"] == "f2" and not err  # la vigente
    m, _ = so.elegir_de_codigo(FAMILIA, [{"md_id": "f3", "orden": "1", "lote": "L1"}], "", "L1")
    assert m["md_id"] == "f3"  # con lote manda «Ver OP»
    m, err = so.elegir_de_codigo(FAMILIA, [{"md_id": "zz", "orden": "1", "lote": "L1"}], "", "L1")
    assert m is None and "Ver OP" in err
    # sin Autorizada: un cambio pide el lote; una plantilla o PDF usa la última Ingresada
    m, err = so.elegir_de_codigo(REPETIDO, [], "ACONDICIONADO")
    assert m is None and "lote" in err
    m, _ = so.elegir_de_codigo(REPETIDO, [], "ACONDICIONADO", lectura=True)
    assert m["descripcion"] == "MUCO"
    m, _ = so.elegir_de_codigo(REPETIDO, [], "", lectura=True)
    assert m["descripcion"] == "MUCO"  # el Cancelado del otro master no cuenta
    assert so.elegir_de_codigo([], [], "")[0] is None


def test_depurar_familia_codigo_repetido():
    assert [m["descripcion"] for m in so.depurar_familia(REPETIDO)] == ["MUCO"]
    assert [m["md_id"] for m in so.depurar_familia(REPETIDO, "ENVASE")] == ["r2"]  # si solo queda el Cancelado, se ve ese
    assert len(so.depurar_familia(FAMILIA, "fabricación")) == 3


class _PaginaCodigo(_Pagina):
    def evaluate(self, script, arg=None):
        if "typeof window.__familiaRmd" in script:
            return True
        if "__familiaRmd(c)" in script:
            return [m for m in FAMILIA + REPETIDO if m["codigo"] == arg]
        if "__ubicarRmd(m, l)" in script:
            return {"masters": [], "ops": [{"md_id": "f3", "orden": "2100032380", "lote": arg[1]}]}
        return super().evaluate(script, arg)


def test_ubicar_con_el_codigo_del_asistente(monkeypatch):
    from rmd_automation.pages import base

    monkeypatch.setattr(base, "esperar_app", lambda page: None)
    pg = _PaginaCodigo()
    # con el código manda el código, aunque el material tenga otros masters
    m, t = so._ubicar(pg, {"rmd": "2202609013", "material": "3000123", "etapa": "FABRICACION"})
    assert m["md_id"] == "f2" and "(última versión Autorizada)" in t
    m, t = so._ubicar(pg, {"rmd": "2202609013", "op_lote": "2100886", "etapa": "FABRICACION"})
    assert m["md_id"] == "f3" and "lote 2100886 confirmado en Ver OP" in t
    m, t = so._ubicar(pg, {"rmd": "2202609647", "etapa": "ACONDICIONADO"}, lectura=True)
    assert m["md_id"] == "r1" and "Ingresada" in t
    m, t = so._ubicar(pg, {"rmd": "2202609647", "etapa": "ACONDICIONADO"})
    assert m is None and t.startswith("RMD 2202609647: no tiene una versión Autorizada")


def test_estado_por_codigo_sin_el_master_cancelado(monkeypatch):
    from rmd_automation.pages import base

    monkeypatch.setattr(base, "esperar_app", lambda page: None)
    e, r = so.atender_una(_PaginaCodigo(), {"id": 1, "automatica": True, "tipo": "estado", "rmd": "2202609647", "etapa": None,
                                           "op_lote": None, "material": None, "cambios": [{"accion": "estado_rmd"}]})
    assert e == "ejecutada" and "MUCO" in r and "BUCO" not in r and "v2" in r


def test_atento_tras_atender(monkeypatch):
    """Tras un aviso sigue atento con la sesión abierta: lo que llega en ese rato se atiende sin otra corrida."""
    import contextlib
    import time

    from rmd_automation import browser, config

    reloj = {"t": 0.0}
    monkeypatch.setattr(time, "monotonic", lambda: reloj["t"])
    monkeypatch.setattr(time, "sleep", lambda s: reloj.__setitem__("t", reloj["t"] + s))
    tandas = [[{"id": 1}], [], [], [{"id": 2}], []]
    monkeypatch.setattr(so, "pendientes", lambda limite=5: tandas.pop(0) if tandas else [])
    monkeypatch.setattr(so, "tomar", lambda i: {"id": i, "resumen": "x"})
    monkeypatch.setattr(so, "atender_una", lambda page, sol, simular, log: ("ejecutada", "ok"))
    hechas = []
    monkeypatch.setattr(so, "terminar", lambda i, e, r: hechas.append(i))
    monkeypatch.setattr(so, "notificar", lambda i, avance=False: None)
    monkeypatch.setattr(config, "load_config", lambda: None)
    monkeypatch.setattr(browser, "rmd_session", lambda cfg: contextlib.nullcontext("pagina"))
    lineas = []
    assert so.atender(5, log=lineas.append, esperar=60) == 2
    assert hechas == [1, 2] and any(l.startswith("#atento") for l in lineas)
    # sin espera, una sola tanda
    tandas[:] = [[{"id": 3}], [{"id": 4}]]
    hechas.clear()
    assert so.atender(5, log=lineas.append) == 1 and hechas == [3]


def test_navegador_del_servidor(monkeypatch):
    from rmd_automation import browser

    llamadas = []

    class _Chromium:
        def launch(self, **k):
            llamadas.append(k)
            if k.get("channel") == "chrome" and len(llamadas) == 1 and monkeypatch_falla["si"]:
                raise RuntimeError("sin chrome")
            return "navegador"

    class _Pw:
        chromium = _Chromium()

    monkeypatch_falla = {"si": False}
    monkeypatch.setenv("RMD_NAVEGADOR_CANAL", "chrome")
    assert browser._lanzar(_Pw(), True) == "navegador" and llamadas[-1] == {"headless": True, "channel": "chrome"}
    llamadas.clear(); monkeypatch_falla["si"] = True
    assert browser._lanzar(_Pw(), True) == "navegador" and llamadas[-1] == {"headless": True}  # sin Chrome, el de Playwright
    monkeypatch.delenv("RMD_NAVEGADOR_CANAL")
    llamadas.clear()
    browser._lanzar(_Pw(), False)
    assert llamadas == [{"headless": False}]


def test_autoprueba_solo_lectura(monkeypatch):
    """Solo imprime el nombre de cada prueba y su tiempo; no sube ni escribe nada."""
    import contextlib

    from rmd_automation import browser, config
    from rmd_automation.pages import base

    monkeypatch.setattr(base, "esperar_app", lambda page: None)
    monkeypatch.setattr(config, "load_config", lambda: None)

    class _PaginaPrueba(_PaginaCodigo):
        def evaluate(self, script, arg=None):
            if "__pasosRmd(id)" in script:
                return [{"num": "4.4.1"}]
            if "window.__rmdStats.plantilla.generar" in script:
                return {"nombre": "p.html", "html": "<html>" + "x" * 2000 + "</html>"}
            if "onCompletarAsociarDatos" in script:
                return [{"receta": "", "verid": "", "b64": "J" * 2000}]
            return super().evaluate(script, arg)

    pg = _PaginaPrueba()
    pg.inyectado = True
    monkeypatch.setattr(browser, "rmd_session", lambda cfg: contextlib.nullcontext(pg))
    monkeypatch.setattr(so, "_sb", lambda *a, **k: (_ for _ in ()).throw(AssertionError("no debe escribir en Supabase")))
    monkeypatch.setattr(so, "subir_archivo", lambda *a, **k: (_ for _ in ()).throw(AssertionError("no debe subir nada")))
    lineas = []
    assert so.autoprueba("2202609013", log=lineas.append) is True
    assert all(l.startswith("#autoprueba ") for l in lineas)
    assert not any("2202609013" in l or "MUCO" in l for l in lineas)  # sin datos en el registro público
    assert lineas[-1].startswith("#autoprueba total: todo ok")
    # una falla se informa y la prueba sale mal, sin cortar las demás
    class _SinPasos(_PaginaPrueba):
        def evaluate(self, script, arg=None):
            return [] if "__pasosRmd(id)" in script else super().evaluate(script, arg)

    pg2 = _SinPasos(); pg2.inyectado = True
    monkeypatch.setattr(browser, "rmd_session", lambda cfg: contextlib.nullcontext(pg2))
    lineas.clear()
    assert so.autoprueba("2202609013", log=lineas.append) is False
    assert any(l.startswith("#autoprueba numeración de los pasos: falló, RuntimeError") for l in lineas)
    assert any(l.startswith("#autoprueba PDF del master, en memoria: ok") for l in lineas)


def _filas_nombre():
    base = {"tabla": "MD_ES_PASO", "codigo": "1", "orden": 1, "cc": False, "dec": 0, "dep": "", "depNum": "", "pm": False}
    return [
        {**base, "id": "a", "num": "4.4.9", "descr": "CONTROL EN PROCESO", "tipo": 446},
        {**base, "id": "b", "num": "4.4.9.1", "descr": "PESO PROMEDIO", "tipo": 438, "pm": True},
        {**base, "id": "c", "num": "4.4.9.2", "descr": "ESPESOR DE COMPRESIÓN", "tipo": 438, "pm": True},
        {**base, "id": "d", "num": "4.4.12", "descr": "ESPESOR FINAL", "tipo": 438, "cc": True, "depNum": "4.4.9"},
        {**base, "id": "e", "num": "4.4.13", "descr": "FECHA / HORA FINAL", "tipo": 435},
    ]


def test_pasos_por_nombre_y_correcciones():
    f = _filas_nombre()
    ok, fallas = so.comprobar_cambios([{"accion": "configurar_decimal", "nombre": "Peso promedio", "decimal": 1}], f)
    assert not fallas and ok[0]["numero"] == "4.4.9.1"
    # varios con ese nombre: no se adivina, se ofrecen
    varios, fallas = so.comprobar_cambios([{"accion": "configurar_decimal", "nombre": "espesor", "decimal": 1}], f)
    assert "hay 2 pasos" in fallas[0] and [o["num"] for o in varios[0]["opciones"]] == ["4.4.9.2", "4.4.12"]
    # el nombre del paso cuyo dato está en sus procesos menores
    assert [x["num"] for x in so.buscar_por_nombre("control en proceso", f)] == ["4.4.9.1", "4.4.9.2"]
    # número que no existe: los vecinos; el error anterior no se arrastra
    mal, fallas = so.comprobar_cambios([{**varios[0], "numero": "4.4.9.7"}], f)
    assert "no hay un paso 4.4.9.7" in fallas[0] and mal[0]["campo"] == "numero" and [o["num"] for o in mal[0]["opciones"]] == ["4.4.9.1", "4.4.9.2"]
    pred, _ = so.comprobar_cambios([{"accion": "cambiar_predecesor", "numero": "4.4.12", "predecesor_numero": "4.4.99"}], f)
    assert pred[0]["campo"] == "predecesor_numero" and pred[0]["opciones"][-1]["num"] == "4.4.13"


def test_revisar_paso(monkeypatch):
    f = _filas_nombre()
    monkeypatch.setattr(so, "_datos_pasos", lambda page, md: f)
    guardado = []
    monkeypatch.setattr(so, "_sb", lambda *a, **k: guardado.append(a))
    m = {"codigo": "2200000001", "version": 3, "estado": "Autorizado", "descripcion": "X", "md_id": "m"}
    estado, t = so.revisar_paso(None, {"id": 1, "cambios": [{"accion": "revisar_paso", "numero": "4.4.12"}]}, m)
    assert estado == "ejecutada" and "Estado CC" in t and "Depende del 4.4.9" in t and "habilitar el 4.4.12" in t and not guardado
    assert "bien configurado" in so.texto_revision(f[4], f) and "procesos menores" in so.texto_revision(f[0], f)
    estado, t = so.revisar_paso(None, {"id": 1, "cambios": [{"accion": "revisar_paso", "numero": "4.4.14"}]}, m)
    assert estado == "corregir" and guardado[0][2]["cambios"][0]["opciones"][-1]["num"] == "4.4.13"


def test_reintenta_una_vez(monkeypatch):
    veces, fin = [], []
    def falla_primero(page, sol, simular, log):
        veces.append(1)
        if len(veces) == 1:
            raise RuntimeError("portal")
        return "ejecutada", "ok"
    monkeypatch.setattr(so, "atender_una", falla_primero)
    monkeypatch.setattr(so, "tomar", lambda i: {"id": i})
    monkeypatch.setattr(so, "terminar", lambda i, e, r: fin.append(e))
    monkeypatch.setattr(so, "notificar", lambda i: None)
    so._atender_filas(None, [{"id": 5}], False, lambda t: None)
    assert fin == ["ejecutada"] and len(veces) == 2
