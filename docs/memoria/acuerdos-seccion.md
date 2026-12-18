---
name: acuerdos-seccion
description: Sección «Acuerdos» (reemplaza los Word TODAS LAS ETAPAS y CAMBIOS DE CALIDAD DE OPERACIONES): contenido y almacenamiento en Supabase de status-rmd
---
- 2026-10-28: Carlos pidió una sección «Acuerdos» que reemplace dos Word con capturas de pasos del portal. Acuerdos por Planta 1 ATE, Planta 2 LIMA o ambas; compartidos vía status-rmd (lo que uno anota lo ven todos); además exportar e importar a mano en otra PC.
- Contenido de los Word (reglas de configuración de RMD): Todas las etapas: PRECAUCIONES paso 180998; NOTAS IMPORTANTES paso 182341; despejes (desde fase 2) ya sin V°B°, se cambian por 184004 (fabricación), 184008 (envase), 184495 y 184497 (acondicionado); acondicionado cambio de paso 185192. Calidad de Operaciones: fabricación 180900/180901 (R.Por) y 180902 (V.B.); envase notas importantes 180966, envase 180942 (Estado CC + R.Por); acondicionado 180934 (Estado CC + R.Por).
- status-rmd usa Supabase (tabla clave-valor rmd_dashboard_kv con realtime); los acuerdos van ahí como una clave más (acuerdo:<id>). Ver [[status-rmd-pagina]], [[controles-de-cambios-seccion]].
- Respuestas de Carlos (2026-10-28): hay acuerdos de ambas plantas y otros de una sola. «Solo fase 2» = los pasos de despeje (cuerpo del RMD, no notas importantes) desde fase 2 en adelante, incluida 2R → campo faseDesde. El paso 180934 lleva Estado CC + R. Por, sin V°B°.
- status-rmd PR #17 (pestaña Acuerdos, key acuerdo:<id>, exportar/importar Excel hojas Acuerdos/Pasos/Historial).
- Userscript 1.101.x: aviso .rmd-acu-aviso en la ventana raíz, opción 'acuerdos', motor en bloque ==ACUERDOS==, prueba tampermonkey/pruebas/qa_acuerdos.mjs. Fase de md.observacion, etapa de md.nivelTxt, planta de md.sucursalId.contenido.
- 2026-10-28: Carlos NO quiere cargar acuerdos desde los Word: se escriben a mano (texto, códigos de paso de referencia, imágenes) en una pestaña «Acuerdos» al lado de «Controles de Cambios» (Configuración Maestra). v1.103.0 (PR #43): key UI5 'rmdAcuerdos', escribe en Supabase (upsert acuerdo:<id>, historial con usuario del launchpad), imágenes data URL ≤1600 px (campo imagenes, máx 8), Excel con hoja Imagenes en trozos de 30 000. Prueba qa_acuerdos_pestana.py.
- Selector de fase: solo «Cualquier fase», «Fase 1», «Fase 2» → faseDesde 0/1/2; 1 = SOLO fase 1, 2 = fase 2 con 2R y siguientes.
- Secciones de acuerdos = estructura del RMD: PRECAUCIONES, NOTAS IMPORTANTES, CONDICIONES AMBIENTALES, PROCEDIMIENTO, RENDIMIENTO (no CONTROL DE PROCESO ni ENTREGA).
