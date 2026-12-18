---
name: status-rmd-pagina
description: status-rmd.vercel.app (repo REGISTRO-DE-MANUFACTURA-DIGITAL): estructura, cargador del Programa de Producción, decisiones y lecciones
---
- La página https://status-rmd.vercel.app/ sale del repo carlosj31z/REGISTRO-DE-MANUFACTURA-DIGITAL (un solo index.html; README explica el parseo). Vercel publica solo al fusionar en main. Planta 1 = ATE (`planta1`), Planta 2 = LIMA.
- Supabase actual: proyecto govkmqahpvnlmllboqsh (tabla clave-valor rmd_dashboard_kv con realtime). El anterior (mlmsympewmxfcqoyowxs) fue borrado por error el 2026-11-14 y se restauro desde respaldos JSON. Segunda base (árbol de materiales): wjlryrqkcnvjlrdibzol.
- La sandbox de la nube no llega a vercel.app ni a supabase.co (proxy 403): probar con node extrayendo funciones del index.html, o desde el navegador de una PC de Carlos.
- Programa ATE: el cargador acepta formato viejo (CODIGO) y nuevo (PRODUCTO/NOMBRE, fechas en la fila de encabezados). Una celda CODIGO con varios códigos («6000003437 // 6000006266») cuenta cada código de 10 dígitos. Probar leerProgramaProduccion en vm de node con xlsx-js-style@1.2.0 + dayjs@1.11.10.
- Estatus de etapa: ESTATUS_ETAPA_OPCIONES + ESTATUS_ETAPA_RESPONSABLE_DEFECTO. Responsable (regla de Carlos): INGRESAR y POR REVISIÓN → DOC, BORRADOR y FLUJO SAP → PRO; CONTROL DE CAMBIO = el elegido ASC/PRO.
- Materiales pendientes por el MISMO RMD (máster con varias recetas) = 1 solo pendiente (una fila con todos los códigos); claves hermanas (`hermanasClave`/`registrarGrupoClaves`).
- No volver a poner will-change/transform/filter fijos sobre contenido con texto (texto borroso). Ni animaciones infinite en elementos repetidos ni background-attachment fixed (scroll pesado). Nada de seguir el scroll con JS: sticky nativo.
- KMORENOM se muestra como VMORENO.
- fechaAut del script es día UTC: status-rmd lo corrige con la última «U» de val_rmd_trazabilidad (lo autorizado 19:00–23:59 Lima). El portal muestra la hora en 12 h sin AM/PM.
- Sección «Horas efectivas» OCULTA (MOSTRAR_HORAS); pestaña CARACTERIZACIÓN OCULTA (MOSTRAR_CARACTERIZACION = false); Ruta 2 sigue visible.
- Excel «Backlog del mes» (StatusRmd.exportarBacklogMes): Resumen con COUNTIFS sobre hojas de detalle + hoja «Como se cuenta». plantaDe acepta «P1»/«P2».
- Modo Navidad: fiesta `navidad` del bloque «Festividades (Perú)» (01-26/12). `?fiesta=no` lo apaga.
- Tema claro/oscuro y última pestaña SOLO en localStorage (no Supabase). Encabezado compacto; sin Guía ni Limpiar. Estilo sobrio (`<style id="estilo-sobrio">`): Carlos quiere estilo menos «genérico/hecho por IA».
- En celular html/body usan overflow-x: clip (hidden rompía sticky).
