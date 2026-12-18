---
name: ppt-jefatura-aprobado
description: PPT para jefatura de status-rmd (plantilla del PPT aprobado STATUS_RMD_2026-11-17_FINAL) y la logica de la lamina 2
---
- Boton «PPT para jefatura» usa STATUS_RMD_JEFATURA_B64 = el PPT que jefatura aprobo (6 laminas: portada, status general, Ruta 1 P1+P2, Ruta 2 P1+P2, pendientes por planta, cierre). Regenerar con herramientas/plantilla-ppt/construir_plantilla_jefatura.py REF.pptx SALIDA.pptx index.html. Descarga: STATUS_RMD_<fecha>.pptx.
- Logica lamina 2 (Carlos): todo a la fecha de corte; pendientes = backlog + solicitudes del mes; Programa = programados Ruta 1 P1+P2 (aut. del mes entre parentesis); Otros = autorizados fuera del programa proyectados a fin de mes por dias habiles lun-vie; Proyeccion = Programa + Otros; Caracterizaciones = total Ruta 2 P1+P2.
- Linea de autorizados (final, PR #122): cierre + aut. del mes − N reautorizados − N suspendidos = corte. Para Carlos los suspendidos del mes son nuevas solicitudes. Forma definitiva de la lamina 2: ver [[cuadre-ultima-version-portal]] (PR #133-#137, cierre congelado).
- El mismo boton baja PENDIENTES_RUTA_1_Y_2_<fecha>.xlsx / luego STATUS_RMD_<fecha>_sustento.xlsx.
- Excel CARACTERIZACION LISTADO estructura nueva (PLA1/PLA2 con RESP DOC TEC; AREA RESPONSABLE PRO/QA/POR DEFINIR). PEND CC: QA/ASC=ASC, PRO=PRO, vacio/POR DEFINIR = «Por definir».
- PPT jefatura quita etapas del programa autorizadas a mano (sinManualesR1).
- PR #181: Ruta 1 usa el mes de «Hasta»; con «Ver el flujo del … al …» el PPT toma la foto de ese dia (conFotoEnVista).
- Animaciones de la lamina 2 no verificadas en PowerPoint real (sandbox solo LibreOffice).
