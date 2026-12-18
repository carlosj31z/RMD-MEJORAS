---
name: backlog-por-fecha-solicitud
description: Regla 2026-12-03: RMD solicitado en mes anterior cuenta como backlog aunque se ingrese en el mes (status-rmd PR #187)
---
REGLA de Carlos (2026-12-03): si la fecha de solicitud es de un mes anterior, el pendiente (Ingresado) y su autorizado cuentan como BACKLOG aunque el registro sea del mes y la version anterior siga Autorizada.
- status-rmd PR #187: datosBacklogMes usa min(fSol, fReg) para Ingresados; cuentaAutorizado Regla 2 con fSol.
- Ojo: entran tambien solicitudes muy viejas (SOLUDEX 2202609583 sol 2023, GRAVAMIN 2202609587 sol 2024).
- Fecha de solicitud heredada de la version anterior no cuenta: ver [[backlog-busqueda-ingresados]].
