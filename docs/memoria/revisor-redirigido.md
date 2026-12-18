---
name: revisor-redirigido
description: Producción Estatus nunca vacío: destinatarios redirigidos sin tipo, usuarios inactivos, fallback (1.179.0-1.181.0)
---
- `onChangeDest` («Cambiar destinatario») crea MD_DESTINATARIOS SIN `tipo`; `onConfirmEnviarRMD` sí pone DJEFPROD/DGERPROD. Los de la solicitud tampoco llevan tipo. El userscript no escribe destinatarios.
- 1.179.0: activo sin tipo en etapas 457/458/461 = «Jefe/Gerente/Jefatura DT: X (redirigido)».
- 1.180.0: la entidad USUARIO no devuelve usuarios desactivados: nombre expandido + «(inactivo)» en ambar.
- 1.181.0: Carlos «que no haya mas casos donde este vacio» -> fallback con cualquier destinatario activo (Jefatura DT / Adicional / Destinatario) o «Aprobado por Jefatura DT» (462) / «Sin destinatario activo».
