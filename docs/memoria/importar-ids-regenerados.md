---
name: importar-ids-regenerados
description: Por que «Importar borrador» ofrecia solo «Rehacer» y bloqueaba Ingresar (SINCOL NF 2202609408 v6) y el arreglo v1.133.0
---
Causa: SAP regenero los ids de TODAS las filas del mismo RMD (mismo mdId) despues de la plantilla; ppAnalizar y ppPlanEscritura asumian mismos ids si el mdId era igual.
Arreglo v1.133.0: si menos de la mitad de los ids siguen, ppMapear/ppTraducir como con otra version; plan usa an.mapa; rebase no compara dt si un lado no lo trae; rehacer automatico si el RMD cambio en SAP.
