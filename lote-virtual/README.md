# Lote virtual

**Desde la 1.244.0 está dentro de la Edición rápida del portal** (botón «Lote virtual» de la barra, fabrica lo que llevas editado). Esta
carpeta guarda además la página suelta, sin conexión, que **fabrica en pantalla** el lote de un RMD antes de que llegue a planta. Sirve para cualquier RMD:
se abre la plantilla o el borrador `.html` que genera el userscript («Plantilla para Producción», Edición rápida), uno o varios a la vez.

- Los pasos avanzan en el orden del RMD (estructuras → listas → pasos), con su numeración (4.4.7…).
- Los insumos caen en el recipiente que nombra el paso («EN LA OLLA … DE 110 L»), las mezclas pasan de un recipiente a otro
  («INCORPORAR LA MEZCLA DEL PASO 4.4.8 SOBRE LA MEZCLA DEL PASO 4.4.7», «AGREGAR AL PASO ANTERIOR», «TRASVASAR … A LA OLLA …», enjuagues) y
  la suspensión se aplica al recubrir.
- Los equipos y utensilios de la lista se marcan cuando un paso los nombra; los que ningún paso nombra se listan aparte.
- La receta se va llenando con lo que usan los pasos (en la unidad de la receta; los pasos «SEPARAR / PESAR EL TOTAL» y los de total no suman).
- **El lote se detiene donde fallaría**: recipiente que pasa el 150 % de su capacidad, insumo que pasa 2 veces la receta, paso que depende de
  otro posterior, o un error de las reglas de revisión del editor (las mismas de la Edición rápida: Notificación, predecesores, etc.).
  Lo que no detiene (recipiente al borde, receta incompleta, homologación de textos) queda «por revisar».
- **Equipos y procesos de las dos plantas** (1.245.0): el tipo de máquina sale de la palabra que la nombra (`kindEq`: 40 dibujos para los 109 tipos de equipo y 71 de utensilio de ATE y LIMA). Cada paso del procedimiento tiene su proceso (`procesoDe`, tabla `PROC`: el primer verbo que aparece) y el lote trae `flujo` (procesos en orden, sin registro ni limpieza). Si el paso no nombra la máquina, se usa la de la lista que hace ese proceso (`inferidas`), salvo en los títulos.
- **Máquinas** (1.244.0): cada equipo de la lista (y cada recipiente que nombran los pasos y no está en ella) es una máquina con su
  tipo (tanque con o sin agitador, marmita, bombo, mezclador, secadora, molino, balanza, bomba, pistola, tableteadora, línea de envase,
  codificadora, instrumento). Las de capacidad en kg se cargan por masa («CARGAR EL BOMBO … CON LOS NUCLEOS» mete el semielaborado de la
  receta). Cada paso le pasa sus parámetros (rpm, °C, presión, Hz, mL/min) a la máquina que nombra el mismo texto o a la que los admite.
  Avisa si la casilla de rango no acepta lo que pide el texto («41 °C ± 4 °C» con casilla 36 a 40) y si la palabra no va con la unidad
  («VELOCIDAD DE AGITACION (40 psi - 50 psi)»).
- Tiempo mínimo del lote: suma de «NO MENOS DE n MINUTOS / POR n HORAS…» de los pasos (sin «CADA n MINUTOS»).

No escribe nada en SAP ni en ningún servidor.

## Piezas

- El motor es `PPN.loteVirtual(paquete, trabajo, { av, lm })` dentro de `ppNucleo` del userscript (bloque `==LOTE-VIRTUAL==`), función
  pura sin DOM; la vista de la Edición rápida es `abrirLote` (bloque `==LOTE-VIRTUAL-VISTA==` de `ppEditorApp`). Prueba sin datos de SAP:
  `tampermonkey/pruebas/qa_lote_virtual.mjs`.
- `pagina.fuente.html`: la pantalla.
- `construir.mjs`: arma `Lote virtual RMD.html` copiando `ppNucleo` del userscript. **Al cambiar el núcleo del userscript, reconstruir.**
- `prueba.mjs`: corre el motor con plantillas/borradores reales (`--falla 4.4.7` exige dónde se detiene).

```
node lote-virtual/construir.mjs
node lote-virtual/construir.mjs --salida <demo.html> --demo <plantilla o borrador .html>   # copia con RMD incluidos: NO va al repo
node lote-virtual/prueba.mjs --falla 4.4.7 "<Borrador RMD 2202609371 v6 ….html>"
```

## Supuestos del simulador

- Volumen equivalente: líquidos por su volumen; sólidos por masa / 1,4 (se disuelven o se acomodan en el líquido). Masa: líquidos 1 kg/L.
  Una máquina con capacidad en L se compara por volumen y una en kg por masa.
- «EN UNA OLLA …» (artículo indefinido) es un recipiente limpio: lo que tenía antes ya se usó. «EN LA OLLA …» es el mismo.
- «CON AYUDA DE UNA JARRA …» / «USANDO» / «MEDIANTE»: herramienta, no recibe insumos.
- Capacidad: la del texto del paso; si no la dice, la del equipo de la lista del mismo tipo.
- Probado con 7 RMD reales (2202609371, 2202609431, 2202505801, 2202609381, 2202609453, 2202608733, 2202609449): solo se detiene el
  2202609371 v6 (HIPROMELOSA 4 500 kg en la olla de 110 L y en el tanque de 100 L). Con la unidad corregida a g llega al final.

## Siguiente paso

Llevarlo al portal como opción del menú de cada fila (lee el mismo paquete que la plantilla, `ppGenerar`), sin archivo de por medio.
