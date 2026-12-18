---
name: status-rmd-carga-guardado
description: Cómo status-rmd lee de Supabase con copia local y guarda estatus fusionando; por qué se borraban estatus
---
- storeGet: lista ?select=key,updated_at y usa la copia IndexedDB si el updated_at coincide (copia válida 24 h); lecturas iguales simultáneas comparten petición; storeGetFresco para leer antes de escribir. Claves grandes en gzip ({__gz}).
- CLAVES_COMPARTIDAS (val_estatus_etapa, val_responsables_etapa, val_manual_autorizados(+_meta, _forecast, _forecast_meta), val_fecha_inicio_manual, val_backlog_notas, ...): se guardan fusionando con lo último de Supabase (base vs local) y PATCH condicional por updated_at. Antes se subía el mapa entero y el último guardado borraba lo del otro.
- Todo escritor de rmd_dashboard_kv debe poner updated_at (el portal ya lo hace).
- Tailwind compilado dentro de la página (sin cdn): al agregar clases nuevas, regenerar con herramientas/tailwind/LEEME.md.
- limpiarEstatusDeAutorizados: no borra si hay REA pendiente, pendiente posterior o un pendiente que es la versión más nueva de su línea (línea = misma descripción; sin descripción mismo código por defecto; igual que lineaBkl del BACKLOG).
- Lección: nunca borrar claves de estatus al migrar; storeSet devuelve true aunque Supabase falle (queda solo en caché local).
