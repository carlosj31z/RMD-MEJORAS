---
name: controles-de-cambios-seccion
description: Pestaña «Controles de Cambios» en Configuración Maestra (v1.100.0+): fuente, filtros, vínculo CC↔RMD y carpeta de evidencias
---
- v1.100.0 agrega la pestaña «Controles de Cambios» al final de Configuración Maestra (IconTabFilter key rmdControlesCambio). Opción del panel: controlescambio.
- Fuente: Excel «REGISTRO DE CONTROLES DE CAMBIO P1-P2», hoja «ACCIONES CC», cargado a mano (IndexedDB 'accionesCC'). Criterio (1.103.3): acciones abiertas que tocan RMD de DOC sola o compartida (DOC-PRO, DOC - CPR...) Y de otras áreas cuando el CC tiene alguna acción de DOC. Columna Área con filtro. Filtro tipo Excel en cada columna (1.103.1).
- Vínculo: el analista anota el CC como pendiente en Observaciones del RMD; RMD asociados = masters de la misma planta que nombran el CC. Fechas de ingreso/autorización de los RMD asociados; Plazo = NUEVA FECHA o FECHA.
- Evidencias: solo subir a SharePoint .../04.-RMD/4.- EVIDENCIA CC Y NC MASIVOS/<CC [ADENDA]>/Acción <n>/ con nombre <RMD>-<etapa>-v<versión>-<archivo>, sin sobrescribir.
- La tabla CC va en el contenido del DynamicPage frgConfiguration--dynamicPageId, no en la cabecera.
- Pruebas: tampermonkey/pruebas/qa_controles_cambio.py sobre OpenUI5 1.120 de npm (en 1.120 el título del Dialog es h1; el portal usa h2).
