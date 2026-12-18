---
name: borrador-regenerar
description: Cómo pasar un Borrador/Plantilla de Producción (.html) hecho con una versión vieja del userscript a la versión actual sin perder datos
---
Un borrador .html = `<script id="rmd-datos">` (paquete gzip+base64 del RMD) + `<script id="rmd-borrador">` (JSON con los cambios) + el editor `(ppEditorApp)((ppNucleo)())` y PP_EDITOR_CSS. Para actualizarlo se copian los dos primeros tal cual y se reinyecta editor+CSS de la versión nueva (igual que ppHtml del userscript). Script de referencia: `node regenerar_borrador.js <userscript.js> <viejo.html> <nuevo.html>` (con la misma versión reproduce el archivo original byte a byte).
Límite: los paquetes anteriores a 1.102 no traen el id de insumo (insumos[].id, pm.insId); el editor nuevo usa el código del componente en su lugar. Si hace falta el id, generar plantilla nueva desde SAP.
