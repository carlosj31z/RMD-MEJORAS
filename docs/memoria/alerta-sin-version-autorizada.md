---
name: alerta-sin-version-autorizada
description: status-rmd PR #163 (2026-11-28): signo ! en el Programa cuando la etapa pendiente no tiene version Autorizada previa
---
Pedido de Carlos 2026-11-28: en la tabla del Programa de Produccion, signo rojo «!» junto al chip SAP de una etapa pendiente si la ultima esta SOLICITADA o INGRESADA y el codigo no tiene ninguna version AUTORIZADA en esa etapa (anterior Suspendida o no hay anterior; tambien v1 sola). Solicitudes Aprobadas/Rechazadas no cuentan. Sin signo = Produccion puede usar la anterior Autorizada. status-rmd PR #163. Codigo: estadoDeCadenaPrecisa (sinAutorizadaPrevia, anterior) + alertaSinAutorizadaHtml; solo visual, no cambia numeros/PPT/Excel.
