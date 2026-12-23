// Lote virtual: recorre el RMD en el orden en que se fabrica y simula el lote (recipientes, equipos, insumos, predecesores).
// Función pura, sin DOM ni red. Recibe el paquete del RMD (el mismo de la plantilla / borrador: rmd, arbol, catalogo, docs, tipos),
// el trabajo a simular (por defecto el árbol de SAP) y el núcleo del editor (ppNucleo del userscript), del que reutiliza las reglas
// de revisión (avisos), la numeración y la lectura de equipos y capacidades.
function loteVirtual(paq, trabajo, PPN, opc = {}) {
  const W = trabajo || paq.arbol, base = paq.arbol.estructuras, vivos = (l) => (l || []).filter((x) => !x.quitado);
  const up = (t) => String(t == null ? '' : t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  const N = (t) => PPN.normalizar(t), num = (v) => { const n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return Number.isFinite(n) ? n : null; };
  const ESTR = PPN.TIPO;
  // ---- reglas del editor (las mismas de la Edición rápida y la plantilla)
  let AV = new Map();
  try {
    const cat = paq.catalogo || {}, bus = cat.pasos ? PPN.crearBuscador(PPN.desempacarPasos(cat)) : null;
    const etq = new Map((cat.etq || []).map(([id, n]) => [id, n])), miembros = new Map();
    String(cat.utensilios || '').split('\n').filter(Boolean).forEach((l) => { const [, c, d, g] = l.split('\t'); if (g) { if (!miembros.has(g)) miembros.set(g, []); miembros.get(g).push([c, d]); } });
    AV = PPN.avisos(JSON.parse(JSON.stringify(W)), { buscador: bus, etiquetas: etq, base, dt: true, planta: paq.rmd.planta, etapa: paq.rmd.etapa,
      docs: PPN.mapaDocs(paq.docs), equipos: { catalogo: cat, miembros }, lm: opc.lm || null });
  } catch (e) { AV = new Map(); }
  const numeros = PPN.numerar(W.estructuras, base);
  const est = [...W.estructuras].sort(PPN.porOrden);

  // ---- receta (en su unidad)
  const receta = new Map();
  est.forEach((e) => vivos(e.insumos).forEach((i) => { if (i.comp && !receta.has(i.comp)) receta.set(i.comp, { comp: i.comp, desc: i.desc || i.mat || i.comp, cant: num(i.cantNueva != null && i.cantNueva !== '' ? i.cantNueva : i.cant), um: i.um || '', usado: 0, separado: 0, pasos: [] }); }));

  // ---- lista de equipos y utensilios del RMD
  const lista = [];
  est.forEach((e) => ['equipos', 'utensilios'].forEach((k) => vivos(e[k]).forEach((x) => {
    const d = PPN.eqDesc(x.desc || ''); lista.push({ id: x.id, desc: x.desc || '', codigo: x.ref || x.codigo || '', clase: k === 'equipos' ? 'equipo' : 'utensilio', grupo: !!(x.agrupadorId && !x.utensilioId), tipo: d.tipo, toks: d.toks, cap: d.cap, usos: [] });
  })));
  const comunes = (a, b) => a.filter((w) => b.includes(w)).length;
  const equipoDe = (m) => {
    const c = lista.filter((x) => x.tipo === m.tipo && (!m.cap || !x.cap || (m.cap.mag === x.cap.mag && Math.abs(m.cap.n - x.cap.n) < 1e-6)));
    if (!c.length) return [];
    const pt = c.map((x) => comunes(x.toks, m.toks || []) + (m.cap && x.cap ? 2 : 0)), mx = Math.max(...pt);
    return c.filter((x, i) => pt[i] === mx);
  };

  // ---- recipientes
  const recip = new Map();                                  // clave -> { clave, nombre, tipo, cap (L eq.), capTxt, vol, items: Map desc -> vol, max, pasos }
  const nombreTipo = { OLLA: 'Olla', TANQUE: 'Tanque', MARMITA: 'Marmita', REACTOR: 'Reactor', LICUADORA: 'Licuadora', BALDE: 'Balde', JARRA: 'Jarra', PROBETA: 'Probeta', BEAKER: 'Beaker', TAZON: 'Tazón', BOMBO: 'Bombo', MEZCLADOR: 'Mezclador', TOLVA: 'Tolva', HOMOGENIZADOR: 'Homogenizador', EMULSIONADOR: 'Emulsionador', RECIPIENTE: 'Recipiente' };
  let ultimoDeTipo = new Map();
  const recipiente = (tipo, cap, texto) => {
    let c = cap;
    if (!c) { const r = ultimoDeTipo.get(tipo); if (r) return r; const eq = lista.find((x) => x.tipo === tipo && x.cap); if (eq) c = eq.cap; }
    const clave = tipo + (c ? ' ' + c.mag + c.n : '');
    let r = recip.get(clave);
    if (!r) { r = { clave, tipo, nombre: `${nombreTipo[tipo] || tipo}${c ? ' ' + (c.mag === 'v' ? `${+c.n.toFixed(3)} L` : `${+c.n.toFixed(3)} kg`) : ''}`, texto: texto || '', cap: c ? c.n : null, capMag: c ? c.mag : null, vol: 0, items: new Map(), max: 0, pasos: [] }; recip.set(clave, r); }
    ultimoDeTipo.set(tipo, r); return r;
  };
  // volumen equivalente (L): líquidos por su volumen, sólidos por su masa / 1.4 (se disuelven o se acomodan en el líquido)
  const DENS_SOLIDO = 1.4;
  const umSimple = (um) => { const u = up(um).replace(/[^A-Z]/g, ''); if (/^KG/.test(u)) return 'KG'; if (/^MG/.test(u)) return 'MG'; if (/^G/.test(u)) return 'G'; if (/^ML/.test(u)) return 'ML'; if (/^L/.test(u)) return 'L'; return u; };
  const litros = (c, um) => { if (c == null) return null; const u = umSimple(um); return u === 'L' ? c : u === 'ML' ? c / 1000 : u === 'KG' ? c / DENS_SOLIDO : u === 'G' ? c / 1000 / DENS_SOLIDO : u === 'MG' ? c / 1e6 / DENS_SOLIDO : null; };
  const enRecetaUm = (c, um, rum) => { const a = umSimple(um), b = umSimple(rum); if (a === b) return c; const f = { KG: ['m', 1000], G: ['m', 1], MG: ['m', 0.001], L: ['v', 1], ML: ['v', 0.001] }; const p = f[a], q = f[b]; return p && q && p[0] === q[0] ? (c * p[1]) / q[1] : null; };
  const poner = (r, desc, v) => { if (!r || !v) return; r.vol += v; r.items.set(desc, (r.items.get(desc) || 0) + v); r.max = Math.max(r.max, r.vol); };
  const mover = (de, a) => { if (!de || !a || de === a || !de.vol) return 0; const v = de.vol; de.items.forEach((x, d) => poner(a, d, x)); de.items = new Map(); de.vol = 0; ubic.forEach((r, k) => { if (r === de) ubic.set(k, a); }); return v; };
  const aplicado = { vol: 0 };
  const vaciar = (r) => { if (!r || !r.vol) return 0; const v = r.vol; aplicado.vol += v; r.items = new Map(); r.vol = 0; return v; };
  const ubic = new Map();                                   // paso -> recipiente donde está hoy su mezcla
  const usado = { vol: 0 };
  const retirar = (r) => { const v = r.vol; usado.vol += v; r.items = new Map(); r.vol = 0; ubic.forEach((q, k) => { if (q === r) ubic.delete(k); }); return v; };
  // recipientes que nombra un texto, con su artículo y preposición: «EN UNA OLLA … DE 50 L» (nueva), «DEL TANQUE…» (de), «A LA OLLA…» (a),
  // «CON AYUDA DE UNA JARRA…» (herramienta: no recibe nada)
  const RX_CONT = /^(OLLA|TANQUE|MARMITA|REACTOR|LICUADORA|BALDE|JARRA|PROBETA|BEAKER|TAZON|BOMBO|MEZCLADOR|TOLVA|RECIPIENTE|CONTENEDOR|BIDON|HOMOGENIZADOR|EMULSIONADOR)/;
  const UNI_CAP = { L: ['v', 1], LT: ['v', 1], LTS: ['v', 1], LITRO: ['v', 1], LITROS: ['v', 1], ML: ['v', 0.001], KG: ['m', 1], KGS: ['m', 1] };
  const CORTE_CAP = new Set(['SEGUN', 'POR', 'PARA', 'HASTA', 'Y', 'E', 'O', 'COLOCAR', 'INCORPORAR', 'AGREGAR', 'ADICIONAR', 'DISOLVER', 'MEZCLAR', 'LUEGO', 'AGITAR', 'PESAR', 'TRASVASAR', 'USANDO', 'CON']);
  function contenedores(texto) {
    const u = up(texto).replace(/\bC\s*\/\s*/g, 'CON '), out = [], rx = /\d+(?:[.,]\d+)?|[A-Z]+|[,;:.()]/g; const w = []; let mm;
    while ((mm = rx.exec(u))) w.push({ t: mm[0], pos: mm.index });
    for (let i = 0; i < w.length; i++) {
      const m = RX_CONT.exec(w[i].t); if (!m || (w[i].t.length > m[1].length + 2 && !/^(MEZCLADORA|RECIPIENTES|CONTENEDORES|TANQUES|OLLAS|BALDES|JARRAS)$/.test(w[i].t))) continue;
      const tipo = m[1], pr = (k) => (w[i - k] ? w[i - k].t : '');
      let herramienta = false; for (let k = 1; k <= 5 && w[i - k]; k++) { const t = w[i - k].t; if (/^[,;:.]$/.test(t)) break; if (t === 'AYUDA' || t === 'USANDO' || t === 'MEDIANTE') herramienta = true; }
      const art = /^(UN|UNA|UNAS|UNOS)$/.test(pr(1)) ? 'nuevo' : /^(EL|LA|LOS|LAS|DEL|AL)$/.test(pr(1)) ? 'mismo' : '';
      const p1 = pr(1), p2 = pr(2), p3 = pr(3);
      const prep = p1 === 'DEL' || (p1 === 'LA' && (p2 === 'DE' || p2 === 'DESDE')) || p2 === 'DESDE' ? 'de'
        : p1 === 'AL' || (p1 === 'LA' && (p2 === 'A' || p2 === 'HACIA')) || p2 === 'HACIA' ? 'a'
        : p1 === 'EN' || p2 === 'EN' || (p3 === 'EN' && /^(DE|LA|EL)$/.test(p1) === false) ? 'en' : '';
      let cap = null, fin = i;
      for (let j = i + 1; j < w.length && j <= i + 14; j++) {
        const t = w[j].t; if (/^[,;:]$/.test(t) || (CORTE_CAP.has(t) && !(t === 'CON' && w[j + 1] && w[j + 1].t === 'AGITADOR'))) break; fin = j;
        const n = /^\d+(?:[.,]\d+)?$/.test(t) && w[j + 1] && UNI_CAP[w[j + 1].t]; if (n) { const [mag, f] = UNI_CAP[w[j + 1].t]; cap = { n: parseFloat(t.replace(',', '.')) * f, mag }; fin = j + 1; break; }
      }
      out.push({ tipo: tipo === 'CONTENEDOR' || tipo === 'BIDON' ? 'RECIPIENTE' : tipo, cap, herramienta, art, prep, pos: w[i].pos, texto: u.slice(w[i].pos, w[fin] ? w[fin].pos + w[fin].t.length : undefined).trim() });
    }
    return out;
  }
  // paso al que va la mezcla: «SOBRE LA MEZCLA DEL PASO 4.4.7», «AL PASO 4.4.10»; fuentes: «LA MEZCLA DEL PASO 4.4.8» antes del destino
  const RX_OBJ = /\b(?:SOBRE|AL|A|HACIA)\s+(?:(?:LA|EL|LOS|LAS)\s+)?(?:(?:MEZCLA|SOLUCION|SUSPENSION|PREPARACION|CONTENIDO|DISPERSION)\s+(?:DEL|DE LA|DE)\s+)?(?:EL\s+)?PASO\s*(?:N\W{0,2}\s*)?(\d+(?:\.\d+){1,4})/;
  const RX_ANT = /\b(?:SOBRE|AL|A)\s+(?:(?:LA|EL)\s+)?(?:(?:MEZCLA|SOLUCION|SUSPENSION|PREPARACION|DISPERSION)\s+(?:DEL\s+)?)?(?:PASO\s+)?ANTERIOR\b/;
  function objetivo(texto, i) {
    const u = up(texto), m = RX_OBJ.exec(u);
    if (m) return { num: m[1], fuentes: refs(u.slice(0, m.index)) };
    if (i != null && RX_ANT.test(u)) { for (let j = i - 1; j >= 0; j--) if (ubic.has(pasos[j].p.id)) return { num: pasos[j].num, fuentes: [], anterior: true }; }
    return null;
  }

  // ---- pasos en el orden del lote
  const pasos = [];
  est.forEach((e) => {
    const listas = e.tipo === ESTR.PROCESOS ? [...vivos(e.etiquetas)].sort(PPN.porOrden).map((t) => ({ t, l: vivos(t.pasos) })) : [{ t: null, l: vivos(e.pasos) }];
    listas.forEach(({ t, l }) => [...l].sort(PPN.porOrden).forEach((p) => pasos.push({ p, estr: e, etq: t, num: numeros.get(p.id) || '' })));
  });
  const pos = new Map(pasos.map((x, i) => [x.p.id, i])), porNum = new Map(pasos.filter((x) => x.num).map((x) => [x.num, x]));
  const pmDe = new Map(); pasos.forEach((x) => vivos(x.p.pm).forEach((m) => pmDe.set(m.id, x.p.id)));
  const refs = (t) => [...up(t).matchAll(/\bPASO\s*(?:N\W{0,2}\s*)?(\d+(?:\.\d+){1,4})/g)].map((m) => m[1]);
  const RX_MIN = /\b(?:NO MENOS DE|MINIMO|POR|DURANTE|APROX(?:IMADAMENTE)?\.?)\s+(\d+(?:[.,]\d+)?)\s*(?:A\s+\d+\s*)?(MINUTOS?|MIN|HORAS?|HRS?|H)\b/g;
  const minutos = (t) => { let s = 0; const u = up(t); for (const m of u.matchAll(RX_MIN)) { if (/CADA\s*$/.test(u.slice(0, m.index))) continue; const n = num(m[1]); if (n != null) s += /^H/.test(m[2]) ? n * 60 : n; } return s; };

  const frenos = [];
  const freno = (i, nivel, clase, texto, extra) => { const f = { paso: i, nivel, clase, texto, ...(extra || {}) }; frenos.push(f); pasos[i].frenos.push(f); return f; };
  const estados = [];
  let tiempo = 0;

  pasos.forEach((x, i) => {
    const p = x.p; x.frenos = []; x.efectos = []; x.minutos = 0; x.equipos = new Set();
    const tx = up(p.texto), n = N(p.texto);
    // predecesor
    const dep = p.dt && p.dt.dep;
    if (dep) {
      const j = pos.has(dep) ? pos.get(dep) : pmDe.has(dep) ? pos.get(pmDe.get(dep)) : null;
      const yaRegla = (AV.get(p.id) || []).some((a) => a.k === 'pred' && a.nivel === 'error');
      if (j == null) { if (!yaRegla) freno(i, 'revisar', 'pred', 'Su predecesor ya no está en el RMD: revisa de qué paso debe depender.'); }
      else if (j >= i) { if (!yaRegla) freno(i, 'falla', 'pred', `Depende del paso ${pasos[j].num || 'posterior'}, que en el lote ocurre después: este paso quedaría bloqueado.`, { ir: j }); }
      else { x.dep = j; if (j < i - 1 && pasos[i - 1] && x.etq && pasos[j].etq !== x.etq) x.desde = j; else if (j < i - 1) x.desde = j; }
    }
    // equipos que nombra el paso (se encienden) y recipientes (dónde cae cada insumo)
    const textos = [p.texto, ...vivos(p.pm).filter((m) => !m.insumo).map((m) => m.texto)];
    textos.forEach((t) => PPN.eqMenciones(t).forEach((m) => equipoDe(m).forEach((q) => { x.equipos.add(q.id); if (!q.usos.includes(i)) q.usos.push(i); })));
    const conts = contenedores(p.texto), separar = PPN.esPasoSeparar(p.texto), total = PPN.esPasoTotal(p.texto);
    const iTras = tx.search(/\b(TRASVASAR|TRANSFERIR|TRASLADAR|VACIAR|DESCARGAR)\b/);
    const enUso = conts.filter((c) => !c.herramienta);
    const cDest = enUso.find((c) => c.prep !== 'de' && (iTras < 0 || c.pos < iTras)) || null;
    let destino = cDest ? recipiente(cDest.tipo, cDest.cap, cDest.texto) : null;
    if (cDest && cDest.art === 'nuevo' && destino.vol) { const v = retirar(destino); x.efectos.push({ k: 'retirar', de: destino.clave, vol: v }); }
    // trasvase («TRASVASAR EL CONTENIDO DEL TANQUE … A LA OLLA …»): al inicio, o al final si va después de lo que se prepara («…, LUEGO TRASVASAR»)
    let trasFinal = null;
    if (iTras >= 0) {
      const cA = enUso.find((c) => c.pos > iTras && (c.prep === 'a' || c.prep === 'en')) || enUso.find((c) => c.pos > iTras && c.prep !== 'de');
      const cDe = enUso.find((c) => c.prep === 'de' && c !== cA);
      if (cA) {
        const a = recipiente(cA.tipo, cA.cap, cA.texto);
        if (cDest && cDest.pos < iTras) trasFinal = a;
        else {
          const de = cDe ? recipiente(cDe.tipo, cDe.cap, cDe.texto) : null;
          if (/\bTERMINAD[OA] DE APLICAR\b|\bUNA VEZ APLICAD[OA]\b/.test(n) && a.vol) { const v = vaciar(a); x.efectos.push({ k: 'aplicar', de: a.clave, vol: v }); }
          if (de && de !== a) { const v = mover(de, a); if (v) x.efectos.push({ k: 'mover', de: de.clave, a: a.clave, vol: v }); }
          destino = a;
        }
      }
    }
    // «INCORPORAR LA MEZCLA DEL PASO 4.4.8 SOBRE LA MEZCLA DEL PASO 4.4.7» / «AGREGAR AL PASO 4.4.10» / «INCORPORAR SOBRE EL PASO 4.4.7 LO SIGUIENTE»
    { const ob = objetivo(p.texto, i);
      if (ob) {
        const obj = porNum.get(ob.num), r = obj && ubic.get(obj.p.id);
        if (!obj) freno(i, 'revisar', 'ref', `Cita el paso ${ob.num}, que no existe en el RMD.`);
        else if (r) { ob.fuentes.forEach((f) => { const q = porNum.get(f), de = q && ubic.get(q.p.id); const v = mover(de, r); if (v) x.efectos.push({ k: 'mover', de: de.clave, a: r.clave, vol: v }); }); if (!cDest) destino = r; else trasFinal = trasFinal || r; }
      } }
    // recubrir / aplicar: la suspensión del recipiente más lleno pasa al bombo
    if (/\bRECUBRIR\b|\bAPLICAR LA (SUSPENSION|SOLUCION)\b|\bATOMIZAR\b/.test(n)) {
      const r = [...recip.values()].filter((y) => y.tipo !== 'BOMBO' && y.vol > 0).sort((a, b) => b.vol - a.vol)[0];
      const v = vaciar(r); if (v) x.efectos.push({ k: 'aplicar', de: r.clave, vol: v });
    }
    // procesos menores: insumos, enjuagues e incorporaciones
    let mano = [], enjuague = false;
    const llevar = (r, lote) => lote.forEach((it) => poner(r, it.desc, it.vol));
    vivos(p.pm).forEach((m) => {
      if (m.insumo) {
        const c = num(m.cant), ri = receta.get(m.comp), desc = (ri && ri.desc) || m.texto || m.mat || m.comp, v = litros(c, m.um);
        const ef = { k: 'insumo', pm: m.id, comp: m.comp, desc, cant: c, um: m.um || '', vol: v, separado: separar };
        x.efectos.push(ef);
        if (ri && c != null) {
          const enR = enRecetaUm(c, m.um, ri.um);
          if (enR == null) freno(i, 'revisar', 'unidad', `${desc}: el paso usa ${m.um} y la receta ${ri.um}; no se pueden sumar.`, { pm: m.id });
          else if (separar) ri.separado += enR;
          else if (!total) { const antes = ri.usado; ri.usado += enR; ri.pasos.push(i); ef.enReceta = enR;
            const tope = Math.max(ri.cant || 0, ri.separado);
            if (tope && ri.usado > tope * 1.02 && antes <= tope * 1.02) {
              const veces = ri.usado / tope;
              freno(i, veces >= 2 ? 'falla' : 'revisar', 'receta', `${desc}: con este paso ya se usan ${fmt(ri.usado)} ${ri.um} y la receta tiene ${fmt(ri.cant)} ${ri.um}${veces >= 2 ? ` (${veces >= 10 ? fmt(Math.round(veces)) + ' veces' : fmt(veces) + ' veces'} la receta)` : ''}.`, { pm: m.id, comp: m.comp });
            } }
        } else if (!ri && m.comp) freno(i, 'revisar', 'receta', `${desc} no está en la receta del RMD.`, { pm: m.id });
        if (separar || v == null) return;
        if (enjuague) mano.push({ desc, vol: v }); else if (destino) poner(destino, desc, v); else mano.push({ desc, vol: v });
        return;
      }
      const t = up(m.texto), nm = N(m.texto);
      x.minutos += minutos(m.texto);
      if (/^ENJUAG/.test(nm)) { enjuague = true; return; }
      const ob = /\b(INCORPORAR|ANADIR|AGREGAR|ADICIONAR|VERTER|TRASVASAR)\b/.test(nm) ? objetivo(m.texto, i) : null;
      let a = null;
      if (ob) { const obj = porNum.get(ob.num); a = obj ? ubic.get(obj.p.id) : null; if (!obj) freno(i, 'revisar', 'ref', `Un proceso menor cita el paso ${ob.num}, que no existe en el RMD.`, { pm: m.id }); }
      else if (/\b(INCORPORAR|ANADIR|AGREGAR|ADICIONAR|VERTER)\b/.test(nm) && /\bSOBRE\b/.test(nm)) { const cm = contenedores(m.texto).find((c) => !c.herramienta && c.pos > up(m.texto).indexOf('SOBRE')); if (cm) a = recipiente(cm.tipo, cm.cap, cm.texto); }
      if (a) {
        if (destino && destino !== a && destino.vol) { const v = mover(destino, a); x.efectos.push({ k: 'mover', de: destino.clave, a: a.clave, vol: v }); }
        if (mano.length) { llevar(a, mano); x.efectos.push({ k: 'enjuague', a: a.clave, vol: mano.reduce((s, y) => s + y.vol, 0) }); mano = []; }
        enjuague = false;
      }
    });
    if (mano.length) { const r = destino || recipiente('RECIPIENTE', null, 'recipiente'); llevar(r, mano); if (!destino) destino = r; }
    if (trasFinal && destino && trasFinal !== destino) { const v = mover(destino, trasFinal); if (v) x.efectos.push({ k: 'mover', de: destino.clave, a: trasFinal.clave, vol: v }); destino = trasFinal; }
    x.minutos += minutos(p.texto);
    if (destino) { ubic.set(p.id, destino); if (!destino.pasos.includes(i)) destino.pasos.push(i); x.recipiente = destino.clave; }
    // desbordes
    recip.forEach((r) => {
      if (!r.cap || r.capMag !== 'v' && r.capMag !== 'm') return;
      const cap = r.cap, ll = r.vol / cap;                 // en kg se toma 1 kg ≈ 1 L
      if (ll > 1.5 && !r.desbordo) { r.desbordo = true; freno(i, 'falla', 'desborde', `${r.nombre}: llegaría a ${fmt(r.vol)} L de ${fmt(cap)} L (${fmt(Math.round(ll * 100))} %). El recipiente se desborda.`, { recipiente: r.clave }); }
      else if (ll > 1.02 && !r.lleno && !r.desbordo) { r.lleno = true; freno(i, 'revisar', 'lleno', `${r.nombre}: llegaría a ${fmt(r.vol)} L de ${fmt(cap)} L. Revisa la capacidad o las cantidades.`, { recipiente: r.clave }); }
    });
    // reglas del editor del paso y de sus procesos menores
    [[p.id, null], ...vivos(p.pm).map((m) => [m.id, m])].forEach(([id, m]) => (AV.get(id) || []).forEach((a) => {
      if (a.nivel === 'info') return;
      freno(i, a.nivel === 'error' ? 'falla' : 'revisar', 'regla:' + (a.k || ''), a.texto, { pm: m ? m.id : null, regla: true });
    }));
    tiempo += x.minutos; x.tiempo = tiempo;
    estados.push({ r: [...recip.values()].map((r) => ({ clave: r.clave, vol: r.vol, items: [...r.items] })), rec: [...receta.values()].map((r) => [r.comp, r.usado]), aplicado: aplicado.vol });
  });

  // avisos del editor que no son de un paso (equipos de la lista, receta)
  const sueltos = [];
  AV.forEach((l, id) => { if (pos.has(id) || pmDe.has(id)) return; l.forEach((a) => { if (a.nivel !== 'info') sueltos.push({ nivel: a.nivel === 'error' ? 'falla' : 'revisar', clase: 'regla:' + (a.k || ''), texto: a.texto, id }); }); });
  // al final: lo que falta de la receta
  receta.forEach((r) => {
    const usado = Math.max(r.usado, r.separado);
    if (r.cant && usado < r.cant * 0.98 && usado > 0) sueltos.push({ nivel: 'revisar', clase: 'receta', texto: `${r.desc}: en los pasos se usan ${fmt(usado)} ${r.um} y la receta tiene ${fmt(r.cant)} ${r.um}.`, comp: r.comp });
    else if (r.cant && !usado && !/\b(NUC|NUCLEO|NUCLEOS|GRANULADO|GRANEL|SEMIELABORADO)\b/.test(up(r.desc)) && pasos.some((x) => x.efectos.some((e) => e.k === 'insumo')))
      sueltos.push({ nivel: 'revisar', clase: 'receta', texto: `${r.desc} está en la receta y ningún paso lo usa.`, comp: r.comp });
  });
  const sinUso = lista.filter((q) => !q.usos.length && !q.grupo);
  const primera = frenos.find((f) => f.nivel === 'falla');
  return {
    rmd: paq.rmd, pasos: pasos.map((x) => ({ id: x.p.id, num: x.num, texto: x.p.texto, tipo: x.p.tipo, codigo: x.p.codigo, estr: x.estr.nombre, estrTipo: x.estr.tipo, etq: x.etq ? x.etq.nombre : '',
      pm: vivos(x.p.pm).map((m) => ({ id: m.id, texto: m.texto, insumo: !!m.insumo, comp: m.comp, cant: m.cant, um: m.um, tipo: m.tipo })),
      dep: x.dep, desde: x.desde, equipos: [...x.equipos], recipiente: x.recipiente || null, efectos: x.efectos, frenos: x.frenos, minutos: x.minutos, tiempo: x.tiempo })),
    recipientes: [...recip.values()].map((r) => ({ clave: r.clave, nombre: r.nombre, texto: r.texto, tipo: r.tipo, cap: r.cap, capMag: r.capMag, max: r.max, pasos: r.pasos })),
    equipos: lista.map((q) => ({ id: q.id, desc: q.desc, codigo: q.codigo, clase: q.clase, grupo: q.grupo, usos: q.usos })),
    receta: [...receta.values()].map((r) => ({ comp: r.comp, desc: r.desc, cant: r.cant, um: r.um, usado: r.usado, separado: r.separado, pasos: r.pasos })),
    estados, frenos, sueltos, sinUso: sinUso.map((q) => q.id), primera: primera ? primera.paso : null, tiempo, aplicado: aplicado.vol,
    fallas: frenos.filter((f) => f.nivel === 'falla').length + sueltos.filter((f) => f.nivel === 'falla').length,
    revisar: frenos.filter((f) => f.nivel === 'revisar').length + sueltos.filter((f) => f.nivel === 'revisar').length,
  };
  function fmt(v) { if (v == null || !Number.isFinite(v)) return '—'; const a = Math.abs(v); return v.toLocaleString('es-PE', { maximumFractionDigits: a >= 100 ? 0 : a >= 10 ? 1 : 3 }); }
}
if (typeof module !== 'undefined') module.exports = { loteVirtual };
