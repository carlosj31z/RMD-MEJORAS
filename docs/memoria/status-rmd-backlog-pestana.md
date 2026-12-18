---
name: status-rmd-backlog-pestana
description: Pestaña BACKLOG de status-rmd: lista, columnas, notas, estatus, alertas de cambio de estado, Ruta 1 acumulada, incidente de datos viejos
---
- Lista = StatusRmd._datosBacklogMes con corte hoy (Ingresados, Solicitados, Suspendidos última versión sin versión nueva y sin INACTIVO). Ecuación por planta: Backlog al 1 del mes + Nuevos − Autorizados = Pendientes hoy. Lector objetivo: David (jefe).
- Notas: clave compartida val_backlog_notas por «P1|R<código>»/«P1|S<solicitud>» (motivo, responsable, nota t, compromiso c, usuario de ingreso ui, fecha de ingreso fi, historial h). Usuario/compromiso/fecha de ingreso son MANUALES (no de SAP). Autorizado en SAP vacía nota/compromiso.
- Tabla (PR #146-#151): PLANTA/AREA/DESCRIPCION/ETAPA/ESTADO/USUARIO INGRESO/FECHA COMPROMISO/FECHA INGRESO/ESTATUS/RESP/OBS/NOTA; filtros de embudo con selección múltiple; Observación de SAP completa; Excel de la pestaña = 1 hoja simple con Clave + Importar Excel. Estatus = los 5 de Producción con clave material::ETAPA en val_estatus_etapa. Autorizados del backlog acumulados en verde (val_backlog_autorizados).
- Alerta roja «Antes X» encima del estado (val_backlog_estado_visto; clic = visto). CANCELADO, SOLICITUD APROBADA y SOLICITUD RECHAZADA no cuentan. Filtro «Cambio de estado».
- Sin duplicados: Suspendido con versión más nueva Solicitada/Ingresada en la misma línea no sale.
- Columna «Producción Estado» (PENDIENTE/ENVIADO/APROBADO/RECHAZADO) desde v.prodEstado del userscript.
- Fase: FASE 2 si la 1.a linea de Observaciones tiene F2/F2R; si no FASE 1.
- Ruta 1 autorizados acumulados (PR #130/#131): un autorizado del mes de un producto que estuvo en cualquier programa del mes (prod_acumulado_<planta>) sigue contando. El programa de semanas pasadas esta en prod_acumulado/prod_historial.
- INCIDENTE 2026-11-29: val_rmd_autorizados_detalle fue sobrescrito con un listado VIEJO (de otra pestaña/PC con datos guardados localmente). PR #167: pendienteSuperado() descarta guardados locales si Supabase tiene uno mas nuevo; limpiarEstatusDeAutorizados no borra si algun RMD de la clave sigue INGRESADO/SOLICITADO. Arreglo inmediato: Carlos vuelve a «Enviar a Status RMD» desde el portal.
- Autorizados «Backlog»/«Solicitud nueva» con UNA regla (cuentaRmd en datosBacklogMes) en Produccion/Forecast/Ruta 1.
