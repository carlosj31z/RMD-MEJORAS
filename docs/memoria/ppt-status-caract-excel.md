---
name: ppt-status-caract-excel
description: PPT de status-rmd (formato STATUS_RMD_2026-11-13_final), Excel CARACTERIZACIÓN LISTADO traído por el portal, reglas de Autorizados/Ruta 1
---
- PPT exportado = plantilla del pptx de Carlos (herramientas/plantilla-ppt/construir_plantilla.py). Ruta 2 (caracterizaciones) sale del Excel «CARACTERIZACIÓN LISTADO.xlsx» (SharePoint 04.-RMD/10.- RMD DE CARACTERIZACION), clave `val_caract_listado_excel`.
- Carlos NO quiere que el PPT pida el Excel: lo trae el portal. «Enviar a Status RMD» manda `caracterizacionExcel`; boton «Traer Excel de caracterización» en status-rmd pide al portal (STATUS_RMD_PEDIR_CARACT / RMD_CARACT_EXCEL).
- Autorizados = solo ultima version de cada master (sin INACTIVO). Pendientes Ingresados solo ultima version.
- AUTORIZADO de Ruta 1 = etapas programadas autorizadas en el mes como los grupos por dia de Produccion. «del mes» de lamina 2 >= suma «del mes» laminas 3+4. Ruta 1 toma backlog/mes de datosBacklogMes; sin RMD en esa lista (a mano) = backlog.
- Jefatura: Programa / No programa, SIN caracterizaciones mezcladas (Carlos: no mezclar). Programa = etapas Ruta 1 pendientes sin BORRADOR, una vez por etapa.
- Explicacion para el equipo: total autorizados no es backlog; las rutas no se suman; solo cuenta en backlog lo pendiente EN SAP de meses anteriores; baja el backlog solo lo autorizado que venia del backlog.
