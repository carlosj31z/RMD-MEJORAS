---
name: habilitar-notificacion
description: Error «pasos de Notificación incorrectos» al habilitar un lote en Registro: causa y cómo liberar la orden (1.184.0)
---
- 2026-12-05 orden 2700039626 (SOLUDEX ACO 6000006165 v3202). La app Registro valida al habilitar que cada puesto de PROCEDIMIENTO tenga notificación INICIO y FIN en SETPRE, PROCESO y SETPOST (sin pasos Notificacion pasa; con alguno, cada puesto necesita INICIO y FIN por clave). La orden tenía un RMD sin habilitar atado al máster 2202609292 v4 (sin el FIN del SETPRE). La app reutiliza el RMD existente de la orden: si cambian la versión de la orden, no vuelve a elegir máster.
- «Ver OP» del portal solo lista RMD con estado (estadoIdRmd no nulo): un RMD sin habilitar no se puede desasociar con el botón. Con OK escrito de Carlos se hizo MERGE en el RMD con ordenSAP=null, activo=false, fechaActualiza, usuarioActualiza (lo mismo que «Desasociar OP»).
- Userscript 1.184.0 «Notificacion completa» (PR #171): Guardar/Eliminar en PROCEDIMIENTO bloquean si la notificacion queda incompleta y sugieren que paso pasar a Notificacion.
