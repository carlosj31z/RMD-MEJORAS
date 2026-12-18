---
name: formulas-ingreso
description: v1.137.0 el ingreso del borrador no rompe las formulas de RENDIMIENTO (4.5.x): terminos MD_ES_FORMULA_PASO y tipo numerico
---
- Pedido de Carlos 2026-11-13: «no permitas error en los pasos 4.5.1 en adelante; al importar una plantilla no jala la formula; estandariza el tipo de dato (con texto la formula no puede usarlo)».
- Causa: el ingreso (ppPlanEscritura, op «Cambiar») cambiaba pasoId de la fila sin actualizar MD_ES_FORMULA_PASO.valor (el portal empareja termino por fila + codigo) y no controlaba el tipo de dato. El paquete de la plantilla NO trae formulas: se leen de SAP al ingresar.
- v1.137.0: op «Formula» que actualiza valor (valorItem si el paso se crea en el mismo ingreso), corrige terminos con codigo viejo, terminos no numericos -> 438 con 3 decimales, la formula se queda 445, quitar un termino bloquea, insumo agregado del mismo material que suma una formula -> tarea manual. Prueba tampermonkey/pruebas/qa_formulas_ingreso.mjs.
