---
name: chatbot-configuraciones
description: Chatbot de configuraciones RMD (status-rmd /chatbot + ejecutor GitHub Actions): decisiones de Carlos y estado al 2026-12-31
---
Detalle técnico en CLAUDE.md (sección Asistente de configuraciones) y chatbot/LEEME.md de status-rmd.
- Bot guiado SIN IA de pago. Trato de usted, sin emojis. 2026-12-31 (pedido de Carlos: «tan inteligente como si tuviera una IA
  integrada»): entiende frases completas, errores de tipeo, correcciones en el resumen y preguntas frecuentes, y responde estado,
  vigente y flujo al instante con los datos de SAP de Status RMD. Queda a decisión de Carlos un intérprete con IA solo para lo que
  no entienda (de pago; necesita ANTHROPIC_API_KEY en Vercel); si lo pide, va apagado por defecto y en un PR aparte.
- Entra a SAP con la cuenta del analista (solo en secretos GitHub RMD_USERNAME/RMD_PASSWORD; nunca en otro lado).
- 2026-11-17 «Todo sin supervisión»: cambios y lecturas van directo; consultas libres al analista; CHATBOT_MODO=aprobacion frena.
- Tras guardar, «Actualizar RMD en Línea» (llega a la OP en proceso). Cambios en Ingresados o Autorizados.
- Producción no da el código del RMD: lote (u orden) o código de material, y SIEMPRE la etapa (FAB, ENV, REC, INS, ACO). El paso se indica por su número del registro (4.4.11; 4.4.11.1 = proceso menor). «Habilitar para PRODUCCION» = quitar la casilla Estado CC (estadoCC). «Habilitar el paso» clásico = cambiar predecesor.
- 2026-12-31: status-rmd PR #216 y RMD-MEJORAS PR #237 fusionados. El ejecutor usa el código de RMD que manda el asistente, el
  Chrome del servidor, sigue atento 5 min tras un aviso, termina en 1 s si no hay solicitudes y tiene «Autoprueba» de solo lectura
  (Run workflow). El aviso de Vercel a GitHub se perdía desde el 28/11 por el nombre viejo del repo (corregido); la bandeja ›
  «Diagnóstico del asistente» dice si falta GITHUB_DISPATCH_TOKEN.
- Enlaces: chat https://status-rmd.vercel.app/chatbot/whatsapp.html ; bandeja .../chatbot/index.html#bandeja (clave CHATBOT_CLAVE_ANALISTA).
- La sandbox de Claude NO llega a status-rmd.vercel.app ni a Supabase (proxy 403). Pendiente: primera escritura real (el RMD de
  pruebas 2202609013 ya no tiene versión Autorizada ni Ingresada: usar otro); WhatsApp real: falta app de Meta.
