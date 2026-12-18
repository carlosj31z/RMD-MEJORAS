---
name: fecha-ingreso-nomenclatura
description: status-rmd PR #205/#207: Fecha de ingreso del BACKLOG desde la nomenclatura de Observaciones (solo Ingresados)
---
- Regla de Carlos 2026-12-15: la «Fecha de ingreso» del BACKLOG se toma de la nomenclatura de la 1.ª linea de Observaciones (20261214YH-3-C1.0-FI1.0-FA1.0-F1 -> 14/12/2026) solo si esta completa y bien escrita y la fecha esta vacia. Si ya estaba puesta no se toca; si el usuario la cambia, queda la del usuario.
- PR #205: fechaNomenclatura (misma regla que analizarNomenclatura del userscript, sin fechas futuras); guarda fi + fiS (= version de la que se tomo) en val_backlog_notas; fiS evita volver a llenar si el usuario la borra; se borra con la autorizacion.
- 2026-12-17 REGLA DE CARLOS: solo para INGRESADOS (no Suspendidos ni Solicitados). PR #207 fusionado.
