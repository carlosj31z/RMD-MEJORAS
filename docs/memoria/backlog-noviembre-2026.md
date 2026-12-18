---
name: backlog-noviembre-2026
description: Numeros FINALES del backlog RMD noviembre 2026 y reglas de Carlos para asignar el mes de cada pendiente/autorizado
---
- Suspendidos (ultima version de cada master) 1 806: pasan a INACTIVO 1 336 (ATE 900, LIMA 436); siguen SUSPENDIDOS 470 (ATE 316, LIMA 154).
- REVISAR 8 (2026-11-09, ultima palabra): pendientes nov = 504 ATE / 263 LIMA (767) = ingresados 177/93 + solicitados (solo estado «Solicitado») 11/16 + suspendidos 316/154. Meses anteriores / mes vigente: ingresados ATE 167/10, LIMA 84/9; solicitados 9/2 y 11/5; suspendidos 315/1 y 136/18. La suspension de la version anterior solo cuenta si esa version SIGUE Suspendida. Carlos: «no trastornes el Excel, solo completa» (editar solo celdas, sin perder imagenes ni tablas dinamicas); prefiere que todo se agregue a SU Excel, no en archivos aparte.
- La tabla del portal esta dentro de un iframe ui5appruntime: al leer por CDP, buscar en frames.
- Historico status-rmd ago/set/oct: ATE backlog inicial 590/621/659, solicitados 106/130/115, autorizados del mes 56/74/63, del backlog 19/18/37; LIMA 225/272/318, 112/77/65, 50/20/29, 15/11/39.
- Prioridad = año de la ultima suspension (P1 2026, P2 2025, P3 <=2024). Orden dentro: forecast, OP asociada, suspension mas reciente.

REGLA DE CARLOS (2026-11-09) para el mes de un pendiente: si la version anterior se suspendio en un mes anterior al ingreso, el ingresado es pendiente de ESE mes anterior; si se suspendio el mismo mes, es del mes del ingreso. Solicitudes igual con la fecha de solicitud. Suspendido sin version nueva = pendiente del mes de su suspension. (Ampliada por [[backlog-por-fecha-solicitud]].)

AUTORIZADOS DEL MES / DEL BACKLOG (reglas de Carlos 2026-11-09): por mes de autorizacion M: registro en mes anterior → backlog; registro en M pero version anterior suspendida en mes anterior → backlog; registro en M y suspension anterior en M (o master nuevo) → del mes. Base = toda version con fechaAutorizacion >= 01/08/2026 aunque hoy este suspendida.
