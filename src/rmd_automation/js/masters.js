// Solo lectura: qué masters (MD) cambiaron en SAP desde la última sincronización de Status RMD.
// Se ejecuta dentro del marco de la app Configuración. Usa flujoProdDeMD (bloque FLUJO-PROD del userscript), que se carga antes.
// window.__masters.comparar(base) lee todo el maestro en su forma corta y lo compara con lo que tiene Status RMD.
// window.__masters.cambios()      lee solo lo que se movió desde la lectura anterior.
// Las dos devuelven { filas, quitadas, total, leidas }: filas = versiones distintas de la base, ya con todos sus
// datos (null si no cambió nada desde la lectura anterior).
(() => {
  const POR_PAGINA = 1000, MARGEN_MS = 3 * 60000, MAX_QUITADAS = 300;
  let modeloApp = null, indice = new Map(), marca = 0, prod = {}, usadas = new Map();

  function herramientas() {
    if (window.__mastersPrueba) return window.__mastersPrueba;
    const sap = window.sap;
    if (!modeloApp) {
      const Element = sap.ui.require('sap/ui/core/Element');
      const todos = Element && Element.registry ? Element.registry.all() : sap.ui.getCore().mElements || {};
      for (const id in todos) { const m = todos[id] && todos[id].getModel && todos[id].getModel('mainModelv2'); if (m) { modeloApp = m; break; } }
      if (!modeloApp) throw new Error('no encuentro el modelo de Configuración RMD');
    }
    const Filter = sap.ui.require('sap/ui/model/Filter') || sap.ui.model.Filter;
    const leer = (ruta, filters, urlParameters) => new Promise((ok, mal) => modeloApp.read(ruta, {
      filters, urlParameters, success: ok, error: (e) => mal(new Error(`el portal no respondió (${(e && e.statusCode) || 'sin código'})`)) }));
    return { leer, Filter };
  }

  const ms = (f) => { const d = f instanceof Date ? f : f ? new Date(f) : null; return d && !Number.isNaN(d.getTime()) ? d.getTime() : 0; };
  const t = (x) => (x === null || x === undefined ? '' : String(x).trim());
  const estadoDe = (md) => t(md.estadoIdRmd && md.estadoIdRmd.contenido);
  const claveDe = (md) => [t(md.codigo), t(md.codigoSolicitud), Number(md.version) || 0, t(md.nivelTxt)].join('|');
  const firma = (md) => [claveDe(md), estadoDe(md), md.estadoIdProceso_iMaestraId, ms(md.fechaActualiza), ms(md.fechaAutorizacion)].join('~');
  const CORTO = { $expand: 'estadoIdRmd', $select: 'mdId,mdIdVersionAnt,codigo,codigoSolicitud,version,nivelTxt,estadoIdProceso_iMaestraId,fechaRegistro,fechaActualiza,fechaAutorizacion,estadoIdRmd/contenido' };

  async function enParalelo(tareas, a = 4) {
    const out = new Array(tareas.length); let i = 0;
    await Promise.all(Array.from({ length: Math.min(a, tareas.length) }, async () => { while (i < tareas.length) { const k = i++; out[k] = await tareas[k](); } }));
    return out;
  }
  async function paginado(ruta, filtros, params, orden) {
    const { leer } = herramientas();
    const pagina = async (n) => (await leer(ruta, filtros, { ...params, $orderby: orden, $top: String(POR_PAGINA), $skip: String(n * POR_PAGINA) })).results || [];
    const total = Number(await leer(`${ruta}/$count`, filtros, {})) || 0, n = Math.max(1, Math.ceil(total / POR_PAGINA));
    const ps = await enParalelo(Array.from({ length: n }, (_, k) => () => pagina(k)));
    for (let k = n; ps[k - 1].length === POR_PAGINA; k++) ps.push(await pagina(k));
    return { filas: ps.flat(), total };
  }
  function anotar(md) {
    indice.set(String(md.mdId), { clave: claveDe(md), firma: firma(md), ant: md.mdIdVersionAnt ? String(md.mdIdVersionAnt) : '' });
    marca = Math.max(marca, Math.min(Date.now(), Math.max(ms(md.fechaActualiza), ms(md.fechaRegistro))));
  }

  // El portal guarda la Fecha Autorización con hora, o a las 00:00 UTC si solo se sabe el día.
  const diaDe = (f) => { const x = ms(f); if (!x) return ''; return new Date(x % 864e5 ? x - 5 * 3600e3 : x).toISOString().slice(0, 10); };
  const nombre = (x) => { const u = x.usuarioId; if (!u || !(u.usuario || u.nombre)) return ''; const n = window.__nombreDe(u); return n.completo + (n.inactivo ? ' (inactivo)' : ''); };
  function filaCompleta(md) {
    const a = md.mdIdVersionAnt && indice.get(String(md.mdIdVersionAnt)), vistas = new Set(), recetas = [];
    for (const r of (md.aReceta && md.aReceta.results) || []) {
      const m = t(r.recetaId && r.recetaId.Matnr).replace(/\D/g, ''), v = t(r.recetaId && r.recetaId.Verid);
      if (m && !vistas.has(`${m}|${v}`)) { vistas.add(`${m}|${v}`); recetas.push([m, v]); }
    }
    const idp = md.estadoIdProceso_iMaestraId, enFlujo = estadoDe(md) === 'Ingresado' && idp != null && Number(idp) !== 456;
    return {
      codigo: t(md.codigo), solicitud: t(md.codigoSolicitud), version: Number(md.version) || 0, etapa: t(md.nivelTxt), estado: estadoDe(md),
      anterior: a ? a.clave : '', principal: t(md.codigoversionprincipal), material: t(md.codDefectoReceta).replace(/\D/g, ''), desc: t(md.descripcion), recetas,
      fechaRegistro: ms(md.fechaRegistro) || null, fechaAutorizacion: diaDe(md.fechaAutorizacion), planta: t(md.sucursalId && md.sucursalId.contenido), seccion: t(md.areaRmdTxt),
      observacion: t(md.observacion), produccionEstado: idp == null ? '' : prod[idp] || t(md.estadoIdProceso && md.estadoIdProceso.contenido).toUpperCase(),
      flujo: enFlujo ? window.flujoProdDeMD(md, prod, nombre) : null,
    };
  }
  async function completas(ids) {
    const { leer, Filter } = herramientas(), lotes = [];
    for (let i = 0; i < ids.length; i += 25) lotes.push(ids.slice(i, i + 25));
    const rs = await enParalelo(lotes.map((l) => async () => (await leer('/MD', [new Filter({ filters: l.map((id) => new Filter('mdId', 'EQ', id)), and: false })], {
      $expand: 'estadoIdRmd,sucursalId,aReceta/recetaId,estadoIdProceso,destinatariosMD/usuarioId,aStatusProceso', $top: '100' })).results || []));
    return rs.flat();
  }

  /**
   * base: { filas: [[clave, estado, Producción Estado]…], generado (ms) } de Status RMD.
   * Trae los masters que no están en la base, los que tienen otro estado y los que se guardaron después de esa sincronización.
   */
  async function comparar(base) {
    const { filas, total } = await paginado('/MD', [], CORTO, 'mdId');
    if (!filas.length || filas.length < total * 0.98) throw new Error('el maestro llegó incompleto');
    // Texto de «Producción Estado» de cada estado del proceso: el que ya usa Status RMD en los masters sin cambios.
    const deBase = new Map(base.filas.map((f) => [f[0], f])), votos = {};
    for (const md of filas) {
      const b = deBase.get(claveDe(md)), id = md.estadoIdProceso_iMaestraId;
      if (b && b[2] && id != null && ms(md.fechaActualiza) < base.generado) { votos[id] = votos[id] || {}; votos[id][b[2]] = (votos[id][b[2]] || 0) + 1; }
    }
    prod = Object.fromEntries(Object.entries(votos).map(([id, v]) => [id, Object.entries(v).sort((a, b) => b[1] - a[1])[0][0]]));
    const previas = indice;
    indice = new Map(); marca = 0; filas.forEach(anotar);
    const claves = new Set(), pedir = [];
    let distintas = new Map();
    for (const md of filas) {
      const clave = claveDe(md), b = deBase.get(clave), id = String(md.mdId), p = prod[md.estadoIdProceso_iMaestraId];
      claves.add(clave);
      const nueva = !b || b[1] !== estadoDe(md) || (b[2] && p && b[2] !== p) || Math.max(ms(md.fechaActualiza), ms(md.fechaRegistro)) >= base.generado - MARGEN_MS;
      if (!nueva || !t(md.nivelTxt)) continue; // sin etapa no entra a Status RMD
      const igual = previas.get(id);
      if (usadas.has(id) && igual && igual.firma === firma(md)) distintas.set(id, usadas.get(id)); else pedir.push(id);
    }
    for (const md of await completas(pedir)) distintas.set(String(md.mdId), filaCompleta(md));
    usadas = distintas;
    let quitadas = [...deBase.keys()].filter((k) => !claves.has(k));
    if (quitadas.length > MAX_QUITADAS) quitadas = [];
    window.__masters.quitadas = quitadas;
    return salida(total, pedir.length, true);
  }

  /** Lo guardado, registrado o cambiado de estado desde la última lectura (con unos minutos de margen por los relojes). */
  async function cambios() {
    const { leer, Filter } = herramientas(), desde = new Date(marca - MARGEN_MS), F = (c) => new Filter(c, 'GE', desde);
    const [md, tz] = await Promise.all([
      leer('/MD', [new Filter({ filters: [F('fechaActualiza'), F('fechaRegistro')], and: false })], { ...CORTO, $orderby: 'mdId', $top: '1000' }),
      leer('/MD_TRAZABILIDAD', [F('fechaRegistro')], { $select: 'mdId_mdId,fechaRegistro', $top: '1000' }).catch(() => ({ results: [] })),
    ]);
    const cortas = md.results || [], ya = new Set(cortas.map((x) => String(x.mdId)));
    const otros = [...new Set((tz.results || []).map((x) => String(x.mdId_mdId || '')).filter((x) => x && !ya.has(x)))];
    for (let i = 0; i < otros.length; i += 40) {
      cortas.push(...((await leer('/MD', [new Filter({ filters: otros.slice(i, i + 40).map((id) => new Filter('mdId', 'EQ', id)), and: false })], { ...CORTO, $top: '100' })).results || []));
    }
    const pedir = cortas.filter((x) => { const p = indice.get(String(x.mdId)); return !p || p.firma !== firma(x); });
    const quitar = [];
    for (const x of pedir) { const p = indice.get(String(x.mdId)); if (p && p.clave !== claveDe(x)) quitar.push(p.clave); }
    const filas = await completas(pedir.map((x) => String(x.mdId)));
    pedir.forEach(anotar);
    for (const x of filas) usadas.set(String(x.mdId), filaCompleta(x));
    if (quitar.length) window.__masters.quitadas = [...new Set([...window.__masters.quitadas, ...quitar])];
    return salida(indice.size, pedir.length);
  }
  const salida = (total, leidas, todo = false) => ({ filas: todo || leidas ? [...usadas.values()] : null, quitadas: window.__masters.quitadas, total, leidas });
  window.__masters = { comparar, cambios, quitadas: [] };
})();
