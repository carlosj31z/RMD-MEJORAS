// Medidor de rendimiento del portal con y sin las mejoras. SOLO LEE: no pulsa nada ni escribe.
// Ejecutar en la página del portal (marco superior) ANTES de inyectar el script con inyectar_navegador_app.js (así ve también su arranque).
// Registra en la página y en el marco de la app (ui5appruntime):
//   - cuadros largos (long-animation-frame, > 50 ms) con el script y la función que los causó,
//   - lecturas de red (Resource Timing) de OData, $batch y del propio script,
//   - las pasadas y el tiempo por mejora del script (__rmdStats.perf).
// Uso (consola o herramienta de JavaScript del navegador):
//   __perfRMD.tramo('abrir RMD')            empieza un tramo; __perfRMD.fin() lo cierra y devuelve su resumen
//   await __perfRMD.hasta(() => condición, 30000)   espera una condición (devuelve ms o null)
//   await __perfRMD.cuadros(5000)           muestrea cuadros (requestAnimationFrame) durante 5 s: mediana, p95, máximo, saltos
//   await __perfRMD.reposo(20000)           tramo en reposo de 20 s (sin tocar nada)
//   __perfRMD.informe()                     todos los tramos medidos (JSON)
(() => {
  if (window.__perfRMD) return 'ya instalado';
  const P = { version: 2, loaf: [], tramos: [], actual: null };
  window.__perfRMD = P;
  const app = () => { const f = [...document.querySelectorAll('iframe')].find((x) => /ui5appruntime/.test(x.src)); try { return f && f.contentWindow && f.contentWindow.document ? f.contentWindow : null; } catch (e) { return null; } };
  const ahora = () => performance.now();
  // tiempo de un marco llevado al reloj de la página
  const aPagina = (w, t) => t + (w.performance.timeOrigin - performance.timeOrigin);
  const corto = (u) => String(u || '').replace(/^https?:\/\/[^/]+/, '').replace(/\?.*$/, (q) => (q.length > 90 ? q.slice(0, 90) + '…' : q)).slice(0, 180);
  const origenScript = (s) => {
    const u = String(s.url || ''), f = String(s.fn || '');
    if (/rmd-ui-mejoras|rmd-mejoras/.test(u)) return 'mejoras';
    if (/sap-ui-core|\/resources\/|library-preload|Component-preload|\.js$/.test(u)) return /Component-preload|\/mif\//.test(u) ? 'app' : 'ui5';
    if (!u && f) return 'eval:' + f;
    return u ? 'otro' : 'sin-url';
  };
  function observar(w, etiqueta) {
    if (!w || w.__perfRMDObs) return; w.__perfRMDObs = true;
    try {
      new w.PerformanceObserver((l) => l.getEntries().forEach((e) => P.loaf.push({
        w: etiqueta, t: aPagina(w, e.startTime), d: e.duration, b: e.blockingDuration || 0,
        estilo: e.styleAndLayoutStart ? e.startTime + e.duration - e.styleAndLayoutStart : 0,
        s: (e.scripts || []).map((s) => ({ inv: s.invoker, tipo: s.invokerType, url: s.sourceURL, fn: s.sourceFunctionName, d: s.duration, forzado: s.forcedStyleAndLayoutDuration || 0 })),
      }))).observe({ type: 'long-animation-frame', buffered: true });
    } catch (e) { P.sinLoaf = String(e && e.message || e); }
  }
  observar(window, 'pagina');
  const vigila = setInterval(() => { const w = app(); if (w) observar(w, 'app'); }, 250);
  P.detener = () => clearInterval(vigila);

  const perfScript = () => { const w = app(), s = w && w.__rmdStats, p = s && s.perf; if (!p) return null;
    const fn = {}; p.fn.forEach((x, k) => { fn[k] = { n: x.n, ms: x.ms, max: x.max }; });
    return { pasadas: p.pasadas, parciales: p.parciales, propias: p.propias, lecturas: { ...p.lecturas }, fn, ajusteTotalMs: s.ajusteTotalMs || 0, ajusteMax: s.ajusteMax || 0, pollMs: s.pollMs || 0, inicioMs: p.listo != null ? p.listo - p.inicio : null }; };
  const recursos = (t0, t1) => {
    const out = [];
    [[window, 'pagina'], [app(), 'app']].forEach(([w, et]) => { if (!w) return;
      w.performance.getEntriesByType('resource').forEach((r) => { const a = aPagina(w, r.startTime), z = aPagina(w, r.responseEnd || r.startTime + r.duration);
        if (z < t0 || a > t1) return; out.push({ w: et, a: Math.round(a - t0), z: Math.round(z - t0), d: Math.round(r.duration), kb: Math.round((r.transferSize || r.encodedBodySize || 0) / 1024), u: corto(r.name), tipo: r.initiatorType }); }); });
    return out.sort((x, y) => x.a - y.a);
  };
  // tiempo con al menos una lectura en curso y paralelismo medio (¿lecturas en serie o a la vez?)
  const ocupacionRed = (rs) => {
    const ev = []; rs.forEach((r) => { ev.push([r.a, 1]); ev.push([r.z, -1]); }); ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    let n = 0, ult = 0, ocupado = 0, area = 0; ev.forEach(([t, s]) => { if (n > 0) { ocupado += t - ult; area += n * (t - ult); } n += s; ult = t; });
    return { msConRed: Math.round(ocupado), paraleloMedio: ocupado ? Math.round((area / ocupado) * 10) / 10 : 0 };
  };
  const resumenLoaf = (t0, t1) => {
    const ls = P.loaf.filter((l) => l.t >= t0 && l.t <= t1), por = {}, fns = {};
    ls.forEach((l) => l.s.forEach((s) => { const o = origenScript(s); por[o] = (por[o] || 0) + s.d;
      const k = `${o} · ${s.fn || '?'} · ${s.inv || ''}`.slice(0, 160); fns[k] = (fns[k] || 0) + s.d; }));
    const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => [k, Math.round(v)]);
    return { cuadrosLargos: ls.length, msLargos: Math.round(ls.reduce((a, l) => a + l.d, 0)), msBloqueo: Math.round(ls.reduce((a, l) => a + l.b, 0)), maxCuadro: Math.round(Math.max(0, ...ls.map((l) => l.d))),
      msEstiloYDiseno: Math.round(ls.reduce((a, l) => a + l.estilo, 0)), porOrigen: top(por, 8), funciones: top(fns, 15) };
  };
  const delta = (a, b) => {
    if (!b) return null; const fn = []; Object.entries(b.fn).forEach(([k, x]) => { const y = (a && a.fn[k]) || { n: 0, ms: 0 }; const ms = x.ms - y.ms, n = x.n - y.n; if (n > 0 || ms > 0.5) fn.push([k, n, Math.round(ms * 10) / 10]); });
    fn.sort((x, y) => y[2] - x[2]);
    return { pasadas: b.pasadas - ((a && a.pasadas) || 0), parciales: b.parciales - ((a && a.parciales) || 0), propias: b.propias - ((a && a.propias) || 0), msPasadas: Math.round(b.ajusteTotalMs - ((a && a.ajusteTotalMs) || 0)),
      lecturas: b.lecturas, funciones: fn.slice(0, 20), inicioMs: b.inicioMs };
  };
  P.tramo = (nombre) => { if (P.actual) P.fin(); P.actual = { nombre, t0: ahora(), perf0: perfScript() }; return nombre; };
  P.fin = (extra) => {
    const a = P.actual; if (!a) return null; P.actual = null;
    const t1 = ahora(), rs = recursos(a.t0, t1), odata = rs.filter((r) => /odata|\$batch|\/MD|\/PASO|ERP|SRV/i.test(r.u));
    const res = { nombre: a.nombre, ms: Math.round(t1 - a.t0), cuadros: resumenLoaf(a.t0, t1), red: { lecturas: rs.length, odata: odata.length, kb: rs.reduce((x, r) => x + r.kb, 0), ...ocupacionRed(odata),
      lentas: odata.slice().sort((x, y) => y.d - x.d).slice(0, 12) }, script: delta(a.perf0, perfScript()), ...(extra || {}) };
    P.tramos.push(res); return res;
  };
  P.hasta = async (cond, ms = 30000, paso = 50) => { const t0 = ahora(); while (ahora() - t0 < ms) { try { if (cond(app(), window)) return Math.round(ahora() - t0); } catch (e) { /* sigue */ } await new Promise((r) => setTimeout(r, paso)); } return null; };
  // ocupado según UI5 (indicadores de carga visibles en la app)
  P.ocupado = () => { const w = app(); if (!w) return true; return [...w.document.querySelectorAll('.sapUiLocalBusyIndicator, .sapUiBusyIndicator, .sapMBusyDialog')].some((e) => e.getClientRects().length); };
  P.quieto = async (ms = 60000, calma = 600) => { const t0 = ahora(); let desde = null;
    while (ahora() - t0 < ms) { if (P.ocupado()) desde = null; else if (desde == null) desde = ahora(); else if (ahora() - desde >= calma) return Math.round(desde - t0); await new Promise((r) => setTimeout(r, 50)); } return null; };
  P.cuadros = (ms = 5000) => new Promise((ok) => {
    const w = app() || window, ts = []; const t0 = w.performance.now();
    const paso = (t) => { ts.push(t); if (t - t0 < ms) w.requestAnimationFrame(paso); else { const d = ts.slice(1).map((x, i) => x - ts[i]).sort((a, b) => a - b), q = (p) => Math.round(d[Math.min(d.length - 1, Math.floor(p * d.length))] || 0);
      ok({ cuadros: d.length, mediana: q(0.5), p95: q(0.95), max: Math.round(d[d.length - 1] || 0), saltados: d.filter((x) => x > 34).length, fps: Math.round((d.length / ms) * 1000) }); } };
    w.requestAnimationFrame(paso);
  });
  P.reposo = async (ms = 20000) => { P.tramo('reposo ' + Math.round(ms / 1000) + ' s'); const c = await P.cuadros(ms); return P.fin({ fotogramas: c }); };
  // DOM de la app: cuántos elementos hay (lo que recorre cada pasada)
  P.dom = () => { const w = app(); if (!w) return null; const d = w.document; return { elementos: d.getElementsByTagName('*').length, dialogos: d.querySelectorAll('.sapMDialog').length, filasTabla: d.querySelectorAll('tr').length, inputs: d.querySelectorAll('input').length, estilos: [...d.styleSheets].reduce((a, s) => { try { return a + s.cssRules.length; } catch (e) { return a; } }, 0) }; };
  P.informe = () => JSON.stringify({ version: P.version, dom: P.dom(), tramos: P.tramos, sinLoaf: P.sinLoaf || null });
  return 'medidor instalado';
})();
