---
name: inactivos-996-real
description: Paso de la lista de INACTIVOS al estado real Inactivo 996 en SAP (2026-11-30 a 12-03): metodo y resultado
---
- Carlos autorizo por escrito: el estado INACTIVO 996 ya esta en productivo; pasar al estado real el listado considerado INACTIVO.
- Portal: MAESTRA 996 «Inactivo» (codigo IN, tipo 49) en aEstadoRmdConfiguracion; combo Estado de «Asociar formulas» solo editable para Jefe DT. Para estados distintos de Autorizado/Suspendido el Guardar solo hace MERGE MD {estadoIdRmd_iMaestraId, fechaActualiza, usuarioActualiza, ...} + crea MD_TRAZABILIDAD {estadoTrazab_iMaestraId: 996}; sin DMS.
- Se hizo con esas dos escrituras por OData desde el navegador (w.__inactivarUno, idempotente), releyendo cada uno; ~1 s por RMD. Linea «20261130CJ Se pasa a INACTIVO» en Observaciones.
- CERRADO 2026-12-03: 1 530 de 1 532 en 996 (ATE 1 078 / LIMA 452), 0 errores. 2202301015 PALDOLOR y 18529 PILOCARP SOF quedan Suspendidos (Carlos: «no los consideres como inactivos»): NO reinactivar. 18943 sin linea (Observaciones al tope de 1 000 caracteres). Los 4 con version Autorizada posterior salieron de la lista.
- Carlos: «los que pasemos a inactivos quedan asi». REGLA: INACTIVO = solo estado real 996 de SAP (status-rmd PR #189; userscript 1.178.0: no indica inactivo si no esta realmente inactivo); la lista del equipo ya no decide; fuera de pendientes/backlog. Tras cambios de datos en status-rmd hace falta «Enviar a Status RMD».
