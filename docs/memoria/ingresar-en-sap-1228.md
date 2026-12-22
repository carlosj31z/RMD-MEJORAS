---
name: ingresar-en-sap-1228
description: Ventana «Ingresar en SAP» e importación en una sola lista (1.228.0) y prueba real de la 1.227.0
---
- Pedido de Carlos (22/12/2026): la ventana tenía muchos cuadros y botones; hacerla útil, igual que las otras del flujo.
- `abrirIngreso`: muestra `an.cambios` (no las escrituras) agrupados por lugar con `ppFilasPorLugar`; el texto lleva dentro lo que sale y lo que entra (`ppDifTexto`,
  `ppCambioHtml`). Las escrituras van en «Detalle…», plegado. Filtros `data-cf` por tipo solo si hay más de uno. El número de la fila vuelve a la Edición rápida en ese paso.
- Casilla `.rmd-pp-ok` solo si hay algo que aceptar: alertas de la revisión, pasos nuevos en el catálogo o textos corregidos en el catálogo.
- `menuMas(botones)`: acciones ocasionales del pie («Probar sin escribir», «Exportar registro», «Importar en otro RMD…», «Exportar Excel»).
- Si el ingreso se detiene a medias, ahora sí aparece «Deshacer ingreso» (el mensaje lo ofrecía y el botón no estaba).
- Una fórmula que ya citaba otros pasos en SAP y que el ingreso no toca ya no sale en «para revisar».
- La importación (`pintarImportacion`) usa la misma tabla; ya no muestra filtros en cero ni líneas de «todo bien».
- Prueba `qa_local.py` LN75 (y LN49, LN59 actualizadas). Portal en solo lectura con 2202609768 v4 (33 cambios, 0 escrituras).
- Ingreso real de la 1.227.0 en 2202609013 v1: 13 avisos, 15 escrituras en 8 s, releído igual; deshecho, idéntico a la copia previa, y devuelto a Inactivo.
