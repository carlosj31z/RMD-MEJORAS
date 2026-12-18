---
name: retiro-vb-forecast
description: Hoja RETIRO VB de status-rmd: RMD Fase 2 cruzados con forecast, ordenados por V°B° x lotes; F3 = FASE 3; V°B° enviados por el avion
---
- Hojas RETIRO VB + RETIRO VB árbol PT; botón «Cargar forecast» (clave val_forecast_demanda). La hoja RETIRO VB la arma SOLO el boton «Backlog del mes» de INDICADORES.
- F3 al final de la 1.a linea de Observaciones = FASE 3 (ya tuvo retiro de V°B°). RETIRO VB solo FASE 2 Autorizado/Ingresado/Suspendido. Orden por V°B° al año = casillas V.B. de PROCEDIMIENTO × lotes; prioritarios = 80 % de esos V°B°.
- Supuestos: horizonte 12 meses desde el mes siguiente; árbol = motor Listas de materiales; lotes = demanda ÷ cantidad base de cada etapa; ZTER+ZTMM+FAB MIF-HERSIL, sin ZMER; varias rutas vigentes -> la primera.
- V°B°: clave val_vb_fase2. Desde userscript 1.196.0 el avion «Enviar a Status RMD» manda vbFase2 (+ RMD_VB_SEGUIMIENTO) y status-rmd PR #202 lo guarda.
