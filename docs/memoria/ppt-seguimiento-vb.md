---
name: ppt-seguimiento-vb
description: «Seguimiento de V°B° en RMD» en INDICADORES de status-rmd: V°B° del portal desde 12/10/2026, status de lote por estado 478
---
- V°B° = pasos activos de PROCEDIMIENTO con casilla «V.B.» (MD_ES_PASO.vb), NO tipo 441.
- Seguimiento DESDE 12/10/2026 («Contar desde» filtra): lámina 2 = suma antes vs después y días con avance; lámina 3 = nombre sin presentación · sede · etapa (antes → después) + status de lote; lámina 5 = por actualizar (Ingresados con menos V°B°) y actualizados (Autorizados que redujeron); lámina 6 intacta. completarOctubre fija los 11 RMD del PPT de octubre.
- Status de lote: Conforme si al menos 1 lote de la versión actualizada está cerrado; si no, En proceso.
- PORTAL: entidad RMD = registro de producción (uno por orden/etapa/fracción), ligado a UNA versión por mdId_mdId; campos lote/loteAnt/loteProv, ordenSAP, isClose, fechaCierre (casi siempre vacía, no usar). Estado lote (MAESTRA tipo 44): 474 Habilitado, 475 En Proceso, 476 Parada, 477 Reaperturado, 478 Cerrado. Al autorizar versión nueva sus lotes viejos quedan en la versión anterior.
- Excel de V°B° con «Excel desde/hasta». Botones de INDICADORES agrupados Datos / Descargar Excel / Descargar PowerPoint.
