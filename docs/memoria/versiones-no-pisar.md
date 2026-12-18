---
name: versiones-no-pisar
description: Mecanismo para que las versiones del userscript no se pisen: linea // INCLUYE, interfaz nueva-version, chequeo de GitHub
---
- Cada userscript lleva bajo `const VERSION` la linea `// INCLUYE: ...` (versiones que trae).
- Subir version con `rmd-automation interfaz nueva-version [--version x.y.z] [--juntar otro.js]` (sin CLI instalado: `$env:PYTHONPATH="src"; python -m rmd_automation.cli interfaz nueva-version`).
- Chequeo de GitHub «Versión del script» (.github/workflows/version-script.yml): version mayor que la base e INCLUYE con todo lo de la base. Logica: src/rmd_automation/versiones.py.
- Si dos hilos/personas usan el mismo numero de version, unificar en una mayor y rehacer encima de lo ya fusionado.
