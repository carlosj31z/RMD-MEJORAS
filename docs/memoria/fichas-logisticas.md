---
name: fichas-logisticas
description: Fichas logísticas de SharePoint frente a los acondicionados (1.233.0 y 1.234.0)
---
- Pedido de Carlos (22/12/2026): contrastar encajado y paletizado de los acondicionados con las fichas logísticas; las fichas cambian seguido (se leen en vivo) y la decisión es de la persona: mostrar todo lo que dice la ficha, no solo un veredicto.
- Carpeta (sitio DOCUMENTACIONMEDIFARMA): `04.-RMD/OTROS DOCUMENTOS/Fichas Logisticas`, unos 1 025 PDF con texto. El repo es público: no subir fichas ni sus datos.
- Tres plantillas: FALM-220-00 (sin fecha), «Actualizado al AAAA-MM-DD» y FIEM-200-00 (N° 10001 en adelante, 2026, con Estado Vigente/Borrador). La página 2 lista los códigos SAP que cubre; unos 80 códigos están en más de una ficha.
- Unión con el RMD: `recetaId.Matnr` de la receta asociada = código SAP de la ficha.
- Equivalencias: Bultos por cama = cajas por nivel o piso; Camadas por pallet = niveles; Bultos por pallet = cajas por parihuela; Master U. Stock = unidades por caja; Distribución en master pack = largo × ancho × alto en la caja.
- Unas 70 fichas no cuadran entre sus propios números (a veces la distribución cuenta cajas y Master U. Stock cuenta viales): se avisa aparte, no es diferencia del RMD.
- Código: bloques `==FICHALOG==` (lector de PDF, ficha y RMD) y `==FICHAPORTAL==` (SharePoint, ventanas). Si cambia `leerFicha`, subir `FL_FORMATO`. Pruebas: `qa_fichas_logisticas.py` y `fichas_lote.mjs <carpeta>`.
- **Una ficha a la vez** (Carlos, 22/12/2026: «es revisar una ficha al momento de configurar 1 RMD, no de manera masiva»): no hay revisión de todos los RMD ni Excel.
- Dónde se abre: «Configurar el RMD» (`gestionarFichaLogistica`) y barra de la Edición rápida (`emb.ficha`, con los pasos como están en la edición: `lineasTrabajo`). No va en el desplegable de la fila (Carlos, 22/12/2026). «Dejar a un lado» = panel `.rmd-fl-lado` sin fondo que sigue los cambios (`vigilar`) y se cierra con el RMD.
- Qué fichas se bajan: las que llevan el código SAP en el nombre (700 de 1 025) y las de nombre parecido sin código (`flPorNombre`); el código de dentro del PDF confirma. Si no aparece, se leen las demás (unos 90 s, solo la primera vez en ese navegador). Elegidas a mano: Almacen `fichaselegidas`.
- Lectura de los pasos (`datosRmd`) ajustada con las frases reales de los 866 acondicionados Autorizados e Ingresados (22/12/2026); casos en `qa_fichas_frases.mjs`. «N CAJAS POR PISO» solo cuenta para la parihuela si el paso habla de ella: en ATE hay pasos con pisos de DENTRO de la caja.
- Estado «Por mirar»: el RMD da más de un valor (dos presentaciones o una contradicción), la distribución combina dos acomodos («18 + 12 DE ANCHO») o su total por parihuela no cuadra con sus propios números.
- Ningún RMD indica desde qué cama se cruzan las cajas: se muestra como dato de la ficha, no como faltante.
- Probada en el portal en solo lectura (22/12/2026, DESKTOP-KJ339H3, 0 escrituras): 2202608869, 2202609801 y 2202609791 (Fabricación: el botón no sale).
- 13 acondicionados revisados a mano contra su PDF (22/12/2026): los 11 con ficha coinciden. De ahí la **1.234.0**: el panel se ubica fuera de la ventana abierta si cabe (a un lado, debajo o encima) y, si no, entre su barra de botones y su pie, a la izquierda de los botones de las filas y sin tapar su texto (`lugar`/`junto`/`colocar`; también se aparta de los mensajes del portal, `.sapMMessageDialog`; movido a mano se queda ahí, `FL.sitio`, hasta «Ampliar»), «Minimizar» deja solo el título con el resumen en el margen de la ventana (`FL.mini`), «trabado» también es cruce (`RE_CRUCE`), las cajas de la receta no se repiten y pasan a «Por mirar» el largo y ancho cruzados y la ficha cuya distribución no da su propio total.
- El número de ficha no es único (el 1076 está en dos archivos): identificar siempre por el archivo.
