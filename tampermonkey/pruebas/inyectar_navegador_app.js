// Navegador de la app de Claude o consola del Chrome de pruebas: ejecutar en la página del portal (marco superior). Pone el cortafuegos (solo GET/HEAD/OPTIONS) en la
// página y en todos sus marcos e inyecta el userscript en ui5appruntime y en la página. Opciones antes de ejecutar: window.__rmdInyectar = { url, sha256, sinScript, sinCortafuegos }.
// Registro de lo frenado: window.__cortafuegosRMD.log. Al terminar, location.reload() (navegar al mismo enlace con # no recarga).
(async () => {
  const op = window.__rmdInyectar || {};
  const URL_SCRIPT = op.url || 'https://raw.githubusercontent.com/carlosj31z/RMD-MEJORAS/claude/rmd-automation-ingreso-vh53j1/tampermonkey/rmd-ui-mejoras.user.js';
  const res = {};

  if (!op.sinCortafuegos && !window.__cortafuegosRMD) {
    const log = [];
    // $batch de OData solo pasa si no lleva escrituras dentro
    const esEscritura = (m, u, cuerpo) => {
      m = String(m || 'GET').toUpperCase();
      if (m === 'GET' || m === 'HEAD' || m === 'OPTIONS') return false;
      if (/\$batch/.test(String(u)) && !/(POST|PUT|MERGE|PATCH|DELETE) /.test(String(cuerpo || ''))) return false;
      return true;
    };
    const instalar = (w) => {
      try { if (!w || w.__cortafuegosRMDLocal) return false; } catch (e) { return false; }
      try {
        const F = w.fetch;
        if (F) w.fetch = function (u, o) {
          const m = (o && o.method) || (u && typeof u === 'object' && u.method) || 'GET';
          const url = (u && typeof u === 'object' && u.url) || u;
          const cuerpo = o && typeof o.body === 'string' ? o.body : '';
          if (esEscritura(m, url, cuerpo)) {
            log.push({ t: new Date().toISOString(), via: 'fetch', m: String(m).toUpperCase(), u: String(url).slice(0, 200), cuerpo: cuerpo.slice(0, 300) });
            return Promise.reject(new Error('cortafuegos: escritura bloqueada'));
          }
          return F.apply(this, arguments);
        };
        const X = w.XMLHttpRequest && w.XMLHttpRequest.prototype;
        if (X) {
          const xo = X.open, xs = X.send;
          X.open = function (m, u) { this.__cfM = String(m).toUpperCase(); this.__cfU = String(u); return xo.apply(this, arguments); };
          X.send = function (b) {
            const cuerpo = typeof b === 'string' ? b : '';
            if (esEscritura(this.__cfM, this.__cfU, cuerpo)) {
              log.push({ t: new Date().toISOString(), via: 'xhr', m: this.__cfM, u: String(this.__cfU).slice(0, 200), cuerpo: cuerpo.slice(0, 300) });
              throw new Error('cortafuegos: escritura bloqueada');
            }
            return xs.apply(this, arguments);
          };
        }
        if (w.navigator && w.navigator.sendBeacon) {
          w.navigator.sendBeacon = function (u) { log.push({ t: new Date().toISOString(), via: 'beacon', m: 'POST', u: String(u).slice(0, 200) }); return false; };
        }
        w.__cortafuegosRMDLocal = true;
        return true;
      } catch (e) { return false; }
    };
    const recorrer = (w, prof) => {
      let n = instalar(w) ? 1 : 0;
      if (prof > 4) return n;
      let marcos = [];
      try { marcos = [...w.document.querySelectorAll('iframe, frame')]; } catch (e) { /* marco de otro origen */ }
      for (const f of marcos) { try { const cw = f.contentWindow; if (cw && cw.document) n += recorrer(cw, prof + 1); } catch (e) { /* marco de otro origen */ } }
      return n;
    };
    const estado = { log, marcos: 0, inicio: new Date().toISOString() };
    estado.marcos += recorrer(window, 0);
    // marcos nuevos (p. ej. rmd-vista-marco de la Edición rápida) o recargados
    estado.timer = setInterval(() => { try { estado.marcos += recorrer(window, 0); } catch (e) { /* marco en navegación */ } }, 300);
    window.__cortafuegosRMD = estado;
  }
  res.cortafuegos = window.__cortafuegosRMD ? { activo: true, marcos: window.__cortafuegosRMD.marcos } : { activo: false };
  if (op.sinScript) return res;

  const fr = [...document.querySelectorAll('iframe')].find((f) => /ui5appruntime/.test(f.src));
  if (!fr) return { ...res, error: 'No está el marco ui5appruntime: espera a que la app Configuración muestre «Ir».' };
  const w = fr.contentWindow;
  const fuente = await (await w.fetch(URL_SCRIPT, { cache: 'no-store' })).text();
  const sha = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(fuente)))].map((x) => x.toString(16).padStart(2, '0')).join('');
  res.url = URL_SCRIPT;
  res.version = (fuente.match(/^\/\/ @version\s+(\S+)/m) || [])[1] || null;
  res.sha256 = sha;
  if (op.sha256 && String(op.sha256).toLowerCase() !== sha) return { ...res, error: 'El SHA-256 no coincide con el esperado: no se inyecta.' };
  if (w.__rmdUiMejoras) return { ...res, error: 'El script ya está en la app: recarga la página antes de inyectar otra versión.' };
  // sourceURL: el código evaluado lleva nombre en las herramientas del navegador y en el medidor de rendimiento (medir_rendimiento_portal.js)
  const conNombre = fuente + '\n//# sourceURL=rmd-ui-mejoras.user.js';
  w.eval(conNombre);
  if (!window.__rmdSesionShell) window.eval(conNombre);
  await new Promise((r) => setTimeout(r, 1500));
  res.arrancoEnApp = !!w.__rmdUiMejoras;
  res.arrancoEnPagina = !!window.__rmdSesionShell;
  res.escriturasFrenadas = window.__cortafuegosRMD ? window.__cortafuegosRMD.log.length : null;
  return res;
})();
