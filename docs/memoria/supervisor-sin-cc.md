---
name: supervisor-sin-cc
description: v1.147.1: jefe/supervisor (Produccion) sin Estado CC + nota del supervisor obligatoria al final en «Realizado por y Visto bueno»
---
1) «El jefe o supervisor de la seccion» es de Produccion, no de Control de Calidad: un proceso menor de un paso de Calidad en Operaciones (RX_PASO_CEO) cuyo texto nombra JEFE / SUPERVISOR / OPERARIO / OPERADOR / PERSONAL DE PRODUCCION no lleva Estado CC aunque diga muestreo o calidad (180904 bajo 182861).
2) Paso «Realizado por y Visto bueno» (441) con R. Por y V.B. marcados: su ULTIMO proceso menor debe ser «NOTA: EL JEFE O SUPERVISOR DE LA SECCION DEBE VERIFICAR PRESENCIALMENTE LA ACTIVIDAD U OPERACION REALIZADA.» (codigo 161809). Incoherencia en la tabla de Pasos y en la ventana de PM; en Edicion rapida/borrador botones «Agregar la nota al final» / «Mover al final». (Por planta: ver [[reglas-por-planta]].)
