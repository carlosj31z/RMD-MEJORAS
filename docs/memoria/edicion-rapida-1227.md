---
name: edicion-rapida-1227
description: Edición rápida 1.227.0, avisos en una línea, panel Revisión, buscar y reemplazar
---
- Pedido de Carlos (21/12/2026): los avisos y reglas de homologación eran muy voluminosos en la Edición rápida; quiere herramientas prácticas e inteligentes. La plantilla de Producción conserva sus avisos.
- `PPN.avisos` entrega datos para corregir (`sugerido`, `pon`, `pred`); `arreglo(id, a)` en `ppEditorApp` decide el botón. Un aviso nuevo debe traer esos datos y, si su texto es largo, su versión corta en `cortoAv`.
- `aplicarVarios` nunca incluye los `deUno` (repetidos, notificación): se deciden uno por uno.
- `ponerQuitadoYEnlace`: al quitar desde un aviso, los dependientes pasan al predecesor del paso quitado.
- `pasoFinal` (LIMA): si el paso de la tabla de homologación aún trae términos viejos y existe el definitivo en la etapa, se usa ese.
- Un código que ya se repetía en SAP no se marca como repetido al homologarlo en todas sus filas.
- Avisos omitidos: localStorage `rmdAvisosOmitidos:<código>:<versión>`; los errores no se omiten.
- Prueba: `qa_local.py` LN74. Portal en solo lectura: 2202609768 v4 (32 avisos, 33 cambios, revisión de «Ingresar en SAP» sin escribir).
