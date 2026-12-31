---
name: motor-rapido-1254
description: 1.254.0: el motor ya no gira solo (aviso de acuerdos), freno de bucles, ecos acotados y estilos más baratos
---
# Motor sin bucles y estilos más baratos (userscript 1.254.0)

Pedido de Carlos (2026-12-31): «que todo parezca un sistema de alta gama, fluido y rápido; revisión general y reducir tiempos».
Rama `claude/project-thread-9f3z9i`, encima de la 1.253.0 (la 1.252.0 no se usó).

## Lo que se midió (portal real, solo lectura, DESKTOP-KJ339H3)

- SOLUDEX 5 INY - LÍNEA 2 (2202609791 v2, Autorizado, FABRICACION ATE, 102 pasos) con la ventana de pasos abierta y sin tocar nada:
  293 pasadas del motor en 15 s (~20 por segundo) y 5,1 s de CPU (un tercio). Al desplazar, 84 pasadas en 4 s.
- Causa: el aviso de **acuerdos** de la ventana raíz usa las clases `rmd-reglas-aviso rmd-acu-aviso` (mismo aspecto que el de reglas).
  `avisoReglasRaiz` buscaba `.rmd-reglas-aviso` y, con las reglas apagadas o al repintar, quitaba el aviso de acuerdos; `avisoAcuerdosRaiz`
  lo volvía a poner dentro de `frgEditRM--idTblEtiqueta` (nodo del portal: no cuenta como cambio propio) y eso pedía otra pasada, sin fin.
  Arreglo: `SEL_AVISO_REGLAS = '.rmd-reglas-aviso:not(.rmd-acu-aviso)'` en todo lo que toca el aviso de reglas.

## Lo que cambia

- **Ecos acotados** (`cambiosDeLaPasada`): al terminar una pasada, `OBS_MOTOR.takeRecords()` recoge lo que cambió la propia pasada; eso pide otra
  pasada (eco), hasta `ECO_MAX` = 3 seguidas. Si sigue cambiando, se corta y queda anotado (`BUCLE.ecos`).
- **Freno de bucles** (`demoraPasada`): ≥ 25 pasadas pedidas por el observador en 2,5 s, sin teclado ni clic en 2 s y con más de 20 s de abierta
  la página → una pasada por segundo hasta que la persona vuelva a usar la página o cese 3 s. Qué cambio las pedía: `__rmdStats.bucle.firmas`.
  La ventana **Rendimiento** muestra pasadas de eco, ecos cortados, freno y los cambios que se repiten.
- **Menos trabajo por pasada**: `d.__rmdGen` sube con cada cambio de estructura dentro de la ventana; `gestionarEditAutorizado` y
  `habilitarAgregarAutorizado` no recorren de nuevo si no cambió. `parchearControlador` solo hace la parte de ventana o de lista según la zona.
  `textosDelPortal` usa `abierta(d)` (UI5 `isOpen()`) en vez de `getClientRects`. `gestionarBandeja` mide el botón Exportar solo al crear sus botones.
  `estiloCelda` recuerda letra y relleno por combinación de clases (no recalcula estilos de toda la tabla en cada pasada).
- **Estilos**: «Cajas vacías atenuadas» (`pasosvacios`) usaba `:has()` en cada campo de las tablas (23 % de lo que costaban nuestros
  selectores, aun apagada); ahora `marcarCajasVacias` pone `td.rmd-caja-vacia` desde `ajustarTabla`. Reglas con `:is()` a la derecha
  pasadas a listas de selectores (misma especificidad). Nuestra parte del cálculo de estilos al abrir 150 pasos: 29 % → 20 %.

## Para quien siga

- Una mejora **nunca** debe quitar y volver a poner en cada pasada un elemento dentro de un nodo del portal: el observador lo ve como cambio
  ajeno. Si dos avisos comparten clase, cada uno se busca con un selector que excluya al otro.
- Medir: `tampermonkey/pruebas/qa_rendimiento.py` (OpenUI5 local, 150 pasos; `QA_PERFIL`, `QA_TRAZA`, `QA_SELECTORES=1`) y en el portal
  `pruebas/medir_rendimiento_portal.js` (`__perfRMD`). Las lecturas de diseño forzadas solo cambian de función: lo que cuenta es cuántas
  veces se escribe y luego se lee el diseño en la misma pasada.
- Selectores: lo que va a la derecha debe tener clase, id o etiqueta; `*`, `:is()`, `:where()`, `:has()` y `[class*=…]` a la derecha
  se revisan contra todos los elementos. Al reescribir, conservar la especificidad (p. ej. `:not(.rmd-x)` para sumar una clase neutra).
