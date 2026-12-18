---
name: bandeja-solicitudes
description: v1.138.0+ campanita con bandeja de Solicitudes de Manufactura Digital + icono aparte de busqueda por lote (registro-display)
---
- Pedido de Carlos (2026-11-14): campanita que abre una bandeja de las solicitudes (app solicitud-display, saas_approuter_mif.rmd.solicitud), cargada progresivamente; ver nombre RMD, seccion, estado, planta, motivo, adjuntos y detalle; aprobar/rechazar como la original.
- En la app original hay que elegir Aplicacion = SOLICITUD y pulsar Ir (~5 098 filas, lenta).
- OTRO icono aparte para registro-display (saas_approuter_mif.rmd.registro): se ingresa un LOTE y se ven los RMD asociados.
- No aprobar/rechazar solicitudes reales sin OK escrito de Carlos. Solo los Solicitado (464) se aprueban/rechazan; sin «te toca»; nada generico; destinatarios minimizados.
- 1.138.1: estilo lista Fiori (sin tarjetas/pildoras/animaciones = "no parecer IA"); lote con documentos OPP (Z_PP_IMPRESIONORD_SRV Pdf64) y RMO/Descargar RMO (table.onGeneratePdf de Registro, /mif-apps-rmd-bs.mifrmdregistro-1.0.0).
- 1.147.0: «Aprobada» ordenada por fecha de aprobación = fila tipo 'SOLICITUD' de MD_ESTATUSPROCESO (usuarioRegistro = quien aprobó); busqueda tolower(descripcion) Contains con el valor ENTRE COMILLAS (sin ellas, 400). App Solicitud: SOLICITUD + Ir automaticos (esperar mainModelv2 y /MAESTRA).
