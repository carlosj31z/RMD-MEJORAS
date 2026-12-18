---
name: chatbot-configuraciones
description: Chatbot de configuraciones RMD (status-rmd /chatbot + ejecutor GitHub Actions): decisiones de Carlos
---
Detalle técnico en CLAUDE.md (sección Asistente de configuraciones) y chatbot/LEEME.md de status-rmd.
- Bot guiado SIN IA y gratis (opciones cerradas). Trato de usted, sin emojis, entiende pedidos escritos por palabras clave.
- Entra a SAP con la cuenta del analista (solo en secretos GitHub RMD_USERNAME/RMD_PASSWORD; nunca en otro lado).
- 2026-11-17 «Todo sin supervisión»: cambios y lecturas van directo; consultas libres al analista; CHATBOT_MODO=aprobacion frena.
- Tras guardar, «Actualizar RMD en Línea» (llega a la OP en proceso). Cambios en Ingresados o Autorizados.
- Producción no da el código del RMD: lote (u orden) o código de material, y SIEMPRE la etapa (FAB, ENV, REC, INS, ACO). El paso se indica por su número del registro (4.4.11; 4.4.11.1 = proceso menor). «Habilitar para PRODUCCION» = quitar la casilla Estado CC (estadoCC). «Habilitar el paso» clásico = cambiar predecesor.
- Enlaces: chat https://status-rmd.vercel.app/chatbot/whatsapp.html ; bandeja .../chatbot/index.html#bandeja (clave CHATBOT_CLAVE_ANALISTA).
- La sandbox de Claude NO llega a status-rmd.vercel.app ni a Supabase (proxy 403). Pendiente: primera escritura real; WhatsApp real: falta app de Meta.
