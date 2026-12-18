---
name: backlog-complejidad
description: Complejidad COMPLEJO / NO COMPLEJO de autorizados del backlog en status-rmd (PR #170-#172)
---
- Regla de Carlos (2026-11-30, firme): la complejidad va SOLO en lo AUTORIZADO del backlog, NUNCA en pendientes (ni pantalla ni exportes). C0.5 y C1.0 = NO COMPLEJO; > C1.0 = COMPLEJO; cambiable a mano.
- Dato: segmento «C…» de la 1.a línea de Observaciones SAP (AAAAMMDD+iniciales-prioridad-C<x>-FI1.0-FA1.0-F<fase>). Sin dato propio: versión más reciente de la misma línea (planta+codDef+etapa); si no, SIN COMPLEJIDAD.
- Override: clave compartida val_backlog_complejidad {«P1|R<cod>»|«P1|S<sol>»: {x:'C'|'N', u, f}} (en CLAVES_COMPARTIDAS).
- El Excel «Exportar seguimiento» está en [[seguimiento-backlog-excel]].
