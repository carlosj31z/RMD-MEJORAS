"""Masters en vivo para el asistente: comparación con Status RMD, cambios sueltos y lo que se guarda. Con SAP simulado."""
import json
import shutil
import subprocess

import pytest

from rmd_automation import masters

PRUEBA_JS = r"""
globalThis.window = globalThis;
const DIA = 864e5, T0 = Date.parse('2026-12-30T12:00:00Z'), f = (h) => new Date(T0 + h * 3600e3);
const EST = { 465: 'Autorizado', 467: 'Ingresado', 468: 'Suspendido', 464: 'Solicitado' };
let hist = [], leidas = [];
const md = (mdId, codigo, version, est, h, x = {}) => ({ mdId, codigo, codigoSolicitud: 'S' + mdId, version, nivelTxt: 'ENVASE', estadoIdRmd: { contenido: EST[est] }, estadoIdProceso_iMaestraId: 456, fechaRegistro: f(h), fechaActualiza: f(h),
  codDefectoReceta: '5000000001', descripcion: 'PRODUCTO ' + codigo, sucursalId: { contenido: 'Planta Ate' }, aReceta: { results: [{ recetaId: { Matnr: '6000000001', Verid: '0001' } }] }, ...x });
const MD = [md('a', '100', 1, 465, -99), md('b', '100', 2, 467, -99, { mdIdVersionAnt: 'a' }), md('c', '200', 1, 465, -99), md('d', '300', 1, 464, -99, { codigo: null })];
class Filter { constructor(a, op, v) { if (typeof a === 'object') Object.assign(this, a); else Object.assign(this, { c: a, op, v }); } }
const pasa = (x, q) => (q.filters ? (q.and === false ? q.filters.some((y) => pasa(x, y)) : q.filters.every((y) => pasa(x, y))) : q.op === 'EQ' ? String(x[q.c]) === String(q.v) : +x[q.c] >= +q.v);
const leer = async (ruta, filtros, p) => {
  const base = ruta.startsWith('/MD_TRAZABILIDAD') ? hist : MD, r = base.filter((x) => (filtros || []).every((q) => pasa(x, q)));
  if (ruta.endsWith('/$count')) return String(r.length);
  if (/destinatariosMD/.test(p.$expand || '')) leidas.push(...r.map((x) => x.mdId));
  return { results: r.slice(+p.$skip || 0, (+p.$skip || 0) + +p.$top) };
};
window.__mastersPrueba = { leer, Filter };
Date.now = () => T0 + 3600e3;
__LECTOR__
const base = { generado: T0, filas: [['100|Sa|1|ENVASE', 'Autorizado', 'PENDIENTE'], ['100|Sb|2|ENVASE', 'Ingresado', 'PENDIENTE'], ['200|Sc|1|ENVASE', 'Autorizado', 'PENDIENTE'], ['|Sd|1|ENVASE', 'Solicitado', ''], ['999|Sz|1|ENVASE', 'Autorizado', '']] };
const corto = (r) => ({ ...r, filas: r.filas && r.filas.map((x) => [x.codigo, x.version, x.estado, x.anterior]) });
(async () => {
  const out = {}, M = window.__masters;
  out.igual = corto(await M.comparar(base));
  // Cambia el estado sin tocar la fecha del master: se ve por su Trazabilidad.
  MD[0].estadoIdRmd = { contenido: 'Suspendido' }; hist.push({ mdId_mdId: 'a', fechaRegistro: f(0.5) });
  // Se autoriza la nueva y se registra otra versión enviada al jefe.
  Object.assign(MD[1], { estadoIdRmd: { contenido: 'Autorizado' }, fechaActualiza: f(0.5), fechaAutorizacion: new Date('2026-12-31T02:30:00Z') });
  MD.push(md('e', '200', 2, 467, 0.6, { mdIdVersionAnt: 'c', estadoIdProceso_iMaestraId: 457, estadoIdProceso: { contenido: 'En Produccion' },
    destinatariosMD: { results: [{ activo: true, tipo: 'DJEFPROD', fechaRegistro: f(0.6), usuarioId: { usuario: 'X', nombre: 'KARLA VANESSA', apellidoPaterno: 'MORENO' } }] } }));
  const r = await M.cambios(); out.cambios = corto(r); out.autorizada = r.filas.find((x) => x.codigo === '100' && x.version === 2); out.nueva = r.filas.find((x) => x.version === 2 && x.codigo === '200');
  leidas = []; out.quieto = corto(await M.cambios()); out.relectura = [...leidas];
  // La solicitud recibe su código de RMD: la fila anterior sale.
  Object.assign(MD[3], { codigo: '300', estadoIdRmd: { contenido: 'Ingresado' }, fechaActualiza: f(0.9) });
  out.conCodigo = corto(await M.cambios());
  leidas = []; out.otra = corto(await M.comparar(base)); out.otraLeidas = leidas;
  console.log(JSON.stringify(out));
})().catch((e) => { console.error(e); process.exit(1); });
"""


@pytest.fixture(scope="module")
def lectura():
    if not shutil.which("node"):
        pytest.skip("sin node")
    r = subprocess.run(["node", "-"], input=PRUEBA_JS.replace("__LECTOR__", masters._script()), capture_output=True, text=True, timeout=60)
    assert r.returncode == 0, r.stderr
    return json.loads(r.stdout)


def test_comparar_sin_cambios_solo_nota_lo_que_ya_no_esta(lectura):
    assert lectura["igual"]["filas"] == []
    assert lectura["igual"]["quitadas"] == ["999|Sz|1|ENVASE"]


def test_cambios_por_fecha_por_trazabilidad_y_versiones_nuevas(lectura):
    assert sorted(lectura["cambios"]["filas"]) == [
        ["100", 1, "Suspendido", ""], ["100", 2, "Autorizado", "100|Sa|1|ENVASE"], ["200", 2, "Ingresado", "200|Sc|1|ENVASE"]]
    a, n = lectura["autorizada"], lectura["nueva"]
    assert a["fechaAutorizacion"] == "2026-12-30"  # 21:30 en Lima
    assert a["recetas"] == [["6000000001", "0001"]] and a["material"] == "5000000001" and a["flujo"] is None
    assert n["produccionEstado"] == "EN PRODUCCION" and n["flujo"][6] == "VANESSA MORENO"


def test_sin_novedades_no_devuelve_filas_ni_relee(lectura):
    assert lectura["quieto"]["filas"] is None and lectura["relectura"] == []


def test_solicitud_que_recibe_codigo_reemplaza_su_fila(lectura):
    assert ["300", 1, "Ingresado", ""] in lectura["conCodigo"]["filas"]
    assert "|Sd|1|ENVASE" in lectura["conCodigo"]["quitadas"]
    assert len(lectura["otra"]["filas"]) == 4 and lectura["otraLeidas"] == []


def test_base_para_comparar_y_compresion():
    b = masters.base_para_comparar({"generado": "2026-12-30T12:00:00.000Z", "filas": [["100", "M:1", 2, "Ingresado", "ENVASE", "", "5", "X", [], None, "S1"]]},
                                   [{"codigo": "100", "solicitud": "S1", "version": 2, "etapa": "ENVASE", "produccionEstado": "ENVIADO"}])
    assert b == {"filas": [["100|S1|2|ENVASE", "Ingresado", "ENVIADO"]], "generado": 1798632000000}
    assert masters.descomprimir(masters.comprimir({"a": "ñ"})) == {"a": "ñ"}
    with pytest.raises(RuntimeError):
        masters.base_para_comparar(None, None)


def test_publicar_guarda_cambios_y_siempre_la_hora(monkeypatch):
    hechos = []
    monkeypatch.setattr(masters, "_guardar", lambda c, m: hechos.append((c, m)))
    assert masters._publicar({"filas": None, "quitadas": [], "total": 9}, "b") is False
    assert [c for c, _ in hechos] == [masters.PULSO]
    assert masters._publicar({"filas": [], "quitadas": [], "total": 9}, "b") is True
    assert [c for c, _ in hechos[1:]] == [masters.FILA, masters.PULSO] and hechos[1][1]["base"] == "b"


@pytest.mark.parametrize("uso,pulso,si", [(10, 500, True), (10, 5, False), (9999, 9999, False), (10, float("inf"), True)])
def test_hace_falta(monkeypatch, uso, pulso, si):
    monkeypatch.setattr(masters, "_visto", lambda c: uso if c == masters.USO else pulso)
    assert masters.hace_falta() is si


class _Marco:
    """Marco de la app: devuelve lecturas ya preparadas y anota qué se pidió."""

    def __init__(self, lecturas):
        self.lecturas, self.pedidos = list(lecturas), []

    def evaluate(self, js, *a):
        if "__masters.comparar(b)" in js or js.startswith("() => window.__masters.cambios"):
            self.pedidos.append("todo" if "comparar" in js else "cambios")
            return self.lecturas.pop(0)


def test_sesion_publica_solo_novedades_y_termina_sin_uso(monkeypatch):
    reloj, hechos, usos, bajadas = [0.0], [], iter([1, 1, 1, 9999]), []
    monkeypatch.setattr(masters.time, "monotonic", lambda: reloj[0])
    monkeypatch.setattr(masters.time, "sleep", lambda s: reloj.__setitem__(0, reloj[0] + s))
    monkeypatch.setattr(masters, "_script", lambda: "")
    monkeypatch.setattr(masters, "_version_base", lambda: "v1")
    monkeypatch.setattr(masters, "_leer_base", lambda: bajadas.append(1) or {})
    monkeypatch.setattr(masters, "_visto", lambda c: next(usos))
    monkeypatch.setattr(masters, "_guardar", lambda c, m: hechos.append(c))
    x = {"codigo": "1"}
    nada = {"filas": None, "quitadas": [], "total": 5, "leidas": 0}
    marco = _Marco([{"filas": [x], "quitadas": [], "total": 5, "leidas": 1}, dict(nada), {"filas": [x, x], "quitadas": [], "total": 5, "leidas": 1}, dict(nada)])
    assert masters._sesion(marco, lambda t: None, False) is True
    assert marco.pedidos == ["todo", "cambios", "cambios", "cambios"] and len(bajadas) == 1
    assert hechos == [masters.FILA, masters.PULSO, masters.FILA, masters.PULSO]
