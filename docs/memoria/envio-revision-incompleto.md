---
name: envio-revision-incompleto
description: RMD enviado a revision que queda a medias (proc 456 con jefe asignado): causa en onConfirmEnviarRMD del portal, deteccion y reparacion (1.202.0/1.203.0)
---
- Portal onConfirmEnviarRMD: 1) graba MD_ESTATUSPROCESO 457, 2) POST bpmworkflowruntime workflow-instances (mif.rmd.AprobacionMd), 3) en el callback desactiva destinatarios y graba DJEFPROD, 4) MERGE /MD con estadoIdProceso 457 + wfInstanceId (+ archivoMD = JSON del adjunto con fileData base64). Sin try/catch: si falla el paso 4 queda proc 456, wf null, jefe activo, workflow RUNNING con tarea READY; cada reintento crea otro workflow.
- Ventana de envio (handleUploadComplete) NO limita tamaño; Reenvio si (MAXCANTARCHIVOS=2, en MB). Sospecha: adjunto grande.
- Deteccion: MD estadoIdRmd 467 + proc 456 + destinatario DJEFPROD activo (los sin tipo son de la solicitud, normales).
- Casos 2026-12 (DVALDERRAMAM): 2202609679 v5, 2202609673 v4, 2202609638 v3. REPARADOS 2026-12-15 con OK de Carlos (boton «Completar envio»: MERGE MD 457 + wfInstanceId ultimo; workflows repetidos CANCELED). Verificado releyendo.
- Userscript 1.202.0 (PR #189): limite 2 MB en fuEnvioRMD + «Completar envio» en Produccion Estatus (opcion enviocompleto).
- 1.203.0 + cargador 1.10.0 (PR #190): REGLA DE CARLOS: el cargador toma el script de la RAMA PRINCIPAL (fusionar = llega a todos, sin publicar). SharePoint recibio la 1.203.0 y el cargador 1.10.0 «por ultima vez» (2026-12-15): desde ahi NO subir a SharePoint, solo fusionar.
