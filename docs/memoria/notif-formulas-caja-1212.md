---
name: notif-formulas-caja-1212
description: v1.212.0/1.216.0 Notificación por partes, fórmulas en Edición rápida, mayúsculas≠minúsculas, arrastre de pasos
---
Pedido de Carlos 2026-12-16 (master nuevo SOLICARE 9‰ ACO 2202609690, sin receta):
- La ventana de Pasos frenaba con «Notificación incompleta» (bloqueo de la 1.184.0): sin receta no se exige Puesto, y se deja guardar si solo se AGREGAN pasos de Notificación; el aviso queda como toast.
- Mayúsculas: un paso en minúsculas es otro paso (exactos/igualCaja/clavePaso/parchearPasoCaja).
- Fórmulas (445) en Edición rápida: dt.fx, evaluarFx, chip y ventana; el ingreso escribe como onTxFormulaPaso (create MD_ES_FORMULA_PASO, orden desde 0, flagModif del paso).
- 1.212.0 probada con ESCRITURA REAL en 2202609013 (Carlos: «haz tus pruebas en este 2202609013»), todo revertido.
- 1.216.0 (PR #202): arrastrar pasos costaba porque gestionarTipoPasos/gestionarNotifPasos recorrían la tabla en cada cambio del DOM (ahora una vez; 535→53 ms); «Deshacer ingreso» de fórmula devuelve flagModif.
