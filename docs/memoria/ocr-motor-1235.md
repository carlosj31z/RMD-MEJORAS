---
name: ocr-motor-1235
description: 1.235.0/1.236.0: borradores impresos o escaneados por «Importar borrador» (OCR) y motor más ágil
---
# 1.235.0: lector de borradores impresos o escaneados y motor más ágil (2026-12-23)

Pedido de Carlos en el hilo «Optimizar y mejorar el portal RMD» (plan ambicioso, Ola 1).

## Lector OCR
- Caso: DONAMED F 2mg TAB 2202506713 v7, borrador impreso con «Microsoft Print to PDF»: el texto queda como dibujo y se pierden los enlaces
  `RMDPDF1` (Importar borrador no lo lee). El OCR recupera todo: 27 páginas, 63 cambios del resumen, ~65 s en Chromium.
- Librerías en `tampermonkey/vendor/ocr/` (ver su LEEME). Se bajan de la rama principal por raw.githubusercontent (sirve `text/plain` + nosniff:
  por eso se convierten en blob URLs) y quedan en Cache API `rmd-ocr-1`. UMD evaluados con `define`/`module` tapados (UI5 tiene AMD).
  `corePath` termina en `#.js` para que Tesseract lo use tal cual. pdf.js cae al hilo principal si la página no deja crear el trabajador.
- 1.236.0, pedido de Carlos («debe poder ingresarse los pdf escaneados no solo leerlo», «que sea el mismo apartado que no se diferencie del de
  importar»): sin ventana aparte. `abrirImportarBorrador` → si `ppLeerPdf` falla con `sinDatos` o es imagen, `ocrBorrador` → `ocrArmar` lee el RMD de
  SAP en la versión del documento, arma `prop.trabajo` y sigue la revisión e ingreso de siempre.
- Bloque puro `==OCRN==`: `resumen` (filas con lugar y proceso menor de la columna N.°), `marcas` («Cambiado Paso …»), `cuerpo` y
  `aplicar(arbol, cambios, …)` → `{ trabajo, dudas, pendientes }`. Numeración del resumen impreso: agregar/cambiar/casillas/mover usan la final;
  quitar usa la de SAP. `prop.ocr` = `{ archivo, paginas, impreso, resumen, dudas, pendientes, otraVersion }`.
- `dudas` (números nuevos, palabras raras) = avisos «Por confirmar»; `pendientes` = lo que no se pudo convertir (Configuración, predecesores…),
  a la vista en la revisión y al costado de la Edición rápida (`ocrPanel`).
- Pruebas: `qa_ocr_borrador.mjs` (40 borradores al azar ida y vuelta, 20 con ruido) y `qa_importar_escaneado.py` (imagen → revisión, SAP simulado).
  Datos inventados: el repo es público, no meter textos de RMD reales.
- QR por página: descartado por ahora (el `trabajo` gz pesa 22–28 KB = 20–30 QR por borrador); el OCR cubre el caso.
- Límite: las correcciones escritas a mano no se convierten.

## Motor
- `ajustarTodo(zona)`: funciones `SOLO_DIALOGO` / `SOLO_PAGINA` solo corren en su zona; mutaciones del propio script (`esPropio`) no disparan pasada si solo cambian atributos o texto (un elemento suyo que entra o sale sí: gestionarOrbes y otras actúan sobre las ventanas del script).
- `lecturaCompartida`: `leerTodoDe` y `leerEntidadCompleta` (sin avisar) comparten solo la lectura que sigue en curso; al terminar se olvida
  (con 20 s de reuso, la relectura del catálogo y otras dejaban de ver lo escrito: qa_local LN65).
- `PERF` y ventana «Rendimiento» (pie del panel). Medido: compilar el script cuesta ~60 ms (minificarlo solo baja a ~52 ms), así que cargar por
  partes no se hizo: no es donde se pierde el tiempo.
- 1.237.0, pedido de Carlos: el PDF de «Generar PDF» va sin «Resumen del borrador» y con los datos de la solicitud, discretos, en la primera hoja. También se siguen leyendo los PDF del formato antiguo. `htmlSolicitudPdf`, `htmlDatosPdf` (enlaces en la hoja 1) y `armarImp` (detalle que solo se imprime) en el editor; `OcrN.delCuerpo` lee los cambios de las marcas de cada fila cuando no hay resumen: si cambia el formato impreso, revisar las dos partes. Un escaneo de baja calidad (150 dpi) puede perder un número: lo que no se ubica queda en «Por confirmar».
