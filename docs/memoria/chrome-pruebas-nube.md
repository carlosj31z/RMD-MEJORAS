---
name: chrome-pruebas-nube
description: Trabajar el portal RMD desde la nube (sin PC): que funciona y que no
---
- El portal SAP NO necesita VPN: el ejecutor del chatbot (GitHub Actions, Chromium headless, login IAS usuario+clave sin MFA, inyecta el userscript) entra desde la nube.
- La sandbox de Claude por defecto bloquea el dominio del portal (proxy 403), igual que status-rmd.vercel.app y Supabase. Hay un entorno de Claude con hosts del portal permitidos (medifarma-portal-prd-twuxor0u.cpp.cfapps.us10.hana.ondemand.com, ui5.sap.com, sapui5.hana.ondemand.com); login IAS: ao1k9k5jk.accounts.ondemand.com. Nunca guardar la clave de Carlos fuera de secretos.
- El repo es PUBLICO: no crear workflows que ejecuten scripts arbitrarios en SAP.
- 2026-12-18 Carlos: las pruebas del script NO deben depender de una PC. Guia: docs/pruebas_portal_nube.md y tampermonkey/pruebas/portal_nube.py.
