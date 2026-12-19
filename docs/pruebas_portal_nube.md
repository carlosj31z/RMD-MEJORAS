# Probar el script en el portal desde la nube (sin PC)

El portal SAP RMD **abre sin VPN** (lo comprobó el ejecutor del chatbot desde GitHub Actions). Por eso las pruebas del
userscript en el portal **no tienen que depender de una PC de Carlos**: una sesión de Claude en la nube puede abrir su
propio «Chrome de pruebas» (Chromium sin ventana), entrar con usuario y clave, inyectar la versión nueva y probar.

Orden de preferencia para probar (regla 1.3.2 de `docs/reglas_y_acuerdos.md`):

1. **Nube** (este documento): no depende de que una PC esté encendida.
2. Chrome de pruebas (9222) o navegador interno de la app de Claude en la PC de Carlos que esté encendida.

Las reglas no cambian: cortafuegos primero, **solo lectura**, RMD de pruebas **2202609013**, y escribir en SAP solo con
el OK escrito de Carlos.

## 1. Preparar el entorno de la nube (una vez, lo hace la persona dueña de la cuenta)

En claude.ai › proyecto › Configuración del proyecto › *Cloud environment* › **Add cloud environment**
(o editar el que ya use el proyecto):

- **Network access**: nivel *Limited* (dejar marcada la casilla de gestores de paquetes, hace falta para
  `pip` y para bajar Chromium) y en **Allowed domains** agregar:
  - `medifarma-portal-prd-twuxor0u.cpp.cfapps.us10.hana.ondemand.com` (portal)
  - `ao1k9k5jk.accounts.ondemand.com` (inicio de sesión IAS)
  - el host de XSUAA `…authentication.us10.hana.ondemand.com` que aparezca en la redirección (si el primer intento
    falla, `portal_nube.py` muestra la URL donde se quedó; ese host se agrega tal cual, sin comodines)
  - `ui5.sap.com`, `sapui5.hana.ondemand.com` (librerías UI5)
  - `raw.githubusercontent.com` (si se quiere traer el script de una rama)
- **Variables de entorno**: `RMD_USERNAME` y `RMD_PASSWORD` con la cuenta SAP que hará las pruebas.
  - Las escribe la persona en ese diálogo. **Nunca** en el repo (es público), en un archivo, ni en el chat.
  - Quien use ese entorno y los comandos de sus sesiones pueden leerlas: mejor una cuenta de pruebas o de servicio
    sin MFA. Si la cuenta pide MFA, el inicio automático no funciona.
- Las sesiones que se abran después ya usan ese entorno.

Lo que **no** se puede probar desde la nube: lo que depende de la sesión de Microsoft de la PC (SharePoint: listado de CC,
Vigentes, Contingencia, subir evidencias) y SoftExpert (SSO de Microsoft). Para eso, la PC (opción 2).

## 2. Abrir el portal en la nube

Desde la raíz del repo, en la sesión de la nube:

```bash
pip install -e . && python -m playwright install chromium
python tampermonkey/pruebas/portal_nube.py --inyectar &     # en segundo plano
```

`portal_nube.py`:

- abre Chromium sin ventana con perfil propio (`data/perfil_nube`, fuera de git) y depuración remota en el **9222**,
  igual que el Chrome de pruebas de la PC;
- entra con IAS usando `RMD_USERNAME`/`RMD_PASSWORD` y espera a que la app Configuración muestre «Ir»;
- activa el **cortafuegos** (aborta todo lo que no sea GET/HEAD; deja pasar solo el inicio de sesión);
- con `--inyectar`, inyecta `tampermonkey/rmd-ui-mejoras.user.js` (o `RMD_SCRIPT`) en el iframe de la app;
- `--escritura` quita el cortafuegos: **solo con el OK escrito de Carlos**.

## 3. Correr las pruebas

Las pruebas que ya existen se conectan al 9222 sin cambios (`util.abrir`):

```bash
QA_CORTAFUEGOS=1 python tampermonkey/pruebas/qa_estricto.py      # bloques de solo lectura
```

O una prueba a medida con Playwright `connect_over_cdp("http://127.0.0.1:9222")`, `contexts[0].new_page()`, el
frame `ui5appruntime`, `fr.evaluate(<script>)` y lecturas con el modelo
`Component.registry.get('application-configuracion-display-component').getModel('mainModelv2')`.
Sacar capturas con `page.screenshot()` para mostrarle a Carlos lo que se vio.

Notas:

- La sesión del portal vence a los ~25-40 min: volver a correr `portal_nube.py` (el perfil conserva cookies).
- Ojo: abrir «Configurar el RMD» de un Ingresado ya intenta escribir (correcciones automáticas de predecesores): con el
  cortafuegos se frenan y se ven en la salida como `CORTAFUEGOS: ...`.
- Anotar en el PR que la prueba fue «en la nube, solo lectura» y con qué RMD.
- El repo es público: no crear workflows de GitHub que ejecuten scripts arbitrarios en SAP.

## 4. Navegador de la app de Claude (PC de Carlos)

Cuando la nube no llega al portal (el proxy rechaza el host o el entorno no tiene `RMD_USERNAME`/`RMD_PASSWORD`), se prueba en
el navegador propio de la app de Claude en la PC de Carlos, que no tiene Tampermonkey:

1. Abrir el portal en una pestaña propia del navegador de la app. Carlos inicia sesión él mismo (o en la tarjeta de inicio de
   sesión de la app); nunca se pide ni se escribe la clave en el chat.
2. Cuando la app Configuración muestre «Ir», ejecutar en la página (marco superior) el contenido de
   `tampermonkey/pruebas/inyectar_navegador_app.js`: pone el cortafuegos en la página y en todos sus marcos (solo GET/HEAD/OPTIONS;
   `$batch` solo si no lleva escrituras; también en marcos nuevos como `rmd-vista-marco`) e inyecta el script de la rama principal
   en `ui5appruntime` y en la página. Opciones: `window.__rmdInyectar = { url, sha256, sinScript, sinCortafuegos }` antes de ejecutarlo.
3. Comprobar `arrancoEnApp` y `arrancoEnPagina` en el resultado y, durante la prueba, lo frenado en `window.__cortafuegosRMD.log`.
4. Probar primero en solo lectura (RMD de pruebas 2202609013). Si el panel del navegador es angosto, simular una pantalla de
   1920×945 y volver al tamaño normal al terminar.
5. Al terminar, `location.reload()`: quita el script y el cortafuegos sin cerrar la sesión (navegar al mismo enlace con `#` no
   recarga la página).
