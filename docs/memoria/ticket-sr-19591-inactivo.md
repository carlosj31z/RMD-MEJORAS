---
name: ticket-sr-19591-inactivo
description: Ticket SR-19591 = estado INACTIVO del RMD en SAP BTP (996 «Inactivo», IN); criterio y observaciones para TI
---
- TI implemento en QA el 18/11/2026 el estado 996 «Inactivo», abreviatura IN; luego en productivo. Formato evolutivo «DAT - Consultoria IT v3» completado.
- Criterio final de Carlos (18/11): sin motivo obligatorio, sin carga masiva, se puede inactivar cualquier version.
- Observaciones abiertas para TI: (1) la lista no muestra fecha/usuario de suspension o inactivacion; (2) Inactivo pasa directo a Autorizado y sobrescribe fecha/usuario de autorizacion (debe volver solo a Suspendido); (3) confirmar que una OP no tome un RMD Inactivo. El pedido incluye que INACTIVO sea visible en consultas y en el reporte exportado de informacion general de RMD.
