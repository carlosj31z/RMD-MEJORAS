---
name: importar-borrador-manda
description: v1.142.0: al importar el borrador de Producción el borrador manda; reglas firmes de importacion
---
Reglas firmes de Carlos (2026-11-15):
- **El borrador de Producción manda** al importar: lo importado queda como versión final aunque el Ingresado ya no se parezca a la plantilla; después se ajusta/homologa. (`PPN.imponer` reemplaza a `PPN.rebase` en `ppRehacer`.)
- Se puede importar en **cualquier RMD Ingresado, aunque sea otro producto; única condición: misma etapa** («Importar en otro RMD…»).
- **Un paso no lleva saltos de línea**, solo espacios.
- **«HAGAN» -> «REALICEN»** se corrige por defecto (31840 -> 62221 ATE / 166452 LIMA).
- **No homologar fecha y hora** (regla «fecha-hora» y filas FECHA / HORA fuera; `homologacion.es_fecha_hora`).
- Fórmulas: paso de fórmula reemplazado en el mismo lugar = se cambia la fila; citas «(4.5.2 + 4.5.3)» se renumeran o los términos siguen la cita nueva.
