---
name: plantilla-produccion-simple
description: v1.134.0/1.135.x plantilla para Producción más simple (avisos de Producción, qué anota el paso nuevo, documentos vencidos, botones sin iconos)
---
- Producción (plantilla, PROD = !EMB) solo ve errores y avisos útiles (AVISOS_PRODUCCION); sin homologación salvo Calidad en Operaciones, sin info ni tildes. DOC al importar ve todo.
- Paso nuevo: Producción DEBE elegir qué anota (campo `registro`); el ingreso crea el paso con ese tipo. Pasos que YA existen en SAP y se agregan también se configuran («¿Qué anota?»; ingreso = op «Configuración» con `x.dt.solo`).
- Documentos vencidos: la lista vigente de Reglas de revisión viaja en el paquete (paq.docs).
- Importación: filtros por partes y «Producción anota».
- REGLA DE CARLOS: botones sin íconos (íconos genéricos delatan que lo hizo una IA). «Así se verá» con los decimales elegidos.
- Las plantillas ya descargadas llevan el editor viejo: hay que generarlas de nuevo.
