# Matrícula de RMD en controles de cambio (userscript 1.255.0)

Pedido de Carlos (2026-12-31): vincular el registro oficial de CC, generar la nomenclatura, no cargar más el Excel a mano y matricular los RMD impactados por cada CC, guardado en Supabase de status-rmd y visible para todos, con estado «por aplicar» / «cumplido».

- Fuente: «REGISTRO DE CONTROLES DE CAMBIO P1-P2 (2026-08-28).xlsx», GetFileById C8CC415B-1BC6-4158-BB48-D454EC558B2B (sitio DOCUMENTACIONMEDIFARMA). Hojas REGISTRO CC (fila 4 = títulos) y ACCIONES CC (fila 3). Se lee con el cargador (GET, desde 1.6.0), cada 5 min, solo si cambió (`ccRegSincronizar`, copia en IndexedDB `ccRegistro`).
- Nomenclatura (`CcRegistro.nomenclatura`): `<CC>/<RESPONSABLE EVALUACIÓN como L.Fernandez>/<FECHA APROBACIÓN>;<descripción corta, 1.ª línea, ≤110>;<Proceso|Material|Equipo|Documental>;Moderado`. Se comparó con ~70 del listado del equipo: el nivel es casi siempre Moderado (la prioridad Mayor/Menor no se usa). Adenda: `ADENDA - …`. Editable y se guarda en la matrícula.
- Matrícula: filas `ccseguimiento:<CC>` de `rmd_dashboard_kv` (las mismas de «Seguimiento CC», `segCambiar`), con `origen: 'matricula'`. Familia `linaje|ETAPA` para no mezclar etapas de la misma cadena (las viejas sin etapa siguen valiendo).
- Estado (`CcRegistro.estadoMatricula`): Por aplicar / En proceso (Ingresada con el CC aplicado) / Cumplido (Autorizada con el CC aplicado o a mano).
- Pendiente: probar en el portal (solo lectura) e inyectar; mostrar las matrículas en la página status-rmd; marca en la lista principal.
