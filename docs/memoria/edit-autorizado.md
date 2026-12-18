---
name: edit-autorizado
description: Casilla Edit en RMD Autorizado (userscript 1.201.0, PR #188): prueba en portal y como inyectar
---
- 1.201.0: casilla Edit habilitada en RMD Autorizado (Pasos y Procesos Menores; en el portal no deja clic), graba solo `edit` con confirmacion y ofrece «Actualizar RMD en Linea».
- Prueba en solo lectura (navegador de la app, cortafuegos XHR en el iframe de la app) con MEDICORTIL 10mg+1mg SOF 2202609552 v6, paso 185928: el envio fue MERGE solo {edit, usuarioActualiza, fechaActualiza}. 1.a escritura real 2026-12-13 con OK de Carlos («Solo grabar la casilla»). «Actualizar RMD en Linea» lo pulsa Carlos.
- Inyeccion: fetch raw.githubusercontent de la rama principal desde el portal funciona; eval en el contentWindow del iframe ui5appruntime. fetch directo al servicio da 401: leer con el modelo mainModelv2.
