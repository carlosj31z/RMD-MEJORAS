# Lector de texto (OCR) del userscript

Copias sin cambios de librerías de código abierto que el userscript baja de este repo (raw.githubusercontent.com) la primera vez que se usa
«Leer borrador impreso o escaneado» y guarda en la caché del navegador (`rmd-ocr-1`). Nada se instala en la PC.

| Archivo | Origen | Licencia |
|---|---|---|
| `tesseract.min.js`, `worker.min.js` | tesseract.js 5.1.1 (`dist/`) | Apache-2.0 |
| `tesseract-core-simd-lstm.wasm.js` | tesseract.js-core 5.1.1 | Apache-2.0 |
| `spa.traineddata.gz` | @tesseract.js-data/spa 4.0.0 (`4.0.0_best_int`) | Apache-2.0 (datos de tessdata) |
| `pdf.min.js`, `pdf.worker.min.js` | pdfjs-dist 3.11.174 (`build/`) | Apache-2.0 |

Si se cambia un archivo, subir también la caja de caché (`OCR.caja` en el script) para que las PCs bajen la versión nueva.
