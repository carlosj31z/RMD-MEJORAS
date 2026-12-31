# CLAUDE.md — Nota de traspaso del proyecto RMD

Contexto y reglas para quien continúe las mejoras (persona o Claude desde otra
cuenta). Escribir y responder siempre en **español**.

## Qué es esto

- Objetivo: automatizar el ingreso, la revisión y la autorización de **RMD**
  (Registros de Manufactura Digital) del portal SAP Fiori «Configuración RMD»
  de Medifarma. Ver `README.md` para la arquitectura (UI5 en BTP, OData, IAS).
- Dos piezas en este repo:
  - `src/rmd_automation/`: CLI en Python (Playwright) `rmd-automation`
    (ingreso por lotes, extracción, contingencia, publicación del userscript).
  - `tampermonkey/`: el **userscript de mejoras de interfaz**
    `rmd-ui-mejoras.user.js` (la mayor parte del trabajo actual) y su
    **cargador** `rmd-ui-mejoras-cargador.user.js`. El manual de cada mejora
    está en `tampermonkey/README.md`; las pruebas en `tampermonkey/pruebas/`.
- Rama por defecto: `claude/rmd-automation-ingreso-vh53j1`. Todo PR va contra ella.
- Página relacionada: `status-rmd.vercel.app` = repo
  `carlosj31z/REGISTRO-DE-MANUFACTURA-DIGITAL` (un solo `index.html`; Planta 1 =
  ATE, Planta 2 = LIMA). Acuerdos y otros datos compartidos viven ahí en una
  tabla clave-valor de Supabase.

## Empieza aquí (si llegas nuevo, sobre todo desde otra cuenta)

- **Memoria completa del proyecto: `docs/memoria/`** (copia de todo lo que Claude sabía en la cuenta
  de Carlos al 2026-12-18). Empieza por `docs/memoria/README.md`: estado actual, reglas vigentes,
  PCs, cómo probar y un archivo por tema. Si algo de este CLAUDE.md lo contradice, manda lo más reciente.
- **Estado al 2026-12-19: userscript 1.221.0 + cargador 1.14.0 fusionados (PR #209, con OK escrito de Carlos; incluye la 1.219.0 del PR #208 y la 1.220.0): Configurar el RMD más limpio y rápido, borrar adjuntos de SoftExpert y panel de «Evidencias SoftExpert» con buscador, filtros, RMD sugeridos y vista previa del PDF. Encima: **1.222.0 fusionada** (PR #210, OK escrito de Carlos): el filtro «Fase» se cambia por una búsqueda en Observaciones. Encima: **1.223.0 fusionada** (PR #212, OK escrito de Carlos): ícono para cambiar Fase ↔ Observaciones y pantalla de carga con esqueleto. Encima: **1.225.0** (rama `claude/project-thread-jq2ulw`): se retira el esqueleto de carga (hacía más lenta la apertura: brillo con `background-attachment: fixed` y animación infinita en ~200 barras = repintar toda la pantalla en cada cuadro). La 1.224.0 es del hilo de Notificación (rama `claude/project-thread-amvj2x`). En la misma rama, **1.226.0** (PR #213, incluye la 1.225.0): aspecto único y sobrio de todas las mejoras (reglas de estilo en `docs/reglas_y_acuerdos.md` › 2; detalle en `docs/memoria/rediseno-interfaz-1226.md`). En la misma rama, **1.227.0**: Edición rápida con avisos en una línea, panel de revisión por tipo, buscar y reemplazar (`docs/memoria/edicion-rapida-1227.md`), todo **fusionado** (PR #213). Encima: **1.228.0**: «Ingresar en SAP», importar borrador y plantilla más simples (una lista de cambios por lugar, lo ocasional en «Más», `docs/memoria/ingresar-en-sap-1228.md`), y **1.229.0**: producto nuevo desde un RMD base y ventana de plantilla en dos partes (`docs/memoria/producto-nuevo-1229.md`), las dos en el PR #214. Encima: **1.230.0** (rama `claude/project-thread-2x6ltc`): «Descargar como estaba autorizado» en Trazabilidad RMD (PDF con la fecha y el usuario de la autorización de la trazabilidad de SAP; nota pequeña solo si hoy no está Autorizado o el contenido cambió después). Encima: **1.231.0** (PR #216, incluye la 1.230.0): arrastrar equipos y utensilios en la Edición rápida y la plantilla, Rehacer (Ctrl+Y, Ctrl+Shift+Z, botón) y sugerencias aplicables ya abiertas con «Aplicar» junto al texto. Encima: **1.232.0** (rama `claude/project-thread-xy1u27`): el botón «+ Baja» de Observaciones escribe `AAAAMMDD<iniciales> inactivo/descontinuado: motivo` (antes «Producto para dar de baja / descontinuado: …»). Encima: **1.233.0** (PR #218, OK escrito de Carlos, incluye la 1.232.0): ficha logística de SharePoint al configurar un acondicionado (una a la vez, con panel a un lado) (`docs/memoria/fichas-logisticas.md`). Encima: **1.234.0** (PR #219, OK escrito de Carlos): el panel de la ficha no tapa los botones y lectura más fina (cruce «trabado», largo y ancho cruzados); «Ficha logística» sale del desplegable de la fila (queda en Configurar el RMD y en la Edición rápida). Encima: **1.235.0** (rama `claude/project-thread-2rn11o`): motor más ágil (pasadas por zona, cambios propios omitidos, lecturas iguales de SAP en curso compartidas, medidor «Rendimiento») y «Leer borrador impreso o escaneado» (OCR en el navegador con Tesseract.js/pdf.js de `tampermonkey/vendor/ocr/`, cotejo con SAP) (`docs/memoria/ocr-motor-1235.md`). Encima: **1.236.0** (misma rama): un borrador escaneado, impreso con otra impresora o en foto entra por el mismo «Importar borrador» y llega hasta «Ingresar en SAP» (sin ventana aparte). **Fusionada** (PR #221). Encima: **1.237.0** (misma rama): el PDF de la plantilla va sin el resumen final, con los datos de la solicitud en una línea de la primera hoja; importa los dos formatos, digitales y escaneados. Encima: **1.238.0** (rama `claude/project-thread-qylhi9`): insumos de los pasos frente a la receta sin contar dos veces lo que un paso «SEPARAR …» aparta, y aviso de unidad distinta a la receta (Edición rápida, plantilla y celda Proc. Men. de Configurar el RMD). Encima: **1.239.0** (rama `claude/project-thread-u6l8kl`): avisos en la Edición rápida de equipos y utensilios que nombran los pasos y no están en la lista (o al revés, o sin paso de preparación) y de unidades distintas a la lista de materiales vigente en SAP (`docs/memoria/equipos-nombrados-1239.md`). Encima: **1.240.0** (rama `claude/suma-insumos-1240`, incluye la 1.239.0): «En los pasos suman X y la receta Y» ya no suma los pasos de total (ENRASAR, LLEVAR A VOLUMEN FINAL, VERIFICAR EL PESO: vale el mayor) ni avisa si un solo paso ya lleva toda la receta (casos 2202609791, 2202609729). Encima: **1.241.0** (rama `claude/project-thread-fli8qe`): al apagar «Mejoras activas» la lista principal y la barra de filtros vuelven a como las dibuja el portal (anchos, orden y columnas Fase/Obs., A/F visible, tarjetas de filtro de ancho normal, sin «Restablecer» en ícono). Encima: **1.242.0** (rama `claude/project-thread-nabmrm`): los problemas de puestos de trabajo ya no frenan el guardado: Notificación incompleta por puesto (ventana de pasos con «Guardar igual», Edición rápida e ingreso como aviso) y receta de otro puesto (aviso con «Asociar igual»); el control queda en Registro y en «Asociar fórmulas» del portal. La 1.243.0 es del hilo de cambios de descripción en recetas. Encima de las dos: **1.244.0** (rama `claude/project-thread-cv3u5g`, incluye 1.242.0 y 1.243.0): «Lote virtual» en la Edición rápida (fabrica el RMD en pantalla con sus máquinas y dice dónde se detendría; `lote-virtual/README.md`). Encima: **1.245.0** (misma rama): equipos de las dos plantas dibujados por tipo (109 tipos de equipo y 71 de utensilio), proceso de cada paso, flujo del proceso, búsqueda y filtros. La 1.246.0 es del hilo de Trazabilidad (sin «Hoy: estado» en el PDF autorizado). Encima: **1.247.0** (rama `claude/project-thread-7fad64`): lista principal agrupada por versiones (última versión de cada master, «N anteriores» despliega las demás; opción `agruparversiones`, apagada por defecto; PR #231). Encima: **1.248.0**: la opción «Lista agrupada por versiones» aparece en el panel (grupo «Lista principal», `GRUPOS_PANEL`; en la 1.247.0 faltaba). Encima: **1.249.0** (misma rama): la lista agrupada une versiones aunque cambie la descripción (código, `codigoversionprincipal` con salvaguarda, descripción normalizada sin área), trae las versiones fuera de la búsqueda, sin filas sin código, marca con la cantidad de anteriores dentro de la celda Versión, y el «Exportado original» lleva lo que muestra la lista (Fase, Observaciones, Equipo, Código Material). Encima: **1.250.0** (rama `claude/project-thread-8y3v8r`): guardar la Edición rápida abierta desde un borrador de otra versión ya no frena con «No se encontró en SAP …» (`ppMapear` alinea pasos de código repetido y especificaciones; la vista lleva lo editado a las filas de SAP con `ppRehacer`; «Más › Descargar como borrador»; caso GRAVERGOL 2202609862 v12) y las tablas de Configuración Maestra con «Fecha Realizado» ordenadas de la más antigua a la más reciente (`gestionarFechaMaestra`, opción `fechamaestra`). Encima: **1.251.0** (rama `claude/project-thread-yqg6cz`): lista principal estable al desplazar (opción `listaestable`): tras «Más» el refresco de 30 s del portal vaciaba la lista y la rehacía desde la fila 1; ahora actualiza solo las filas que cambian, conserva filas cargadas y posición y «Más» usa los filtros de la búsqueda (`gestionarListaEstable`, `paginasPortal`, `crecerLista`, `recargarUno`; prueba `qa_lista_estable.py` con el código real de la lista del portal). **Fusionada** (PR #235) y en SharePoint. Encima: **1.253.0** (misma rama; la 1.252.0 es del hilo que acelera el portal): la lista agrupada no muestra las versiones Canceladas (salvo que la búsqueda pida Estado = Cancelado). Encima: **1.254.0** (rama `claude/project-thread-9f3z9i`, incluye la 1.253.0; la 1.252.0 no se usó): el motor ya no gira solo con la ventana de pasos abierta (el aviso de reglas quitaba el de acuerdos, que volvía a entrar: ~20 pasadas por segundo), freno de bucles y ecos acotados (`ECO_MAX`, `BUCLE`, ventana «Rendimiento»), menos trabajo por pasada y estilos sin `:has()` en las tablas (`marcarCajasVacias`) (`docs/memoria/motor-rapido-1254.md`). Encima: **1.255.0** (rama `claude/project-thread-q275am`): ventana «Controles de cambio» que lee sola el registro oficial de Garantía (SharePoint, REGISTRO CC + ACCIONES CC), arma la nomenclatura y matricula RMD impactados en Supabase de status-rmd (`ccseguimiento:<CC>`) con estado Por aplicar / En proceso / Cumplido; la pestaña de CC ya no pide cargar el Excel (`docs/memoria/matricula-cc-1255.md`). La siguiente versión debe ser > 1.255.0.** Detalle y cómo seguir: `docs/memoria/configurar-rmd-ordenado-1219.md`.
- **Publicar = fusionar + subir a SharePoint**: desde el cargador 1.10.0 el script se toma de la rama principal
  `claude/rmd-automation-ingreso-vh53j1`; fusionar ahí llega a todas las PCs. **Regla de Carlos (19/12/2026): después de
  cada fusión se sube SIEMPRE también a SharePoint «MEJORAS DE INTERFAZ»** (script `<versión>.js` con
  `rmd-automation interfaz publicar --subir`; el cargador se reemplaza si cambió su versión). Detalle: `docs/reglas_y_acuerdos.md` › 1.3.
  (Lo que dice «Versiones y publicación» sobre `publicado` es historia.)
- **Pruebas del script sin depender de una PC**: SAP abre sin VPN; desde la nube,
  `tampermonkey/pruebas/portal_nube.py` abre el portal en un Chromium propio (9222), entra, pone el cortafuegos e
  inyecta la versión nueva (pasos en `docs/pruebas_portal_nube.md`). Si no se puede (o la mejora usa SharePoint/SoftExpert):
  Chrome de pruebas (9222) o navegador interno de la app de Claude en la PC de Carlos que esté encendida. Siempre solo lectura primero.
- **Nada de ejecutables .cmd/.ps1** para el equipo: todo va en los scripts de Tampermonkey.
- **OK escrito de Carlos antes de cada fusión** (llega a todos) y antes de escribir en SAP.

- **Todas las reglas y acuerdos de Carlos están en `docs/reglas_y_acuerdos.md`.** Léelo antes de
  modificar el sistema o tocar un RMD.
- **REGLA OBLIGATORIA: todo cambio del userscript o de lo que toca el portal se prueba SIEMPRE
  abriendo el portal en Chrome** (Chrome de pruebas en el puerto 9222 o el navegador de la app de
  Claude, con la sesión iniciada por Carlos) **e inyectando ahí la versión nueva, primero en solo
  lectura**, antes de fusionar o publicar. Las pruebas locales no bastan. Si no se pudo probar en el
  portal, se dice en el PR y no se publica. Pasos en «Cómo se prueba» y en
  `docs/reglas_y_acuerdos.md` › 1.1.
- **Trabajo en equipo de hoy: reducir los RMD pendientes.** Plan completo en
  `docs/plan_reduccion_pendientes.md` (glosario, criterio, cifras, qué es
  «actualizar», reparto, Chrome de pruebas, plantilla de reporte). Léelo entero
  antes de tocar un RMD.
- **Suspendidos → INACTIVO: todo en `docs/suspendidos_inactivo.md`.** Decisión
  final del equipo (2026-11-07, Excel «ANALISIS DE SUSPENDIDOS - decision del
  equipo 2026-11-07.xlsx», columna CONCLUSION, que manda): de **1 806**
  suspendidos (última versión de cada master), **1 328 pasan a INACTIVO** (ATE
  892, LIMA 436) y **478 siguen SUSPENDIDOS** (ATE 324, LIMA 154). INACTIVO es un
  status nuevo que hará TI; falta definir cómo se carga y aclarar dudas abiertas.
- Cifras viejas (no usar para decidir): la propuesta v2 del 2026-11-05 tenía base
  2 441, 1 349 a INACTIVO, 687 excluidos, 222 pendientes reales y 183 por
  revisar; el plan de pendientes y el piloto partieron de esas cifras.
- «Actualizar» = versión nueva Ingresada con la receta vigente, los CC
  pendientes y del listado aplicados, términos homologados en los pasos (sin
  tildes), 1.ª línea de Observaciones con la nomenclatura del usuario SAP que la
  hace y notas con los CC aplicados y lo que quede pendiente.
- Cada persona usa **su cuenta de Claude y su sesión de SAP**; la memoria de
  Claude no se comparte entre cuentas: lo compartido es este repo y la hoja de
  seguimiento (un reclamo por RMD, para no pisarse).
- **Homologación de pasos: `docs/homologacion_rmd.md`** (2026-11-09, de comparar 136 autorizados de fase 2 de ATE y
  LIMA con sus versiones anteriores y los 411 F2 de Envase y Acondicionado). La homologación se hace **cambiando el
  paso por el código vigente del maestro**, no editando el texto: tabla `src/rmd_automation/datos/homologacion_pasos.csv`
  y reglas de texto en `rmd_automation.homologacion` (`homologar`, `reemplazo_de_paso`). Ej.: 161493/1655 (PDSG-202) →
  182341 (PDOC-207); 31840 («hagan») → 62221 en ATE, 166452 en LIMA.
  **Regla permanente (CINTIA): todo ingreso automatizado, borrador o Edición rápida aplica estas reglas** (desde v1.132.0
  el userscript las avisa siempre). Al crear o editar un paso, primero el código vigente; nunca un paso viejo de la tabla.
- **Analizar e inferir con evidencia; lo que no quede claro se deja como
  CONSULTA** (columna Consultas de la hoja y sección del reporte) y se sigue con
  lo demás. Nunca se escribe en SAP un supuesto ni sin el OK escrito de la
  persona dueña de la sesión.

## Versiones y publicación del userscript

- La versión va en `// @version` y en `const VERSION` (deben ser iguales),
  formato `x.y.z`.
- La línea `// INCLUYE:`, `src/rmd_automation/versiones.py`, el chequeo `version-script.yml` y `rmd-automation interfaz
  nueva-version` (citados en `docs/reglas_y_acuerdos.md` 1.3 y `docs/memoria/versiones-no-pisar.md`) vienen del PR #93, que sigue sin fusionar: hoy no existen en la rama principal.
- El cargador descarga el `.js` de **versión más alta** de la carpeta de
  SharePoint **MEJORAS DE INTERFAZ**. Subir un archivo ahí llega a **todos los
  usuarios**: es un paso que no se deshace con un clic.
- **Desde la nube, sin la PC (cargador 1.3.0, 2026-11-19, decisión de Carlos)**: el cargador también lee la rama
  **`publicado`** de GitHub (`tampermonkey/rmd-ui-mejoras.user.js` en raw.githubusercontent.com) y usa la versión más alta
  entre GitHub y SharePoint (a igual versión, SharePoint). Publicar desde la nube = fusionar el PR y luego
  `git push origin <commit fusionado>:publicado` (avance rápido; nunca forzar). Llega a todos como subir a SharePoint, con
  el mismo cuidado: QA antes y la versión debe ser mayor que la publicada. Para volver atrás, mover `publicado` a un commit
  anterior solo funciona si SharePoint no tiene una versión mayor. Si una fuente no responde, el cargador nunca baja de
  versión. Solo llega a las PCs que ya tengan el cargador 1.3.0 (Tampermonkey lo actualiza solo desde SharePoint).
- **Cargador 1.4.1 (2026-12-02)**: si la versión más alta ofrecida no se pudo bajar (llegó cortada o GitHub entregó otra versión que la de su
  cabecera), se queda la guardada; antes pasaba a la siguiente de SharePoint aunque fuera menor (la 1.175.0 de GitHub falló y bajó a la 1.166.0).
  Se publica sobrescribiendo `rmd-ui-mejoras-cargador.user.js` en MEJORAS DE INTERFAZ (su @updateURL es fijo).
- **Cargador 1.6.0 (2026-12-11)**: `@updateURL`/`@downloadURL` en GitHub (`publicado`, `tampermonkey/rmd-ui-mejoras-cargador.user.js`): **publicar
  el cargador = fusionar y avanzar `publicado`** (y sobrescribir también el de SharePoint para las PCs que siguen con el @updateURL viejo). Permite
  LEER (GET) cualquier carpeta/archivo de los sitios de medifarmape.sharepoint.com (por ruta o `GetFileById`): las mejoras que solo leen SharePoint
  ya no necesitan otro cargador. Escribir sigue solo en 3.-CONTINGENCIA. Publica `cargadorNuevo`/`cargadorUrl` en su estado; el userscript
  (`CARGADOR_MIN`, `cargadorPorActualizar`) avisa con un clic para instalarlo.
- **Cargador 1.5.0 (2026-12-07)**: permite solo LEER (GET) la carpeta de tablas de especificaciones vigentes de Garantía de la Calidad
  (CORPORATIVO-GARANTIADELACALIDAD › Shared Documents › GARANTIA DE LA CALIDAD › 07. DOCUMENTACION SGC › TABLAS DE MUESTREO Q&O › VIGENTE ›
  EDITABLE): su lista de archivos y el contenido de cada archivo de esa carpeta, sin subcarpetas. Lo necesita el botón «Vigentes» de la 1.186.0.
- Al publicar: el archivo se llama `<versión>.js` (p. ej. `1.106.0.js`).
  **Nunca sobrescribir ni borrar** archivos existentes; siempre una versión nueva.
  `rmd-automation interfaz publicar` sin `--subir` solo simula; con `--subir` sube.
- Regla de Carlos: **al terminar una versión, SIEMPRE subir el último script a
  SharePoint** (vuelve a valer desde el 19/12/2026, después de fusionar). Hace falta su sesión iniciada en el Chrome de pruebas.
- Cada versión nueva debe **incluir todo lo de las versiones menores
  pendientes**; si no, las tapa (el cargador solo toma la más alta).
- Con varios trabajos en paralelo, ponerse de acuerdo en cuál es la versión más
  alta en curso y construir encima de esa.
- El conector de Microsoft 365 no sirve para subir el script (límite 1 MB; el
  `.js` pesa ~1,8 MB). Se sube con la API de SharePoint desde el Chrome de
  pruebas con la sesión de Carlos.

## Reglas de interfaz (de Carlos)

- **No modificar las dimensiones de las ventanas** del portal. Única
  excepción: «Contingencia a SharePoint» puede ocupar toda la pantalla.
- **Nomenclatura / fase**: la fase de la versión nueva **no** se copia de la
  anterior; solo se muestra la fase anterior como referencia y el usuario
  elige. Excepción: «Cambio de material» sí copia la fase anterior.
- **«Vigente» = última versión Autorizada.**
- Estados de master: 465 Autorizado, 467 Ingresado, 468 Suspendido.
- **Observaciones (Asociar fórmulas)**:
  - Formato de CC aplicado: `26-379-CC/L.Fernandez/2026-10-22;Descripción;proceso;moderado`
    (a veces `//`, espacios o `proceso,moderado`).
  - Un CC cuenta como **aplicado** solo si la línea **empieza** con el CC. Si va
    «pendiente» antes, es pendiente. «No aplica» no cuenta como aplicado.
  - Pendientes reales: «PENDIENTE CC», «SE SUSPENDE POR <n>-CC», «CC LOTIZADO
    PEND». «SE SUSPENDE POR NUEVA VERSION / MIGRACION / AUDITORIA / NC» son
    motivos, no pendientes.
  - Los pendientes se heredan **solo de la versión inmediatamente anterior**.
  - «+ CC» ofrece elegir del listado de CC de la planta del RMD (Excel
    `1.-CC-NC-DES`, cargado en Reglas de revisión) o «Escribir otro».
  - El cuadro de Observaciones no debe pasar el alto de las otras columnas ni
    dejar espacios de sobra.
- **Insumos**: la cantidad de la **receta** (sección INSUMOS) **no se edita en el
  RMD** (se hace en la Lista de Materiales): la plantilla/borrador la permite con
  el aviso «se debe realizar en la Lista de Materiales» y no escribe en SAP.
  **Regla de Carlos (2026-11-11): la cantidad de un insumo dentro de un paso del
  PROCEDIMIENTO sí se cambia en el RMD** (`cantidadInsumo`), y los insumos
  agregados a un paso se graban como «Agregar Insumo» del portal (v1.136.0).
- **Cambio de material**: Carlos no quiere versión nueva; el selector arranca
  en «Misma versión».
- **Contingencia** (SharePoint `.../04.-RMD/3.-CONTINGENCIA`): un PDF por RMD
  (master + receta si hay una fórmula; solo master si hay varias); al subir, el
  anterior pasa a la subcarpeta `OBSOLETO`. Separada por planta: Planta 1 = ATE
  («1.- PLANTA 1»), Planta 2 = LIMA («2.- PLANTA 2»).
- **Evidencias de CC**: solo subir a `.../04.-RMD/4.- EVIDENCIA CC Y NC MASIVOS/<CC>/Acción <n>/`
  con nombre `<RMD>-<etapa>-v<versión>-<archivo>`, sin sobrescribir.

## Cómo se prueba

- **Obligatorio antes de fusionar o publicar: probar en el portal real en Chrome** (ver abajo),
  primero en solo lectura con el cortafuegos, y anotar en el PR con qué RMD se probó.
- **Local (sin portal)**: `tampermonkey/pruebas/qa_local.py` y las pruebas
  `qa_*.mjs` / `qa_*.py`. En una sandbox: `pip install playwright` y usar el
  Chromium ya instalado (`executable_path`). Algunas pruebas usan OpenUI5 1.120
  de npm (en 1.120 el título del Dialog es `h1`; el portal usa `h2`).
- **Portal real**: un Chrome de pruebas con depuración remota en el puerto
  **9222** y perfil propio:
  `chrome.exe --remote-debugging-port=9222 --user-data-dir=data/perfil_chromium`
  (desde la carpeta del repo). **Carlos inicia sesión él mismo**; nunca pedir ni
  guardar contraseñas. Si abre el portal en su Chrome normal, pedirle que use la
  ventana de pruebas.
- El Chrome de pruebas **no tiene Tampermonkey**: el `.js` se inyecta a mano.
- `qa_estricto.py` trabaja contra el portal real; casi todos los bloques son de
  solo lectura con un cortafuegos que aborta escrituras. Ver
  `tampermonkey/pruebas/README.md`.
- El portal cierra la sesión a los ~35–40 min aunque haya actividad: las
  lecturas largas deben poder retomarse. La sesión de SharePoint también vence.
- RMD de pruebas indicado por Carlos: **2202609013** (Fabricación). Otros usados:
  2202609209 / 2202609224 (escenarios de ingreso), 2202608733 (borrador v6).
- **Escribir en el portal o en SharePoint** solo con autorización escrita de
  Carlos.

## Plantilla para Producción sin portal (2026-11-04)

- Pedido de Carlos para sustentar las plantillas a gerencia **sin mostrar las mejoras de interfaz**: página única
  `plantilla-autonoma/Generador de plantillas RMD.html` (PDF del master + Excel de Pasos de SAP → plantilla .html con el
  mismo editor). Se construye con `node construir.mjs` (copia `ppEditorApp`/`ppNucleo`/`PP_EDITOR_CSS` del userscript);
  al cambiar el editor del userscript hay que reconstruirla. No toca el userscript ni se sube a SharePoint.

## PCs de Carlos

- `MIFPCWLIMAGG20` (trabajo): carpeta `Downloads\AUTOMATIZACION-DE-RMD-claude-rmd-automation-ingreso-vh53j1`.
  **No tiene Python, Node ni el CLI** `rmd-automation`: usar PowerShell y el
  Chrome de pruebas.
- `DESKTOP-KJ339H3`: carpeta `C:\Users\CARLOS\Downloads\AUTOMATIZACION RMD`.
- Quiere poder alternar entre las dos. Varios trabajos comparten la carpeta
  local: usar **worktrees** aparte por rama.

## PRs

- Carlos prefiere **un PR general** que junte varias mejoras cuando hay varios
  trabajos en paralelo.
- Cada PR describe la versión del script que trae y qué incluye de versiones
  anteriores.

## Borradores de Producción (.html)

- Un borrador `.html` = `<script id="rmd-datos">` (paquete gzip+base64 del RMD)
  + `<script id="rmd-borrador">` (JSON de cambios) + el editor. El editor viaja
  dentro del archivo: solo las plantillas nuevas traen las mejoras nuevas.
- Para pasar un borrador viejo a la versión actual se copian los dos primeros
  bloques y se reinyecta el editor y su CSS de la versión nueva (como hace
  `ppHtml` en el userscript).

## Estado al 2026-11-03

- Publicada en SharePoint: **1.114.0** (2026-11-03, 1 899 828 bytes). En la
  rama por defecto: 1.117.0. **La siguiente versión debe ser > 1.117.0**
  y construirse encima de la rama por defecto.
- En `DESKTOP-KJ339H3` el CLI instalado no trae `interfaz`: se corre desde la
  carpeta con `$env:PYTHONPATH="src"; python -m rmd_automation.cli interfaz
  publicar --archivo <archivo> [--subir]`. El control de permisos de Claude Code
  de esa PC lo frena como «despliegue a producción» salvo que Carlos lo
  autorice en el hilo o agregue la regla de permitir.
- 2026-11-02, v1.110.0 (PR #61): listado
  de caracterización identificado en el portal embebido en el script
  (`CARACT_LISTADO`, una línea por fila; se regenera desde la identificación con
  `generar_listado_js.js` de `/mnt/project-files/caracterizacion/`). «Enviar a
  Status RMD» lo manda (`caracterizacion`) a la pestaña CARACTERIZACIÓN de
  status-rmd (sin Excel). «Nueva Versión» de un producto del listado sin versión
  caracterizada → Motivo CARACTERIZACION puesto como «Editar RM» → Confirmar
  (`MERGE /MD('<mdId>')` con usuarioActualiza = `USUARIO.usuario` por correo).
  **Solo Planta 2** (`CARACT_MOTIVO_PLANTAS = ['P2']`): Carlos dejó P1 pendiente
  (2026-11-02); en SAP se marcaron solo las 78 versiones de LIMA (Motivo anterior
  guardado en `caracterizacion\marcar_resultado_*_LIMA.xlsx` de DESKTOP-KJ339H3).
  El Motivo CARACTERIZACION del catálogo: código 24,
  `6c7e87b8-b17f-493e-969b-7e09b574abce`.
- 2026-11-02, v1.111.0: tip para usuarios (aviso del Motivo CARACTERIZACION y
  «Observación masiva»): en vez de una versión nueva, escribir en Observaciones de
  la vigente «PENDIENTE BORRADOR CARACTERIZACION» (status-rmd la cuenta como
  caracterización pendiente: pestaña CARACTERIZACIÓN y Ruta 2) o «PENDIENTE MASIVO»
  (cuenta en el Backlog de INDICADORES desde nov-2026 hasta que haya otra versión;
  status-rmd PR #36). Los usuarios lo escriben; el script no lo graba solo.
- 2026-11-03, v1.112.0: el ingreso del borrador de Producción bloqueaba pasos y
  procesos menores de otra etiqueta que su lista; el editor del borrador elegía los
  procesos menores por texto de cualquier etiqueta. Ahora el editor se queda en la
  etiqueta de la lista y el ingreso pasa los de otra etiqueta a un paso del mismo
  texto de la etiqueta de la lista (existente o nuevo), con aviso.
- 2026-11-03, v1.113.0: Exportar → «V°B° última vs. penúltima» (el `vb-mes` en el
  portal); casilla «Distinguir tildes» en el borrador (`trabajo.tildes`, núcleo
  `PPN.tildes/igualTexto`); cuadro «Etiqueta distinta a su lista» en Ingresar en SAP
  (`plan.otraEtiqueta`); «Abrir como HTML» en la revisión del borrador (PDF → .html).
- 2026-11-03, v1.114.0: **regla de Carlos: en los textos de los pasos ninguna palabra
  lleva tilde** (la Ñ sí). El borrador marca en rojo cada palabra con tilde, avisa por
  paso y trae «Quitar tildes» (en la ventana del paso y en la barra para todo el
  borrador; activa «Distinguir tildes» para que el cambio llegue a SAP). En el portal,
  `reglasDeFila` marca la Descripción con tilde (también sale en la revisión del ingreso).
- 2026-11-03, v1.115.0: **regla de Carlos: en un RMD Autorizado no se edita ninguna
  palabra de sus pasos ni de sus procesos menores.** «Editar Paso» (también desde
  «Procesos Menores para el Paso…») deja la Descripción de solo lectura con aviso
  (`bloquearTextoPasoAutorizado`), el Grabar envuelto no graba un texto cambiado
  (aunque «Editar paso con aviso» esté apagado) y «En minúsculas» se bloquea.
- 2026-11-04, v1.116.0: **regla de CINTIA: Karla Vanessa Moreno se muestra como Vanessa (VM), nunca Karla**
  (`usuarioVisible`, solo al mostrar; en SAP sigue KMORENOM). Igual en status-rmd (`AUTORIZADORES_SAP`).
- 2026-11-04, v1.117.0: **«Mis movimientos»** (Exportar y Ctrl+K, opción `mismov`): pedido de Carlos, los RMD en los que el usuario
  del portal hizo algo entre dos fechas (hoy por defecto) con su status de hoy y Excel. Lee MD (registro/actualización/autorización),
  MD_TRAZABILIDAD (usuarioRegistro + estado) y las filas de la estructura (`MISMOV_TABLAS`) filtradas por usuario y fecha en el servidor.
  Lógica en el bloque `==MISMOV==` (`pruebas/qa_mismov.mjs`); ventana en `pruebas/qa_mismov_ventana.py`.
- 2026-11-04, v1.118.0 (PR #72): «Generar plantilla» con más de una receta asociada pregunta con cuál se emite.
- 2026-11-04, v1.119.0: **pedido de Carlos: la detección de tildes queda APAGADA por defecto** (se usa poco y daba
  avisos incoherentes). Opción `detectartildes` del panel («Detectar tildes en los pasos», en `APAGADAS_POR_DEFECTO`):
  apagada, el portal no marca la Descripción con tilde (`reglasDeFila`) ni la revisión del borrador avisa tildes, y la
  casilla «Distinguir tildes» se oculta (salvo que el borrador la traiga activada). Núcleo: `PPN.detectarTildes(v)`
  (falso por defecto: `palabrasConTilde`/`tildesEn` no marcan nada). En el editor del borrador hay una casilla
  «Detectar tildes» (apagada; se recuerda en el navegador con `rmdPlantillaDetectarTildes`). La regla de pasos sin
  tilde sigue: quien quiera la ayuda la enciende.
- 2026-11-05, v1.120.0: **pedido de CINTIA (reporte diario de actividades)**: «Mis movimientos» muestra **Autorizado en SAP**
  (MD.fechaAutorizacion + usuarioAutorizacion, `misMovAutSap`; fecha 00:00 UTC = solo el día) en la tabla y el Excel, y el botón
  **Copiar para el reporte** (filas TSV sin títulos, `misMovTextoReporte`).
- 2026-11-05, v1.121.0 (encima de la 1.120.0): **regla de CINTIA: KARLA VANESSA MORENO MORALES es «Vanessa», nunca Karla**, también en el
  saludo, las iniciales (VM) y «V.Moreno» de las líneas de CC (`personaPortal`, `esVanessa`, `sinKarla`). **Sin revisión de la hoja de ruta**
  (`REVISAR_HOJA_RUTA = false`; lo guardado con tipo `ruta` se ignora con `rsSinRuta`). Menú Exportar por secciones y «Mis movimientos»
  en el panel (Ctrl+K sigue retirado desde la v1.57).
- 2026-11-05, v1.122.0 (encima de la 1.121.0, mismo PR #76): **pedido de CINTIA: bandera ⚑ en cada CC de «Controles de Cambios»** y pestaña
  **«Seguimiento CC»** (entre CC y Acuerdos) para asociar a mano los RMD impactados y ver si ya ejecutaron el CC (automático = versión de hoy
  Autorizada con el CC aplicado en Observaciones; o a mano). Asociar desde Observaciones, «Mis movimientos» o buscando; «Copiar para el cuadro»
  y Excel (`SeguimientoCC.COLS`). Se guarda en Supabase de status-rmd, fila `ccseguimiento:<carpeta del CC>` (relee antes de guardar,
  `segCambiar`); no escribe en SAP. Opción `seguimientocc`. Lógica en el bloque `==SEGCC==` (`pruebas/qa_seguimiento_cc.mjs`); prueba en el
  portal real sin escrituras: `pruebas/qa_seguimiento_portal.py` (cortafuegos + status-rmd simulado).
- 2026-11-06, v1.123.0: **pedido de Carlos: «Vista simple de ingreso»** (opción `vistasimple`, Exportar → Herramientas): el editor del borrador
  dentro del portal (capa a pantalla completa con iframe `srcdoc`, `montarVista`/`window.__rmdVistaEmb`), leído de SAP, con **vista completa de DT**
  por defecto (campo `dt` por paso/proceso menor: tipo, decimales, Depende, Clave Modelo, Puesto, casillas, color; núcleo `DT_CAMPOS`/`avisosDt`,
  `accion:'config'`). «Guardar en SAP…» reusa revisión/ingreso del borrador; ops nuevas «Configuración» (`ppDtEscritura`, reglas del Grabar del portal:
  color `formato`+`colorHex` minúsculas+`colorRgb`; `clvModelo`/`puestoTrabajo`/`automatico` solo con tipo 447; `tipoDatoIdAnterior` = `tipoDatoId`) y
  «Predecesor» (fase 5). `PPN.huella` no incluye `dt` (las plantillas viejas siguen valiendo). Prueba `qa_local.py` LN57.
- 2026-11-06, v1.124.0: pedido de Carlos: la vista se llama **«Edición rápida»** y está en el **menú de cada fila, debajo de «Configurar el RMD»**
  (`menuVistaEnFilas`, `sap.m.MenuItem` con `__rmdVista`; ya no en Exportar). **Observaciones en la vista** en lugar de «Cómo se usa» (`ppObsEmb`
  en el portal: nomenclatura, listado de CC, pendientes heredados; `W.obs` en el editor); se guardan con `ppGuardarObs` = `modificarUno(..., { reemplazar })`
  (Guardar de «Asociar fórmulas») al final del ingreso. **Regla de Carlos: los pasos de RENDIMIENTO y CONDICIONES AMBIENTALES no llevan predecesor**
  (`PPN.listaSinPredecesor`: aviso, «Paso anterior» y cadena automática del plan). Prueba `qa_local.py` LN58.
- 2026-11-07, v1.125.0: pedido de Carlos: en **«Última versión de cada master»** la fecha de los Suspendidos sale de la **última
  «Suspendido» de `MD_TRAZABILIDAD`** (`ultimaSuspensionDeTraz`, `fechaSuspUV`; antes `fechaActualiza`), columna «Última suspensión
  (trazabilidad)», y hoja nueva **«Solicitados»** (Solicitado + Solicitud Aprobada, `ESTADOS_SOLIC_UV`, `ultimasVersiones(...).solicitados`)
  con la última versión de su master. Prueba `qa_local.py` LN25g.
- 2026-11-07, v1.126.0 (incluye la 1.125.0): pedido de Carlos (criterio del equipo): hoja **«Solicitados del mes»** en «Última versión de
  cada master» (`solicitadosDelMes(linajes, susp, anio, mes)`, `ultimasVersiones(...).linajes`): entra lo **registrado en el mes**
  (`fechaRegistro`, sin Cancelado ni Solicitud Rechazada), se **quita** si alguna versión del linaje se suspendió el **mes anterior**
  (trazabilidad) y se **suma** el master con última versión Suspendida en el mes aunque no tenga versión nueva (una vez por master).
  Columna «Solicitado de <mes>» en Pendientes y Solicitados. Prueba `qa_local.py` LN25h.
- 2026-11-07, v1.127.0 (incluye la 1.126.0): **pedido de CINTIA: INACTIVO solo a la vista.** Los 1 313 `md_id` «listo = SÍ» de
  `docs/rmd_a_inactivo_2026-11-07.csv` van embebidos (bloque `==INACTIVOS==`, `INACTIVO_IDS_HEX`, sin nombres; se regenera con
  `analisis/suspendidos_inactivo/generar_inactivos_js.mjs`). Si siguen Suspendidos se ven INACTIVO en la lista principal
  (`inactivoEnLista`, solo el texto del DOM) y la cabecera, y salen INACTIVO en Exportado original (copia de las filas en
  `Spreadsheet.build`), Última versión (`marcarInactivosUV`: solo la última versión; fuera de Pendientes) y Mis movimientos. Nada se
  escribe en SAP ni en el modelo; «Enviar a Status RMD» no cambia. Opción `inactivovista`. Pruebas `qa_inactivos.mjs` y `qa_local.py` LN25i.
  1.127.0 publicada en SharePoint el 2026-11-07 (2 122 247 bytes; la subió CINTIA).
- 2026-11-07, v1.127.1: **la etiqueta del Estado en la cabecera también en RMD con código corto** (1–5 dígitos, `CODIGO_CORTO`, solo en
  `decorarCabeceras`; los demás ajustes siguen en `GESTIONADAS`). Prueba `qa_local.py` LN25j.
- 2026-11-07, v1.128.0 (incluye la 1.127.1): **pedido de CINTIA: «Cambiar paso» sugiere pasos similares** (solo de la misma etiqueta,
  regla de CINTIA) con uso en masters Autorizados/Ingresados (`usoDePasos`), fecha y creador (`nombresCreadores`) y orden «Sugerido»
  (`puntuarSugerencias`: parecido 55 %, uso 30 %, mismo tipo de dato, sin tildes). Encaje de ventanas: `encajarEnPantalla` (clase
  `rmd-encajada` en `.rmd-modal` que no cabe; menús flotantes se corren). Prueba `pruebas/qa_pasos_similares.py`.
- 2026-11-09, v1.129.0 (incluye la 1.128.1): **pedido de CINTIA: Edición rápida más limpia**, probada en el portal (RMD 2202609013):
  «Guardar en SAP…» directo a «Ingresar en SAP» (`vistaGuardar`; revisión solo si hay algo que decidir), errores heredados de SAP no
  frenan (`erroresIniciales`/`erroresPropios` en el editor, `ppErroresDeCambios` en el portal), aviso de éxito del portal aceptado solo
  (`responderMensajesPortal`), Deshacer con Observaciones, vista releída al cerrar el ingreso, fuera «Guardar borrador»/«Comentar» y
  duplicados de ⚙ Configuración en la vista; `[hidden]` respetado en el CSS del editor.
  Uso de cada paso sugerido (Aut./Ing.) con `usoDePasosPorCodigo` (`emb.uso`); casilla «Vista completa (DOC)» (pedido de CINTIA).
  **Regla de CINTIA: «VM» solo en Observaciones; en la Edición rápida y las plantillas («Estado / Fecha / Por», `ppEstadoFechaPor`) va KMORENOM.**
  Configuración rápida del tipo de dato (clic en su etiqueta) y «Depende» visible a la izquierda con selector (pedidos de CINTIA).
  1.129.0 publicada en SharePoint el 2026-11-09 (2 192 463 bytes). PR #88 (también lleva 1.129.1 y 1.130.0).
- 2026-11-09, v1.129.1: configuración del paso seleccionado fija en el panel de la Edición rápida (`htmlSelCfg`/`cambioSel`), pedido de CINTIA.
- 2026-11-09, v1.130.0 (incluye 1.129.x): atajos de teclado en la Edición rápida, sin chip «Depende» repetido, caché de Claves Modelo y borrador importado abierto en la Edición rápida (sin «Abrir como HTML»), pedidos de CINTIA.
  1.130.0 publicada en SharePoint el 2026-11-09 (2 182 892 bytes).
- 2026-11-09, v1.131.0: flechas y resaltado de Depende en la Edición rápida (pedido de CINTIA).
  1.131.0 publicada en SharePoint el 2026-11-09. v1.131.1: sin flechas ni resaltado (CINTIA los vio innecesarios); queda la etiqueta «↳» con ✕/⚠ y título.
- 2026-11-09, v1.131.2: «Importar borrador» lee PDFs vueltos a guardar (flujo comprimido con salto de línea antes de `endstream` y
  direcciones `RMDPDF1` partidas con «\» + salto de línea). Caso: SINCOL NF 2202505045 v5. PR #91.
- 2026-11-09, v1.132.0 (incluye 1.131.1): **pedido de CINTIA: las reglas de homologación se tienen en cuenta siempre.** La revisión del
  borrador y de la Edición rápida (`PPN.avisos`, con `ctx.planta`) avisa «Por homologar» si el paso está en la tabla (`homologacionPaso`) y
  «Términos por homologar» si el texto trae términos viejos (`homologarTexto`). Bloque `==HOMOLOG==` de `ppNucleo`, generado con
  `analisis/homologacion/generar_homologacion_js.py`: **al cambiar la tabla o las reglas de Python, regenerarlo**. Prueba `qa_homologacion.mjs`.
  1.132.0 publicada en SharePoint el 2026-11-09 (2 230 682 bytes). PR #90.
- 2026-11-09, v1.132.1 (1.132.0 + 1.131.2): la 1.131.2 no se pudo publicar porque en SharePoint ya estaba la 1.132.0; esta las junta.
- 2026-11-10, v1.133.0 (PR #94): importar un borrador cuando SAP regeneró los ids del mismo RMD.
- 2026-11-11, v1.134.0 (incluye 1.133.0): **pedido de Carlos: plantilla para Producción más simple.** En la plantilla (`PROD = !EMB` en
  `ppEditorApp`) `PPN.avisos` va con `ctx.modo = 'produccion'`: solo errores y avisos de `AVISOS_PRODUCCION` (existe, dup, ceo, doc,
  registro, cant, rango); sin homologación salvo Calidad en Operaciones (`pasosCeo`, botón «Usar paso homologado»), sin info ni tildes.
  **Paso nuevo: Producción elige qué anota** (`REGISTROS`/`registroDe`/`registroDeTipo`; campo `registro` + `tipo`/`decN`/rango): obligatorio
  en la plantilla, el ingreso crea el paso con ese tipo. **Documentos vencidos** (`mapaDocs`/`docVencido`): la lista de Reglas de revisión
  viaja en el paquete (`paq.docs`). Importación: filtros por partes y «Producción anota». Prueba `qa_plantilla_produccion.mjs`.
  1.134.0 publicada en SharePoint el 2026-11-10 (2 238 783 bytes).
- 2026-11-11, v1.135.0 (encima de la 1.134.0): **pedidos de Carlos para la plantilla de Producción**: un paso que ya existe en SAP y se agrega al RMD
  también se configura («¿Qué anota?»; el ingreso escribe solo una operación «Configuración» de esa fila con `x.dt.solo`, ver `dtNuevo`);
  sin íconos en los botones de tipo de dato; la vista previa «Así se verá» usa los decimales elegidos (`previaRegistro(k, dec, vi, vf)`). Prueba `qa_local.py` LN60.
- 2026-11-11, v1.135.1 (probada en el portal en solo lectura con 2202609013): la importación también muestra «Producción anota» en el paso existente
  configurado; la operación «Configuración» de un paso agregado dice «agregado» y con `x.dt.solo` no toca Clave Modelo/Puesto/Automático salvo tipo 447.
- 2026-11-11, v1.135.2 (encima de la 1.135.1): **INACTIVO a la vista con los 1 336 de la decisión final** (ATE 900 / LIMA 436, hoja «3 Suspendidos vs
  INACTIVOS» del Excel de backlog de noviembre). Antes eran 1 313 (CSV del 07/11). Nuevo listado `docs/rmd_a_inactivo_2026-11-09.csv`; los 10 sin
  `md_id` salieron de la lectura del portal del 09/11 (`mes_de_pendientes_v2.csv`); MEJORAL MIGRAÑA 2202505691 v2 tiene dos MD en el portal: va el Suspendido.
- 2026-11-11, v1.135.3: **pedido de Carlos: INACTIVO = los 1 328 del análisis de suspendidos (ATE 892 / LIMA 436)**; del análisis solo valen los
  INACTIVO (los suspendidos son los de hoy en SAP). Se quitan de la 1.135.2 los 8 de ATE que REVISAR 8 había sumado (15013, 17154, 17196, 17470,
  18195, 18396, 19238, 19290). Listado `docs/rmd_a_inactivo_2026-11-11.csv`. status-rmd usa la misma lista (PR #61).
- 2026-11-11, v1.135.4: «Enviar a Status RMD» manda en la columna linaje el master como lo arma «Última versión de cada master»
  (`M:<código>`, `ultimasVersiones`; SELECT_MD con `mdIdVersionAnt` y `sucursalId_iMaestraId`), para que el Resumen del Excel de status-rmd
  cuadre exacto con ese exportado (status-rmd PR #63).
- 2026-11-11, v1.136.0 (encima de la 1.135.4): **pedido de Carlos (ACNOMEL CRM 2202609431): el ingreso del borrador graba los insumos de los pasos.**
  El cambio de cantidad de un insumo en un paso escribe `cantidadInsumo` de su fila (antes quedaba a mano con el aviso de Lista de Materiales);
  el insumo agregado (en un paso existente o nuevo) se graba como `onAsignInsumoToPaso` del portal: MERGE a `MD_ESTRUCTURA('<id>')` con
  `aPasoInsumoPaso` (insumo de la receta del RMD destino de `MD_ES_RE_INSUMO` por id o componente, `Component/Matnr/Maktx/CompUnit`, tipo de dato
  de los insumos del RMD o 438, 3 decimales) y luego, como `onSaveCantidadRm`, `MD_ES_RE_INSUMO.cantidadRm` = suma de lo usado en los pasos.
  Un insumo que no está en la receta bloquea. `ppSinInsumosNuevos` ya no se usa en el ingreso. Prueba `qa_local.py` LN61.
  **La siguiente versión debe ser > 1.136.0.**
- 2026-11-13, v1.137.0 (encima de la 1.136.0): **pedido de Carlos: no debe haber error en las fórmulas (RENDIMIENTO 4.5.1 en adelante) al importar
  un borrador.** `ppPlanEscritura` lee `MD_ES_FORMULA_PASO` de los pasos «Fórmula» (445) del destino: un «Cambiar» de una fila que es término agrega
  op «Fórmula» que actualiza `valor` al código nuevo (`valorItem` si el paso se crea en el mismo ingreso); términos con `valor` viejo se corrigen;
  filas término con tipo no numérico pasan a 438 (3 decimales) y la fórmula se queda en 445 (`fxTipo`); quitar un término bloquea; insumo agregado
  del mismo material que suma una fórmula va a tareas manuales.
  Prueba `tampermonkey/pruebas/qa_formulas_ingreso.mjs`. **La siguiente versión debe ser > 1.137.0.**
- 2026-11-14, v1.138.0 (encima de la 1.137.0): **pedido de Carlos: campanita con bandeja de solicitudes y un ícono aparte para buscar por lote.**
  Módulo `crearBandeja(D)` entre `// ==BANDEJA-INICIO==` y `// ==BANDEJA-FIN==`. Usa el modelo `mainModelv2` de Configuración (es el mismo backend que la app Solicitud).
  Lista paginada de 40 (`$orderby fechaRegistro desc`, búsqueda con Contains). «Por aprobar» filtra con `puedoAtender`: solo los Solicitado (464) donde eres destinatario y aprobador de RolAppAcciones. Carlos pidió que solo los Solicitado se aprueben o rechacen, sin «te toca», sin nada genérico y con los destinatarios resumidos.
  Aprobar y rechazar son un port de `onAprobarSolicitud`/`onRechazar`, incluido `registrarEstructurasNuevaVersion` cuando la versión es distinta de 1. La tarea del workflow se completa con `bpmworkflowruntime` del approuter.
  Buscar por lote: `NECESIDADESRMD_SRV/OrdenSet`, luego RMD por productoId + ordenSAP, solo lectura.
  Prueba `tampermonkey/pruebas/qa_bandeja.py` (SAP simulado, 37 pruebas). El hilo de especificaciones y equipos usa la 1.139.0. **La siguiente versión debe ser > 1.138.0** (o > 1.139.0 si ya se fusionó).
- 2026-11-14, v1.138.1 (encima de la 1.138.0): **pedidos de Carlos.** La bandeja es solo de solicitudes: sin flujo de revisión ni en la interfaz ni en el código. Quitar lo que parezca hecho con IA: estilo de lista Fiori, sin tarjetas, píldoras, animaciones ni barras de carga.
  Buscar por lote trae los documentos del reporte original: OPP (`pdfDeOrden`: IMPRESIONORD con `modeloErp.getHeaders()`), RMO y Descargar RMO (`generarRmo`: carga `table.onGeneratePdf` de Registro con `sap.ui.loader.config`; `datosRmo` es el port de `onGetPdfViewerRmo`; 'BASE64' para abrir en una pestaña).
  Mecanismos probados en el portal real en solo lectura (RMD 2202608488 v8, órdenes 2100033070 y 2100033188). **La siguiente versión debe ser > 1.138.1** (o > 1.139.x si ya se fusionó).
- 2026-11-14, v1.139.0 (encima de la 1.138.1): **pedido de Carlos: en la plantilla para Producción y en la Edición rápida se editan y mueven las especificaciones
  y se mueve el listado de equipos.** Especificaciones: «Editar» (Descripción = `ensayoHijo`, máx. 150; Especificaciones = `especificacion`, máx. 500; la
  Descripción no queda vacía) y «Subir / Bajar / Mover a…» **dentro de su grupo**; las que vienen de SAP (`ensayoPadreSAP`) no se reordenan (como la mejora 6c del
  portal). Equipos y utensilios salen en el **orden de SAP** (una sola numeración `orden`, `PPN.eqSecuencia`) y se mueven con «Subir / Bajar / Mover a…».
  Núcleo: `cambios` da «Mover» (equipo/utensilio/especificación) y «Cambiar» (especificación con `campos`); `rebase` conserva textos y orden; `ppMapear` empareja
  especificaciones por grupo + ensayo. Ingreso (`ppPlanEscritura`): MERGE `MD_ES_ESPECIFICACION` con `ensayoHijo`/`especificacion` y `orden` (los valores de orden
  que ya tenía la estructura, repartidos en el orden del borrador); equipos y utensilios renumerados 1..n en el orden del borrador (`updateOrderEquipment`).
  `ppVerificarIngreso` comprueba orden de equipos y textos. Botones nuevos solo con texto. Insumos dentro de los pasos del PROCEDIMIENTO (v1.136.0): revalidados
  (LN50/LN61). Prueba `qa_local.py` LN62. **La siguiente versión debe ser > 1.139.0.**
- 2026-11-14, v1.140.0 (encima de la 1.139.0): el proyecto Supabase de status-rmd `mlmsympewmxfcqoyowxs` se borró por
  error; el script apunta al nuevo `govkmqahpvnlmllboqsh` (status-rmd PR #66 hace lo mismo en la página y agrega
  «Restaurar la copia de este equipo»). **La siguiente versión debe ser > 1.140.0.**
- 2026-11-14, v1.141.0 + **cargador 1.2.0**: «Enviar a Status RMD» lleva además el Excel «CARACTERIZACIÓN LISTADO.xlsx»
  (SharePoint `04.-RMD/10.- RMD DE CARACTERIZACION`) como `caracterizacionExcel: { nombre, modificado, bytes }`, y el botón
  «Traer Excel de caracterización» de status-rmd lo pide con `STATUS_RMD_PEDIR_CARACT` → `RMD_CARACT_EXCEL` (status-rmd PR #67:
  Ruta 2 y PPT con el formato de STATUS_RMD_2026-11-13_final.pptx). El cargador 1.2.0 permite solo LEER esa carpeta y devuelve
  los bytes con `binario: true`; sin él, el envío sigue y avisa que hay que actualizar el cargador. **La siguiente versión debe ser > 1.141.0.**
- 2026-11-15, v1.142.0 (encima de la 1.141.0): **pedidos de Carlos al importar borradores de Producción.** El borrador manda (`PPN.imponer` en
  `ppRehacer`: el destino queda igual al borrador aunque haya cambiado en SAP); «Importar en otro RMD…» en cualquier RMD Ingresado de la misma etapa
  (`ppBuscarOtroDestino`, `ppAnalizar(datos, prop, { destino })`); pasos sin saltos de línea (`PPN.sinSaltos`, `corregirTrabajo`, y Enter bloqueado en
  la plantilla); «HAGAN» → «REALICEN» por defecto (31840 → 62221 ATE / 166452 LIMA); sin homologación de fecha y hora (regla «fecha-hora» y filas
  FECHA / HORA fuera: `homologacion.es_fecha_hora`, bloque HOMOLOG regenerado); fórmulas acomodadas en `ppPlanEscritura` (fila reutilizada si el paso de
  una fórmula se reemplaza en el mismo lugar, citas «(4.5.2 + 4.5.3)» renumeradas y términos que siguen a la cita nueva). Prueba
  `tampermonkey/pruebas/qa_importar_manda.mjs`. **La siguiente versión debe ser > 1.142.0.**
- 2026-11-16, v1.143.0 (encima de la 1.142.0): **pedido de Carlos: sección «Convertir PDF en HTML» en la ventana «Plantilla para Producción»** del portal.
  El PDF de «Generar PDF» que devolvió Producción se vuelve a armar como borrador .html (`ppPdfAHtml` = `ppLeerPdf` + `ppHtml`, catálogo de SAP de hoy),
  varios a la vez, sin importar ni escribir en SAP. Prueba `qa_local.py` LN63. **La siguiente versión debe ser > 1.143.0.**
- 2026-11-16, v1.144.0 (encima de la 1.143.0, PR #109): **pedido de Carlos: PPT «Seguimiento de V°B° en RMD» en INDICADORES de status-rmd, con los V°B°
  contados en el portal.** «V°B° última vs. penúltima» (Exportar) cuenta además la **casilla «V.B.»** (`MD_ES_PASO.vb`, pasos activos de
  PROCEDIMIENTO de cualquier tipo de dato; `casVb` en `vbConteos`, columnas «Últ./Penúlt. casilla V.B.» al final del Excel): es la cuenta que
  cuadra con su PPT de octubre (Gaseovet CB 500mg 9 → 2, Ulceran 40 9 → 2…), no la de tipo 441. Botón nuevo **«Enviar a Status RMD»** en esa
  ventana: `vbLeerMes` + `vbParaStatusRmd` → postMessage `RMD_VB_SEGUIMIENTO` (mes, por RMD última y penúltima versión con estado, fecha de
  autorización y cuentas) a status-rmd, que arma el registro del PPT (status-rmd PR del mismo día). **La siguiente versión debe ser > 1.144.0.**
- 2026-11-16, v1.145.0 (encima de la 1.144.0): **pedido de Carlos: el PPT de V°B° mide desde el 12/10/2026 y todo sale del portal.** «Enviar a Status RMD»
  de «V°B° última vs. penúltima» manda el seguimiento (`vbLeerSeguimiento`, `RMD_VB_SEGUIMIENTO` v2 `alcance: 'seguimiento'`): actualizado = versión
  Autorizada más alta desde esa fecha con menos casillas V.B. que la anterior; por actualizar = última Ingresada con menos V.B.; lotes = registros `RMD`
  de la versión actualizada con su estado (478 Cerrado → status de lote «Conforme» en status-rmd). 1.145.0 publicada en SharePoint el 2026-11-16 (2 435 403 bytes).
- 2026-11-16, v1.145.1: **pedido de Carlos: todo octubre** («Seguimiento desde» = 01/10/2026 por defecto; la línea de tiempo de status-rmd sigue en 12/10) y
  cuentan también versiones autorizadas en el periodo que luego quedaron Suspendidas por otra más nueva (fecha real de autorización de `MD_TRAZABILIDAD`;
  por RMD vale la versión más alta que redujo).
- 2026-11-18, v1.146.0 (encima de la 1.145.1): **pedidos de Carlos: repetidos = incoherencia** (paso igual al anterior, proceso menor repetido en el
  mismo paso aunque ya esté en SAP, palabra duplicada seguida; `palabrasRepetidas`, `claveRepetido`, `pasoPadreDePM`, `estado.todos` de `revisarPMsDeLista`;
  en el núcleo `PPN.avisos` con k `dup`, que también ve Producción). **Reglas de Carlos**: nota del supervisor solo con «Realizado por y Visto bueno» (441) y V.B.
  (`RX_NOTA_SUPERVISOR`, k `notavb`); procesos menores de un paso de Calidad en Operaciones (`RX_PASO_CEO`) con tipo de dato llevan Estado CC y Edit; «TOMAR LA
  MUESTRA DESDE…» va «Sin tipo de dato» (`RX_PUNTO_MUESTREO`). **Homologación**: nota de V°B° vigente = 186337 «(V°B°) … SEGUN EL PROCEDIMIENTO PDOC-207
  VIGENTE.» (antes 182341 «POE»); regla nueva `procedimiento-pdoc` y `(VB)` → `(V°B°)` (el ° ya no se pierde al normalizar). **Documentos en la plantilla**:
  si está en la lista, está vigente (`docVencido` ya no mira validez ni estado). Pruebas `qa_repetidos.mjs` y `qa_local.py` LN64.
- 2026-11-18, v1.146.1: probada la 1.146.0 en el portal real (solo lectura): un grupo de procesos menores que se repite por equipo (SELLADORA
  N° 5 / N° 06: VELOCIDAD, VACIO, SELLADO) salía como repetido. Ahora el proceso menor repetido es solo el **igual al inmediatamente anterior**
  (como los pasos). 1.146.1 publicada en SharePoint el 2026-11-18 (2 427 559 bytes).
- 2026-11-19, v1.146.2: **Carlos: «FECHA DE ELABORACION» en la codificadora (35156 → 181115) no es homologación** (CC puntual de los productos
  de Ecuador): fila marcada `especifico` y bloque HOMOLOG regenerado. **La siguiente versión debe ser > 1.146.2.**
- 2026-11-19, v1.147.0 (encima de la 1.146.2): **pedidos de Carlos.** Pasos del catálogo releídos de SAP al abrir plantilla, Edición rápida o borrador
  (`ppCatalogo` con `PP_TTL_PASOS` 2 min; `ppCatalogoAlDia` en el .html importado). Ingreso: paso o proceso menor cuyo texto se corrige y que solo tiene
  **una fila en todo SAP, de este RMD Ingresado** → op «Editar» = MERGE `/PASO('<id>')` `descripcion` (+ usuario/fecha si el metadato los tiene), no un paso
  nuevo (`editarEnSitio` en `ppPlanEscritura`; verificado en `ppVerificarIngreso`). Cuadro «Marca aquí para poder ingresar» con colores del tema. Campanita:
  adjuntos con Ver / Descargar / «Revisar como borrador». **Solicitud más rápida** (bloque `==SOLICITUD-RAPIDA==`, opción `solicitudrapida`): SOLICITUD
  elegido + Ir solo, `/MD` en paralelo y RECETA sin esperar (la app tardaba ~30 s: 6 páginas en serie de 2,5 MB). Pruebas `qa_local.py` LN65,
  `qa_bandeja.py`, `qa_solicitud_rapida.mjs`. Campanita: chip «Aprobada» ordenado por **fecha de aprobación** (fila `tipo = 'SOLICITUD'` de
  `MD_ESTATUSPROCESO`, una por MD; cuentan las ya Ingresadas/Autorizadas, sin Rechazadas; muestra quién aprobó; con búsqueda, primero los MD y luego
  sus filas), búsqueda `tolower(descripcion)` con el valor **entre comillas** (UI5 no las pone) y búsqueda nueva aunque siga otra carga.
  Solicitud rápida elige SOLICITUD cuando `/MAESTRA` tiene datos. Probado en el portal en solo lectura (DESKTOP-KJ339H3).
- 2026-11-19, v1.147.1: **Carlos: el jefe o supervisor de la sección es de Producción, no de Control de Calidad.** Un proceso menor de un paso de
  Calidad en Operaciones cuyo texto nombra al JEFE / SUPERVISOR / OPERARIO / OPERADOR / PERSONAL DE PRODUCCION ya no pide «Estado CC» aunque hable de
  muestreo o calidad (caso 180904 en el paso 182861; `RX_RESP_PRODUCCION` en `reglasDeFila`, `RX_RESP_PROD` en `ppNucleo`). Prueba `qa_repetidos.mjs`.
  **Regla de Carlos (misma versión): un paso «Realizado por y Visto bueno» (441) con R. Por y V.B. marcados lleva obligatoriamente como ÚLTIMO proceso
  menor «NOTA: EL JEFE O SUPERVISOR DE LA SECCION DEBE VERIFICAR PRESENCIALMENTE LA ACTIVIDAD U OPERACION REALIZADA.»**: incoherencia si falta (celda Proc. Men.
  de la tabla de Pasos y último proceso menor en su ventana) o si no es la última; en la Edición rápida y el borrador avisos k `notafalta` (botón «Agregar la
  nota al final», con el código del catálogo de la misma sección) y `notafin` (botón «Mover al final»). `notaSupervisorObligatoria`, `NOTA_SUPERVISOR_TXT`.
  1.147.1 publicada en SharePoint el 2026-11-19 (2 452 793 bytes), PR #126.
- 2026-11-19, v1.148.0 (encima de la 1.147.1): **acuerdo con Carlos sobre la homologación de términos**: «POE» se reemplaza por «PROCEDIMIENTO»
  (reglas `procedimiento`, `poe`, `poe-plural`); después de un documento va «VIGENTE» y después de varios seguidos (separados por «, », « Y », « E »,
  « O », «/», con o sin su tipo en medio) «VIGENTES» una sola vez al final (`vigentes-sin-repetir`, `vigentes`, `vigente`, `vigente-singular`; el grupo
  se marca con \u0002 y la regla `marca` la quita sin contar como cambio, en `homologar` y en `homologarTexto`). **Si ya existe en el catálogo un paso
  con el texto sugerido** (misma sección), el aviso «Términos por homologar» trae el botón «Usar el paso X»; el aviso «Por homologar» de la tabla también
  (si el código vigente está en el catálogo). **Pedido de Carlos: si hay más de un paso parecido** (exactos + `parecidos` ≥ 0,85 de la misma sección,
  campo `opciones` del aviso), el editor los lista con «Usar el paso X», **ordenados por masters Autorizados + Ingresados** (`EMB.uso`, `htmlOpciones`,
  «el más usado»); solo se ofrecen pasos **ya homologados** (sin términos pendientes) que citan **los mismos documentos**, y «ya existe» exige el texto
  exacto con puntuación. Varios documentos del mismo tipo: «INSTRUCTIVOS» / «PROCEDIMIENTOS» (`tipo-plural`). Probado en el portal (solo lectura,
  ULCERAN 40 2202609489); ojo: en esas pruebas el cortafuegos también va en el marco `rmd-vista-marco` de la Edición rápida. Bloque HOMOLOG regenerado. Pruebas `tests/test_homologacion.py` y `qa_homologacion.mjs`.
  1.148.0 publicada en SharePoint el 2026-11-19 (2 458 005 bytes), PR #127.
- 2026-11-19, v1.148.1: **Carlos: la nota obligatoria del supervisor vale también sin punto final** (y con el tipeo «VERIFCAR»: `VERIFI?CAR` en
  `RX_NOTA_SUPERVISOR`/`RX_NOTA_SUP`); «Agregar la nota al final» busca en el catálogo con y sin punto. Prueba `qa_repetidos.mjs`.
- 2026-11-20, v1.148.2 (incluye la 1.148.1, que no llegó a subirse): **pedido de Carlos: sugerencias de homologación claras.** Solo se ofrecen pasos de la
  misma etapa (`mismaEtapa`: misma etiqueta) con el texto EXACTAMENTE igual al homologado (`exactos` en el aviso), nunca parecidos; si hay varios,
  el editor recomienda uno, el más usado (Aut. + Ing.), con los demás plegados (`<details class="pp-mas">`). La lista «Pasos que ya existen en SAP» (editor y portal)
  y los homologados de Calidad en Operaciones también solo de la misma etapa (`buscar`/`parecidos` con `soloEtq`). «Exactamente igual» distingue mayúsculas y tildes
  (`crudo`), y con el texto en MAYÚSCULAS no se sugieren pasos con minúsculas (`mismaCaja`, opción `caja` de `buscar`). Prueba `qa_homologacion.mjs`.
  1.148.2 publicada en SharePoint el 2026-11-20 (2 459 982 bytes, commit 0aa16b6 de la rama del PR #130).
- 2026-11-20, v1.148.3: «Por homologar» (tabla) y Calidad en Operaciones: si el código vigente es de otra etapa se ofrece el del mismo texto de
  esta etapa (`enCatalogo(cod, estr, etq)`; p. ej. 109294 → 184004 FAB se ofrece 184008 ENV en Envase). Prueba `qa_homologacion.mjs`.
  **La siguiente versión debe ser > 1.148.3.**
- 2026-11-20, v1.149.0 (encima de la 1.148.3): **pedido de Carlos, CC preliminar «MODIFICACION RMD ACO PLANTA 2 - RETIRO DEL PASO: REGISTRAR EN LA
  SOLAPA CORRESPONDIENTE»**: en RMD de Acondicionado de LIMA se retira « Y REGISTRAR EN LA SOLAPA CORRESPONDIENTE» (o el proceso menor que es solo esa frase).
  Reglas de homologación **acotadas** (`Regla.etapas` / `Regla.plantas`; en JS 5.º elemento `{ e, p }` de HOMOLOG_REGLAS; `homologarTexto(t, { etapa, planta, solo })`):
  sin etapa y planta conocidas no se aplican. Edición rápida/borrador: aviso «Términos por homologar» con el paso idéntico o botón «Usar el texto sugerido»
  (`sugerido`, `usarTextoSugerido`); texto vacío → aviso k `retirar` con «Quitar». Tabla de Pasos: `reglasDeFila` con `etapa`/`planta` de `asociarDatos`.
  Pruebas `qa_homologacion.mjs`, `qa_local.py` LN66, `tests/test_homologacion.py`. Probada en el portal (solo lectura, 2202608752 v8: paso idéntico 186432).
  1.149.0 publicada en SharePoint el 2026-11-20 06:43 (Lima) (2 464 442 bytes), PR #131.
- 2026-11-20, v1.150.0 (encima de la 1.149.0): **pedido de Carlos: el Excel de «V°B° última vs. penúltima» sale desde una fecha concreta**, no solo
  de un mes. «Excel desde» / «hasta» (por defecto del 1 del mes a hoy) en lugar de «Mes del Excel»; `vbArmarFilas(maestro, 'AAAA-MM-DD', 'AAAA-MM-DD')`
  (`vbRango`, las dos fechas incluidas; con número de año y mes sigue por mes), hoja «RMD del periodo» y nombre «RMD trabajados <desde> a <hasta> - VB.xlsx».
  «Enviar a Status RMD» no cambia. Prueba `tampermonkey/pruebas/qa_vb_rango.mjs`. 1.150.0 publicada en SharePoint el 2026-11-20 11:29 (Lima) (2 465 969 bytes), PR #134.
  **La siguiente versión debe ser > 1.150.0.**
- 2026-11-23, v1.151.0 (encima de la 1.150.0): **pedido de Carlos: la barra de progreso de «Ingresar en SAP» («Escribiendo N de M… faltan ~X s») se ve siempre**,
  fija al pie del cuerpo de la ventana (`.rmd-ing-avance`, `position: sticky; bottom: 0`) sin desplazarse hasta el final; no cambia el tamaño de la ventana.
  **La siguiente versión debe ser > 1.151.0.**
- 2026-11-24, v1.152.0 (encima de la 1.151.0): **pedido de Carlos: al terminar el ingreso desde la Edición rápida** (también la abierta con
  «Abrir en Edición rápida» tras importar un borrador) **se vuelve al portal como estaba antes de abrirla**: al cerrar la ventana del ingreso
  terminado (botón «Volver al portal» o cualquier otro) `ppVolverAlPortal` quita la vista y las ventanas del userscript y borra la copia local del
  borrador; ya no se vuelve a cargar la Edición rápida (`ppVistaTrasIngreso` queda sin uso). Igual en el guardado solo de Observaciones.
  Prueba `qa_local.py` LN67. PR #136. 1.152.0 publicada el 2026-11-23 20:27 (Lima) en la rama `publicado` (2 467 326 bytes).
  **La siguiente versión debe ser > 1.152.0.**
- 2026-11-24, v1.153.0 (encima de la 1.152.0): **pedido de Carlos: «Guardar en SAP…» de la Edición rápida fallaba con «No se pudo revisar: el servidor
  no respondió al leer MD (401)»** (ENVASE IBUMEJORAL MUJER 200mg 2202609504 v3, plantilla importada + 59 cambios): la sesión del portal venció mientras
  editaba. Ahora `vistaGuardar` y el ingreso (`correr`, antes de escribir) comprueban la sesión con `$metadata` del servicio (`sesionPortalViva`: solo 401 o
  redirección = vencida; otro error no frena); si venció se renueva sola con un marco oculto (`renovarSesionOculta`) o con el cuadro «La sesión del portal
  venció» (`pedirSesionPortal`: «Iniciar sesión otra vez» abre una ventana pequeña del portal, «Reintentar»), se pide otro token CSRF
  (`renovarTokensPortal`) y se reintenta sin perder los cambios (tope de 2 reintentos). Prueba `qa_local.py` LN68.
- 2026-11-24, v1.153.1 (probada en el portal, solo lectura, desde el navegador de la app de Claude de MIFLPWATEDTC04): **la API del portal
  (`…/dest-apigateway/…`) exige la cabecera `token`** (JWT de 24 h que la app pide al abrir a `…/dest-apiseguridad/useridp`,
  `oDataResponse.sToken`); sin ella todo responde 401. La comprobación de sesión manda las cabeceras del portal (`cabecerasPortal`), y si el token
  venció o falla se pide otro a `useridp` y se pone en todos los modelos del portal (`renovarTokenApi`, `modelosPortal`). Probado: con un token
  inválido una lectura da 401; «Guardar en SAP…» de la Edición rápida (2202609013) renovó el token y llegó a la revisión sin escribir nada.
  **La siguiente versión debe ser > 1.153.1.**
- 2026-11-24, v1.154.0 (encima de la 1.153.1) + **cargador 1.4.0**: **pedido de Carlos: la contingencia no detectaba lo ya cargado** (NISTAZINC NF UNG TUB 15g
  2202608853 v7 «Por cargar» con su PDF ya en la carpeta). Causa: los PDF se ubican con el buscador de SharePoint (`spBuscar`), que va atrasado tras subir o mover a
  OBSOLETO; el cargador 1.3.0 no tenía la culpa (su puente es igual al 1.2.0). Ahora las carpetas que da el buscador se leen en el momento (`contVerificar`,
  `spListar`, `Contingencia.combinar`; cargador 1.4.0 permite GET de `Files`/`Folders` dentro de 3.-CONTINGENCIA). Subir/archivar lo ya hecho no es error. Familia
  sin reacondicionados (`esReac`) y sin PDF de otra etapa (`etapaOk`). Productos nuevos: `sugerirCarpetas` + «Subir aquí» (`spCrearCarpeta`). Simulado con SAP y
  SharePoint reales (solo lectura, 20, 23 y 24/11, Planta 2). **El cargador 1.4.0 se publica SOBRESCRIBIENDO `rmd-ui-mejoras-cargador.user.js` en MEJORAS DE
  INTERFAZ** (su @updateURL es fijo). **La siguiente versión debe ser > 1.154.0.**
- 2026-11-25, v1.155.0 (encima de la 1.154.0): **regla de Carlos: la fase 3 es para las versiones con MENOS V°B° que la anterior.** Se cuentan las
  casillas «V.B.» de PROCEDIMIENTO (`casillasVbDe` = `vbConteos(...).casVb`, recordadas 2 min). En Asociar fórmulas (`faseVbAsociar`, `generadorNomenclatura`) y en
  las Observaciones de la Edición rápida (`ppObsEmb(rmd, previa, vbAnt)`, `revisar(texto, { vbAct })`; el editor cuenta la vista con `vbEnTrabajo`) F3 o superior
  solo se elige si tiene menos que la versión anterior, y F3 se sugiere si y solo si los tiene (`reglaFaseVb`, `FASE_MENOS_VB`). Sin anterior o sin poder contar: bloqueada.
  **Columna «Fase» en los exportados** (`faseCorta` = `Reglas.faseDeObservacion(obs).corto`, vacía si no se reconoce), siempre al final de cada hoja. Prueba
  `qa_fase_vb.mjs`. **La siguiente versión debe ser > 1.155.0.**
- 2026-11-26, v1.156.0 (encima de la 1.155.0): **pedidos de Carlos.** Fase 3: versión anterior por `mdIdVersionAnt` o misma cadena + etapa
  (`nivelTxt`) + planta, sin Canceladas (`ESTADOS_VERSION`, `versionAnteriorDe`, `filaPrincipal`); con menos V°B° se sugiere F3 en la nomenclatura
  (`sugerirF3`). Clic en la celda Código de la lista = copiar (`codigoCopiable`, opción `copiarcodigo`). «Comparar dos RMD» → «Editar <RMD> para
  homologar» (`abrirHomologar`: Edición rápida con `emb.ref`, panel `htmlRef`/`refDiferencias`/`refAccion`, sin Observaciones) y «Ocultar lista de
  cambios» (`rmdCmpSinLista`). Probado en el portal en solo lectura (2202608976 v3 vs 2202504740 v2). **La siguiente versión debe ser > 1.156.0.**
  1.156.0 publicada en `publicado` el 2026-11-26.
- 2026-11-26, v1.157.0 (encima de la 1.156.0): **pedido de Carlos: F3 sin menos V°B° no se bloquea**, solo se avisa que la nomenclatura no corresponde
  (`reglaFaseVb` ya no habla de bloqueo; opciones de fase nunca `disabled`; «Usar»/«obs-nom» ponen la línea con aviso). **Filtro «Fase» en lugar de
  «Agrupador»** en la barra de filtros (`filtroFase`, `gestionarFiltroFase`: oculta el FilterGroupItem `D` y agrega `RMDFASE`; con fase elegida `onGetMd`
  lee todo `/MD` con los filtros del portal + `observacion` contiene la fase y deja solo esa fase, `leerListaConFase`). Probado en el portal en solo
  lectura (Fase 3: 77 RMD; 2202609513 en F3 con 4 vs 3 V°B° avisa sin bloquear). **Solo existen F1 a F3R** (`FASES_NOM`, `FASE_MAX_VIGENTE`; F4+ = aviso «no está vigente»). **La siguiente versión debe ser > 1.157.0.**
- 2026-11-26, v1.158.0 (encima de la 1.157.0): **pedidos de Carlos.** **Solo para CJESUSZ (`CEO_CA_USUARIOS`): los pasos de Calidad en Operaciones con tipo de dato del PROCEDIMIENTO pasan solos a depender del primer
  paso «CONDICIONES AMBIENTALES»** (paso de cualquier etiqueta, p. ej. 4.4.1; `PPN.ceoSinCondiciones`, `PPN.pasoCondicionesDe`, `PPN.esPasoCeo`): al abrir «Configurar el RMD»
  de un RMD Ingresado (`menuConfigurarCeo` → `ceoDependerCa`: MERGE `MD_ES_PASO` `depende`/`dependeMdEstructuraPasoId`, una vez por RMD en la sesión) y al terminar un
  ingreso de la Edición rápida o del borrador. Sin aviso para nadie (Carlos lo pidió así). Probado en lectura con 2202609513: 182861 y 180901 → 81236. **Clave Modelo sin nombres de personas** (opción `clavesmodelo`): el modelo `localModel>/dataClaveModelo` del componente
  (ERP ClaveModeloSet, 47 filas con personas y empresas) se deja en Setup Pre Proceso / Proceso / Setup Post Proceso (`filtrarClavesModelo`,
  `esClaveValida`), también en `ppClavesModelo`. **Interfaz más legible**: letra más grande en avisos y notas, fuente «72» en la Edición rápida
  (`fuente72Css`), colores fijos (rojo bloquea, ámbar revisar, gris informa), más contraste en tema oscuro, avisos de fase sin repetir.
  **Observaciones de la Edición rápida se minimizan** («Minimizar»/«Mostrar», `obsPlegar`, recordado en `rmdObsPlegada`; plegada muestra la 1.ª línea y
  los avisos). Probado en el portal en solo lectura (2202609513, 2202609528). Prueba `qa_ceo_condiciones.mjs`. **La siguiente versión debe ser > 1.158.0.**
- 2026-11-26, v1.159.0 (encima de la 1.158.0): **pedido de Carlos: editar el Ingresado dentro de «Comparar dos RMD»**, sin ir a la Edición rápida. «Editar <RMD> aquí»
  (`empezarEd`) monta la Edición rápida oculta (`abrirHomologar(md, ref, { oculto, homol, alPintar, alIngresar })`) y la página de la comparación pinta sobre cada
  diferencia los botones del editor (`EMB.homol`: «Usar el de X», «Agregar a Y», «Quitar», «Ordenar como X»; `pintarEd`, `ubicarItems`) con la barra Deshacer /
  Guardar en SAP… / Terminar sin guardar. Las diferencias de equipos y utensilios también salen (falta, sobra, otro orden; `refEqClave`, `ref-ordenar`). «Guardar en
  SAP…» abre el «Ingresar en SAP» de siempre dentro de la pestaña de la comparación (solo las ventanas nuevas, `previos`/`movidos`). Probado en el portal en solo
  lectura (2202608976 v3 vs 2202608950 v3: 1 paso cambiado + 8 filas reordenadas, nada escrito). 1.159.0 publicada en `publicado` el 2026-11-26 (PR #144).
- 2026-11-26, v1.160.0 (encima de la 1.159.0): **pedido de Carlos: en la edición dentro de «Comparar dos RMD» todas las opciones de la Edición rápida.** Clic en una
  línea del RMD que se edita (`lineaDeClic`, `abrirMenuEd`; filas del editor ↔ líneas de la comparación por texto con `mapaFilas`) abre las acciones de esa fila
  en la Edición rápida (`EMB.homol.filas()` / `fila(id, a)`: Editar, Configuración, Paso debajo, Proceso menor, Insumo, Mover a…, Subir, Bajar, Duplicar,
  Quitar…). Las ventanas del editor oculto (`modal()` llama a `EMB.alModal`) se pasan a la pestaña de la comparación dentro de un Shadow DOM con `PP_EDITOR_CSS`
  (`mostrarModalEd`); los avisos del editor salen en la barra (`EMB.alAviso`). Lo cambiado se marca en su línea (`cambiados()`). Probado en el portal en solo
  lectura (2202608976 v3: Configuración y Bajar; el error de predecesor frenó el guardado; tras Deshacer, la revisión mostró 1 configuración; nada escrito).
  **La siguiente versión debe ser > 1.160.0.**
- 2026-11-27, v1.161.0 (encima de la 1.160.0): **pedido de Carlos: 193 códigos de RMD más «deben considerarse como INACTIVOS»** (status-rmd PR #159:
  ATE 1 068 / LIMA 453). «INACTIVO (solo a la vista)» los marca por código de RMD exacto (`INACTIVO_CODIGOS`, además de los md_id de los 1 328) mientras
  sigan Suspendidos; los 2 Ingresados de la lista (SUEROVIT 2202507417/2202507423) se ven Ingresados. Prueba `qa_inactivos.mjs` I9-I10.
  **La siguiente versión debe ser > 1.161.0.**
- 2026-11-27, v1.162.0 (encima de la 1.161.0): **2.ª lista de Carlos: 15 códigos más a INACTIVO, todos de ATE** (13033, 18154, 18335, 18155, 13714,
  16857, 16375, 18798, 15578, 2202300291, 2202401624, 2202401738, 2202300034, 2202300447 y 2202608376, este Ingresado). `INACTIVO_CODIGOS` = 208.
  status-rmd: ATE 1 083 / LIMA 453. Prueba `qa_inactivos.mjs` I11. **La siguiente versión debe ser > 1.162.0.**
- 2026-11-28, v1.164.0 (encima de la 1.162.0; si la 1.163.0 del PR #148 se fusiona antes, se rehace encima): **pedido de Carlos: reglas de revisión
  separadas por planta** según los 263 autorizados desde el 15/10 (`REGLAS_PLANTA`, pestaña «Por planta» de Reglas de revisión; `plantaDe`,
  `plantaAbierta`, `esNotaCierre`). ATE: CALCULO DE RENDIMIENTO sin Edit, nota del jefe específica vale como cierre del 441, 1.er FECHA / HORA INICIO
  sin predecesor, homologación de términos y nota 186337 solo informativas (decisión de Carlos en tarjeta; `TERMINOS_AVISO_ATE`, `RX_DOC_VIEJO` siguen
  como aviso). LIMA: el 1.er paso con tipo de dato de cada lista lleva predecesor. Las dos: CONTRAMUESTRA / MUESTRA PARA CONTROL DE CALIDAD en
  rendimiento → CANTIDAD MUESTREADA. Propuesta y evidencia en `/mnt/project-files/reglas-por-planta/`. Prueba `qa_reglas_planta.mjs`.
- 2026-11-28, v1.165.0 (antes 1.163.0 del PR #148, rehecha encima de la 1.164.0): **pedidos de Carlos.** «Comparar dos RMD»: **receta de cada lado** (selector por RMD con sus
  recetas de `MD_RECETA` o «Sin receta»; `contDoc(modelo, mdId, mdRecetaId)` acepta el id de la receta; `abrirHomologar` la pasa a `ppGenerar` como `op.receta`).
  **Edición no solo para homologar**: en la barra «Agregar…» (`EMB.homol.agregar` → `agregarEnLista`), «Observaciones…» (`obsModal`, con `obs: true` y la
  versión anterior en la edición oculta; `obsAccion` busca los campos en la raíz de la ventana), «Ocultar botones de diferencias» (`rmdCmpSinHomol`) y «Abrir en la
  Edición rápida» (`VISTA.mostrar(si)`, sin pasar ventanas; `extra.alCerrar` avisa a la comparación al cerrar la vista). **Repetidos**: paso igual al anterior o con el
  mismo código solo si sus procesos menores e insumos son los mismos (`mismoContenido` en `PPN.avisos`; en el portal `clavePmPortal`/`contenidoPasoIgual` con
  `tabla.__rmdPM.todos`, sin marcar mientras no se leyeron). **Velocidad**: catálogo de pasos incremental (`ppPasosAlDia`: `fechaRegistro`/`fechaActualiza` ≥ marca − 5 min +
  `$count`; todo si no cuadra, sin fechas en el metadato o a los 30 min; `PP.catP` evita lecturas dobles), `ppGenerar` lee catálogo/logo/árbol junto al MD, `ppVistaDesdeSap`
  lee Claves Modelo, versión anterior y sus V°B° en paralelo, `ppModeloListo` no sondea si respondió hace < 90 s. Pruebas `qa_catalogo_incremental.mjs`, `qa_repetidos.mjs`,
  `qa_local.py` LN64/LN69. **«Todo en minúsculas»** (pedido de Carlos, misma versión): en la Edición rápida de un Ingresado (y en la edición de «Comparar
  dos RMD») un botón pasa todos los pasos y procesos menores en MAYÚSCULAS a minúsculas (`minusculasTodo`/`enMayusculas` del editor con `EMB.minusculas` =
  `redactarEnMinusculas` del portal: comas y signos tal cual, tildes del diccionario, unidades y códigos sin cambiar); cada texto usa el paso de SAP con el
  texto EXACTO (`x.caja`: el ingreso no toma el paso en MAYÚSCULAS como el mismo) o queda como paso nuevo (si solo lo usa este RMD, «Editar» en sitio). Es una
  excepción pedida por Carlos a la regla de pasos sin tilde. Prueba `qa_local.py` LN70. 1.165.0 publicada en `publicado` el 2026-11-28 (commit fba882c),
  probada en el portal en solo lectura (DESKTOP-KJ339H3).
- 2026-11-28, v1.166.0 (encima de la 1.165.0): **pedido de Carlos: «Comparar dos RMD» no se limita a homologar, se edita tal cual en la Edición rápida.**
  Con otro RMD de referencia ya no se recortan los avisos ni las guías; cada línea ofrece también Copiar y Marcar; Observaciones también al homologar desde
  la Edición rápida; botón «Más opciones…» en la barra de la comparación = los botones de la barra de la Edición rápida (`EMB.homol.barra()`/`barraAccion(a)`:
  Vista completa (DOC), Quitar tildes, Copiar resumen, pendientes…; `abrirMenuBarraEd`). Prueba `qa_local.py` LN71. 
- 2026-11-29, v1.167.0 (encima de la 1.166.0): **pedido de CINTIA: aspecto empresarial, coherente con SAP Fiori 3 y con la página Status RMD**
  (misma paleta acordada entre los dos trabajos). Solo estilos y la animación de espera: flujos, atajos y lógica sin cambios. Panel de mejoras sólido
  (sin vidrio ni `backdrop-filter`), ventanas y tablas con líneas de Fiori, `--rmd-teal` para Solicitado y lo creado (antes morado), orbes
  (thinking-orbs) y brillo del borde (border-beam) reemplazados por los tres puntos de SAP en el mismo canvas `rmd-orbe` (`pintarOrbe`), sin emoji en
  botones. Correcciones: `.rmd-pp-obs` ilegible en tema oscuro, Solicitado de poco contraste en tema claro, `.rmd-ep-op em` verde oscuro en tema oscuro.
  Prueba `qa_local.py` LN35 actualizada (sin brillo del borde). **La siguiente versión debe ser > 1.167.0.**
- 2026-11-30, v1.168.0 (encima de la 1.167.0, PR #153): **pedido de Carlos (CC 26-468): la regla 1.158.0 de CONDICIONES AMBIENTALES no se aplica a los
  oftálmicos** (`PPN.esOftalmico`: sección SOLUCIONES OFTALMICAS o SOF/OFT en la descripción): ni al abrir «Configurar el RMD», ni tras el ingreso, ni como
  predecesor sugerido en la Edición rápida. En los oftálmicos el muestreo de Calidad en Operaciones depende del ENRASE MEDIANTE METODO POR PESO. Probado en el
  portal en solo lectura (`__rmdStats.ceoCa`: 2202609552 oftálmico 0 cambios; 2202609551 LIQUIDOS sigue). Prueba `qa_ceo_condiciones.mjs`. Publicada en
  `publicado` el 2026-11-30 (commit 45faf2a, incluye la 1.167.0). **La siguiente versión debe ser > 1.168.0.**
- 2026-12-02, v1.169.0 (encima de la 1.168.0, pedido de CINTIA): **«Mis movimientos» pasa a «Seguimiento»** (menú Exportar y paleta): eliges el día y
  muestra los dos frentes que ella reporta: (1) Excel «Seguimiento diario Doc. Técnica», filas 5 a 10 (ingresados = Fecha de registro del día; autorizados =
  Estado Autorizado y Fecha de autorización del día; revisados a mano; P1 = ATE, P2 = LIMA) y (2) autorizados del backlog y de solicitudes del mes de ese día,
  leídos de `val_backlog_autorizados` de Status RMD (no se recalculan). «Copiar» copia solo los números; el detalle es informativo. Bloque `==SEGDIA==`,
  prueba `qa_seguimiento_diario.mjs`. Las funciones de «Mis movimientos» siguen (las usa Seguimiento CC). **Carpeta amarilla** (opción `carpetaobs`): en la
  lista principal «A/F» se oculta y va «Obs.» después de Planta, con una carpeta (gris si no hay Observaciones); al pasar el mouse se leen y al hacer clic se
  abre un globo junto al RMD (minimizar, cerrar, Editar → Guardar con `modificarUno` `reemplazar`, el Guardar de «Asociar fórmulas»). Probado en el portal en
  solo lectura con cortafuegos (0 escrituras) y el Guardar en 2202609013 (línea de prueba agregada y retirada; Estado sin cambios).
- 2026-12-02, v1.170.0 (encima de la 1.169.0, pedido de CINTIA): **«Seguimiento» muestra el mes completo**. Arriba «Seguimiento RMD» (Excel Doc. Técnica): ingresados y autorizados por planta y día, sin revisados (los escribe ella en el Excel) y sin Copiar; clic en un número = sus RMD. Abajo «Seguimiento del backlog»: el cuadro «Seguimiento del mes» de Status RMD con todas sus filas, leído de `val_seguimiento_cuadro` (lo publica status-rmd al calcular el backlog, PR #183); «Copiar» = el mismo texto de «Copiar valores». Se actualiza solo (SAP cada 2 min, Status RMD cada 30 s) y «Actualizar con SAP» hace el envío a Status RMD de siempre.
- 2026-12-02, v1.172.0 (encima de la 1.170.0; la 1.171.0 es de otro hilo, PR #159; pedido de Carlos): **«Seguimiento del backlog» con el cuadro nuevo de Carlos** (Excel «SEGUIMIENTO BACKLOG»). Status RMD (PR #184) publica `val_seguimiento_cuadro` con `v: 2`: filas Backlog P1/P2, Total, Meta diaria (8), Diferencia, Solicitudes del mes P1/P2, Total, Meta diaria (1), Diferencia, Acumulado, Cambio masivo (NO COMPLEJO), Cambio complejo (COMPLEJO); solo días hábiles (lun–vie sin feriados de Perú; sábado/domingo/feriado al día hábil más cercano del mes, empate el siguiente); columnas Total mes y % Avance del mes (÷ meta del mes). El userscript pinta `v >= 2` con esas columnas; `v: 1` se sigue viendo como antes.
- 2026-12-02, v1.173.0 (antes 1.171.0 del PR #159, encima de la 1.172.0 e incluyéndola): **regla de Carlos: el paso «SOLICITAR AL JEFE O SUPERVISOR DE TURNO, ASIGNE LOS NOMBRES DE LAS
  PERSONAS QUE LLEVARAN A CABO EL PROCESO.» (109204, al final de DOCUMENTACION) no va en los RMD: si está, se quita.** Tabla de Pasos del portal:
  incoherencia en la Descripción (`RX_ASIGNA_PERSONAL`, `reglasDeFila`); Edición rápida / borrador / plantilla de Producción: aviso k `asignapersonal`
  «Por retirar» con «Quitar» (`RX_ASIGNA_PERSONAL_N` en `PPN.avisos`, también en `AVISOS_PRODUCCION`). Fila en `REGLAS_PLANTA.AMBAS`. Prueba `qa_repetidos.mjs`.
  1.173.0 probada en el portal en solo lectura (CLINDESS 2202608976 v3: aviso y «Quitar» en 4.1.11, nada escrito). **La siguiente versión debe ser > 1.173.0.**
- 2026-12-02, v1.174.0 (encima de la 1.173.0; regla de Carlos): **en «Seguimiento RMD» los Ingresados del día ya no incluyen los que hoy están
  Autorizados** (pasaron a Autorizados y se cuentan solo allí, en su día de autorización). `segArmarMes` (bloque `==SEGDIA==`), prueba `qa_seguimiento_diario.mjs`.
  **La siguiente versión debe ser > 1.174.0.**
- 2026-12-02, v1.175.0 (encima de la 1.174.0 «los ya autorizados no cuentan como ingresados del día»; pedido de Carlos): **matraz de la receta al costado de la
  carpeta amarilla** (opción `matrazreceta`, misma celda «Obs.» = `celdaObs` con un solo elemento raíz `.rmd-obs-celda`). Solo en Ingresados y Autorizados: verde = la receta
  coincide con SAP, rojo (con punto que late) = cambió en SAP, gris = aún sin revisar. El color sale de la revisión de fondo de «Cambios de recetas en SAP» (RS: hallazgos +
  `datos.vistos[mdId]`, nuevo: RMD con todas sus recetas leídas a tiempo) o de la comparación en vivo de los últimos 30 min (`MATRAZ.res`). Clic → ventana «Receta frente a
  SAP» (`matrazVentana`): compara en vivo (`matrazComparar` = `revisarReceta` por receta activa), muestra por receta lo diferente (`detalleRecetaHtml`) y «Sacar y meter la
  receta» = `modificarUno(..., { previo: reasociarRecetas(solo las cambiadas, { conAutorizado }) })`, misma versión, Estado sin cambio; línea de Observaciones opcional
  (`Reglas.lineaActualizacion`, sin marcar por defecto). Prueba `tampermonkey/pruebas/qa_matraz.py`. **La siguiente versión debe ser > 1.175.0.**
- 2026-12-02, v1.176.0 (encima de la 1.175.0; pedido de Carlos): **el matraz va al costado de la carpeta y se revisa solo.** La celda «Obs.» de la lista lleva
  `rmd-obs-fila` (una línea, `nowrap`; la regla `.rmd-obs-celda` de «Asociar fórmulas» la partía en dos) y el reparto de anchos de la lista la mide. Cada matraz
  visible de un Ingresado/Autorizado entra solo en una cola (`MATRAZ_AUTO`, 3 a la vez) que corre `matrazComparar` sin clic: verde o rojo; vigencia 30 min, reintento a
  los 5 min si falla. El clic sigue abriendo el detalle y «Sacar y meter la receta». Probado en el portal en solo lectura (MIFLPWATEDTC02: 50 de 50 revisados en ~20 s,
  2202608112 rojo solo, 0 escrituras). **La siguiente versión debe ser > 1.176.0.**
- 2026-12-03, v1.177.0 (encima de la 1.176.0; pedidos de Carlos): **(1) contador distinto al asociar recetas**: «Agregar» de «Asociar Recetas al RM»
  avisa (no bloquea: «Asociar igual» / «Cancelar») si el contador (`Alnal`) de una receta no es el de las ya asociadas o de las demás que se agregan
  (`contadoresDistintos`, opción `contadorreceta`, mismo envoltorio que «Mismo puesto de trabajo»). No avisa en RMD de ACONDICIONADO cuya descripción
  empieza con «REA» (`rmdSinAvisoContador`). **(2) columnas «H. Ruta» y «Contador» en el buscador de recetas** (`gestionarRutaRecetas`, opción
  `rutareceta`; `Plnnr`/`Alnal` de la misma fila de ProduccionVSet). **(3) INSUMOS siempre en el lugar 4**: el portal ya ordena y graba
  `MD_ESTRUCTURA.orden` al abrir la estructura (`onCheckOrderMdEstructura`, desde `onGetDataEstructuraMD`: «Configurar el RMD» y «Asociar fórmulas»);
  en un Ingresado el envoltorio (`parchearOrdenEstructuras`, `insumosAlCuarto`, opción `insumoscuarto`) le da a INSUMOS un orden intermedio tras la
  3.ª estructura activa y ese mismo guardado del portal la deja 4.ª. Sin escrituras propias. Prueba `pruebas/qa_contador_insumos.mjs`. Probado en el portal
  en solo lectura (MIFLPWATEDTC02, cortafuegos): 2202609603 v1 (INSUMOS en el 7) → el portal iba a grabar INSUMOS 4 y las otras 5, 6, 7 (frenado);
  aviso de contador en 2202609603 con 6000000951 (5 frente a 4); columnas con datos reales. **La siguiente versión debe ser > 1.177.0.**
- 2026-12-03, v1.178.0 (encima de la 1.177.0 de contador/hoja de ruta/INSUMOS e incluyéndola; pedido de Carlos): **«que ya no indique inactivo si no está realmente inactivo».** La lista del equipo
  ya se pasó al estado real Inactivo (996) en SAP (1 530 de 1 532 el 03/12); «INACTIVO solo a la vista» se apaga: `esInactivo` siempre falso, así que un
  Suspendido se ve Suspendido aunque esté en `INACTIVO_IDS`/`INACTIVO_CODIGOS` (quedan como registro). Caso: PALDOLOR 2202301015 y PILOCARP SOF 18529,
  vueltos a Suspendido por Carlos y que «no se consideran inactivos» (status-rmd PR #188). Pruebas `qa_inactivos.mjs` y `qa_local.py` LN25i.
  **La siguiente versión debe ser > 1.178.0.**
- 2026-12-03, v1.179.0 (encima de la 1.178.0; pedido de Carlos): **«Producción Estatus» muestra a quién se redirigió el RMD.** «Cambiar destinatario»
  del portal (`onChangeDest`) desactiva los destinatarios y graba los nuevos **sin `tipo`** (el envío normal, `onConfirmEnviarRMD`, sí pone DJEFPROD/DGERPROD),
  así que la mejora «revisor» dejaba la celda vacía (caso 2202609542 v7, redirigido a RTIPISMANAA). Ahora un destinatario activo sin tipo en las etapas
  457 / 458 / 461 sale como «Jefe / Gerente / Jefatura DT: <nombre> (redirigido)», con quién y cuándo en el título (`esRedirigido`, `ETAPA_REDIRIGIDO`).
  El script no escribe destinatarios. Probado en el portal en solo lectura (MIFLPWATEDTC02, cortafuegos, 0 escrituras). **La siguiente versión debe ser > 1.179.0.**
- 2026-12-03, v1.180.0 (encima de la 1.179.0): **seguían vacíos los RMD enviados a un jefe desactivado** (2202608626/23/19/14/12, enviados en julio a
  MMUNGUIAAT, desactivado el 20/07/2026). La entidad USUARIO no devuelve usuarios inactivos; ahora el nombre sale del usuario ya expandido en la lista
  (`destinatariosMD/usuarioId`) y se marca «(inactivo)» en ámbar con el aviso de usar «Cambiar destinatario» (`nombreDe(...).inactivo`, `rmd-revisor-inactivo`).
  Probado en el portal en solo lectura (MIFLPWATEDTC02, cortafuegos, 0 escrituras). **La siguiente versión debe ser > 1.180.0.**
- 2026-12-03, v1.181.0 (encima de la 1.180.0; Carlos: «que no haya más casos donde esté vacío»): revisados en el portal los 5 568 RMD con estado de
  proceso distinto de 456: con la 1.180.0 quedaban vacíos 9 (6 en 462 «Aprobado por Jefatura DT» sin destinatarios activos y 3 en 459 «Devuelto (Jefe)»
  con un destinatario sin tipo). Ahora, si no hay jefe, gerente ni redirigido, se muestra cualquier destinatario activo con su tipo (Jefatura DT,
  Adicional o «Destinatario»); sin ninguno activo, «Aprobado por Jefatura DT» en 462 o «Sin destinatario activo». Probado en el portal en solo lectura
  (10673, 2202609542, 2202608626; cortafuegos, 0 escrituras). **La siguiente versión debe ser > 1.181.0.**
- 2026-12-04, v1.182.0 (encima de la 1.181.0): **pedidos de Carlos: sin sugerencias redundantes.** (1) «Por homologar» ya no sugiere reemplazar un paso
  por sí mismo (81217 por 81217 «CONDICIONES AMBIENTALES:» en ENVASE de ATE) ni por otro que dice lo mismo cuando el de la tabla es de otra etapa
  (`mismoCodigo`/`mismoTexto`/`redundante` en `PPN.avisos`; `enCatalogo` compara sin mayúsculas, tildes ni espacios extra, prefiriendo el texto exacto).
  (2) **Regla: nunca sugerir reemplazar un texto por otro que solo cambia en mayúsculas/minúsculas, tildes o espacios**: «Términos por homologar»
  se omite si el texto homologado dice lo mismo; el botón del aviso de Calidad no ofrece el mismo paso; «Cambiar paso» del portal nunca recomienda un
  paso que dice lo mismo que el actual (`puntuarSugerencias`, lo baja y lo rotula). Los «Cambiado» ya comparaban así (`PPN.igualTexto`).
  (3) «Cantidad de control de calidad» → **«cantidad muestreada»**, nunca «cantidad de calidad en operaciones» (ya no ofrece el 182705): solo un
  paso con ese texto exacto en la etapa, o «Usar el texto sugerido» (respeta la caja); también en `reglasDeFila`. (4) En el borrador/plantilla de
  Producción y la Edición rápida, un **insumo agregado muestra la casilla de captura** como en el RMD real (`tipoInsRmd`: tipo de los insumos del RMD
  o 438, como `tipoIns` del ingreso) y la etiqueta «Anota: Un número o cantidad · 3 decimales». (5) La cabecera de la Edición rápida se
  **minimiza** con «Minimizar» / «Mostrar barra» (`BARRA_MIN`, se recuerda en `rmdVistaBarraMin`; minimizada deja una línea con el título,
  Deshacer y Guardar en SAP: 275 → 38 px con la ventana a 900 px). Probado en el portal en solo lectura en MIFLPWATEDTC02
  (navegador de la app, 1.181.0 de GitHub + parche, cortafuegos, 0 escrituras) con 2202609439 v1 (ATE ENVASE): sin el aviso 81217→81217, insumo
  agregado con casilla y el texto sugerido «(Cantidad entregada + cantidad muestreada)». **La siguiente versión debe ser > 1.182.0.**
- 2026-12-04, v1.183.0 (encima de la 1.182.0 e incluyéndola; pedido de Carlos: «mostrar los que son rechazados cuando así aparezca en flujo y la fecha
  de envío al jefe así como el nombre del jefe», en el export del backlog de Status RMD): «Enviar a Status RMD» lleva `flujoProd` (bloque `==FLUJO-PROD==`,
  `flujoProdDeMD`, `leerFlujoParaStatusRmd`): de los Ingresados con estado de proceso ≠ 456, jefe y gerente (destinatarios activos DJEFPROD/DGERPROD; sin
  DJEFPROD, el activo sin tipo = jefe redirigido, salvo en 458), fecha de envío al jefe (última fila 457 de `aStatusProceso`; si no, la del destinatario) y,
  si está devuelto (texto RECHAZ/DEVUEL o 459), fecha, quién y motivo (última fila de `aStatusProceso` de ese estado, o `motivoRechazo`). Status RMD lo
  guarda en `val_flujo_produccion` (status-rmd PR #190). Si no se puede leer, el envío sigue. Probado en el portal en solo lectura (MIFLPWATEDTC02,
  cortafuegos, 0 escrituras): 177 Ingresados en el flujo (53 en 457, 1 en 458, 1 en 459, 122 en 461), todos con jefe y fecha; 2202609017 v5 devuelto
  por MGUERRERON el 18/09/2026 con su motivo. **La siguiente versión debe ser > 1.183.0.**
- 2026-12-05, v1.184.0 (encima de la 1.183.0): **pedido de Carlos: que no se pueda dejar la Notificación incompleta y que sugiera pasar a Notificación los
  pasos que faltan** (caso 2202609292 v4 SOLUDEX AC03: SETPRE con solo el INICIO; Registro no dejó habilitar la orden 2700039626). Guardar
  (`onSavePasosResponsive`, también con parámetro «procesoCuadro») y Eliminar (`onDeletePasosResponsive`) de la ventana de pasos de una lista (tabla del
  modelo `aListPasoAssignResponsive`; **la tabla trae solo una lista**, por eso se arma el PROCEDIMIENTO entero con `MD_ES_PASO` del servidor + las filas
  de la tabla) se envuelven en `gestionarNotifPasos`. Regla (`revisarNotificaciones`, bloque `==NOTIF==`): por puesto con pasos 447, SETPRE/PROCESO/SETPOST,
  cada uno con un INICIO (481) y un FIN (482) de `pasoId.tipoCondicionId` (constantes `IDTIPOCONDICIONINICIO/FIN`, `IDTIPOESTPROCESO` 487 de `aConstantes`).
  Registro (`MainView.onHabilitar…`) solo exige eso en los puestos con Notificación y, por un defecto suyo, las 3 claves solo del último puesto; Configuración
  al autorizar exige además exactamente 2 pasos por clave y todos los puestos de la receta. Sugerencias por posición (orden de la lista × 10000 + orden),
  dentro del tramo hasta el siguiente paso de Notificación, con alternativas. En el portal (navegador de la app,
  DESKTOP-KJ339H3, 1.184.0 de la rama inyectada, cortafuegos, 0 escrituras) con 2202609292 v4: la regla con los datos reales da 0 problemas hoy y, con el
  FIN del SETPRE quitado, «SETPRE: falta el paso FIN» con las 3 opciones de FIN del tramo; los envoltorios quedan puestos en Guardar y Eliminar de la
  lista DOCUMENTACION. **Falta pulsar Guardar en una prueba** (el control de permisos lo frenó: pedir OK a Carlos).
  Unida con el parche de otro hilo (rama `claude/notificacion-pares-parche`): **una sola regla** `revisarNotificaciones` dentro de `ppNucleo` (bloque
  `==NOTIF==`, autocontenido porque el editor se serializa) con `cond` undefined = comodín (el editor saca INICIO/FIN del texto) y dos pares parejos =
  aviso; `notifIncompletas`/`avisosNotif` (Edición rápida, borrador, importación: avisos k «notif» que frenan aunque vengan de SAP, `erroresIniciales` y
  `ppErroresDeCambios`) y botón «Pasar a Notificación» (`pasarANotificacion`). La ventana de pasos frena si quedan errores y el cambio no los reduce.
  Pruebas: `qa_notificaciones.mjs` (26) y `qa_notificacion.mjs` (16). `qa_homologacion.mjs` ya fallaba antes («mayúsculas»), no es de esta versión.
  **La siguiente versión debe ser > 1.184.0.**
- 2026-12-06, v1.185.0 (encima de la 1.184.0): **regla de CINTIA: si una versión dice «se suspende por <CC>» o «falta / pendiente aplicar <CC>»,
  el CC NO está aplicado en ella**, aunque otra línea de la misma versión lo nombre como aplicado. `AccionesCC.indiceRmd`: el pendiente pesa más
  que el aplicado (`peso = { pendiente: 3, aplicado: 2, mencion: 1 }`); así «Seguimiento CC» no da por ejecutado ese RMD. Ese día se cargaron
  32 CC con bandera y 111 RMD en «Seguimiento CC» (revisión de CC de Planta ATE). Prueba `qa_cc_pendiente_gana.mjs`.
  **La siguiente versión debe ser > 1.185.0.**
- 2026-12-07, v1.186.0 (encima de la 1.185.0, pedido de Carlos): **botón «Vigentes» en la ventana de Especificaciones**. Lee en el momento
  los Excel de VIGENTE/EDITABLE (Garantía de la Calidad) con el cargador 1.5.0, busca el producto por la descripción del RMD (`EspVig.buscar`,
  con abreviaturas CAP/TAB/SOF…; si no lo encuentra se busca a mano), compara cada especificación del RMD con su columna (Igual / Distinta /
  Sin columna; «PESO PROMEDIO» = «PESO DEL CONTENIDO») y permite copiar cada una o todas. En un Ingresado, «Usar la vigente» pone el texto en
  la fila y se graba con el Guardar del portal. Lo leído se guarda en IndexedDB (clave «espvig») y solo se vuelve a bajar lo que cambió.
  Opción «Especificaciones vigentes» (`especvigentes`). Prueba en el portal: 2202504954 CEFALEXINA (solo lectura).
  **La siguiente versión debe ser > 1.186.0.**
- 2026-12-11, v1.187.0 (encima de la 1.186.0, regla de Carlos con ejemplo 2202609648): **el primer paso con tipo de dato de DOCUMENTACION, de
  PREPARACION DE LAS MAQUINAS O EQUIPOS y de PREPARACION DEL MATERIAL depende del último paso de NOTAS IMPORTANTES DURANTE EL PROCESO**, y se aplica
  solo (Carlos: «automática»): en un Ingresado, al abrir «Configurar el RMD» (`menuConfigurarNotas` → `notasDependerPrep`, MERGE `MD_ES_PASO`
  `depende`/`dependeMdEstructuraPasoId`, una vez por RMD en la sesión) y al terminar un ingreso. Núcleo: `PPN.pasoNotasFinal`, `prepPrimeros`, `prepSinNotas`;
  aviso en la Edición rápida (`avisosDt`) y en la tabla de Pasos (`LISTAS_DESDE_NOTAS`); manda sobre «1.er FECHA / HORA INICIO sin predecesor» de ATE.
  Opción `notasprep`. Confirmado en 40 autorizados de KMORENOM (LIMA, 03/11–10/12). Probado en el portal en solo lectura (DESKTOP-KJ339H3, cortafuegos,
  0 escrituras): `__rmdStats.notasPrep` da 0 cambios en 2202609642 (FAB, ya correcto), 2 en 2202609601 (ENV) y 3 en 2202609600 (ACO).
  Prueba `qa_notas_predecesor.mjs`. **La siguiente versión debe ser > 1.187.0.**
- 2026-12-11, v1.191.0 (encima de la 1.190.0 publicada): **pedido de Carlos: los textos que ve el usuario no dicen «regla de Carlos» ni «del equipo»**
  (avisos de NOTAS IMPORTANTES, nota del supervisor, paso 109204, punto de muestreo, PM OP, INACTIVO, opciones del panel, pestaña «Por planta»…). Solo
  textos; la lógica no cambia. Regla en `docs/reglas_y_acuerdos.md` › 2. **La siguiente versión debe ser > 1.191.0.**
- 2026-12-11, v1.192.0 (encima de la 1.191.0; Carlos: «los controles de cambios no toman las nuevas filas»): el Excel sí se leía entero
  (459 cambios, versión 1871.0), pero «+ CC» (`opcionesListado`) ponía primero APLICA = SI y los CC nuevos de Lima (APLICA = NO) quedaban
  en el puesto 65–75. Ahora ordena por fecha (más reciente primero; anotados al final; APLICA = NO sin gris ni «no aplica»: «no significa que no se deba
  considerar»; `fechaCambio` da vuelta fechas imposibles como «2026-30-10»), `CC_SP_CADA` = 3 min y la lista abierta se repinta
  cuando `ccSpSincronizar` trae cambios. Publicar solo por GitHub (Carlos no quiere subir a SharePoint por ahora). Prueba `qa_pendientes.mjs`.
  **La siguiente versión debe ser > 1.192.0.**
- 2026-12-11, v1.194.0 (encima de la 1.193.0): «+ CC» avisa si la lista es una copia que no se pudo poner al día desde SharePoint (`ccSpAvisoCopia`,
  `CCSP.sinLeer`); Reglas › Controles de cambio cuenta filas y CC distintos por planta (Lima 262 filas = 242 CC en «+ CC») y «Dónde se usa» explica «+ CC».
  **La siguiente versión debe ser > 1.194.0.**
- 2026-12-11, v1.195.0 (encima de la 1.194.0; pedido de Carlos): **en «Seguimiento RMD» los Ingresados del día tampoco incluyen los que hoy están
  Solicitados** (la solicitud aún no se ingresa; p. ej. 1202605176/1202605177 de LIMA el 11/12). `segArmarMes` (bloque `==SEGDIA==`), prueba
  `qa_seguimiento_diario.mjs`. Status RMD no cuenta ingresados por día de registro, así que no cambia. **La siguiente versión debe ser > 1.195.0.**
- 2026-12-11, v1.196.0 (encima de la 1.195.0; pedido de Carlos): **el avión «Enviar a Status RMD» también manda los V°B° de FASE 2** (casillas
  «V.B.» de PROCEDIMIENTO de las versiones Aut/Ing/Sus con F2/F2R/F3, bloque `==VB-FASE2==`, campo `vbFase2` del maestro → kv `val_vb_fase2`,
  hoja RETIRO VB) **y después el seguimiento de V°B°** desde `VB_DESDE` (mensaje `RMD_VB_SEGUIMIENTO` con `silencioso: true`, PPT de V°B°). Si
  alguno falla, el maestro se envía igual. Necesita status-rmd con el PR que guarda `vbFase2`. Prueba `qa_vb_fase2_avion.mjs`.
  **La siguiente versión debe ser > 1.196.0.**
- 2026-12-12, v1.197.0 (encima de la 1.196.0) + **cargador 1.7.0**, pedido de Carlos: **SoftExpert** (medifarmaperu.softexpert.app) con la sesión del
  navegador. El cargador 1.7.0 (`permitidoSe`) solo deja LEER: SOAP `se/ws/dc_ws.php` con SOAPAction searchDocument/searchCategory/viewDocumentData, la lista
  `tmc_taskexecplan` y su `ext_grid_json.php`, y `act_data.php` con `view=1`. Documentos vigentes = STATUS 2 + 3 (`seVigSincronizar`, cada 6 h, opción `vigentesse`,
  `fuente: 'softexpert'`); ventana «Evidencias SoftExpert» (`abrirEvidenciasSe`, opción `evidenciasse`): acciones de Ejecución de la acción (licencia Staff),
  `SoftExpertN.resultadoPorDefecto`, PDF con `contDoc(…, mdRecetaId)` y FASC-205-03 (`SoftExpertN.armarFasc`, plantilla `FASC_PLANTILLA_B64` del repo EVIDENCIA).
  Escribir en SoftExpert (Datos generales + Adjunto, ver memoria del proyecto) queda para después, con OK escrito de Carlos. Prueba `qa_softexpert.mjs`.
  **La siguiente versión debe ser > 1.197.0.**
- 2026-12-12, v1.198.0 (encima de la 1.197.0) + **cargador 1.8.0**, pedido de Carlos («no salir del portal ni redirigir a SoftExpert», y luego «que también
  permita enviar a la próxima etapa o borrar»): la ventana «Evidencias SoftExpert» lee la acción (formulario de ejecución `act_data.php` + lista de adjuntos
  `genAttachmentGrid.php`), **guarda los Datos generales** (POST del formulario a `act_action.php` con `type=2`, como «Guardar»; se relee para comprobar),
  **sube** el PDF/Excel preparado o un archivo de la PC (multipart `userfile` a `attachment_action.php` con `action=1` y las props cifradas del marco Adjunto),
  **envía a la próxima etapa** (`type=3&sendnextstep=1`, como «Enviar»; luego relee los pendientes) y **borra** un adjunto (`action=3` + `attachmentcode`).
  Cada escritura con confirmación. El cargador 1.8.0 deja pasar solo esas formas (nunca `action=2` de adjunto). `CARGADOR_MIN` = 1.8.0. Pruebas
  `qa_softexpert_carga.mjs` y, en el portal sin escribir, `qa_softexpert_carga_portal.js` (SoftExpert emulado). **Falta la primera escritura real** (OK de Carlos).
  **La siguiente versión debe ser > 1.198.0.**
- 2026-12-12, v1.199.0 + **cargador 1.8.1**: Carlos tenía el cargador 1.8.0 y la ventana igual decía «hace falta el cargador 1.7.0». Con dos cargadores
  instalados (uno viejo con el @updateURL de SharePoint y el nuevo de GitHub) los dos corren: el viejo pisa `data-rmd-cargador` y su puente responde
  «no permitido» antes que el nuevo. Ahora `spPedir` espera 2,5 s por otra respuesta si llega un «no permitido»; la ventana ya no juzga por el atributo
  (solo «sin cargador»); el cargador 1.8.1 deja `data-rmd-cargador` con la versión mayor (`data-rmd-cargador-max`) y su puente calla si hay uno más nuevo.
  **La siguiente versión debe ser > 1.199.0.**
- 2026-12-12, v1.200.0 + **cargador 1.9.0**, pedido de Carlos: **iniciar sesión en SoftExpert y pasar a la licencia Staff desde «Evidencias SoftExpert»**.
  Sin sesión, la ventana muestra «Iniciar sesión»: abre una ventana pequeña con `softexpert/sso?domain=ADMedifarma&accessType=DESKTOP` (el SSO de Microsoft
  entra solo si la cuenta ya está abierta), comprueba la sesión cada 2 s (`seSesionViva`) y la cierra sola. Luego `seAsegurarStaff`: lee
  `softexpert/json/COLicenseKeyLogic/getMenuChangeKeyLogin` y, si no está en Staff, `changeLicense` con `json=[{"outherLicenseKey":"<id>"}, {"logout":"undefined"}]`
  (como «Modificar licencia de acceso»; nunca cierra otras sesiones). El cargador 1.9.0 deja pasar solo esas dos formas. Probado en vivo en SoftExpert (SSO por GET
  entra solo; el parámetro `license` del SSO no elige la licencia, por eso se cambia después) y en el portal con SoftExpert emulado (View → Staff, 0 escrituras).
  `CARGADOR_MIN` = 1.9.0. Prueba `qa_softexpert_carga.mjs` (L1–L5, C25–C32). **La siguiente versión debe ser > 1.200.0.**
- 2026-12-15, v1.203.0 + **cargador 1.10.0** (pedido de Carlos: «lo del github también debe tomarlo en cuenta para actualizarse el script sin
  necesidad de publicarlo»): **la fuente de GitHub es la rama principal `claude/rmd-automation-ingreso-vh53j1`**, no `publicado` (script, @updateURL/
  @downloadURL del cargador y `URL_CARGADOR`). **Fusionar un PR = llega a todos** (raw.githubusercontent cachea ~5 min). Los cargadores ya instalados
  leen `publicado` para actualizarse: por eso `publicado` se avanzó una última vez al commit de esta versión. Volver atrás = fusionar una versión MAYOR
  con el arreglo. SharePoint sigue como segunda fuente. **La siguiente versión debe ser > 1.203.0.**
- 2026-12-15, v1.205.0 (encima de la 1.204.0): «Seguimiento RMD» excluye de Ingresados los Cancelados e Inactivos de hoy (`SEG_NO_INGRESADO`
  en `==SEGDIA==`). Comentarios del cargador 1.10.0/1.11.0 reducidos a lo técnico. Prueba `qa_seguimiento_diario.mjs`. **La siguiente versión debe ser > 1.205.0.**
- 2026-12-15, v1.206.0 (encima de la 1.205.0; pedido de Carlos): **adjuntar al envío a revisión mientras el jefe no aprueba.** La tarea del jefe
  (usertask6 de `mif.rmd.AprobacionMd`, My Inbox → app Solicitud, `onPressMD`) lee los adjuntos de SharePoint en el momento (origen «Solicitud» +
  «Configuracion», idMd = mdId); el workflow no lleva adjuntos. En «Producción Estatus», con 467 + proceso 457 + `wfInstanceId`, «Adjunto del envío»
  (`marcarAdjuntoEnvio`, `abrirAdjuntoEnvio`, opción `adjuntoenvio`) lista, descarga, quita (`sharepointDelete` con origen Configuracion, como el
  Reenvío) y sube (MERGE `/MD` solo con usuarioActualiza/fechaActualiza/`archivoMD`, como `onReEnviarRMD`; máx. 2 MB). Sin duplicados: nombre sin
  choque (`nombreSinChoque`), se comprueba en SharePoint y luego se borran los anteriores marcados. Relee el MD antes de escribir. No toca estado,
  destinatarios, `MD_ESTATUSPROCESO` ni el workflow. **La siguiente versión debe ser > 1.206.0.**
- 2026-12-15, v1.207.0 (encima de la 1.206.0; pedido de Carlos: más minimalista, dentro del ícono de la tablilla): en vez del botón con texto, un clip verde
  pequeño sobre el botón «Flujo de Aprobación» (`sap-icon://activity-2`, `onProdEstatus`) de la celda Producción Estatus (`botonFlujo`, `.rmd-adj-ancla`/`.rmd-adj-envio`);
  el clic en el clip abre la misma ventana sin disparar el flujo del portal. **La siguiente versión debe ser > 1.207.0.**
- 2026-12-15, v1.208.0 (encima de la 1.207.0): **duplicar procesos menores dentro del mismo paso** en la plantilla para Producción y la Edición rápida
  (ventana con casillas `elegirPmDuplicar` desde «⧉ Duplicar» del proceso menor o del paso, sin Ctrl/Shift; `duplicarPm(ids, trasId)`; Ctrl/Shift+clic + barra `mp-*` siguen; copias con `copiaDe`, sin aviso de repetido; insumos fuera). Prueba `qa_local.py` LN73.
  **La siguiente versión debe ser > 1.208.0.**
- 2026-12-15, v1.209.0 (encima de la 1.208.0; pedido de Carlos): el clip de «Adjunto del envío» sale solo si el RMD no tiene adjunto (envío y solicitud: origen Configuracion + Solicitud;
  `ADJ.hay`/`pedirAdjuntos`, 3 lecturas a la vez, vigencia 2 min) y la ventana elige el PDF con una zona propia en español (clic o arrastrar), sin «Choose file».
  **La siguiente versión debe ser > 1.209.0.**
- 2026-12-15, v1.210.0 (encima de la 1.209.0; Carlos: error 500 al adjuntar con el clip en 2202609689): el backend del portal responde 500 (#TRANSIENT#)
  con nombres que traen caracteres fuera de Latin-1 (el PDF tenía «‰»; en SharePoint no hay ningún adjunto con esos caracteres). `nombreSeguro` (NFC, ‰ → «por mil»,
  comillas y guiones tipográficos → ' y -, prohibidos de SharePoint → -, quita lo que no es Latin-1) se aplica al subir con el clip y se muestra antes; ante un 500
  se relee la carpeta y se da un aviso en español. El límite de 2 MB se avisa al elegir el archivo. La ventana de Envío del portal avisa si el nombre trae esos caracteres
  (`attachChange` en `gestionarEnvioRevision`; puede ser la causa de los envíos a medias). **La siguiente versión debe ser > 1.210.0.**
- 2026-12-15, v1.211.0 (encima de la 1.210.0): con el nombre de la 1.210.0 («… 9 por mil … LÍNEA 1 (1).pdf») el portal siguió dando 500 en 2202609689;
  el mismo PDF subió bien como «ANEXO 1 RMD PROPUESTO SOLICARE 9 POR MIL INY 1000 mL ENV - LINEA 1.pdf». `nombreSeguro` deja ASCII simple: sin tildes
  (NFD), ‰ → «POR MIL», % → «POR CIENTO», ° → o, comillas fuera, & → Y; solo letras, números, espacio y `. , ( ) -`; quita el « (n)» final de las copias.
  **La siguiente versión debe ser > 1.211.0.**
- 2026-12-16, v1.212.0 (encima de la 1.211.0; caso SOLICARE 9‰ ACO 2202609690, master sin receta): **Notificación** (`notifRevisarAntes`): sin receta no
  exige Puesto y deja guardar si solo se agregan pasos 447 (el portal valida al autorizar, `onSaveAsociarArticulos`); `gestionarTipoPasos` envuelve
  `onChangeTipoDatoMd` (447 → `/tipoDatoPasoMD` true; 445 → `formulaButton`) y sin receta llena `/dataPuestoTrabajo` con los puestos 447 del RMD.
  **Mayúsculas ≠ minúsculas**: `exactos`/`igualTexto`/`claveNueva` del núcleo, ingreso (`igualCaja`), importación (`n.existe`) y `parchearPasoCaja`
  (lectura PASO `tolower(descripcion) EQ` de «Editar Paso», opción `pasocaja`). **Fórmulas en la Edición rápida**: `ppLeerArbol` → `dt.fx`; núcleo
  `fxIndice`/`evaluarFx`/`fxDeDescripcion` (avisos k `fx`); `htmlFx`/`abrirFx`; ingreso como `onTxFormulaPaso` (orden desde 0, reusa filas iguales,
  crea las demás, `activo` false las sobrantes, `flagModif` del paso). Interfaz de la barra y menú de acciones de plantilla/Edición rápida.
  Pruebas `qa_formulas_edicion.mjs`, `qa_local.py` LN27/LN28/LN54 actualizadas. **La siguiente versión debe ser > 1.212.0.**
- 2026-12-16, v1.213.0 (encima de la 1.212.0) + **cargador 1.12.0** + **ayudante de PDF 1.1.0** (`tampermonkey/ayudante-pdf/`), pedido de Carlos: **clic en un código de
  «Documentos citados» = el documento de SoftExpert en PDF**, sin descargar nada. La cuenta no tiene permiso de `downloadEletronicFile` (SOAP; parámetros en minúscula,
  `fgconverttopdf`), así que se sigue el camino del visor de SoftExpert: `searchDocument` → `viewDocumentData` (URL `api_view_document.php?cddocument=&nrrev=`) →
  `view_eletronic_file.php` → `sesuite-file-net:<base64>` → `<temp>.jnlp` (argumentos en base64, `-arquivo=`) → archivo temporal `.gz`. Con varios archivos
  (`cdcomplexfilecont`) se lista `gn_select_files_list.php` y se elige el del código (fuera «Plantilla…», Office antes que PDF; los PDF de SoftExpert vienen protegidos en
  `.zip`). El Word/Excel lo convierte el **ayudante local** (`rmd-ayudante-pdf.ps1`, TCP 127.0.0.1:47321, Word/Excel ocultos por COM, vigilante de 90 s; se instala con
  `instalar-ayudante-pdf.cmd`, sin administrador). Al pasar el mouse se prepara; caché de 30 min. Sin marca de agua (decisión de Carlos). Probado en DESKTOP-S08AU11
  (solo lectura): PDOC-207 1,2–2,5 s, segunda vez 0,05 s; FACO-200 (.xlsx) y FPRO-201 (.xls) convertidos. **La siguiente versión debe ser > 1.213.0.**
- 2026-12-17, v1.215.0 + **cargador 1.13.0** (encima de la 1.213.0; la 1.214.0 es del PR #202): **regla de Carlos: todo con scripts de Tampermonkey, nada de
  ejecutables (.cmd/.ps1) que el cortafuegos pueda detectar.** Se retira el ayudante de PDF (`tampermonkey/ayudante-pdf/` borrado; el cargador ya no tiene
  `@connect 127.0.0.1`). Clic en un código de «Documentos citados»: si SoftExpert entrega un PDF se abre en otra pestaña; si es Word/Excel se entrega **tal
  cual** (`nombreArchivoDoc`, `tipoArchivo`). `CARGADOR_MIN` sigue en 1.12.0. **La siguiente versión debe ser > 1.215.0.**
- 2026-12-17, v1.216.0 (encima de la 1.215.0 e incluyéndola; antes 1.214.0 del PR #202): **arrastrar pasos en Configurar el RMD costaba** (Carlos, tras la 1.212.0).
  `gestionarTipoPasos` y `gestionarNotifPasos` corren en cada cambio del DOM (también durante el arrastre) y recorrían toda la tabla de pasos cada vez. Ahora la
  tabla se busca una vez por diálogo (`tablaPasosDe`), los botones Guardar/Eliminar se envuelven una vez (`__rmdNotifListo`) y los combos de tipo de dato solo se
  recorren en la plantilla de la tabla (una vez) y en las filas cuando cambian (535 → 53 ms medido en el portal con FABRICACION de 2202609013). «Deshacer ingreso»
  de una fórmula devuelve `flagModif` del paso a su valor previo. **La siguiente versión debe ser > 1.216.0.**
- 2026-12-17, v1.217.0 (encima de la 1.216.0; pedido de Carlos tras corregir a mano NISTAZINC ACO 2202608869 v5): **editar y agregar pasos en un RMD Autorizado
  sin ninguna OP cerrada** (RMD estado 478; opción `editarautorizado`, `autorizadoLibre`, `opsDelMd`). «Editar Paso» con texto cambiado → `grabarTextoAutorizado`
  (`nuevoPasoSoloEste`, nunca `PASO.descripcion` en sitio, + `flagModif` en la fila); botones Agregar (`onAddPasosResponsive`/`onGetPasosEtiquetaPM`, deshabilitados
  por `mdTieneOpsAsociadas`) habilitados y `onAsignPasoToEstructura`/`onAsignPasoToPaso` revalidan. «Actualizar RMD en Línea» del portal solo copia configuración
  de filas con `flagModif`: el envoltorio (`envolverEnLinea`, `leerPlanEnLinea`, `planEnLineaPuro`) además cambia `pasoId_pasoId`/`pasoHijoId_pasoId` de las filas
  de la OP sin registrar y crea las filas que faltan (POST `RMD_ES_PASO`/`RMD_ES_PASO_INSUMO_PASO` como `setEstructurasRmd` de Registro); omite registradas,
  447 (lapso), insumos y lo que quedaría antes de algo registrado. Prueba `qa_autorizado_libre.mjs`. **La siguiente versión debe ser > 1.217.0.**
- 2026-12-18, v1.218.0 (encima de la 1.217.0; Carlos vio su usuario en procesos menores de la OP tras «Actualizar RMD en Línea»): el servidor pone
  `usuarioActualiza`/`fechaActualiza` en cada fila de la OP que se escribe (también la actualización del propio portal) y Registro lo muestra como si ese
  usuario la hubiera llenado. El envoltorio guarda esos campos de las filas de las OP abiertas antes (`usuariosOp`) y los devuelve después
  (`devolverUsuariosOp`, solo filas que quedaron con el usuario de la sesión; tras el portal, `vigilarUsuariosOp` cada 4 s durante 3 min). El plan ya no
  manda usuario/fecha. **La siguiente versión debe ser > 1.218.0.**
- 2026-12-18, v1.220.0 + **cargador 1.14.0** (encima de la 1.219.0 e incluyéndola): **«Borrar» de un adjunto en «Evidencias SoftExpert» no funcionaba con
  SoftExpert real**: el `attachmentcode` real es base64 url-codificado (`8Clbn7EvcdohAfqOGGoEZQ%253D%253D`, `+` → `%252B`) y `permitidoSe` del cargador solo
  aceptaba `[A-Za-z0-9_-]{1,40}`; ahora `[A-Za-z0-9%+/=_-]{1,120}`. El cuerpo que arma el script es igual al del «Eliminar» de SoftExpert (comparado con el
  pedido real del 18/12, acción 26-504-CC Acción 1). Si el cargador no lo permite, el aviso pide el 1.14.0 (`SE_CARGADOR_BORRAR`; antes culpaba a «otro cargador
  más antiguo»). `CARGADOR_MIN` = 1.14.0. «% realizado» muestra «100» cuando SoftExpert da «100,00» (`avanceNum`). Pruebas `qa_softexpert_carga.mjs` C19a–C19f
  y emulador del portal con códigos reales. **El cargador se publica al fusionar** (@updateURL en la rama principal). **La siguiente versión debe ser > 1.220.0.**
- 2026-12-19, v1.221.0 (encima de la 1.220.0; pedido de Carlos): **«Evidencias SoftExpert» más fácil de usar.** Panel de acciones: buscador (CC, producto, código de RMD,
  texto; sin tildes ni mayúsculas, `SoftExpertN.textoBuscable`/`coincideBusqueda`), filtros Todas / Atrasadas / Vencen en 7 días / Sin adjunto con su cuenta
  (`grupoFiltro`; el modo se recuerda en `rmdSevFiltro`), producto · etapa de cada acción (`productoDe`: del nombre del plan con «RMD … - PRODUCTO» o de «producto X»
  del título) y «Con / Sin adjunto»; **al elegir una acción la lista ya no vuelve arriba** (`pintar` conserva el desplazamiento de la lista y del detalle, y el foco del
  buscador) y se recuerda la última abierta (`rmdSevSel`). Paso 2: **RMD sugeridos** del producto y la etapa (`seRmdPorTexto`: `tolower(descripcion)` Contains, solo
  lectura; `sugerirRmds`: la versión más alta de cada presentación, sin Cancelados ni Inactivos, Ingresados y Autorizados primero); el buscador acepta el nombre del
  producto. **Vista previa del PDF** preparado o elegido de la PC dentro de la ventana (iframe con blob, «Ver en grande»), antes de subirlo. Probado en el portal
  (Chrome de pruebas, SoftExpert emulado con 14 acciones `__rmdMuchas`, SAP real en solo lectura): FRAMYCORT sugiere 2202608338 v4 y su PDF se ve; 0 escrituras.
  Pruebas `qa_softexpert.mjs` S1–S11. **La siguiente versión debe ser > 1.221.0.**
- 2026-12-19, v1.222.0 (encima de la 1.221.0; pedido de Carlos): **el filtro «Fase» de la lista principal se cambia por una búsqueda en Observaciones.** La última
  opción del Select, «Buscar en Observaciones…», cambia el control a un campo (palabra clave: CC, NC, DES o lo que sea) con el botón «Fase» para volver; la etiqueta
  pasa a «Observaciones» y el modo se recuerda (`rmdFiltroObsModo`). «Ir» o Enter: `leerListaConObs` lee `/MD` con los filtros del portal + `tolower(observacion)`
  Contains de la palabra más larga (con comillas, como el buscador de descripción) y deja las que tienen todas las palabras sin tildes (`cumpleObs`); se combina con
  «Equipo»; aviso «N RMD con «x» en Observaciones». «Restablecer» borra la palabra. Misma opción `fase`. Probado en el portal en solo lectura (Chrome de pruebas,
  cortafuegos): «26-294» → 8 RMD, los 8 con 26-294 en Observaciones al releer SAP (4 aplicado, 4 «Se suspende por»); «suspende» → 5 399; 0 escrituras.
  **La siguiente versión debe ser > 1.222.0.**
- 2026-12-19, v1.223.0 (encima de la 1.222.0; pedidos de Carlos): (1) **cambio Fase ↔ Observaciones con un ícono pequeño** al final de la casilla (lupa = ir a
  buscar en Observaciones; lista = volver a Fase; con su texto de ayuda): sin la opción escondida al final del Select ni el botón «Fase»; el campo gana ancho
  (111 px frente a 60 con un interruptor de texto que se probó y Carlos descartó). Excepción pedida por Carlos a «botones solo con texto». (2) **Pantalla de carga con
  esqueleto**: en la página del portal (fuera del iframe; el cargador inyecta el script al cargarla) `esqueletoInicio` pinta la forma de la lista (filtros, barra,
  14 filas) con un brillo en lugar de los tres puntos del portal y se quita cuando la lista principal (columna «Código») tiene filas, sin indicador de carga y
  con el mismo número de filas ~0,5 s (tope 60 s). Solo con `#configuracion-display`, en la ventana principal; respeta «reducir movimiento». Colores del tema
  guardado por la app (`rmdTemaOscuro`). Opción `esqueleto`. Probado en el Chrome de pruebas: el esqueleto sale a los 0,5–0,7 s y se quita con las 50 filas
  ya dibujadas (10–15 s, lo que tarda el portal); 0 escrituras. **La siguiente versión debe ser > 1.223.0.**
- 2026-12-15, v1.202.0 (encima de la 1.201.0; pedido de Carlos; FUSIONADA, PR #189; los 3 RMD reparados con «Completar envío»): **envío a revisión que quedaba a medias.** `onConfirmEnviarRMD` del portal graba la fila
  457 de `MD_ESTATUSPROCESO`, arranca el workflow `mif.rmd.AprobacionMd`, graba el jefe (DJEFPROD) y al final hace MERGE de `/MD` con estado 457 +
  `wfInstanceId` (+ `archivoMD` con el adjunto en base64), sin try/catch. Si ese MERGE falla el RMD queda PENDIENTE sin workflow, con el jefe puesto y su
  tarea READY; cada reintento crea otro workflow (2202609679 v5, 2202609673 v4 ×3, 2202609638 v3 ×2; todos sin archivo en SharePoint, sospecha: adjunto
  pesado, la ventana de envío no limita tamaño y el Reenvío sí: `MAXCANTARCHIVOS` = 2 MB). Ahora el FileUploader `frgOpenEnvio--fuEnvioRMD` lleva
  `maximumFileSize` 2 MB con aviso (`gestionarEnvioRevision`) y en «Producción Estatus» un RMD Ingresado + 456 + DJEFPROD activo + sin `wfInstanceId`
  muestra «Envío incompleto» con **Completar envío** (`envioIncompleto`, `workflowsDeEnvio`, `completarEnvio`): busca los workflows RUNNING del mismo código
  iniciados hasta 10 min después de una fila 457 del MD, graba el más nuevo (MERGE estado 457 + wfInstanceId) y anula los repetidos (PATCH CANCELED), con
  confirmación. Opción `enviocompleto`. Probado en el portal (DESKTOP-KJ339H3, navegador de la app, cortafuegos, 0 escrituras): 3 marcas, workflows bien
  emparejados, MERGE interceptado con los datos correctos, archivo de 3 MB rechazado. **La siguiente versión debe ser > 1.202.0.**
- 2026-12-13, v1.201.0 (encima de la 1.200.0; pedido de Carlos): **casilla Edit en un RMD Autorizado.** Con Edit marcado Producción ve la caja del dato
  (caso del paso 185928, proceso menor «Sin tipo de dato» con Edit). En las tablas de Pasos y Procesos Menores de «Configurar el RMD» de un Autorizado la casilla
  Edit queda habilitada; al cambiarla se confirma y se graba solo `edit` (+ usuario y fecha) con MERGE a `MD_ES_PASO` / `MD_ES_PASO_INSUMO_PASO`
  (`gestionarEditAutorizado`, `cambiarEditAut`), sin el Guardar del portal ni tocar el texto (la regla 1.115.0 sigue). Luego ofrece «Actualizar RMD en Línea»
  (`botonEnLinea` → `firePress` del botón del portal). Opción `editautorizado`. **La siguiente versión debe ser > 1.201.0.**
- 2026-12-11, v1.193.0 (encima de la 1.192.0; pedido de Carlos): **plantilla para Producción: un paso o proceso menor que ya está en el RMD
  puede cambiar lo que anota** («Nada» → rango, número…) desde «Editar» y mientras se edita (`existeEnRmd`, `regActual`/`regBase` en `editar`;
  `x.dt` completo con tipo/edit/dec → «Configuración» de esa fila por `PPN.dtCambios`; Nada ↔ firmas solo con `rpor`/`vb`). «Cómo se usa» se
  oculta al bajar (`ocultarAyudaAlBajar`, `ayudaAuto`) y el encabezado `.pp-barra-prod` es más bajo (~64 px). Pruebas `qa_local.py` LN72/LN31,
  `qa_formulas_ingreso.mjs`. **La siguiente versión debe ser > 1.193.0.**
- 2026-12-11, v1.188.0 (encima de la 1.187.0 «primer paso de las preparaciones depende de NOTAS IMPORTANTES», rama claude/notas-predecesor-1187, e incluyéndola) + **cargador 1.6.0**, pedidos de Carlos: **«Vigentes» más inteligente** (bloque `==ESPVIG==`:
  `tokensConsulta` sin etapa ni presentación, `FORMAS` y castigo de palabras distintivas, `CONCEPTOS`/`emparejarTodo` con columnas únicas,
  `comparar` Igual/Equivalente/Distinta, `diferencias`, `recordado`, `muestreoDeEtapa`; lo elegido a mano se comparte en Supabase
  `espvig:aprendido`), **listado de CC desde SharePoint** (`ccSpSincronizar`, `CC_SP`: Excel «1.-CC-NC-DES Para actualizar RMD.xlsx» por id,
  cada 10 min, solo baja si cambió) y **aviso de cargador nuevo** (`URL_CARGADOR` ahora en GitHub). Pruebas `qa_espvig_inteligente.mjs`,
  `qa_cargador.mjs`. **La siguiente versión debe ser > 1.188.0.**
- 2026-12-11, v1.189.0 (encima de la 1.188.0 del PR #175 e incluyéndola): **pedido de Carlos: sugerencias de homologación según los últimos autorizados, como
  reglas automáticas de cumplimiento** (lectura del 10/12 en solo lectura: 77 autorizados desde el 28/11, ATE 50 / LIMA 27, 396 de base y los 60 últimos de
  KMORENOM; resumen en la carpeta del proyecto `homologacion-autorizados-2026-12/`). `PPN.predAutorizados(estructuras, { planta, etapa })` (reglas `titulo`,
  `trastitulo`, `medio`, `notas`, `despeje`) se aplica sola en los Ingresados dentro de `notasDependerPrep` (al abrir «Configurar el RMD» y al terminar un ingreso;
  opción `predauto`), la regla de NOTAS de la 1.187.0 manda; en la Edición rápida y el borrador son avisos «(regla automática)» y `depSugerido` las usa.
  Despeje (LIMA, ACONDICIONADO) → «REVISAR TODOS LOS MATERIALES A…» de NOTAS (133111 / 98667 / 185751 / 70133 o por texto). Tabla de homologación LIMA:
  180934 → 186340, 180942 → 186339, 180900 → 182861 (y las filas que llevaban a esos), 147180 / 112834 → 184495 (bloque HOMOLOG regenerado). En ATE la
  homologación de términos sigue informativa (decisión del 28/11). Prueba `qa_pred_autorizados.mjs`. **La siguiente versión debe ser > 1.189.0.**
- 2026-12-11, v1.190.0 (encima de la 1.189.0 e incluyéndola; caso 2202609647, pedido de Carlos: «que no pasen casos similares»): **SAP repite a veces el
  mismo código de RMD en masters distintos** (2202609647 = MUCOVIT v2 Ingresado ACO y BUCOXIDINA v4 Cancelado ENV). `ultimasVersiones` unía por código y
  MUCOVIT caía en el master de BUCOXIDINA (`M:19099`), así que Status RMD no lo veía pendiente. `codigosRmdRepetidos(mds)` (código con otra versión o
  descripción): esos usan el `mdId` como nodo y `codigoversionprincipal` no une. Probado en el portal en solo lectura (13 340 MD, 18 códigos repetidos, 0 escrituras).
  status-rmd PR #193 corrige lo mismo en la página. Prueba `qa_linaje_repetido.mjs`. **La siguiente versión debe ser > 1.190.0.**
- Fusionados hace poco:
  - PR #54 – v1.106.0: pasos nuevos idénticos (misma sección + etiqueta + texto
    sin mayúsculas/espacios) se crean una sola vez en SAP.
  - PR #57 – v1.107.0 + v1.108.0 (incluye 1.106.0): aviso de Motivo
    CARACTERIZACION al crear una versión nueva, y «Enviar a Status RMD» manda la
    Trazabilidad de SAP (`MD_TRAZABILIDAD`, desde 01/01/2026).
  - PR #59 – v1.109.0: «Enviar a Status RMD» manda también `produccionEstado`.
  - Comando `vb-mes` del CLI (Excel mensual de RMD trabajados con el V°B° de la
    última y penúltima versión; las versiones Canceladas no cuentan).
- Abiertos en este repo: PR #22 (v1.83.1, CC y NC de P1/P2): antiguo; revisar
  si sigue vigente antes de tocarlo.
- status-rmd (`carlosj31z/REGISTRO-DE-MANUFACTURA-DIGITAL`), pestaña
  **INDICADORES** (PR #20–#25 fusionados):
  - Cuadro del mes con detalle por clic, «± Otros», % total y % del área,
    Horas efectivas. RUTA 1: «Programa N» (naranja) y «Backlog <mes> N» (azul),
    % Programa del mes y % Backlog DOC (autorizados del backlog en el mes /
    backlog al cierre del mes anterior; arranca en 0 cada mes).
  - Rango del Programa PLA = lunes de la semana de carga del Programa de
    Producción + 13 días; cuenta solo la última carga.
  - **Backlog = solo RMD Ingresados** (sin suspendidos ni solicitudes
    abiertas) + «Masivos pendientes» escritos a mano por mes y planta
    (`ind_horas_efectivas[mes][pl].ma`); se suman al mostrar, también en meses
    congelados. Acordado con Noelia el 2026-11-01.
  - **Meses cerrados congelados** (`porMes[mes][pl].cong`) con el primer
    cálculo tras el cierre; los cambios posteriores van a «± Otros» del mes
    siguiente. Solo vale si `previo.reglas === REGLAS_CUADRO` (hoy 3): **al
    cambiar reglas, subir `REGLAS_CUADRO`**. Octubre recongelado con reglas 3:
    backlog P1 171, P2 100 (cuadra con Noelia).
  - PR #14 («Por autorizar»): **en pausa**, falta el OK de la jefa de Carlos;
    no fusionar ni avanzar.
  - PR #19 (fases de Acuerdos: Cualquier fase / Fase 1 / Fase 2 incluye 2R):
    abierto, sin conflictos; es el mismo criterio que el portal (v1.103.2+).
- Pendientes conocidos:
  - Usar «Enviar a Status RMD» con datos reales para validar los números (y el
    ~72 de LIMA).
  - Futuro: marcar los masivos en SAP (acuerdo con Vanesa y Ximena) y quitar la
    marca al autorizar.
  - Insumo agregado desde el borrador (v1.136.0): falta la primera prueba real con
    escritura (ACNOMEL CRM 2202609431, alcohol en 4.4.23/24/31/32).
  - Probar la tabla INSUMOS con un RMD de Fabricación.
  - Probar «Actualizar» real de Cambio de material en un Autorizado (DMS).
  - Contingencia «Por código» sin prueba real.
- 2026-11-05/07: **suspendidos → INACTIVO**, decisión del equipo 1 328 a
  INACTIVO / 478 siguen suspendidos (ver `docs/suspendidos_inactivo.md`;
  archivos en la carpeta del proyecto `suspendidos-inactivo/`, scripts en
  `analisis/suspendidos_inactivo/`) y **plan de reducción de pendientes en equipo**
  (`docs/plan_reduccion_pendientes.md`, hoja inicial en `plan-pendientes/`).
  Piloto de 10 RMD de prioridad alta en curso con Carlos: lo que decida (sobre
  todo la lista de términos homologados) manda sobre el plan.
- Mantener esta sección al día al publicar una versión o fusionar un PR.

## Asistente de configuraciones (chatbot) — 2026-11-16

- Pedido de Carlos: bot por WhatsApp para Producción y Calidad en Operaciones (status-rmd, `chatbot/LEEME.md`). Jerga:
  **«habilitar el paso» = cambiar su predecesor (Depende) a un paso anterior no inmediato, o en casos extremos dejarlo sin
  predecesor**; decimales = columna Decimal del paso en el RMD (no «Editar Paso», que edita el maestro).
- **Decisión de Carlos (2026-11-16): el bot entra a SAP con la cuenta del analista y aplica solo**, sin aprobación previa
  (se le advirtió que conviene el OK de TI y ASC). Excepción acotada a la regla de «nunca guardar contraseñas»: la cuenta va
  **solo** en los secretos de GitHub Actions (`RMD_USERNAME`/`RMD_PASSWORD`), nunca en el repo ni en el chat.
- Ejecutor: `rmd-automation solicitudes atender` (`src/rmd_automation/solicitudes.py`), workflow
  `.github/workflows/atender-solicitudes.yml` (repo público: registro con `--silencioso`). Solo `cambiar_predecesor` y
  `configurar_decimal`, en Ingresados o Autorizados; tras Guardar pulsa **«Actualizar RMD en Línea»** (regla de Carlos: así
  llega a la OP en proceso) y vuelve a leer para verificar. Acción nueva `cambiar_predecesor` en `cambios.py`.
- **Decisión de Carlos (2026-11-16): sin IA y gratis**: el bot es **guiado, con opciones cerradas** (status-rmd `api/_chatbot/guiado.js`;
  Claude queda opcional con `CHATBOT_MOTOR=claude`). Identifica el paso solo por lista + número de orden (`orden_paso`,
  `predecesor_orden`, `predecesor_lista`).
- **Regla de Carlos: Producción no da el código del RMD**: con el lote basta (se busca en «Ver OP»); sin lote, material + etapa. `solicitudes.ubicar_rmd`
  (js/ubicar.js, solo lectura): MD por `codDefectoReceta` + `nivelTxt`; con lote, el RMD cuya «Ver OP» (`/RMD`, `lote`) lo tiene;
  sin lote, la última versión Autorizada; si hay dudas (varios masters, lote en otro RMD) pasa a `revisar`.
- **Seguridad (2026-11-17)**: las tablas `chatbot_*` de Supabase no se abren a la clave anon (es pública): solo la
  `SUPABASE_SERVICE_ROLE_KEY` (Vercel y secreto de GitHub). Solo se aplica solo lo que viene del chat web con `CHATBOT_CLAVE`
  o de un número de `CHATBOT_WHATSAPP_PERMITIDOS`; el ejecutor revalida `automatica`/`tipo` y el RMD antes de tocar SAP.
- **Pedidos de solo lectura (2026-11-17, pedido de Carlos)**: el menú del bot también ofrece plantilla para Producción, PDF del
  master y estado del RMD (última versión y vigente). El ejecutor (`solicitudes.atender_lectura`) genera la plantilla con el
  userscript del repo inyectado en la app (`__rmdStats.plantilla.generar`), el PDF con `_JS_PDF_MASTER` de la contingencia, los
  sube al bucket privado `chatbot-archivos` de Supabase (lo crea si falta) y deja un enlace firmado de 7 días. No escribe en SAP.
- **Sin supervisión (2026-11-17, decisión de Carlos en tarjeta, con el riesgo explicado: la página es pública)**: todo lo que el
  ejecutor sabe atender (habilitar paso, decimales, plantilla, PDF, estado) va directo, con o sin lote y sin clave (status-rmd
  PR #94); las consultas libres van al analista y `CHATBOT_MODO=aprobacion` en Vercel vuelve a frenar los cambios. El bot trata
  de usted, sin emojis, y entiende saludos y pedidos escritos por palabras clave. Los enlaces firmados llevan `download=`
  (Supabase sirve el .html como texto plano). Primera plantilla real entregada desde GitHub el 2026-11-17.
- **Aviso de avance (2026-11-17, pedido de Carlos)**: apenas ubica el RMD, el ejecutor deja en `resultado` (estado sigue
  `ejecutando`) «Ubiqué el RMD <código> - <descripción> (v<n> <estado>, …). Estoy preparando…» (`avisar_avance`,
  `texto_avance`) y llama a `notificar(id, avance=True)`; el chat web lo muestra (`mis_solicitudes.avance`, sondeo cada 15 s) y
  por WhatsApp va solo a quien pidió (status-rmd `notificarAvance`). Al registrar, el bot dice que primero confirma el RMD y el tiempo
  aproximado (2 a 4 min documentos, 3 a 5 min cambios; las corridas de Actions duran ~1–1,5 min más la cola).
- **Pasos por su número y Estado CC (2026-11-18, pedido de Carlos)**: el bot manda `numero` («4.4.11»; «4.4.11.1» = proceso
  menor) y siempre la etapa. «Habilitar para PRODUCCION» = **quitar la casilla Estado CC** (`quitar_cc`). El ejecutor
  (`atender_por_numero`) lee la numeración del master con `js/pasos.js` (`__pasosRmd`, como `leerNumeracionFormulas` del
  userscript) y escribe `estadoCC`/`decimales` con MERGE a `MD_ES_PASO` / `MD_ES_PASO_INSUMO_PASO` (`__escribirPaso`, solo esos
  campos, con usuarioActualiza/fechaActualiza), verifica releyendo y pulsa «Actualizar RMD en Línea» en **esa versión**
  (las versiones comparten el código: `configurar_rmd(codigo, version)`, `extraer(..., version=)`). El predecesor por número
  se traduce a lista + orden con el snapshot y va por el editor. El lote también se busca como número de orden (`ordenSAP`).
- **2026-12-31 (Carlos: «que atienda solo todo»)**: estado nuevo `corregir` = un dato del pedido no cuadra (paso que no existe, nombre en
  varios pasos, lote de otra etapa): el ejecutor deja en cada cambio `error`, `campo` y `opciones` y quien pidió elige y sigue, sin analista.
  Los pasos van también por nombre (`nombre`, `buscar_por_nombre`: un solo paso → se aplica; varios → se pregunta, nunca se adivina).
  `revisar_paso` (solo lectura): por qué no se activa un paso (Estado CC, predecesor, sin tipo de dato). Un tropiezo del portal se reintenta una
  vez; `revisar` queda para fallos técnicos y verificaciones con diferencias. Los cambios de contenido (rango, texto, equipo) van por plantilla o CC.
- Inicio de sesión desde GitHub verificado (run #5, 2026-11-17). Pendiente: la primera escritura real en el RMD de pruebas
  2202609013.
- **2026-12-31 (pedido de Carlos: más práctico y «como si tuviera una IA», sin IA de pago)**: el asistente (status-rmd
  `api/_chatbot/`: `texto.js`, `entender.js`, `saber.js`, `datos.js`, `guiado.js`) entiende frases completas con errores de
  tipeo, corrige en el resumen, responde al instante estado/vigente/flujo con los datos de SAP de Status RMD y manda el
  código del RMD que ubicó. El ejecutor usa ese código (`elegir_de_codigo`, `depurar_familia`; sin lote: vigente, y para
  plantilla/PDF la última Ingresada si no hay Autorizada), abre el Google Chrome del servidor (`RMD_NAVEGADOR_CANAL=chrome`,
  sin instalar navegador), sigue atento 5 min tras cada aviso (`atender --esperar 300`), no instala nada si no hay
  solicitudes y tiene `solicitudes autoprueba` (solo lectura: sesión, RMD 2202609013, pasos, plantilla y PDF en memoria;
  input «autoprueba» del workflow; al 31/12 2202609013 no tiene versión Autorizada ni Ingresada y lee la más alta, así que
  la primera escritura real del bot necesita otro RMD). El aviso a GitHub usa `repoEjecutor()` (el nombre viejo del repo
  perdía el POST).
- **2026-12-31 (pedido de Carlos: los masters del portal en el asistente, en tiempo real)**: workflow «Masters en vivo»
  (`masters-en-vivo.yml`, `src/rmd_automation/masters.py`, `js/masters.js`), **solo lectura en SAP**. Lo despierta el asistente al
  abrirse (`repository_dispatch` `masters-en-vivo`) y termina a los 4 min sin uso. Compara todo el maestro con lo que guardó «Enviar a
  Status RMD» (cada 2 min) y entre medio lee solo lo que cambió (cada 5 s, por `fechaActualiza`/`fechaRegistro` y `MD_TRAZABILIDAD`).
  Publica las diferencias en `chatbot_conversaciones` (`sistema-masters*`), no en `rmd_dashboard_kv`: escribir ahí haría recalcular
  todas las páginas abiertas de Status RMD. El flujo de Producción sale de las funciones del userscript (`==FLUJO-PROD==`,
  `nombreDe`, `usuarioVisible`): si se renombran, `test_masters_en_vivo.py` avisa. Medir sin guardar: «Run workflow» con «probar».

## Datos que no van en el repo

- Nada de contraseñas, tokens, cookies ni sesiones. Las credenciales del CLI
  van en un `.env` local (ver `.env.example`), nunca en git.
- Los Excel de trabajo (listados de CC, vigentes, reportes) se cargan a mano
  en la interfaz y quedan en IndexedDB del navegador; no se suben al repo.
