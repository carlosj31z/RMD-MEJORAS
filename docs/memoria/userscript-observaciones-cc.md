---
name: userscript-observaciones-cc
description: «Asociar fórmulas»/Observaciones: formato de CC, pendientes y decisiones de Carlos sobre el listado de CC
---
- Formato de CC aplicado en Observaciones: `26-379-CC/L.Fernandez/2026-10-22;Descripción;proceso;moderado` (a veces `//`, espacios o `proceso,moderado`).
- Pendientes reales: «PENDIENTE CC», «SE SUSPENDE POR <n>-CC», «CC LOTIZADO PEND». «SE SUSPENDE POR NUEVA VERSION / MIGRACION / AUDITORIA / NC» son motivos, no pendientes. Se heredan solo de la versión inmediatamente anterior y se avisan hasta que se registre el CC.
- Asociar fórmulas: SimpleForm frgAsocArtRM--idForm, ResponsiveGridLayout 3 columnas; Observaciones TextArea.
- Excel «1.-CC-NC-DES Para actualizar RMD.xlsx» (hoja PLANTA 1 = Ate, PLANTA 2 = Lima) en Reglas de revisión › Controles de cambio (desde 1.188.0 se lee solo de SharePoint).
- Carlos NO quiere que el script sugiera CC para agregar (ni por producto ni por área, sin botones «Agregar»). El listado sirve solo como base para validar/explicar lo anotado. «+ CC» ofrece elegir del listado de la planta o «Escribir otro», del más nuevo al más antiguo; APLICA=NO se muestra igual (Carlos: «no significa que no se deba considerar»).
- Avisos: suspender sin motivo, autorizar con pendientes/baja, fechas, CC repetido, CC fuera del listado u otra planta.
- El combo Estado y Observaciones cambian el modelo sin mutar el DOM: escuchar selectionChange/change/liveChange (no basta el observador).
