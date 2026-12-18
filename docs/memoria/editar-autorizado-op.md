---
name: editar-autorizado-op
description: v1.217.0/1.218.0 editar/agregar pasos en RMD Autorizado sin OP cerrada y llevarlos a las OP
---
- Pedido de Carlos 2026-12-17: en un Autorizado SIN ninguna OP cerrada (RMD estado 478) se corrige el texto de cualquier paso/proceso menor y se agregan pasos; «Actualizar RMD en Linea» lo lleva a las OP. Excepcion a la regla 1.115.0 (docs/reglas_y_acuerdos.md).
- Portal: onGenerarActualizarEnLinea solo copia configuracion de filas con flagModif; nunca pasoId/pasoHijoId ni crea filas. La mejora lo hace antes (POST RMD_ES_PASO / RMD_ES_PASO_INSUMO_PASO, cambio de paso en filas sin registrar).
- Regla acordada: proceso menor nuevo SI entra bajo un paso de la OP abierto por el operario (realizadoPorUser/contModif) pero NO firmado (realizadoPor/vistoBueno/verifCheck); firmado = se omite.
- 2026-12-18 prueba real (OK de Carlos) en DESKTOP-S08AU11: NISTAZINC 2202608869 v5 paso 4.4.36 -> 113067 / 114136 / 144827 en master y OP 2700039515/2700039516. PR #204 fusionado.
- REGLA DE CARLOS 2026-12-18: en las filas de la OP NO debe quedar el usuario de quien actualiza (Registro muestra usuarioActualiza como si lo hubiera llenado; el servidor lo pone cuando algo cambia, tambien en la actualizacion del portal). 1.218.0 PR #205 (b1cfe08): guarda y devuelve usuarioActualiza/fechaActualiza. Siguiente > 1.218.0.
- Pendiente revisar: en ULCERAN 2202609730 (Ingresado) el arreglo automatico de predecesores (notasDependerPrep/predAutorizados) intento 2 MERGE seguidos al paso 109010 de NOTAS (depende 180998 y luego vacio); el cortafuegos los freno.
