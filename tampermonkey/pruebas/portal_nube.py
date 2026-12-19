"""Chrome de pruebas en la nube: abre el portal RMD sin PC ni VPN y lo deja listo en el puerto 9222.

Hace lo mismo que el Chrome de pruebas de una PC (perfil propio + depuración remota en 9222), pero en un Chromium
headless de la sesión en la nube, con el inicio de sesión IAS hecho con RMD_USERNAME / RMD_PASSWORD (variables del
entorno de la nube; nunca en el repo ni en el chat). Así las pruebas que ya existen (`qa_estricto.py`, `util.abrir`, ...)
se conectan a http://127.0.0.1:9222 sin cambios.

Uso (desde la raíz del repo):
    pip install -e . && python -m playwright install chromium     # una vez por sesión
    python tampermonkey/pruebas/portal_nube.py                      # deja el navegador abierto (Ctrl+C para cerrar)
    python tampermonkey/pruebas/portal_nube.py --inyectar           # además inyecta tampermonkey/rmd-ui-mejoras.user.js

Cortafuegos: activo por defecto DESPUÉS del inicio de sesión. Aborta toda petición que no sea GET/HEAD (las escrituras
del portal son POST/MERGE/PUT/DELETE). `--escritura` lo quita: solo con el OK escrito de Carlos.

Variables: RMD_USERNAME, RMD_PASSWORD (obligatorias), RMD_LAUNCHPAD_URL (opcional, por defecto la de .env.example),
RMD_SCRIPT (otro .js que inyectar), QA_PUERTO (por defecto 9222), QA_PERFIL (carpeta del perfil, por defecto
data/perfil_nube).
"""
import argparse
import os
import re
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from util import RAIZ, SCRIPT, url_portal  # noqa: E402

from playwright.sync_api import sync_playwright  # noqa: E402

HOSTS_LOGIN = ("accounts.ondemand.com", "authentication.", "login.")


def iniciar_sesion(pg, usuario: str, clave: str) -> None:
    pg.goto(url_portal(), wait_until="domcontentloaded")
    campo = pg.get_by_placeholder(re.compile(r"Email|Correo|Usuario|User", re.I)).first
    campo.wait_for(timeout=90_000)
    campo.fill(usuario)
    pg.locator("input[type=password]").first.fill(clave)
    pg.get_by_role("button", name=re.compile(r"^(Continue|Continuar|Iniciar sesi[oó]n|Log On|Sign In)$", re.I)).first.click()
    try:
        pg.wait_for_selector("iframe[src*='ui5appruntime']", timeout=180_000)
    except Exception:
        texto = pg.inner_text("body")[:400]
        raise SystemExit(f"No entró al portal (¿clave, MFA o host no permitido?). URL: {pg.url}\n{texto}")
    pg.frame_locator("iframe[src*='ui5appruntime']").get_by_role("button", name="Ir", exact=True).first.wait_for(timeout=180_000)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--inyectar", action="store_true", help="inyecta el userscript en la app al terminar de entrar")
    ap.add_argument("--escritura", action="store_true", help="SIN cortafuegos (solo con OK escrito de Carlos)")
    args = ap.parse_args()

    usuario, clave = os.environ.get("RMD_USERNAME", ""), os.environ.get("RMD_PASSWORD", "")
    if not usuario or not clave:
        raise SystemExit("Faltan RMD_USERNAME / RMD_PASSWORD en las variables del entorno de la nube (no se escriben en el repo ni en el chat).")
    puerto = os.environ.get("QA_PUERTO", "9222")
    perfil = Path(os.environ.get("QA_PERFIL", RAIZ / "data" / "perfil_nube"))
    perfil.mkdir(parents=True, exist_ok=True)

    bloqueadas = []

    def cortafuegos(route):
        r = route.request
        if r.method in ("GET", "HEAD") or any(h in r.url for h in HOSTS_LOGIN):
            route.continue_()
        else:
            bloqueadas.append(f"{r.method} {r.url[:120]}")
            print("CORTAFUEGOS:", bloqueadas[-1], flush=True)
            route.abort()

    with sync_playwright() as p:
        ctx = p.chromium.launch_persistent_context(
            str(perfil), headless=True, locale="es-PE", timezone_id="America/Lima",
            extra_http_headers={"Accept-Language": "es-PE,es;q=0.9"},
            viewport={"width": 1920, "height": 945},
            args=[f"--remote-debugging-port={puerto}"],
        )
        pg = ctx.pages[0] if ctx.pages else ctx.new_page()
        t0 = time.time()
        iniciar_sesion(pg, usuario, clave)
        print(f"Sesión iniciada en {time.time() - t0:.0f} s. CDP en http://127.0.0.1:{puerto}", flush=True)
        if not args.escritura:
            ctx.route("**/*", cortafuegos)
            print("Cortafuegos ACTIVO (solo GET/HEAD).", flush=True)
        else:
            print("ATENCIÓN: sin cortafuegos, las acciones escriben en SAP.", flush=True)
        if args.inyectar:
            fr = next(f for f in pg.frames if "ui5appruntime" in f.url)
            fuente = SCRIPT.read_text(encoding="utf-8")
            fr.evaluate(fuente)
            m = re.search(r"^// @version\s+(\S+)", fuente, re.M)
            arranco = fr.evaluate("() => !!window.__rmdUiMejoras")
            print(f"Inyectado {SCRIPT.name} {m.group(1) if m else '(sin @version)'}: {'arrancó' if arranco else 'NO arrancó (window.__rmdUiMejoras vacío)'}", flush=True)
        print("Listo. Conecta las pruebas a este navegador; Ctrl+C para cerrar.", flush=True)
        try:
            while True:
                pg.wait_for_timeout(60_000)
        except KeyboardInterrupt:
            pass
        finally:
            if bloqueadas:
                print(f"{len(bloqueadas)} escrituras frenadas por el cortafuegos.", flush=True)
            ctx.close()


if __name__ == "__main__":
    main()
