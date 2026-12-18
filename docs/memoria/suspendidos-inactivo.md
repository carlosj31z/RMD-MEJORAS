---
name: suspendidos-inactivo
description: Suspendidos a INACTIVO: historia de la decision del equipo y cifras; doc completo en docs/suspendidos_inactivo.md
---
- Todo esta en docs/suspendidos_inactivo.md (scripts en analisis/suspendidos_inactivo/). Al cambiar decisiones o cifras, actualizar ese doc.
- Objetivo (Carlos, 2026-11-05): pasar suspendidos que no ameritan version nueva a un status nuevo «INACTIVO» (reversible: si vuelve forecast u OP, regresa a Suspendido). Solo cuenta la ULTIMA version de cada master (Aut/Ing/Sus); Carlos lo exigio dos veces. «legado» = RMD antiguo sin receta SAP.
- Decision del equipo 07/11, luego REVISAR 6/8 (09/11): 1 336 a INACTIVO (ATE 900, LIMA 436), 470 siguen. 2026-11-27: listas ampliadas por codigo (INACTIVO_CODIGOS), fijos ATE 1 083 / LIMA 453.
- TI creo el estado 996 «Inactivo» (ticket SR-19591, ver [[ticket-sr-19591-inactivo]]); el paso al estado real se hizo el 30/11-03/12 (ver [[inactivos-996-real]]). Hoy INACTIVO = solo estado real 996 de SAP.
