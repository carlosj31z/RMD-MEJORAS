---
name: homologacion-autorizados-2026-12
description: 2026-12-11 analisis de ultimos autorizados (ATE/LIMA/KMORENOM) y userscript 1.189.0 con predecesores automaticos
---
- Pedido de Carlos 2026-12-11 «segun los ultimos autorizados sigue sugiriendo cosas para homologar» + «hazlos reglas automaticas de cumplimiento»; aceptó todos los criterios.
- Hallazgos (77 autorizados desde 28/11): regla de NOTAS (1.187.0) se cumple en LIMA y KMORENOM, poco en ATE (se quedo en las dos plantas). Despeje ACO LIMA -> paso 3 de NOTAS «REVISAR TODOS LOS MATERIALES A…» (133111, 98667, 185751, 70133). Fórmula rendimiento ATE sin Edit / LIMA con Edit (sigue por planta). ATE sigue con POE/182341 (homologacion de terminos en ATE sigue informativa).
- 1.189.0 (PR #177): PPN.predAutorizados (titulo, trastitulo, medio, notas->precauciones, despeje LIMA ACO), automatico en Ingresados dentro de notasDependerPrep (opcion predauto); tabla homologacion LIMA 180934->186340, 180942->186339, 180900->182861, 147180/112834->184495. Prueba qa_pred_autorizados.mjs.
- Regla de Carlos 2026-12-11: siempre inyectar el userscript en el Chrome de pruebas cuando se use. Carlos: «fusiona todo al terminar».
