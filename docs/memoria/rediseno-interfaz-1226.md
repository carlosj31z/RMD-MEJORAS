---
name: rediseno-interfaz-1226
description: Rediseño sobrio de las mejoras (1.226.0) y retiro del esqueleto (1.225.0)
---
- Pedido de Carlos (21/12/2026): el esqueleto de carga hace más lenta la página y la interfaz tiene ruido y parece hecha por IA.
- 1.225.0 quita el esqueleto. 1.226.0 (mismo PR #213): una sola hoja de estilo con los valores del tema de SAP. Reglas en `docs/reglas_y_acuerdos.md` › 2.
- El portal (UI5 1.84) no expone variables `--sap*`: los valores se leen con `sap/ui/core/theming/Parameters` y viven en los tokens `--rmd-*` al inicio de `CSS`.
- `PP_EDITOR_CSS` (Edición rápida y plantilla) va siempre en claro porque imita el PDF; los encabezados del documento siguen en 700.
- Las pruebas de `qa_local.py` dependen del orden: repartirlas con `QA_SOLO` da fallas falsas; correrlas completas (~4 min) o solo las que no dependen de otra.
- En el portal, «Edición rápida» del menú de la fila se abre con `firePress` del ítem, no con `fireItemSelected`.
