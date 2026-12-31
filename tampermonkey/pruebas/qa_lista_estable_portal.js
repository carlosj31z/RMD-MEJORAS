// Lista principal estable (1.251.0) en el portal real, SOLO LECTURA. Antes: inyectar_navegador_app.js (cortafuegos + script) con
// localStorage 'rmdUiMejoras' del marco ui5appruntime con { agruparversiones: true, listaestable: true }. Ejecutar en la página (marco superior).
// Opciones: window.__qaLista = { descripcion: 'TAB', codigo: '22026' }. Devuelve un JSON con lo medido en cada fase y lo frenado por el cortafuegos.
(async () => {
  const op = window.__qaLista || {};
  const fr = [...document.querySelectorAll('iframe')].find((f) => /ui5appruntime/.test(f.src)); if (!fr) return { error: 'sin marco ui5appruntime' };
  const w = fr.contentWindow, d = w.document, core = w.sap.ui.getCore(), esperar = (ms) => new Promise((r) => setTimeout(r, ms));
  const hasta = async (f, ms = 60000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (f()) return true; } catch (e) { /* aún no */ } await esperar(250); } return false; };
  const btn = [...d.querySelectorAll('button')].find((b) => b.title === 'Exportar'), cb = btn && core.byId(btn.id.replace(/-(inner|img)$/, ''));
  const ctrl = cb && cb.mEventRegistry.press[0].oListener; if (!ctrl) return { error: 'sin controlador de la lista' };
  const tdom = [...d.querySelectorAll('table')].find((x) => x.id && /-listUl$/.test(x.id) && !x.closest('[role=dialog]')), t = core.byId(tdom.id.replace(/-listUl$/, ''));
  const fbDom = d.querySelector('.sapUiCompFilterBar'), fb = fbDom && core.byId(fbDom.id);
  const sc = (() => { for (let p = tdom.parentElement; p && p !== d.body; p = p.parentElement) { const cs = w.getComputedStyle(p); if (/(auto|scroll)/.test(cs.overflowY) && p.scrollHeight > p.clientHeight + 1) return p; } return d.scrollingElement; })();
  const st = () => JSON.parse(JSON.stringify(w.__rmdStats.listaEstable || {}));
  const medir = () => ({ filas: t.getItems().length, datos: (ctrl.getView().getModel('listMD').getData() || []).length, top: Math.round(sc.scrollTop), quitadas: w.__qaQuitadas, minFilas: w.__qaMin });
  const vigia = () => {
    const tb = tdom.querySelector('tbody'); w.__qaQuitadas = 0; w.__qaMin = t.getItems().length; if (w.__qaObs) w.__qaObs.disconnect();
    w.__qaObs = new w.MutationObserver((ms) => { ms.forEach((m) => m.removedNodes.forEach((x) => { if (x.tagName === 'TR' && !/NoData/.test(x.className)) w.__qaQuitadas++; })); w.__qaMin = Math.min(w.__qaMin, tb.querySelectorAll('tr.sapMLIB:not(.sapMListTblNoDataRow)').length); });
    w.__qaObs.observe(tb, { childList: true });
  };
  async function buscar(campos) {
    const f = ctrl.getView().getModel('oDataFilter'); f.setData({ ...f.getData(), code: '', description: '', ...campos });
    const lm = ctrl.getView().getModel('listMD'), ref = lm.getData(); fb.fireSearch();
    await hasta(() => lm.getData() !== ref && t.getItems().length > 0, 120000);
    let n = -1, quieto = 0; while (quieto < 3) { await esperar(1000); const k = (lm.getData() || []).length; quieto = k === n ? quieto + 1 : 0; n = k; }
  }
  async function mas(n) { for (let i = 0; i < n; i++) { const a = t.getItems().length; t._oGrowingDelegate.requestNewPage(); await hasta(() => t.getItems().length > a, 30000); await esperar(1500); } }
  async function latido() { const l0 = st().latidos || 0; await ctrl.onSearch(); await hasta(() => (st().latidos || 0) > l0, 60000); await esperar(3000); }
  async function fase(nombre, campos) {
    const r = { nombre };
    await buscar(campos); r.tras_ir = medir();
    await mas(2); r.tras_mas = medir();
    sc.scrollTop = sc.scrollHeight; await esperar(800);
    vigia(); r.antes_latido = medir(); r.stats0 = st();
    await latido(); r.tras_latido = medir();
    vigia(); await latido(); r.tras_2do_latido = medir(); r.stats = st();
    r.ok = r.tras_latido.filas === r.antes_latido.filas && r.tras_latido.minFilas > 0 && Math.abs(r.tras_latido.top - r.antes_latido.top) <= 4 && r.tras_2do_latido.filas === r.antes_latido.filas;
    return r;
  }
  const res = { version: w.__rmdStats && w.__rmdStats.version, fases: [] };
  res.fases.push(await fase('agrupada por descripción', { description: op.descripcion || 'TAB' }));
  res.fases.push(await fase('sin agrupar (código)', { code: op.codigo || '22026' }));
  res.agrupa = w.__rmdStats.agrupa || null;
  res.escriturasFrenadas = (window.__cortafuegosRMD && window.__cortafuegosRMD.log) || 'sin cortafuegos';
  return res;
})();
