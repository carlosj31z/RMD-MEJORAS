---
name: flujo-jefe-backlog
description: Rechazados, jefe y fecha de envío al jefe en el export del backlog de Status RMD (userscript 1.183.0 + status-rmd PR #190)
---
- Pedido 2026-12-04: «mostrar los que son rechazados cuando así aparezca en flujo y la fecha de envío al jefe así como el nombre del jefe».
- Userscript 1.183.0: «Enviar a Status RMD» manda `flujoProd` (Ingresados con proceso ≠ 456: jefe/gerente, envío al jefe = fechaRegistro del destinatario DJEFPROD, rechazo = última aStatusProceso del estado devuelto o motivoRechazo). Rechazado = texto RECHAZ/DEVUEL o id 459.
- status-rmd PR #190: guarda `val_flujo_produccion`; Excel BACKLOG y hoja Pendientes de «Exportar seguimiento» con 6 columnas tras «Producción Estado» (Jefe, Fecha de envío al jefe, Gerente, Rechazado el/por, Motivo). Hace falta «Enviar a Status RMD» para llenar las columnas.
