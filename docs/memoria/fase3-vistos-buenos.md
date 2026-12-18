---
name: fase3-vistos-buenos
description: Regla de Carlos 2026-11-25: fase 3+ solo con menos V°B° que la version anterior; v1.155.0/1.156.0; columna Fase en exportados
---
- Regla: la fase 3 es para versiones con MENOS vistos buenos que la anterior. Cuenta = casillas «V.B.» de pasos activos de PROCEDIMIENTO (vbConteos().casVb, igual que el PPT de V°B°). F3+ bloqueada si no tiene menos (o sin anterior / sin poder contar); F3 se sugiere si y solo si tiene menos. Aplica en Asociar fórmulas y Observaciones de la Edición rápida. Cambio de material sigue copiando la fase.
- Exportados: columna «Fase» al final (F1, F2R…). status-rmd: faseRmdExcel.
- 1.156.0: version anterior = mdIdVersionAnt o misma cadena+etapa+planta, estados 465/467/468 (no otro master con el mismo codigoversionprincipal). Tambien: copiar codigo con clic, «Editar para homologar» desde Comparar dos RMD (Edicion rapida con panel de diferencias), «Ocultar lista de cambios». Ojo: muchas F3 existentes tienen igual o mas V°B° que la anterior.
- Pruebas en el portal desde el navegador de la app: window.open lo bloquea el navegador; se simula sobrescribiendo window.open del marco con un iframe.
