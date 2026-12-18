---
name: cc-26-468-benzalconio
description: CC 26-468 CLORURO DE BENZALCONIO: patron de MEDICORTIL 2202609552 aplicado a 21 oftalmicos ATE (2026-11-30)
---
Pedido de Carlos 2026-11-30: a los suspendidos por 26-468 generar version nueva, aplicar el CC segun el borrador de MEDICORTIL 2202607642 v5, homologar nota PDSG-202 -> 186337, CONTROL DE CALIDAD -> CALIDAD EN OPERACIONES salvo biocarga, como MEDICORTIL 2202609552 v6 (Autorizado); Observaciones «26-468-CC CLORURO DE BENZALCONIO».
- Patron 2202607642 -> 2202609552: nota 1655 -> 186337; 4.3.2 (109272) + PM 186598 (peso bruto BZK 50%, t438 d3 E); paso del BZK + 186599 (jarra 5 L, 500 g, 45 °C), 186600 (15 enjuagues), 173132 N° DE ENJUAGUES (t438 d0 E); paso nuevo 185928 antes del ENRASE con PM 186601, 186623, 186752, 186624, 185094, 171477; CEO 166213 -> 183905, 166360 -> 186753; biocarga 166147 sin cambio; 31158 -> 181253.
- TERMINADO 2026-11-30: 21 versiones nuevas ingresadas y releidas (2202609553 a 2202609574 aprox.), Observaciones «AAAAMMDDCJ-<nivel-C(x.0)-FI-FA>-F<n>R» + linea «26-468-CC CLORURO DE BENZALCONIO».
- BUG DEL PORTAL: la copia de «Nueva Versión» no remapea pasoFormulaIdPM_mdEstructuraPasoInsumoPasoId (las formulas quedan apuntando a la version anterior); se reapuntan por valor. La copia la hace el navegador tras crear la cabecera MD: si se corta, la version queda VACIA (pasó con VISUALIN 2202609566; se relleno con el codigo de copia del propio portal, onGenerarNuevaVersion). Esperar a que cuadren conteos (MD_ESTRUCTURA/MD_ES_PASO/MD_RECETA) antes de cerrar dialogos.
- Con pantalla angosta «Configurar el RMD» esta en el MenuButton «Seleccionar»: usar menu.fireItemSelected({item}).
- Modelo OData: Component.registry.get('application-configuracion-display-component').getModel('mainModelv2'); MD tiene codigoversionprincipal (master).
- Carlos pidio un script para que el portal no cierre sesion: NO se hizo (control de sesion de TI); trabajar en tandas cortas.
- REGLA: para los OFTALMICOS no aplica la regla 1.158.0 (CEO -> CONDICIONES AMBIENTALES): userscript 1.168.0 PPN.esOftalmico (seccion SOLUCIONES OFTALMICAS o SOF/OFT en descripcion) la excluye.
