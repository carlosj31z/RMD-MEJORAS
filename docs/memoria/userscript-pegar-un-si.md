---
name: userscript-pegar-un-si
description: Pegar configuración con un solo «Sí» (v1.89.0-1.91.0) y sus límites
---
- Pegar configuración: casilla «Con este Sí se aceptan solos los mensajes de Éxito y Confirmación» (por defecto marcada), botón «Sí, aplicar»; advertencias/errores/mensajes de eliminar detienen. PM faltantes en una sola pasada por «Adicionar Pasos RMD» (aSeleccionadoPaso en orden, armadas desde el PASO del clipboard; PM creados con tipo/rango del origen).
- Lo que queda lento es del portal: abrir selector, asignar y Guardar (~6 s) porque onAsignPasoToPaso no manda edit/tab/genpp/estadoCC.
- Probado en 2202609013 (Fabricación, RMD de pruebas).
