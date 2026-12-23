---
name: fichas-logisticas
description: Fichas logísticas de SharePoint frente a los acondicionados (1.233.0)
---
- Pedido de Carlos (22/12/2026): contrastar encajado y paletizado de los acondicionados con las fichas logísticas; las fichas cambian seguido (se leen en vivo) y la decisión es de la persona: mostrar todo lo que dice la ficha, no solo un veredicto.
- Carpeta (sitio DOCUMENTACIONMEDIFARMA): `04.-RMD/OTROS DOCUMENTOS/Fichas Logisticas`, unos 1 025 PDF con texto. El repo es público: no subir fichas ni sus datos.
- Tres plantillas: FALM-220-00 (sin fecha), «Actualizado al AAAA-MM-DD» y FIEM-200-00 (N° 10001 en adelante, 2026, con Estado Vigente/Borrador). La página 2 lista los códigos SAP que cubre; unos 80 códigos están en más de una ficha.
- Unión con el RMD: `recetaId.Matnr` de la receta asociada = código SAP de la ficha.
- Equivalencias: Bultos por cama = cajas por nivel o piso; Camadas por pallet = niveles; Bultos por pallet = cajas por parihuela; Master U. Stock = unidades por caja; Distribución en master pack = largo × ancho × alto en la caja.
- Unas 70 fichas no cuadran entre sus propios números (a veces la distribución cuenta cajas y Master U. Stock cuenta viales): se avisa aparte, no es diferencia del RMD.
- Código: bloques `==FICHALOG==` (lector de PDF, ficha y RMD) y `==FICHAPORTAL==` (SharePoint, ventanas). Si cambia `leerFicha`, subir `FL_FORMATO`. Pruebas: `qa_fichas_logisticas.py` y `fichas_lote.mjs <carpeta>`.
- Dónde se abre: botón «Ficha logística» en «Configurar el RMD» (`gestionarFichaLogistica`) y en la barra de la Edición rápida (`emb.ficha`), menú de la fila (`menuFichaEnFilas`) y Exportar › «Fichas logísticas» (todos). En la Edición rápida se compara con los pasos como están en la edición (`lineasTrabajo`, con lo no guardado) y «Ir a este paso» vuelve a la fila.
- «Copiar diferencias» copia el resumen en texto; la revisión general tiene buscador.
- Lectura de los pasos (`datosRmd`) ajustada con las frases reales de los 866 acondicionados Autorizados e Ingresados (22/12/2026); casos en `qa_fichas_frases.mjs`. «N CAJAS POR PISO» solo cuenta para la parihuela si el paso habla de ella: en ATE hay pasos con pisos de DENTRO de la caja.
- Estado «Por mirar»: el RMD da más de un valor (dos presentaciones o una contradicción), la distribución combina dos acomodos («18 + 12 DE ANCHO») o su total por parihuela no cuadra con sus propios números.
- Ningún RMD indica desde qué cama se cruzan las cajas: se muestra como dato de la ficha, no como faltante.
