---
name: caracterizacion-motivo
description: Motivo CARACTERIZACION en el portal y pestaña CARACTERIZACIÓN de status-rmd (decisiones de Carlos 2026-11-02)
---
- Carlos NO quiere cargar ningún Excel en la pestaña CARACTERIZACIÓN de status-rmd. Se identifican los productos del listado (CARACTERIZACIÓN LISTADO.xlsx: PLA1 = ATE, PLA2 = LIMA; sin códigos) en el portal y se les pone Motivo CARACTERIZACION en SAP.
- El Motivo va SOLO a la versión caracterizada: la en curso (Solicitada/Ingresada) o la Autorizada desde el 18/05/2026. Los que aún no tienen versión nueva quedan identificados y su versión nueva sale con el Motivo (userscript v1.110.0 lo pone al pulsar «Nueva Versión», solo CARACT_MOTIVO_PLANTAS = ['P2']).
- Motivo CARACTERIZACION: código 24, motivoId 6c7e87b8-b17f-493e-969b-7e09b574abce. «Editar RM» → Confirmar = MERGE /MD('<mdId>') con usuarioActualiza (USUARIO.usuario por correo), fechaActualiza, codigo, descripcion, nivelTxt, sucursalId_iMaestraId, motivoId_motivoId, areaRmdTxt.
- 2026-11-02: GRABADAS 78 versiones de LIMA con Motivo CARACTERIZACION (OK de Carlos). P1 (ATE, 31 versiones) PENDIENTE: no ponerle el Motivo hasta que Carlos lo diga. Excluir MENTHOLATUM NF 2202609332/2202609341.
- Regla de Carlos 2026-11-02: sin versión nueva, los usuarios escriben en Observaciones de la versión vigente «PENDIENTE BORRADOR CARACTERIZACION» (status-rmd la cuenta como caracterización pendiente en CARACTERIZACIÓN y Ruta 2) o «PENDIENTE MASIVO» (cuenta en el Backlog de INDICADORES desde nov-2026). status-rmd PR #33/#36, userscript v1.111.0.
