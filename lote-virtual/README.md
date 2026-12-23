# Lote virtual

Página única, sin conexión, que **fabrica en pantalla** el lote de un RMD antes de que llegue a planta. Sirve para cualquier RMD:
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
- Tiempo mínimo del lote: suma de «NO MENOS DE n MINUTOS / POR n HORAS…» de los pasos (sin «CADA n MINUTOS»).

No escribe nada en SAP ni en ningún servidor.

## Piezas

- `motor.js`: `loteVirtual(paquete, trabajo, PPN)`, función pura (sin DOM). Usa el núcleo del editor del userscript (`ppNucleo`): avisos,
  numeración, lectura de equipos (`eqMenciones`, `eqDesc`), `esPasoSeparar`, `esPasoTotal`.
- `pagina.fuente.html`: la pantalla.
- `construir.mjs`: arma `Lote virtual RMD.html` copiando `ppNucleo` del userscript. **Al cambiar el núcleo del userscript, reconstruir.**
- `prueba.mjs`: corre el motor con plantillas/borradores reales (`--falla 4.4.7` exige dónde se detiene).

```
node lote-virtual/construir.mjs
node lote-virtual/construir.mjs --salida <demo.html> --demo <plantilla o borrador .html>   # copia con RMD incluidos: NO va al repo
node lote-virtual/prueba.mjs --falla 4.4.7 "<Borrador RMD 2202609371 v6 ….html>"
```

## Supuestos del simulador

- Volumen equivalente: líquidos por su volumen; sólidos por masa / 1,4 (se disuelven o se acomodan en el líquido). Capacidad en kg ≈ L.
- «EN UNA OLLA …» (artículo indefinido) es un recipiente limpio: lo que tenía antes ya se usó. «EN LA OLLA …» es el mismo.
- «CON AYUDA DE UNA JARRA …» / «USANDO» / «MEDIANTE»: herramienta, no recibe insumos.
- Capacidad: la del texto del paso; si no la dice, la del equipo de la lista del mismo tipo.
- Probado con 7 RMD reales (2202609371, 2202609431, 2202505801, 2202609381, 2202609453, 2202608733, 2202609449): solo se detiene el
  2202609371 v6 (HIPROMELOSA 4 500 kg en la olla de 110 L y en el tanque de 100 L). Con la unidad corregida a g llega al final.

## Siguiente paso

Llevarlo al portal como opción del menú de cada fila (lee el mismo paquete que la plantilla, `ppGenerar`), sin archivo de por medio.
