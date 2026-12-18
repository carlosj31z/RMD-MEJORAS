---
name: pendiente-duplicado-codigo-repetido
description: status-rmd PR #204 (2026-12-15): pendiente duplicado en BACKLOG por codigo de RMD repetido en SAP; como probar con datos reales
---
- Caso: MUCOXIDINA 0.12% ENJ BUCAL ENVASE LIMA salia dos veces (2202507207 v3 y 2202301424 v2). SAP repite 2202301424 en otra version Cancelada de otro producto.
- Fix PR #204: codigo repetido se une al M: unico de su planta+descripcion+etapa; desde corte 15/12/2026 (DUP_SUSP_DESDE) dos Suspendidos de la misma linea cuentan uno (registro mas reciente).
- Como probar con datos reales sin tocar Supabase: desde una PC de Carlos bajar las claves val_rmd_autorizados_detalle/preciso/trazabilidad (GET anon) y correr un comparador (node + Chrome headless por CDP, bloquea supabase.co, compara index.html antes/despues bajados de raw.githubusercontent por commit). La nube no llega a Supabase.
