---
name: ocr-motor-1235
description: 1.235.0: lector OCR de borradores impresos/escaneados y motor más ágil; cómo funciona y qué falta
---
# 1.235.0: lector de borradores impresos o escaneados y motor más ágil (2026-12-23)

Pedido de Carlos en el hilo «Optimizar y mejorar el portal RMD» (plan ambicioso, Ola 1).

## Lector OCR
- Caso: DONAMED F 2mg TAB 2202506713 v7, borrador impreso con «Microsoft Print to PDF»: el texto queda como dibujo y se pierden los enlaces
  `RMDPDF1` (Importar borrador no lo lee). El OCR recupera todo: 27 páginas, 63 cambios del resumen, ~65 s en Chromium.
- Librerías en `tampermonkey/vendor/ocr/` (ver su LEEME). Se bajan de la rama principal por raw.githubusercontent (sirve `text/plain` + nosniff:
  por eso se convierten en blob URLs) y quedan en Cache API `rmd-ocr-1`. UMD evaluados con `define`/`module` tapados (UI5 tiene AMD).
  `corePath` termina en `#.js` para que Tesseract lo use tal cual. pdf.js cae al hilo principal si la página no deja crear el trabajador.
- Bloque puro `==OCRN==` (`OcrN`: cabecera, resumen, marcas, cotejar, lineasDistintas) con prueba `tampermonkey/pruebas/qa_ocr_borrador.mjs`
  (datos inventados: el repo es público, no meter textos de RMD reales). Portal: bloque `==OCR==` (`ocrLeer`, `ocrAnalizar`, `abrirOcr`, `abrirOcrJunto`).
- Entradas: plantilla › Importar › «Leer un PDF impreso o escaneado»; error «este PDF no trae los datos del borrador» → «Leer el texto del PDF»;
  imágenes soltadas en la plantilla; campanita › adjuntos › «Leer texto». No escribe en SAP.
- QR por página: descartado por ahora (el `trabajo` gz pesa 22–28 KB = 20–30 QR por borrador); el OCR cubre el caso.
- Falta: probar en el portal real (CSP de blob workers y descarga desde raw) y con un escaneo de verdad con letra a mano.

## Motor
- `ajustarTodo(zona)`: funciones `SOLO_DIALOGO` / `SOLO_PAGINA` solo corren en su zona; mutaciones del propio script (`esPropio`) no disparan pasada si solo cambian atributos o texto (un elemento suyo que entra o sale sí: gestionarOrbes y otras actúan sobre las ventanas del script).
- `lecturaCompartida`: `leerTodoDe` y `leerEntidadCompleta` (sin avisar) comparten solo la lectura que sigue en curso; al terminar se olvida
  (con 20 s de reuso, la relectura del catálogo y otras dejaban de ver lo escrito: qa_local LN65).
- `PERF` y ventana «Rendimiento» (pie del panel). Medido: compilar el script cuesta ~60 ms (minificarlo solo baja a ~52 ms), así que cargar por
  partes no se hizo: no es donde se pierde el tiempo.
