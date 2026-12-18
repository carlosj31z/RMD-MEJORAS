---
name: borrador-etiqueta-pm
description: Bloqueo «El paso X es de la etiqueta Y» al ingresar borrador (v1.112.0); regla SIN TILDES en pasos (1.114.0)
---
- 2026-11-03: el borrador 2202608733 v6 (EQUALAX) no se ingresaba por 8 bloqueos de etiqueta: eran procesos menores que el editor del borrador eligió por texto sin filtrar etiqueta. Arreglo v1.112.0 (PR #64): el ingreso pasa los de otra etiqueta al paso del mismo texto de la etiqueta de la lista (existente o nuevo), con aviso; el editor ya no exenta los pm.
- Prueba offline del plan de ingreso sin SAP: el PDF de «Generar PDF» trae datos en enlaces RMDPDF1.i.n.<b64url> (gzip JSON {datos, prop}); el catálogo sale del .html de la plantilla. Ver [[borrador-regenerar]].
- v1.113.0 (PR #65): Exportar → «V°B° última vs. penúltima» (vb-mes), casilla «Distinguir tildes» del borrador (trabajo.tildes), cuadro «Etiqueta distinta a su lista» en Ingresar en SAP, «Abrir como HTML» en la revisión (PDF → .html).
- v1.114.0 (PR #66): REGLA DE CARLOS: en los textos de los pasos NINGUNA palabra lleva tilde (la Ñ sí). («NO, absolutamente ninguna palabra debe llevar tildes».) Borrador marca en rojo, aviso por paso, «Quitar tildes»; portal reglasDeFila marca Descripción con tilde. (Más tarde la deteccion automatica de tildes se apago; la regla de escribir sin tildes sigue.)
