---
name: configurar-rmd-ordenado-1219
description: v1.219.0 Configurar el RMD más limpio y rápido (columnas vacías plegadas, campos discretos, columnas ocultas sin dibujar); revisión general del 18/12 y cómo seguir
---
- Pedido de Carlos 2026-12-18: que «Configurar el RMD» se vea más ordenado, limpio y rápido sin alterar la funcionalidad.
- Mediciones (portal, RMD de pruebas 2202609013, FABRICACIÓN 37 pasos, sin y con el script): el tiempo lo pone el portal (Pasos visibles en ~1,3-1,5 s
  con o sin script); la ventana dibuja 22 columnas y ~630 controles; Clave Modelo, Puesto, Val. Inicial, Val. Final, Margen y Decimal ocupaban 608 px
  casi vacíos y la Descripción quedaba en 333 px (3 líneas). El script ocultaba Estado Mov., PM OP, Gen PP, Imagen y Formato solo con display:none.
- 1.219.0 (rama `claude/configurar-rmd-ordenado-1219`, encima de las pruebas y docs al día): `columnasUI5` en `ajustarTabla` decide qué columnas
  se dibujan (visible = false de UI5, devueltas en `restaurarColumnas`, también desde `limpiezaTotal`); `columnasVaciasPlegables` pliega las PLEGABLES
  sin dato en el modelo (`objetoDeFila`) y que ningún tipo de dato pide (RANGO, NUMERICOS, NOTIFICACION); botón `.rmd-vacias` en la barra del filtro;
  clase `rmd-celda-vacia` para los campos vacíos que el tipo no usa. Opciones `plegarvacias` y `celdasvacias`.
- Probado en el portal (navegador de la app de Claude en la PC de Carlos, cortafuegos, solo lectura, 2202609013): 8 columnas sin dibujar, Descripción
  609 px, filas 45 px, botón mostrar/plegar, paso cambiado a Rango en pantalla → vuelven Val. Inicial/Final/Margen con sus avisos y se pliegan al
  volver; interruptores y «Mejoras activas» devuelven las 22 columnas; Procesos menores (Formato visible). 0 escrituras, 0 errores.
  Local: pytest 78/78, qa_local.py 88/88, qa_*.mjs 40/41 (falla solo qa_homologacion.mjs «mayúsculas», pendiente de decisión).
- Medición 2026-12-18 de la apertura de Pasos con la 1.219.0 (navegador de la app, 1920×945, cortafuegos, 0 escrituras; 2202609013 PROCEDIMIENTO ›
  FABRICACION, 37 pasos; script del commit b38acc5 con SHA-256 comprobado). Desde el clic en el lápiz hasta filas sin indicador de carga / hasta
  800 ms sin cambios en el DOM. Sin script: filas 1,42 / 1,38 / 1,65 s, quieta 1,66 / 1,61 / 1,83 s, 24 columnas, ~1 325 controles, Descripción
  222 px. Con 1.219.0: filas 1,41 / 1,30 / 1,01 s, quieta 2,54 (1.ª vez) / 1,92 / 1,57 s, 16 columnas, ~939 controles, Descripción 609 px.
  Las filas salen igual o antes; la 1.ª apertura con script se asienta ~0,9 s después de verse (revisión del script). El tiempo lo sigue poniendo el portal.
  En Windows clonar con `core.autocrlf false`: con CRLF fallan qa_reglas_planta.mjs y qa_repetidos.mjs (buscan `'\n  }\n'`); qa_local.py necesita `PYTHONUTF8=1`.
- Revisión general del 18/12 (hallazgos): (1) desde la 1.182.0 el borrador y la Edición rápida no avisan la homologación que solo cambia puntuación
  (`mismoTexto` usa `normalizar`, que borra la puntuación; p. ej. «IPRO-I200, VIGENTES.»), el ingreso Python sí la aplica: CONSULTA a Carlos;
  (2) la línea `// INCLUYE:`, `versiones.py`, `version-script.yml` e `interfaz nueva-version` son del PR #93 sin fusionar; (3) el RMD de pruebas
  2202609013 está Inactivo (996); (4) el portal deja editar pasos de RMD Inactivos y Suspendidos (su bloqueo solo mira 465 u OP asociadas): CONSULTA.
- Carlos 2026-12-18: el RMD de pruebas 2202609013 se pasa a Ingresado mientras se use y se devuelve a Inactivo al terminar (las dos escrituras del paso
  a 996: MERGE MD estado/fecha/usuario + MD_TRAZABILIDAD).
- Cómo seguir: probar con `tampermonkey/pruebas/inyectar_navegador_app.js` (o el parche de líneas sobre el raw de la rama principal); la nube de
  Claude no llega al portal (proxy). GitHub desde el navegador de la app con la cuenta carlosj31z (la cuenta carlosj321z no escribe en RMD-MEJORAS).
  Fusionar = publicar: solo con el OK escrito de Carlos.
