---
name: vista-simple-ingreso
description: «Edición rápida» (v1.123.0+): editor tipo borrador dentro del portal con vista completa DT; decisiones y sesión vencida
---
- Pedido de Carlos 2026-11-06: ingresar modificaciones desde una vista simplificada como el HTML de la Plantilla para Producción, DENTRO del portal, con TODA la configuración (tipo de dato, decimales, Depende, casillas, color, Clave Modelo, Puesto).
- Opción `vistasimple`; botón «Edición rápida» en el desplegable de cada RMD, debajo de «Configurar el RMD». Capa a pantalla completa con iframe srcdoc del editor (no cambia ventanas del portal). En lugar de «Cómo se usa», van las Observaciones. «Guardar en SAP…» reusa la revisión e ingreso del borrador (plan con fases, diario, deshacer, verificación), ops «Configuración» y «Predecesor».
- Reglas del Guardar del portal: color formato=true + colorHex minúsculas + colorRgb; clvModelo/puesto/automatico solo con tipo 447; tipoDatoIdAnterior = tipoDatoId.
- Regla de Carlos: los pasos de RENDIMIENTO y CONDICIONES AMBIENTALES NO llevan predecesor.
- 1.152.0: al terminar el ingreso volver al portal como estaba («Volver al portal», ppVolverAlPortal), NO recargar la Edición rápida.
- 1.153.x: la API exige cabecera «token» (JWT 24 h de dest-apiseguridad/useridp). Si la sesión vence: comprobar con $metadata + cabeceras del portal, renovar con marco oculto o ventana «Iniciar sesión otra vez», refreshSecurityToken y reintentar sin perder cambios. Login portal: portal -> XSUAA (…authentication.us10…) -> IAS ao1k9k5jk.accounts.ondemand.com.
