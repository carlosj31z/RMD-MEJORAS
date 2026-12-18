---
name: cuadre-ultima-version-portal
description: Reglas con las que status-rmd cuadra con «RMD última versión de cada master» del portal y láminas del PPT de jefatura (PR #128-#141)
---
- PR #128: status-rmd cuadra EXACTO con «RMD última versión» del portal. Causas: (1) el master «M:» del portal cruza plantas y etapas → se une sin planta; empate de versión por fecha de registro con hora; (2) el portal quita los Suspendidos última versión «reemplazados» por otro master Aut/Ing del mismo código por defecto + etapa + planta (g.reemplazados). Al tocar datosBacklogMes no volver a agrupar por planta con linaje «M:», ni contar suspendidos reemplazados. (Ver también [[reemplazado-solo-posterior]].)
- PR #134: cierre de lámina 2 CONGELADO. Oct-2026 fijo en código (CIERRES_JEFATURA_FIJOS: pend ATE 509/LIMA 242=751, aut ATE 920/LIMA 811=1,731). Desde nov, el primer export tras el cierre se guarda en Supabase val_jefatura_cierres y no cambia; la diferencia va a «Nuevas solicitudes» y «cambiaron de status».
- PR #137: lámina 2 del PPT para jefatura = la que armó Carlos (STATUS_RMD_2026-11-24 (7).pptx; builder `--lamina2`): Pendientes cierre → «Solicitados <MES>» → Pendientes corte; Autorizados cierre + AUTORIZADOS − CAMBIO ESTADO → corte. Excel STATUS_RMD_<fecha>_sustento.xlsx.
- PR #138: lámina 5 = «Pendientes por planta vs semana anterior»; semana anterior = foto ind_fotos_flujo de hace 7 días.
- PR #139: Excel para jefatura agrupado por lámina (Índice, L2..., L3 Programa, L4 Caracterizaciones, L5 Semana anterior, Como se cuenta).
- PR #141: orden INDICADORES = Ruta 1, Ruta 2, tarjetas, «Status general», Programa. Carlos no quiere que la página diga «lo que dice el PPT».
