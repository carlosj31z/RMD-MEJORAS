---
name: producto-nuevo-1229
description: Plantilla e ingreso de un producto nuevo desde un RMD base (1.229.0) y ventana de plantilla en dos partes
---
- Pedido de Carlos (22/12/2026): un producto nuevo no tiene RMD anterior; tomar un RMD base, que Producción haga sus cambios y luego importar.
- «Plantilla para Producción» tiene dos partes: **Generar plantilla** (RMD existente o Producto nuevo) e **Importar borrador**.
- Bloque puro `==PRODNUEVO==` (`ProdNuevo`): `basesPara` (sugiere Autorizados de la misma etapa y planta por producto, forma, envase, contenido y sección),
  `palabrasBase`, `sinInsumosFuera`, `armarCopia`. Contra los 150 últimos RMD v1 con `codigoOriginalCopia`, la base que se usó sale entre las 6 sugeridas en 83.
- El paquete lleva `nuevo` = { descripcion, codigo, mdId, base (rmd original), palabras, comps }. `paq.rmd` se muestra como el producto nuevo; al importar se
  vuelve a `nuevo.base`. `comps` = insumos de la receta del RMD nuevo si ya la tiene; si no, null y cada insumo se pide confirmar.
- Avisos k `base` (`avisosBase`): nombre de la base en un texto, insumos y rangos heredados. «Está bien» los guarda en `trabajo.baseOk` (viajan en el borrador).
- Importar (`pintarProductoNuevo`): pide el RMD nuevo Ingresado; si está vacío, `ppCopiarBase` copia la estructura como `onCopiarDeRM` del portal
  (MD_ESTRUCTURA con hijos, TABLAS_ARRAY_MD_SKIP para fórmulas, cantidadRm, codigoOriginalCopia; sin INSUMOS ni imágenes). Si algo falla, retira lo copiado.
- El RMD nuevo se crea con su solicitud normal en SAP y conviene asociar antes la receta: los insumos de los pasos que no estén en ella no se ingresan (se listan).
- Corregido de paso: al importar en otro RMD, los predecesores y las fórmulas pasan a las filas del destino (`PPN.imponer`); antes salían como cambios falsos.
- Pruebas: `qa_producto_nuevo.mjs`. Portal en solo lectura con base 2202609591 v2 y destino vacío 2202609599 v1; el paso posterior a la copia se probó con lecturas
  simuladas. **Falta la primera copia real** (con OK escrito de Carlos).
