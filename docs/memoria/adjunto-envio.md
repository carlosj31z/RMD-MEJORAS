---
name: adjunto-envio
description: Adjuntar documento al envio a revision tras enviar (1.206.0-1.211.0): como lo ve el jefe y pruebas
---
- Pedido de Carlos 2026-12-15: tras enviar a flujo, adjuntar documento mientras el jefe no aprueba; que el jefe vea el ultimo, sin duplicar, sin romper el workflow.
- Leido del portal (solo lectura): el jefe aprueba usertask6 de mif.rmd.AprobacionMd en My Inbox -> app mif.rmd.solicitud; onPressMD lee adjuntos de SharePoint en vivo (sharepointGet origen Solicitud + Configuracion, idMd = mdId). El workflow no lleva adjuntos. Subir = MERGE /MD {usuarioActualiza, fechaActualiza, archivoMD JSON {name,size,fileData b64,Name,nuevo,origen:'Configuracion',mdId}} (como onReEnviarRMD); borrar = GET sharepointDelete?data={codigoRM,Name,origen}. Reenvio solo en 459/460/463; Enviar solo en 456.
- 1.206.0 (PR #193): boton «Adjunto del envio» (opcion adjuntoenvio), nombre sin choque, verifica en SP y luego borra los anteriores (casilla Reemplazar).
- 1.207.0 (PR #194): clip verde sobre el boton «Flujo de Aprobacion» (getIcon sap-icon://activity-2, celda _cell5). Probada en portal solo lectura (cortafuegos antes de inyectar, dejando pasar solo login SAP): clip solo en filas 467+457+wf, no dispara onProdEstatus, MERGE solo con archivoMD+usuario/fecha.
- 1.209.0 (PR #197): clip SOLO si envio (Configuracion) + solicitud (Solicitud) suman 0 adjuntos (ADJ.hay, 3 lecturas a la vez, 2 min); ventana con zona propia «Elegir el PDF» sin textos en ingles.
- El auto mode bloquea fusionar (llega a todas las PCs) aun con la regla general: pedir OK a Carlos.
- Error 500 al adjuntar (2202609689): el nombre del PDF con caracteres no ASCII (Í, «(1)», ‰...) rompe la subida. Con nombre ASCII simple subio OK. 1.211.0 (PR #199): nombreSeguro = ASCII simple. Aviso 2 MB al elegir.
