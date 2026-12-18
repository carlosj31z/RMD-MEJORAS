---
name: backlog-busqueda-ingresados
description: status-rmd PR #193-#195 (2026-12-11): BACKLOG limpio, búsqueda, palabras clave Observación, Ingresados que se perdían (2202609647), fecha de solicitud heredada
---
- Pedido de Carlos 2026-12-11: quitar del BACKLOG Recalcular, Cargar forecast, toggles Backlog/Solicitud del mes/Programa/Sin estatus, selector de orden y línea de orden; búsqueda ancha; filtro por palabras clave en Observación; Estado: INGRESADO/SOLICITADO/SUSPENDIDO antes de Cambio de estado. Quita Recalcular de INDICADORES (se recalcula solo) y la dona «Comparativa de Carga entre Secciones (%)».
- CAUSA REAL 2202609647: SAP repite el codigo 2202609647 en MUCOVIT v2 Ingresado (ACONDICIONADO) y BUCOXIDINA v4 Cancelado (ENVASE); el linaje por codigo lo mezclaba. Fix: codigos repetidos = nodo codigo+version+desc y sin linaje del script; Ingresado solo sale si la que gana es del mismo producto. En el userscript 1.190.0 (PR #176): codigosRmdRepetidos en ultimasVersiones.
- Buscar un código que no está en la lista muestra «Por qué no está» (bk.porQueNo).
- SAP copia a versiones nuevas SIN solicitud propia la Fecha Solicitud de la v1; status-rmd PR #194: fechaSolicitudPropia(v, ant) descarta fSol <= fReg de la version anterior o igual a la de la anterior sin n.o de solicitud.
- REGLA DE CARLOS 2026-12-11: lo reportado a gerencia hasta el 10/12 NO cambia; la regla de fecha heredada rige solo para autorizados desde el 11/12 (SOL_PROPIA_DESDE en cuentaAutorizado, PR #195). Principio general: al cambiar reglas de clasificacion, no reclasificar dias ya reportados.
- La nube no llega a Supabase/status-rmd (proxy): para datos reales, leer desde una PC de Carlos.
