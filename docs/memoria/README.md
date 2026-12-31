# Memoria del proyecto RMD (traspaso desde la cuenta de Claude de Carlos)

Copia de lo que Claude tenía guardado en la memoria del proyecto «Mejoras RMD» al **2026-12-18**,
para seguir el trabajo desde otra cuenta. Escribir y responder siempre en **español**.
Son notas de trabajo: útiles, pero verificar lo que pueda haber cambiado (código, SAP, status-rmd).
Reglas formales: `docs/reglas_y_acuerdos.md`. Historial por versión: `CLAUDE.md` y `tampermonkey/README.md`.

## 1. Qué es

- Carlos (Documentación Técnica; Planta 1 = ATE, Planta 2 = LIMA) automatiza el ingreso, la revisión y
  la autorización de RMD en el portal SAP Fiori «Configuración RMD» de Medifarma.
- Piezas: (1) userscript `tampermonkey/rmd-ui-mejoras.user.js` + cargador `rmd-ui-mejoras-cargador.user.js`
  (Tampermonkey); (2) CLI Python `rmd_automation`; (3) página **status-rmd.vercel.app** = repo
  `carlosj31z/REGISTRO-DE-MANUFACTURA-DIGITAL` (un `index.html`, Supabase `govkmqahpvnlmllboqsh`, tabla clave-valor
  `rmd_dashboard_kv`). Repo de evidencias: `carlosj31z/EVIDENCIA`.
- Este repo se llamaba `carlosj31z/AUTOMATIZACION-DE-RMD`; ahora es **`carlosj31z/RMD-MEJORAS`** (con el nombre viejo
  `gh api` da 403 «Numeric-ID»). Rama principal: `claude/rmd-automation-ingreso-vh53j1`.
- App del portal: `https://medifarma-portal-prd-twuxor0u.cpp.cfapps.us10.hana.ondemand.com/site/portalprd#configuracion-display`.

## 2. Estado al 2026-12-18

- Userscript **1.221.0 + cargador 1.14.0** fusionados (PR #209, 19/12/2026): incluye la 1.219.0 ([configurar-rmd-ordenado-1219](configurar-rmd-ordenado-1219.md)), la 1.220.0 (borrar adjuntos de SoftExpert) y la 1.221.0 (buscador, filtros, RMD sugeridos y vista previa en «Evidencias SoftExpert»). Encima: **1.222.0 fusionada** (PR #210): filtro «Fase» ↔ búsqueda en Observaciones. Encima: **1.223.0 fusionada** (PR #212): ícono Fase ↔ Observaciones y pantalla de carga con esqueleto. **La siguiente versión debe ser > 1.223.0.**
- Últimos: 1.217.0 editar/agregar pasos en RMD Autorizado sin OP cerrada y llevarlos a las OP
  ([editar-autorizado-op](editar-autorizado-op.md)); 1.218.0 no deja el usuario de quien actualiza en las filas de la OP.
- 1.215.0 + cargador 1.13.0: ayudante de PDF retirado (era un ejecutable). 1.216.0: arrastre de pasos más rápido.
- status-rmd: PR #206 (reemplazado solo por master posterior), #207 (fecha de ingreso desde nomenclatura solo en Ingresados).
- Pendientes abiertos:
  - Revisar en ULCERAN 2202609730 (Ingresado): el arreglo automático de predecesores intentó 2 MERGE seguidos al paso
    109010 de NOTAS (depende 180998 y luego vacío); el cortafuegos los frenó ([editar-autorizado-op](editar-autorizado-op.md)).
  - SoftExpert: falta la 1.ª escritura real (Guardar/Subir/Enviar evidencia) con OK de Carlos ([softexpert-integracion](softexpert-integracion.md)).
  - Adjunto del envío: falta 1.ª escritura real con el clip ([adjunto-envio](adjunto-envio.md)).
  - Preguntas de predecesores (KMORENOM) sin respuesta ([notas-predecesor](notas-predecesor.md)).
  - Caracterización ATE (P1): no poner Motivo hasta que Carlos lo diga ([caracterizacion-motivo](caracterizacion-motivo.md)).
  - Linaje por código repetido: el userscript ya lo trata (1.190.0) pero vigilar casos nuevos.
  - Decisiones de Carlos pendientes de la revisión del 18/12: avisar o no la homologación que solo cambia puntuación (coma antes de «VIGENTES»); bloquear o no la edición de RMD Inactivos (996) y Suspendidos; cerrar los PR antiguos #22, #70 y #132 y qué hacer con el #93 ([configurar-rmd-ordenado-1219](configurar-rmd-ordenado-1219.md)).

## 3. Reglas de Carlos para trabajar (las vigentes)

1. **Publicar = fusionar.** Desde el cargador 1.10.0 (14-15/12) el script se toma de la rama principal en GitHub:
   fusionar ahí **llega a todas las PCs del equipo**. **Después de cada fusión se sube SIEMPRE también a SharePoint «MEJORAS
   DE INTERFAZ»** (regla de Carlos del 19/12/2026: script `<versión>.js` y, si cambió, el cargador; ver `docs/reglas_y_acuerdos.md` 1.3).
   La rama `publicado` es solo para cargadores viejos.
2. **OK escrito de Carlos por cada PR antes de fusionar** y antes de cualquier escritura en SAP, SharePoint o SoftExpert.
   Un supuesto nunca se escribe en SAP. Lo que no esté claro = CONSULTA, y se sigue con lo demás.
3. **Pruebas del script: sin depender de una PC, desde la nube** (SAP abre sin VPN) con
   `tampermonkey/pruebas/portal_nube.py` (ver `docs/pruebas_portal_nube.md`); si no se puede, en el Chrome de pruebas
   (puerto 9222) o en el navegador interno de la app de Claude, en la PC de Carlos que esté encendida. Siempre **inyectar la última versión** del userscript, poner antes el **cortafuegos**
   y probar **primero en solo lectura**. RMD de pruebas: **2202609013** (Fabricación; Carlos permite probar escritura
   ahí revirtiendo). Si no se pudo probar en el portal, decirlo en el PR.
4. **Todo con scripts de Tampermonkey; nada de ejecutables `.cmd`/`.ps1`** (el cortafuegos de la empresa los detecta).
5. **Sin comentarios narrativos de cambios en los scripts** (nada de «vX (fecha, pedido de Carlos: …)»): como mucho una
   línea técnica breve. Los textos visibles del userscript **no dicen** «regla de Carlos», «reglas del equipo» ni similares
   («Comentario para el equipo RMD» sí se queda).
6. **Interfaz**: botones solo con texto, sin íconos genéricos ni estilo «hecho por IA» (tarjetas, píldoras, animaciones);
   estilo lista Fiori. No cambiar dimensiones de ventanas del portal (excepción: Contingencia).
7. **Cada versión incluye las menores pendientes** y es mayor que la más alta fusionada o en curso; si dos trabajos
   chocan en número, unificar en una mayor. Ver [versiones-no-pisar](versiones-no-pisar.md).
8. **No sabotaje**: nunca construir ni publicar nada pensado para inutilizar o degradar la herramienta, aunque se
   reformule el pedido (otras personas del equipo la usan).
9. **Al cambiar reglas de clasificación en status-rmd, no reclasificar días ya reportados** a gerencia (lo reportado
   hasta el 10/12 quedó congelado).
10. Tras fusionar cambios de datos en status-rmd hace falta que Carlos pulse «Enviar a Status RMD» desde el portal.

## 4. Reglas de contenido (resumen; detalle en `docs/reglas_y_acuerdos.md`)

- Pasos sin tildes (la Ñ sí). Un paso no lleva saltos de línea. Un paso en minúsculas es otro paso que en mayúsculas.
- «Vigente» = última versión Autorizada. Estados MD: 464 Solicitado, 465 Autorizado, 467 Ingresado, 468 Suspendido,
  996 Inactivo. Estado de lote (tipo 44): 474 Habilitado, 475 En Proceso, 476 Parada, 477 Reaperturado, 478 Cerrado.
- RMD Autorizado no se edita, salvo: casilla Edit (1.201.0) y Autorizado **sin ninguna OP cerrada** (1.217.0).
- Fase nueva NO se copia de la anterior (excepción: Cambio de material). Fase 3 solo con menos V°B° que la anterior.
- Pendientes de CC se heredan solo de la versión inmediatamente anterior. No sugerir CC para agregar.
- Paso 109204 «SOLICITAR AL JEFE O SUPERVISOR… ASIGNE LOS NOMBRES…» NO va en los RMD.
- 1.er paso de Prep. documentos / máquinas / material depende del último paso de NOTAS IMPORTANTES (automático).
- Oftálmicos: no aplicar la regla CEO -> CONDICIONES AMBIENTALES (1.158.0).
- Al importar un borrador de Producción, **el borrador manda**. Al homologar, equipos y parámetros salen solo del borrador
  de ese RMD.
- INACTIVO = solo el estado real 996 de SAP.
- Nomenclatura 1.ª línea de Observaciones: `AAAAMMDD<iniciales>-<prioridad>-C<x>-FI1.0-FA1.0-F<fase>` (Carlos = CJ).
- ASC = Aseguramiento de la Calidad. Complejidad C0.5/C1.0 = NO COMPLEJO; > C1.0 = COMPLEJO (solo en autorizados).

## 5. PCs, navegadores y límites técnicos

- PCs de Carlos: **DESKTOP-S08AU11** (C:\Users\CARLOS\Downloads; la más usada en dic-2026), **DESKTOP-KJ339H3**
  (C:\Users\CARLOS\Downloads\AUTOMATIZACION RMD), **MIFLPWATEDTC02**, **MIFLPWATEDTC04** (usuario cjesusz, sin
  Python/Node/git; Chrome de pruebas con perfil C:\Users\cjesusz\perfil_chromium_rmd), **MIFPCWLIMAGG20/17**
  (sin Python/Node: PowerShell + CDP). CINTIA (GitHub cintiacpbv-dev) es otra cuenta/PC del propio Carlos.
- Varios trabajos comparten la carpeta local: usar worktrees aparte. Otros trabajos pueden usar el mismo Chrome 9222:
  usar pestaña propia, no cerrar las ajenas, recargar al terminar para quitar el script.
- Inyectar: fetch del raw de GitHub desde el portal y `w.eval` en el contentWindow del iframe ui5appruntime (el portal
  bloquea `<script>` en línea por CSP). El servicio OData directo da 401: usar el modelo
  `Component.registry.get('application-configuracion-display-component').getModel('mainModelv2')`. La API exige
  cabecera «token» (JWT 24 h).
- La sesión del portal vence a los ~25-40 min: trabajos largos por partes. La sesión de SharePoint también vence.
- raw.githubusercontent cachea ~5 min: tras fusionar, esperar y clic en la versión del panel para forzar. Tampermonkey
  revisa el cargador ~1 vez al día.
- Desde la nube de Claude no se llega al portal, a status-rmd ni a Supabase (proxy 403): leer datos reales desde una PC
  de Carlos. Remote Control: acotar la tarea («tu ÚNICA tarea es…»); su control de permisos pide el OK de Carlos escrito.
- Bugs del portal conocidos: «Nueva Versión» copia desde el navegador (si se corta queda vacía) y no remapea fórmulas
  (`pasoFormulaIdPM_...`); onConfirmEnviarRMD puede quedar a medias (ver [envio-revision-incompleto](envio-revision-incompleto.md));
  «Actualizar RMD en Línea» no pasa textos de procesos menores; el servidor pone usuarioActualiza en las filas de la OP.

## 6. Índice por tema

- [acnomel-crm-borrador](acnomel-crm-borrador.md): ACNOMEL CRM 2202609431 v6: borrador de Produccion VAL V1 (PDF escaneado con correcciones a mano) pasado a plantilla con cambios; como se armo
- [acuerdos-seccion](acuerdos-seccion.md): Sección «Acuerdos» (reemplaza los Word TODAS LAS ETAPAS y CAMBIOS DE CALIDAD DE OPERACIONES): contenido y almacenamiento en Supabase de status-rmd
- [adjunto-envio](adjunto-envio.md): Adjuntar documento al envio a revision tras enviar (1.206.0-1.211.0): como lo ve el jefe y pruebas
- [alerta-sin-version-autorizada](alerta-sin-version-autorizada.md): status-rmd PR #163 (2026-11-28): signo ! en el Programa cuando la etapa pendiente no tiene version Autorizada previa
- [backlog-busqueda-ingresados](backlog-busqueda-ingresados.md): status-rmd PR #193-#195 (2026-12-11): BACKLOG limpio, búsqueda, palabras clave Observación, Ingresados que se perdían (2202609647), fecha de solicitud heredada
- [backlog-complejidad](backlog-complejidad.md): Complejidad COMPLEJO / NO COMPLEJO de autorizados del backlog en status-rmd (PR #170-#172)
- [backlog-noviembre-2026](backlog-noviembre-2026.md): Numeros FINALES del backlog RMD noviembre 2026 y reglas de Carlos para asignar el mes de cada pendiente/autorizado
- [backlog-por-fecha-solicitud](backlog-por-fecha-solicitud.md): Regla 2026-12-03: RMD solicitado en mes anterior cuenta como backlog aunque se ingrese en el mes (status-rmd PR #187)
- [bandeja-solicitudes](bandeja-solicitudes.md): v1.138.0+ campanita con bandeja de Solicitudes de Manufactura Digital + icono aparte de busqueda por lote (registro-display)
- [ben-gay-aco-homologar](ben-gay-aco-homologar.md): ACO BEN GAY GEL 28g 2202609510 v3 homologado con ACNOMEL CRM 2202609429: metodo de ingreso por script
- [borrador-etiqueta-pm](borrador-etiqueta-pm.md): Bloqueo «El paso X es de la etiqueta Y» al ingresar borrador (v1.112.0); regla SIN TILDES en pasos (1.114.0)
- [borrador-regenerar](borrador-regenerar.md): Cómo pasar un Borrador/Plantilla de Producción (.html) hecho con una versión vieja del userscript a la versión actual sin perder datos
- [caracterizacion-motivo](caracterizacion-motivo.md): Motivo CARACTERIZACION en el portal y pestaña CARACTERIZACIÓN de status-rmd (decisiones de Carlos 2026-11-02)
- [cc-26-468-benzalconio](cc-26-468-benzalconio.md): CC 26-468 CLORURO DE BENZALCONIO: patron de MEDICORTIL 2202609552 aplicado a 21 oftalmicos ATE (2026-11-30)
- [cc-backlog-aplicar](cc-backlog-aplicar.md): «Aplicar controles de cambio del backlog» (2026-11-15): por que esta pendiente cada RMD, CC que frenan y como aplicarlos
- [chatbot-configuraciones](chatbot-configuraciones.md): Chatbot de configuraciones RMD (status-rmd /chatbot + ejecutor GitHub Actions): decisiones de Carlos
- [chrome-pruebas-nube](chrome-pruebas-nube.md): Trabajar el portal RMD desde la nube (sin PC): que funciona y que no
- [clindess-aco-revision](clindess-aco-revision.md): CLINDESS 100mg OVU ACO 2202608950 (T2 CJA x2MM) y 2202608976 (T7) homologados con LOROPHYN (2026-11-25)
- [configurar-rmd-ordenado-1219](configurar-rmd-ordenado-1219.md): v1.219.0 Configurar el RMD más limpio y rápido; revisión general del 18/12 y cómo seguir
- [controles-de-cambios-seccion](controles-de-cambios-seccion.md): Pestaña «Controles de Cambios» en Configuración Maestra (v1.100.0+): fuente, filtros, vínculo CC↔RMD y carpeta de evidencias
- [cuadre-ultima-version-portal](cuadre-ultima-version-portal.md): Reglas con las que status-rmd cuadra con «RMD última versión de cada master» del portal y láminas del PPT de jefatura (PR #128-#141)
- [duplicar-procesos-menores](duplicar-procesos-menores.md): Userscript 1.208.0 (PR #196): duplicar procesos menores dentro del mismo paso en plantilla y Edicion rapida
- [edit-autorizado](edit-autorizado.md): Casilla Edit en RMD Autorizado (userscript 1.201.0, PR #188): prueba en portal y como inyectar
- [editar-autorizado-op](editar-autorizado-op.md): v1.217.0/1.218.0 editar/agregar pasos en RMD Autorizado sin OP cerrada y llevarlos a las OP
- [envio-revision-incompleto](envio-revision-incompleto.md): RMD enviado a revision que queda a medias (proc 456 con jefe asignado): causa en onConfirmEnviarRMD del portal, deteccion y reparacion (1.202.0/1.203.0)
- [espec-equipos-plantilla](espec-equipos-plantilla.md): v1.139.0 (PR #105): editar/mover especificaciones y mover equipos en la plantilla para Produccion y la Edicion rapida
- [evaclean-v12](evaclean-v12.md): EVACLEAN PVO NUEVO 2202609448 v1 (LIMA solidos fabricacion): borrador homologado con autorizados KMORENOM (2026-11-14)
- [fase3-vistos-buenos](fase3-vistos-buenos.md): Regla de Carlos 2026-11-25: fase 3+ solo con menos V°B° que la version anterior; v1.155.0/1.156.0; columna Fase en exportados
- [fecha-ingreso-nomenclatura](fecha-ingreso-nomenclatura.md): status-rmd PR #205/#207: Fecha de ingreso del BACKLOG desde la nomenclatura de Observaciones (solo Ingresados)
- [flujo-jefe-backlog](flujo-jefe-backlog.md): Rechazados, jefe y fecha de envío al jefe en el export del backlog de Status RMD (userscript 1.183.0 + status-rmd PR #190)
- [formulas-ingreso](formulas-ingreso.md): v1.137.0 el ingreso del borrador no rompe las formulas de RENDIMIENTO (4.5.x): terminos MD_ES_FORMULA_PASO y tipo numerico
- [fusionar-pr-automatico](fusionar-pr-automatico.md): Como se fusionan los PR: Claude fusiona sus propios PR, pero con OK escrito de Carlos por cada PR
- [habilitar-notificacion](habilitar-notificacion.md): Error «pasos de Notificación incorrectos» al habilitar un lote en Registro: causa y cómo liberar la orden (1.184.0)
- [homologacion-autorizados-2026-12](homologacion-autorizados-2026-12.md): 2026-12-11 analisis de ultimos autorizados (ATE/LIMA/KMORENOM) y userscript 1.189.0 con predecesores automaticos
- [homologar-procedimiento-vigente](homologar-procedimiento-vigente.md): v1.148.x: sugerencias de homologacion solo misma etapa, texto exacto y misma caja; POE->PROCEDIMIENTO
- [homologar-sin-agregar-de-mas](homologar-sin-agregar-de-mas.md): Al homologar un RMD contra otro, no agregar equipos/parametros que el borrador de ESE RMD no pide
- [importar-borrador-manda](importar-borrador-manda.md): v1.142.0: al importar el borrador de Producción el borrador manda; reglas firmes de importacion
- [importar-ids-regenerados](importar-ids-regenerados.md): Por que «Importar borrador» ofrecia solo «Rehacer» y bloqueaba Ingresar (SINCOL NF 2202609408 v6) y el arreglo v1.133.0
- [importar-pdf-borrador](importar-pdf-borrador.md): Por qué «Importar borrador» decía que un PDF no traía datos y el arreglo v1.131.2
- [inactivos-996-real](inactivos-996-real.md): Paso de la lista de INACTIVOS al estado real Inactivo 996 en SAP (2026-11-30 a 12-03): metodo y resultado
- [lorophyn-nf-ingreso](lorophyn-nf-ingreso.md): Ingreso de LOROPHYN NF 18.9 mg OVU (2202609513 FAB, 14 ENV T3, 15 ENV T2 MM, 16 ACO T3) homologado con CRESULEN 90; metodo de ingreso por script
- [matraz-receta](matraz-receta.md): Userscript 1.175.0/1.176.0: matraz verde/rojo junto a la carpeta amarilla; clic = diferencias con SAP y sacar y meter la receta
- [notas-predecesor](notas-predecesor.md): Regla 2026-12-11: 1.er paso de las preparaciones depende del ultimo de NOTAS IMPORTANTES (1.187.0) y patrones KMORENOM
- [notif-formulas-caja-1212](notif-formulas-caja-1212.md): v1.212.0/1.216.0 Notificación por partes, fórmulas en Edición rápida, mayúsculas≠minúsculas, arrastre de pasos
- [paso-asignar-personal](paso-asignar-personal.md): Regla de Carlos 2026-12-02: el paso «SOLICITAR AL JEFE O SUPERVISOR DE TURNO, ASIGNE LOS NOMBRES…» (109204) NO va en los RMD
- [pc-desktop-phbtu0l](pc-desktop-phbtu0l.md): PCs sin Python/Node: controlar el Chrome de pruebas por CDP desde PowerShell; caso SOLICARE de Nueva Version
- [pdf-a-html](pdf-a-html.md): v1.143.0 «Convertir PDF en HTML» dentro de la ventana Plantilla para Producción del portal
- [pendiente-duplicado-codigo-repetido](pendiente-duplicado-codigo-repetido.md): status-rmd PR #204 (2026-12-15): pendiente duplicado en BACKLOG por codigo de RMD repetido en SAP; como probar con datos reales
- [plan-reduccion-pendientes](plan-reduccion-pendientes.md): Plan de trabajo en equipo (varias cuentas Claude y sesiones SAP) para actualizar los RMD pendientes; reglas clave
- [plantilla-produccion-simple](plantilla-produccion-simple.md): v1.134.0/1.135.x plantilla para Producción más simple (avisos de Producción, qué anota el paso nuevo, documentos vencidos, botones sin iconos)
- [ppt-jefatura-aprobado](ppt-jefatura-aprobado.md): PPT para jefatura de status-rmd (plantilla del PPT aprobado STATUS_RMD_2026-11-17_FINAL) y la logica de la lamina 2
- [ppt-seguimiento-vb](ppt-seguimiento-vb.md): «Seguimiento de V°B° en RMD» en INDICADORES de status-rmd: V°B° del portal desde 12/10/2026, status de lote por estado 478
- [ppt-status-caract-excel](ppt-status-caract-excel.md): PPT de status-rmd (formato STATUS_RMD_2026-11-13_final), Excel CARACTERIZACIÓN LISTADO traído por el portal, reglas de Autorizados/Ruta 1
- [productos-pv1-pv2](productos-pv1-pv2.md): Como sacar el listado de productos por seccion PV1/PV2 del portal RMD y SoftExpert
- [rc-instrucciones](rc-instrucciones.md): Remote Control recibe como tarea el mensaje completo del usuario; hay que acotar la tarea en las instrucciones
- [reemplazado-solo-posterior](reemplazado-solo-posterior.md): status-rmd PR #206 (2026-12-16): Suspendido «reemplazado» solo por master registrado despues (GRAVAMIN 2202506886)
- [reglas-por-planta](reglas-por-planta.md): Reglas de revision SEPARADAS por planta ATE/LIMA segun como se autorizan los ultimos RMD (userscript 1.164.0)
- [repetidos-incoherencias](repetidos-incoherencias.md): v1.146.x/1.163.0: repetidos como incoherencias, nota supervisor, Calidad en Operaciones, V°B° 186337, documentos en lista = vigentes
- [retiro-inspeccion-2202609586](retiro-inspeccion-2202609586.md): Pedido 2026-12-01: retirar pantalla revisadora 58 y pasos de inspeccion del RMD 2202609586 como en AMIKACINA 2202608279, sin homologar
- [retiro-vb-forecast](retiro-vb-forecast.md): Hoja RETIRO VB de status-rmd: RMD Fase 2 cruzados con forecast, ordenados por V°B° x lotes; F3 = FASE 3; V°B° enviados por el avion
- [revisor-redirigido](revisor-redirigido.md): Producción Estatus nunca vacío: destinatarios redirigidos sin tipo, usuarios inactivos, fallback (1.179.0-1.181.0)
- [rmd-pruebas](rmd-pruebas.md): RMD que Carlos indicó para pruebas y como abrir el Chrome de pruebas
- [seguimiento-backlog-excel](seguimiento-backlog-excel.md): Cuadro «Seguimiento del mes» / SEGUIMIENTO BACKLOG de status-rmd y userscript: estructura, metas, dias habiles
- [semisolidos-hormonales-nov](semisolidos-hormonales-nov.md): 2026-11-14: 4 RMD LIMA de semisolidos/hormonales (IDELLE CRM, IDELLE OVU, SITIDERM NF, FURACIN): DETENIDO por Carlos
- [softexpert-integracion](softexpert-integracion.md): SoftExpert (medifarmaperu.softexpert.app): documentos vigentes, tareas de plan de accion, adjuntar evidencia, login y licencia; userscript 1.197.0-1.215.0
- [solapa-aco-cc](solapa-aco-cc.md): CC ACO Planta 2 «retiro de REGISTRAR EN LA SOLAPA CORRESPONDIENTE»: userscript 1.149.0 y RMD afectados
- [status-rmd-backlog-pestana](status-rmd-backlog-pestana.md): Pestaña BACKLOG de status-rmd: lista, columnas, notas, estatus, alertas de cambio de estado, Ruta 1 acumulada, incidente de datos viejos
- [status-rmd-carga-guardado](status-rmd-carga-guardado.md): Cómo status-rmd lee de Supabase con copia local y guarda estatus fusionando; por qué se borraban estatus
- [status-rmd-filtro-backlog-mes](status-rmd-filtro-backlog-mes.md): Filtro «Backlog / Solicitud del mes» en autorizados de Producción y Forecast de status-rmd (PR #171)
- [status-rmd-ir-a-autorizados](status-rmd-ir-a-autorizados.md): Botón fijo «Ir a Autorizados» en status-rmd (PR #169)
- [status-rmd-pagina](status-rmd-pagina.md): status-rmd.vercel.app (repo REGISTRO-DE-MANUFACTURA-DIGITAL): estructura, cargador del Programa de Producción, decisiones y lecciones
- [status-rmd-responsables](status-rmd-responsables.md): Regla de Carlos: responsable de INGRESAR = DOC; el resumen del Excel debe cuadrar con los pendientes
- [sulfasalazina-fase2](sulfasalazina-fase2.md): SULFASALAZINA 500 mg TAB NUCLEO FAB 2202609453 v5: que se considera «fase 2» en Fabricacion Solidos LIMA y nomenclatura de Observaciones
- [supervisor-sin-cc](supervisor-sin-cc.md): v1.147.1: jefe/supervisor (Produccion) sin Estado CC + nota del supervisor obligatoria al final en «Realizado por y Visto bueno»
- [suspendidos-inactivo](suspendidos-inactivo.md): Suspendidos a INACTIVO: historia de la decision del equipo y cifras; doc completo en docs/suspendidos_inactivo.md
- [texto-proceso-menor-orden](texto-proceso-menor-orden.md): Corregir el texto de un proceso menor en RMD autorizado y en ordenes en llenado (NISTAZINC 2202608869 v5, 2026-12-17)
- [ticket-sr-19591-inactivo](ticket-sr-19591-inactivo.md): Ticket SR-19591 = estado INACTIVO del RMD en SAP BTP (996 «Inactivo», IN); criterio y observaciones para TI
- [userscript-observaciones-cc](userscript-observaciones-cc.md): «Asociar fórmulas»/Observaciones: formato de CC, pendientes y decisiones de Carlos sobre el listado de CC
- [userscript-pegar-un-si](userscript-pegar-un-si.md): Pegar configuración con un solo «Sí» (v1.89.0-1.91.0) y sus límites
- [usuario-ingreso-linea](usuario-ingreso-linea.md): Regla de Carlos 2026-12-04: Usuario de ingreso y Nota del backlog se mantienen en Suspendido/Solicitado/Ingresado y se borran al autorizar
- [versiones-no-pisar](versiones-no-pisar.md): Mecanismo para que las versiones del userscript no se pisen: linea // INCLUYE, interfaz nueva-version, chequeo de GitHub
- [vigentes-cargador-cc-sp](vigentes-cargador-cc-sp.md): 1.186.0-1.192.0: Vigentes (especificaciones), CC en vivo de SharePoint, cargador autoactualizable desde GitHub
- [vista-simple-ingreso](vista-simple-ingreso.md): «Edición rápida» (v1.123.0+): editor tipo borrador dentro del portal con vista completa DT; decisiones y sesión vencida
- [fichas-logisticas](fichas-logisticas.md): fichas logísticas de SharePoint frente a los acondicionados (1.233.0 y 1.234.0)
- [motor-rapido-1254](motor-rapido-1254.md): el motor ya no gira solo con la ventana de pasos abierta (aviso de acuerdos), freno de bucles, ecos acotados y estilos más baratos (1.254.0)
- [ocr-motor-1235](ocr-motor-1235.md): borradores impresos o escaneados por «Importar borrador» (OCR, 1.236.0), PDF de la plantilla sin resumen (1.237.0) y motor más ágil (1.235.0)
- [producto-nuevo-1229](producto-nuevo-1229.md): plantilla e ingreso de un producto nuevo desde un RMD base (1.229.0)
- [ingresar-en-sap-1228](ingresar-en-sap-1228.md): ventana «Ingresar en SAP» e importación en una sola lista (1.228.0)
- [edicion-rapida-1227](edicion-rapida-1227.md): Edición rápida 1.227.0, avisos en una línea, panel Revisión, buscar y reemplazar
- [rediseno-interfaz-1226](rediseno-interfaz-1226.md): Rediseño sobrio de todas las mejoras (1.226.0) y retiro del esqueleto (1.225.0)
