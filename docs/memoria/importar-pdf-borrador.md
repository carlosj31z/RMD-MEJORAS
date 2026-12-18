---
name: importar-pdf-borrador
description: Por qué «Importar borrador» decía que un PDF no traía datos y el arreglo v1.131.2
---
Dos fallas en `ppTrozosPdf`: (1) el salto de línea antes de `endstream` hace fallar `DecompressionStream('deflate')` en Chrome y Node, así que ningún flujo comprimido se leía; (2) Chrome/Edge parten las URI largas con `\` + salto de línea (continuación de cadena PDF). Arreglo v1.131.2, prueba tampermonkey/pruebas/qa_importar_pdf.mjs.
El PDF de «Generar PDF» trae los datos en enlaces RMDPDF1 (varias partes).
