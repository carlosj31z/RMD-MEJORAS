---
name: vigentes-cargador-cc-sp
description: 1.186.0-1.192.0: Vigentes (especificaciones), CC en vivo de SharePoint, cargador autoactualizable desde GitHub
---
- Botón «Vigentes» en ventana Especificaciones (1.186.0) lee en vivo los Excel de SharePoint CORPORATIVO-GARANTIADELACALIDAD/.../TABLAS DE MUESTREO Q&O/VIGENTE/EDITABLE (48 xlsx; 2 .xls no legibles). Aprendido compartido en Supabase kv `espvig:aprendido` (prod por c:<código> / d:<descripción limpia>, col por ensayo). Prueba qa_espvig_inteligente.mjs.
- Cargador 1.6.0+: @updateURL/@downloadURL en GitHub (raw, público). Lee (GET) cualquier carpeta/archivo de medifarmape.sharepoint.com/sites/*/_api (por ruta o GetFileById); escribir solo en 3.-CONTINGENCIA. Publica cargadorNuevo/cargadorUrl; el userscript avisa «Cargador x disponible · Actualizar» (CARGADOR_MIN).
- CC en vivo: Excel «1.-CC-NC-DES Para actualizar RMD.xlsx» (sitio DOCUMENTACIONMEDIFARMA, id 74ff6f66-8a36-4acd-8cfb-38e8fddb9ffc; `ccSpSincronizar`, revisa cada 3 min, solo baja si cambió). Regla en docs/reglas_y_acuerdos.md 3.4. 1.194.0: «+ CC» avisa si la lista es copia vieja (no se pudo bajar el Excel nuevo); Reglas > Controles de cambio cuenta filas y CC distintos por planta.
- El navegador de la app de Claude no puede bajar el Excel de SharePoint como el Chrome de Carlos: la descarga real se confirma en su Chrome con Tampermonkey.
- fechaCambio da vuelta «2026-30-10» (26-403-CC, conviene corregir la celda). Pendiente: B2/B4 (blister) en envase no se distingue.
- OJO PRUEBAS: abrir «Configurar el RMD» de un Ingresado ESCRIBE (correcciones automáticas de Depende 1.158.0/1.187.0/1.189.0): probar siempre con cortafuegos.
- raw.githubusercontent cachea ~5 min (max-age 300, ignora ?t=): tras fusionar esperar 5-10 min y clic en la version del panel para forzar.
