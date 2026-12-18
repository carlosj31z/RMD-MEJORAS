---
name: espec-equipos-plantilla
description: v1.139.0 (PR #105): editar/mover especificaciones y mover equipos en la plantilla para Produccion y la Edicion rapida
---
- Pedido de Carlos 2026-11-14: en la plantilla para Produccion Y en la Edicion rapida (mismo editor) se editan las especificaciones (Descripcion = ensayoHijo, Especificaciones = especificacion) y se mueven dentro de su grupo; equipos y utensilios salen en el orden de SAP (una sola numeracion `orden`) y se mueven.
- Especificaciones que vienen de SAP (ensayoPadreSAP) se editan pero no se mueven (como la mejora 6c del portal).
- Ingreso: MERGE MD_ES_ESPECIFICACION (textos y orden con los valores de orden que ya tenia la estructura); equipos/utensilios renumerados 1..n. Prueba qa_local.py LN62. Botones nuevos solo con texto. Generador sin portal reconstruido.
