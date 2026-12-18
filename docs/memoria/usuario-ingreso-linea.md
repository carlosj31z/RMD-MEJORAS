---
name: usuario-ingreso-linea
description: Regla de Carlos 2026-12-04: Usuario de ingreso y Nota del backlog se mantienen en Suspendido/Solicitado/Ingresado y se borran al autorizar
---
- Causa del borrado: val_backlog_notas se guarda por clave P1|R<codigo> o P1|S<solicitud>; al pasar Suspendido -> Solicitado la clave cambia.
- Fix status-rmd PR #191: ui y t tambien por linea en notas["L|planta|D:desc|etapa"] = {ui,t,f,ver}; notaDe(it) completa con la linea; se borra con la autorizacion en SAP.
