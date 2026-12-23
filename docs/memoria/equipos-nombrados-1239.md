---
name: equipos-nombrados-1239
description: 1.239.0: avisos de equipos que nombran los pasos frente a la lista y de unidades frente a la lista de materiales de SAP
---
Pedido de Carlos (2026-12-23): avisar cuando un paso nombra un equipo o utensilio que no está en la lista del RMD (o al revés)
y cuando la unidad de un insumo no coincide con la lista de materiales. Casos reales ya corregidos: 2202609068 FAB, 2202609069 ENV 60,
2202609396 ENV 30.

- Núcleo, bloque `==EQUIPOS-NOMBRADOS==` (`avisosEquipos`, `eqMenciones`, `eqDesc`): se reconoce el equipo por su tipo
  (BALANZA, TANQUE, OLLA…), su capacidad y las palabras del catálogo de SAP de ese tipo (marca/modelo). Solo Edición rápida
  (no en la plantilla de Producción). Avisos k `equipo`, grupo «Equipos y utensilios».
- Aviso (ámbar): nombra un equipo con marca o capacidad que no está en la lista; capacidad que no hay en la lista; equipo o
  utensilio de la lista que ningún paso nombra (botón «Quitar»).
- Sugerencia (gris): mención sin marca ni capacidad («VELOCIDAD DEL MEZCLADOR»), otra marca del mismo tipo, equipo sin paso
  en PREPARACION DE LAS MAQUINAS O EQUIPOS.
- Se omiten: plurales que no están en la lista, menciones tras «VALVULA …» (listas de válvulas de un sistema), partes de otro
  equipo («TOLVA DE LA TABLETEADORA»), utensilios de un agrupador cuyos miembros no se conocen. El mismo texto en varios pasos
  da un solo aviso («Se repite en N pasos más»). Un equipo con dos tipos («ENVASADORA Y TAPONADORA») vale para los dos.
- Lista de materiales: `ppListaMateriales` (MD_RECETA → MaterialSet Matnr/Werks/Stlal, como el matraz) llena `emb.lm` al
  abrir la Edición rápida (tope 6 s). Avisos k `cant`: insumo de la receta que ya no está en la lista de materiales, unidad de
  la receta distinta a la lista de materiales, unidad del paso distinta a la lista de materiales.
- Prueba en el portal (DESKTOP-S08AU11, Chrome de pruebas, solo lectura, 43 RMD autorizados recientes, 0 escrituras): la
  primera versión daba 318 avisos con mucho ruido; se ajustó con lo visto (ver lista de omisiones arriba).
- Prueba local `tampermonkey/pruebas/qa_equipos.mjs`.
- Búsqueda de unidades equivocadas en los RMD existentes: es otro hilo («Buscar unidades equivocadas en los RMD»).
