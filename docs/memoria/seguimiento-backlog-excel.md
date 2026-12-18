---
name: seguimiento-backlog-excel
description: Cuadro «Seguimiento del mes» / SEGUIMIENTO BACKLOG de status-rmd y userscript: estructura, metas, dias habiles
---
- Un solo cálculo baseSeguimiento()/cuadroSeguimiento() en index.html: cuadro en la pestaña BACKLOG, «Copiar valores» (TSV para el Excel diario de Carlos en SharePoint) y Excel «Exportar seguimiento». Selector de mes (en curso / anterior «cerrado»).
- CUADRO (2026-12-02, Excel «SEGUIMIENTO BACKLOG» de Carlos; status-rmd PR #184 + userscript 1.172.0): filas Backlog P1/P2, Total backlog por día, Meta diaria backlog 8, Diferencia, Solicitudes del mes P1/P2, Total, Meta 1, Diferencia, Acumulado, Cambio masivo = NO COMPLEJO, Cambio complejo = COMPLEJO. Solo días hábiles L-V sin feriados nacionales Perú (StatusRmd.esLaborable, con Semana Santa). Copia val_seguimiento_cuadro v:2. «Meta» (no decir «jefatura», es interno): 180 en el mes.
- REGLA DE CARLOS 2026-12-07: autorizados en sábado, domingo o feriado van al SIGUIENTE día hábil; sin hábil después en el mes -> último hábil del mes (alDiaHabil, PR #192).
- Lista verde «Autorizados del backlog» (CLAVE_AUT): guardarAutAcum() une con lo guardado antes de guardar (una pestaña vieja pisaba datos).
- Prueba real de status-rmd en navegador: ir a status-rmd.vercel.app/api/no-existe (404 mismo origen), fetch raw del branch, <base href="/">, bloquear POST a supabase, document.write. Vista previa Vercel pide login.
