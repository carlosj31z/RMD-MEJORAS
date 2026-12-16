// ==UserScript==
// @name         RMD · mejoras de interfaz (cargador)
// @namespace    medifarma.rmd
// @version      1.12.0
// @description  Usa siempre la versión más reciente de «RMD · mejoras de interfaz»: la más alta entre la carpeta MEJORAS DE INTERFAZ de SharePoint (cualquier nombre, p. ej. 1.56.0.js) y la rama principal del repositorio en GitHub (lo fusionado).
// @match        https://*.hana.ondemand.com/*
// @run-at       document-start
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @connect      medifarmape.sharepoint.com
// @connect      raw.githubusercontent.com
// @connect      medifarmaperu.softexpert.app
// @connect      127.0.0.1
// @updateURL    https://raw.githubusercontent.com/carlosj31z/RMD-MEJORAS/claude/rmd-automation-ingreso-vh53j1/tampermonkey/rmd-ui-mejoras-cargador.user.js
// @downloadURL  https://raw.githubusercontent.com/carlosj31z/RMD-MEJORAS/claude/rmd-automation-ingreso-vh53j1/tampermonkey/rmd-ui-mejoras-cargador.user.js
// ==/UserScript==

// Lista la carpeta con la API REST de SharePoint (sesión del navegador), toma el .js de versión más alta (por el nombre; si el nombre no la trae, por su
// @version), lo guarda en el almacenamiento de Tampermonkey y lo inyecta en la página (mismo contexto que «@grant none»). La versión nueva se usa al recargar.
// Página -> cargador: evento «rmd-cargador-revisar» en document. Cargador -> página: atributo data-rmd-cargador-estado (JSON) y evento «rmd-cargador-estado».
// Puente de la contingencia (v1.1.0): la página pide con window.postMessage({ tipo: 'rmd-sp-pedido', id, metodo, url, cabeceras, cuerpo }) y recibe
// { tipo: 'rmd-sp-respuesta', id, estado, texto }. Solo se permiten la API REST del sitio DOCUMENTACIONMEDIFARMA (contexto, búsqueda,
// carpetas y archivos) y solo dentro de 04.-RMD/3.-CONTINGENCIA para escribir.
// v1.2.0: lectura (GET) de la carpeta 04.-RMD/10.- RMD DE CARACTERIZACION (lista y archivos, para el Excel «CARACTERIZACIÓN LISTADO» que pide
// Status RMD). Con { binario: true } la respuesta trae además bytes (ArrayBuffer) con el archivo tal cual.
// v1.3.0: segunda fuente, la rama «publicado» de GitHub (carlosj31z/AUTOMATIZACION-DE-RMD, tampermonkey/rmd-ui-mejoras.user.js), para publicar
// desde la nube sin la PC: se usa la versión más alta de las dos (a igual versión, la de SharePoint). Si una fuente falla, solo se acepta una versión
// MAYOR que la guardada cuando la que no respondió es la fuente de la guardada (nunca se baja por una sesión vencida o un corte). 404 en GitHub = sin versión.
// v1.4.0: lectura (GET) de la lista de archivos y subcarpetas de 04.-RMD/3.-CONTINGENCIA, para que la contingencia confirme en el momento lo que
// encontró el buscador de SharePoint (su índice va atrasado minutos u horas después de subir un PDF o pasarlo a OBSOLETO). Solo listas, sin contenido.
// v1.4.1: si la versión más alta ofrecida no se pudo bajar (llegó incompleta, o GitHub entregó otra versión que la de su cabecera), se sigue
// con la guardada: ya no se pasa a una versión MENOR que la guardada (2026-12-02: la 1.175.0 de GitHub falló y bajó a la 1.166.0 de SharePoint).
// Volver atrás a propósito (borrar la última de SharePoint o mover «publicado») sigue funcionando: solo cuando la versión más alta se baja bien.
// v1.5.0: lectura (GET) de la carpeta de tablas de especificaciones VIGENTES de Garantía de la Calidad (sitio CORPORATIVO-GARANTIADELACALIDAD, 07. DOCUMENTACION
// SGC/TABLAS DE MUESTREO Q&O/VIGENTE/EDITABLE): su lista de archivos y el contenido de cada uno, para el botón «Vigentes» de la ventana de Especificaciones.
// v1.6.0: (1) se actualiza solo desde GitHub (@updateURL/@downloadURL en la rama «publicado», pública: Tampermonkey la revisa sin sesión de SharePoint)
// y avisa a la página si hay un cargador más nuevo (estado.cargadorNuevo + cargadorUrl: un clic lo instala). (2) LECTURA (GET) de cualquier carpeta o
// archivo de los sitios de medifarmape.sharepoint.com (lista de archivos/subcarpetas, datos de un archivo o su contenido, por ruta o por id, y la
// búsqueda): las mejoras nuevas que solo leen SharePoint ya no necesitan otro cargador. Escribir sigue permitido solo dentro de 3.-CONTINGENCIA.
// v1.7.0: SoftExpert (medifarmaperu.softexpert.app) con la sesión del navegador, SOLO LECTURA: consulta de documentos (SOAP dc_ws.php:
// searchDocument / searchCategory / viewDocumentData), la lista «Mis tareas › Ejecución de la acción» (defaultframe_list.php de tmc_taskexecplan +
// ext_grid_json.php) y los datos de una acción en modo ver (act_data.php con view=1). No escribe nada en SoftExpert.
// v1.8.0: SoftExpert, carga de evidencia SIN salir del portal (lo mismo que hace la pantalla «Ejecución de la acción»), y nada más:
// (1) leer el formulario de ejecución de una acción (act_data.php con actmode=execution y action=2); (2) GUARDAR sus Datos generales
// (act_action.php con action=2, classSrc=action y type=2: el «Guardar» de la pantalla) o ENVIAR A LA PRÓXIMA ETAPA (type=3 con
// sendnextstep=1, como su botón «Enviar»); (3) SUBIR un archivo a su pestaña Adjunto (attachment_action.php con action=1, multipart con un
// solo archivo) o BORRAR un adjunto (action=3 con un solo attachmentcode); nunca action=2 (editar), y (4) leer la lista de adjuntos
// (genAttachmentGrid.php). Para el archivo el pedido trae archivo: { campo: 'userfile', nombre, tipo, bytes }.
// v1.8.1: si hay dos cargadores instalados (p. ej. uno viejo con el @updateURL de SharePoint y otro nuevo de GitHub), los dos corren: el atributo
// data-rmd-cargador queda con la versión MAYOR (los viejos lo pisan; este lo vuelve a subir) y data-rmd-cargador-max solo lo escriben los 1.8.1+;
// el puente de un 1.8.1+ calla si hay otro más nuevo. La página (1.199.0) además espera la respuesta buena cuando un cargador viejo dice «no permitido».
// v1.9.0: SoftExpert: leer la lista de licencias de acceso de la sesión (COLicenseKeyLogic/getMenuChangeKeyLogin) y cambiar a una licencia de esa
// lista (COLicenseKeyLogic/changeLicense, sin cerrar otras sesiones). El inicio de sesión lo hace una ventana emergente del propio SoftExpert.
// v1.10.0: fuente GitHub = rama claude/rmd-automation-ingreso-vh53j1 (script y @updateURL/@downloadURL); nunca baja de versión.
// v1.11.0: mensaje «rmd-sp-acuse» al recibir un pedido; respuestas firmadas con la versión; data-rmd-cargador-viejo = versión de un cargador < 1.8.1 activo.
// v1.12.0: SoftExpert, lectura del archivo de un documento (SOAP downloadEletronicFile, o la página del visor + .jnlp + archivo temporal) y el
// ayudante local de PDF en 127.0.0.1:47321 (estado y convertir) para mostrar los documentos citados en PDF.
(function () {
  'use strict';
  const CARGADOR = '1.12.0';
  const SITIO = 'https://medifarmape.sharepoint.com/sites/DOCUMENTACIONMEDIFARMA';
  const CARPETA = '/sites/DOCUMENTACIONMEDIFARMA/Documentos compartidos/PLANTA LIMA/DIRECCION TECNICA/DOCUMENTACION TECNICA/10.-REPORTES 2024-2026/PROYECTOS/MEJORAS DE INTERFAZ';
  const GITHUB = 'https://raw.githubusercontent.com/carlosj31z/RMD-MEJORAS/claude/rmd-automation-ingreso-vh53j1/tampermonkey/rmd-ui-mejoras.user.js';
  const GITHUB_CARGADOR = 'https://raw.githubusercontent.com/carlosj31z/RMD-MEJORAS/claude/rmd-automation-ingreso-vh53j1/tampermonkey/rmd-ui-mejoras-cargador.user.js';   // = @downloadURL
  const CADA = 10 * 60 * 1000;                                       // como máximo una revisión cada 10 min (valor compartido entre pestañas)
  const raiz = document.documentElement;
  const enApp = /ui5appruntime/.test(location.pathname);              // solo el marco de la app revisa la carpeta

  const partes = (v) => String(v || '').split('.').map((x) => parseInt(x, 10) || 0);
  const comparar = (a, b) => { const A = partes(a), B = partes(b); for (let i = 0; i < 3; i++) if ((A[i] || 0) !== (B[i] || 0)) return (A[i] || 0) - (B[i] || 0); return 0; };
  const versionDeNombre = (n) => { const m = /(\d+)\.(\d+)\.(\d+)/.exec(n); return m ? m.slice(1).join('.') : null; };
  // @version del archivo si es el script completo (cabecera, nombre, VERSION y cierre final); null si no
  function versionDeTexto(texto) {
    const fin = texto.indexOf('// ==/UserScript=='), cab = fin > 0 ? texto.slice(0, fin) : '';
    const v = (/^\/\/ @version\s+(\d+\.\d+\.\d+)\s*$/m.exec(cab) || [])[1], n = (/^\/\/ @name\s+(.+)$/m.exec(cab) || [])[1] || '';
    return v && /mejoras de interfaz/i.test(n) && !/cargador/i.test(n) && texto.includes(`const VERSION = '${v}';`) && /\}\)\(\);?\s*$/.test(texto) ? v : null;
  }
  const enc = (s) => encodeURIComponent(String(s).replace(/'/g, "''"));
  const pedir = (url, json) => new Promise((ok, mal) => GM_xmlhttpRequest({
    method: 'GET', url, timeout: 60000, headers: json ? { Accept: 'application/json;odata=nometadata' } : {}, overrideMimeType: 'text/plain; charset=utf-8',
    onload: (r) => (r.status >= 200 && r.status < 300 ? ok(r.responseText)
      : mal(new Error(r.status === 401 || r.status === 403 ? 'sin sesión de SharePoint en este navegador' : `SharePoint respondió ${r.status}`))),
    onerror: () => mal(new Error('sin conexión con SharePoint')), ontimeout: () => mal(new Error('SharePoint no respondió a tiempo')),
  }));
  async function listar() {
    const t = await pedir(`${SITIO}/_api/web/GetFolderByServerRelativePath(decodedurl='${enc(CARPETA)}')/Files?$select=Name,ServerRelativeUrl,TimeLastModified,Length`, true);
    let j; try { j = JSON.parse(t); } catch (e) { throw new Error('SharePoint no devolvió la lista de archivos (¿sesión iniciada en SharePoint?)'); }
    return (j.value || (j.d && j.d.results) || []).filter((f) => /\.js$/i.test(f.Name) && !/cargador/i.test(f.Name))
      .map((f) => ({ nombre: f.Name, ruta: f.ServerRelativeUrl, clave: [f.Name, f.TimeLastModified, f.Length].join('|'), fecha: Date.parse(f.TimeLastModified) || 0 }));
  }
  const bajar = (f) => pedir(`${SITIO}/_api/web/GetFileByServerRelativePath(decodedurl='${enc(f.ruta)}')/$value`, false);
  // GitHub: primero solo la cabecera (Range, ~4 KB) para saber la versión; el script completo (~2,5 MB) se baja solo si hay que cambiar a esa versión
  const pedirGitHub = (rango) => new Promise((ok, mal) => GM_xmlhttpRequest({
    method: 'GET', url: `${GITHUB}?t=${Date.now()}`, timeout: 60000, overrideMimeType: 'text/plain; charset=utf-8', headers: rango ? { Range: 'bytes=0-4095' } : {},
    onload: (r) => (r.status === 404 ? ok(null) : r.status >= 200 && r.status < 300 ? ok(r.responseText || '') : mal(new Error(`GitHub respondió ${r.status}`))),
    onerror: () => mal(new Error('sin conexión con GitHub')), ontimeout: () => mal(new Error('GitHub no respondió a tiempo')),
  }));
  async function versionGitHub() {                                   // null = rama o archivo aún no publicados (404): GitHub no ofrece versión
    const t = await pedirGitHub(true);
    if (t === null) return null;
    const fin = t.indexOf('// ==/UserScript=='), cab = fin > 0 ? t.slice(0, fin) : '';
    const v = (/^\/\/ @version\s+(\d+\.\d+\.\d+)\s*$/m.exec(cab) || [])[1], n = (/^\/\/ @name\s+(.+)$/m.exec(cab) || [])[1] || '';
    if (!v || !/mejoras de interfaz/i.test(n) || /cargador/i.test(n)) throw new Error('GitHub no devolvió el script');
    return { nombre: 'GitHub (rama principal)', clave: `github|${v}`, version: v, fecha: 0, github: true };
  }

  // v1.6.0: versión del cargador publicada en GitHub (solo la cabecera); si es mayor, la página ofrece instalarla con un clic (Tampermonkey además
  // la instala solo en su revisión diaria por @updateURL)
  const versionCargadorGitHub = () => new Promise((ok) => GM_xmlhttpRequest({
    method: 'GET', url: `${GITHUB_CARGADOR}?t=${Date.now()}`, timeout: 30000, overrideMimeType: 'text/plain; charset=utf-8', headers: { Range: 'bytes=0-2047' },
    onload: (r) => { const t = r.status >= 200 && r.status < 300 ? r.responseText || '' : '', n = (/^\/\/ @name\s+(.+)$/m.exec(t) || [])[1] || '';
      ok(/cargador/i.test(n) ? (/^\/\/ @version\s+(\d+\.\d+\.\d+)\s*$/m.exec(t) || [])[1] || null : null); },
    onerror: () => ok(null), ontimeout: () => ok(null),
  }));

  // paquete = { version, archivo, clave, guardado, codigo }; meta = lo mismo sin el código (lecturas baratas)
  let inyectada = null;
  function publicar() {
    const m = GM_getValue('meta', null);
    const cn = GM_getValue('cargadorNuevo', null), nuevo = cn && comparar(cn, CARGADOR) > 0 ? cn : null;
    raiz.setAttribute('data-rmd-cargador-estado', JSON.stringify({ cargador: CARGADOR, actual: inyectada, ultima: m && m.version, archivo: m && m.archivo,
      revisado: GM_getValue('revisado', 0), error: GM_getValue('error', ''), cargadorNuevo: nuevo, cargadorUrl: GITHUB_CARGADOR }));
    document.dispatchEvent(new Event('rmd-cargador-estado'));
  }
  function inyectar(p) {
    const ir = () => {
      if (inyectada) return; inyectada = p.version;
      const s = document.createElement('script');
      s.textContent = `window.__rmdDesdeCargador = ${JSON.stringify(p.version)};\n${p.codigo}\n//# sourceURL=rmd-ui-mejoras-${p.version}.js`;
      (document.head || raiz).appendChild(s); s.remove(); publicar();
    };
    if (document.body) ir(); else document.addEventListener('DOMContentLoaded', ir, { once: true });
  }

  let enCurso = null;
  function revisar(forzar) {
    if (enCurso) return enCurso;
    if (!forzar && Date.now() - GM_getValue('revisado', 0) < CADA) return Promise.resolve();
    GM_setValue('revisado', Date.now());
    enCurso = (async () => {
      try {
        const vistos = GM_getValue('vistos', {}), meta = GM_getValue('meta', null), textos = new Map();
        const [sp, gh, gc] = await Promise.allSettled([listar(), versionGitHub(), versionCargadorGitHub()]);
        if (gc.status === 'fulfilled' && gc.value) GM_setValue('cargadorNuevo', gc.value);
        if (sp.status === 'rejected' && gh.status === 'rejected') throw new Error(`${sp.reason.message}; ${gh.reason.message}`);
        const archivos = sp.status === 'fulfilled' ? sp.value : [], deGitHub = gh.status === 'fulfilled' && gh.value ? [gh.value] : [];
        // la guardada no se puede comparar si su fuente no respondió: entonces solo se acepta una versión mayor (nunca se baja por una sesión vencida)
        const sinSuFuente = meta && (String(meta.clave).startsWith('github|') ? gh.status === 'rejected' : sp.status === 'rejected');
        for (const f of archivos) {                                    // sin versión en el nombre: se lee su @version una vez por archivo (nombre|fecha|tamaño)
          if (f.clave in vistos) f.version = vistos[f.clave];
          else if (!(f.version = versionDeNombre(f.nombre))) { const t = await bajar(f); f.version = vistos[f.clave] = versionDeTexto(t); if (f.version) textos.set(f.clave, t); }
        }
        // la carpeta manda: versión más alta (a igual versión, la más reciente); si se borra la última, se vuelve a la anterior
        // a igual versión gana SharePoint (fecha 0 en GitHub)
        const orden = archivos.filter((f) => f.version).concat(deGitHub)
          .filter((f) => !sinSuFuente || comparar(f.version, meta.version) > 0)
          .sort((a, b) => comparar(b.version, a.version) || b.fecha - a.fecha);
        let fallo = false;                                               // v1.4.1: una versión ofrecida no se pudo bajar
        for (const f of orden) {
          if (meta && meta.clave === f.clave) break;
          if (fallo && meta && meta.version && comparar(f.version, meta.version) < 0) break;   // nunca bajar por una descarga fallida
          const texto = f.github ? await pedirGitHub(false) || '' : textos.get(f.clave) || await bajar(f), v = versionDeTexto(texto);
          vistos[f.clave] = v;
          if (!v || (f.github && v !== f.version)) { fallo = true; continue; }   // no es el script, llegó incompleto o no coincide con su cabecera
          const m = { version: v, archivo: f.nombre, clave: f.clave, guardado: Date.now() };
          GM_setValue('paquete', Object.assign({ codigo: texto }, m)); GM_setValue('meta', m);
          break;
        }
        const vigentes = new Set(archivos.map((f) => f.clave));
        if (sp.status === 'fulfilled') GM_setValue('vistos', Object.fromEntries(Object.entries(vistos).filter(([k]) => vigentes.has(k))));
        GM_setValue('error', '');
      } catch (e) { GM_setValue('error', (e && e.message) || String(e)); }
      finally { enCurso = null; publicar(); }
    })();
    return enCurso;
  }

  const subirMarca = () => {   // v1.8.1: la marca queda con la versión mayor entre los cargadores que corren
    // v1.11.0: un valor menor que el nuestro y distinto de la marca de los 1.8.1+ lo escribió un cargador antiguo: se anota (el más bajo visto)
    const vista = raiz.getAttribute('data-rmd-cargador'), viejo = raiz.getAttribute('data-rmd-cargador-viejo');
    if (vista && comparar(vista, CARGADOR) < 0 && vista !== raiz.getAttribute('data-rmd-cargador-max') && (!viejo || comparar(vista, viejo) < 0)) raiz.setAttribute('data-rmd-cargador-viejo', vista);
    if (comparar(raiz.getAttribute('data-rmd-cargador-max'), CARGADOR) < 0) raiz.setAttribute('data-rmd-cargador-max', CARGADOR);
    const max = raiz.getAttribute('data-rmd-cargador-max');
    if (comparar(raiz.getAttribute('data-rmd-cargador'), max) < 0) raiz.setAttribute('data-rmd-cargador', max);
  };
  subirMarca();                                                         // una copia instalada directamente cede el arranque a esta
  try { new MutationObserver(subirMarca).observe(raiz, { attributes: true, attributeFilter: ['data-rmd-cargador'] }); } catch (e) { }
  const p = GM_getValue('paquete', null);
  if (p && p.codigo) inyectar(p);
  publicar();
  if (!enApp) return;
  document.addEventListener('rmd-cargador-revisar', () => { revisar(true); });
  const API = SITIO + '/_api/';
  const CONTINGENCIA = '/sites/DOCUMENTACIONMEDIFARMA/Documentos compartidos/PLANTA LIMA/DIRECCION TECNICA/DOCUMENTACION TECNICA/04.-RMD/3.-CONTINGENCIA/';
  const CARACTERIZACION = '/sites/DOCUMENTACIONMEDIFARMA/Documentos compartidos/PLANTA LIMA/DIRECCION TECNICA/DOCUMENTACION TECNICA/04.-RMD/10.- RMD DE CARACTERIZACION/';
  const API_GC = 'https://medifarmape.sharepoint.com/sites/CORPORATIVO-GARANTIADELACALIDAD/_api/';
  const ESPEC_VIGENTES = '/sites/CORPORATIVO-GARANTIADELACALIDAD/Shared Documents/GARANTIA DE LA CALIDAD/07. DOCUMENTACION SGC/TABLAS DE MUESTREO Q&O/VIGENTE/EDITABLE/';
  const rutaCitada = (resto) => { try { return decodeURIComponent(/@a='([^']*)'/.exec(resto)[1]).replace(/''/g, "'"); } catch (e) { return ''; } };
  // v1.6.0: lectura en cualquier sitio del inquilino: https://medifarmape.sharepoint.com/sites/<sitio>/_api/ + una de estas formas, solo GET
  const API_SITIO = /^https:\/\/medifarmape\.sharepoint\.com\/sites\/[A-Za-z0-9_.-]+\/_api\//;
  const LECTURA = [
    /^search\/query\?/,
    /^web\/(GetFolderByServerRelativePath\(DecodedUrl=@a\)\/(Files|Folders)|GetFileByServerRelativePath\(DecodedUrl=@a\)(\/\$value)?)\?@a='[^']*'(&\$(select|top|orderby)=[A-Za-z0-9,%\s]+)*$/,
    /^web\/GetFileById\('[0-9a-fA-F-]{36}'\)(\/\$value)?(\?\$select=[A-Za-z,]+)?$/,
  ];
  const lecturaGeneral = (url) => { const m = API_SITIO.exec(url); if (!m) return false; const resto = url.slice(m[0].length); return !/['"]?\.\.\//.test(rutaCitada(resto) + '/') && LECTURA.some((re) => re.test(resto)); };
  // v1.7.0: SoftExpert, solo lectura (ver cabecera)
  const SE = 'https://medifarmaperu.softexpert.app/';
  const SE_SOAP_LECTURA = ['urn:document#searchDocument', 'urn:document#searchCategory', 'urn:document#viewDocumentData', 'urn:document#downloadEletronicFile'];
  const SE_ADJ_MAX = 60 * 1024 * 1024;
  const seParams = (resto) => new URLSearchParams(resto.includes('?') ? resto.slice(resto.indexOf('?') + 1) : '');
  const soloValor = (q, k, v) => { const a = q.getAll(k); return a.length > 0 && a.every((x) => x === v); };
  function permitidoSe(metodo, url, cab, d) {
    if (typeof url !== 'string' || !url.startsWith(SE) || /\.\.|%2e%2e/i.test(url)) return false;
    const resto = url.slice(SE.length), q = seParams(resto), archivo = d && d.archivo;
    if (archivo && !(metodo === 'POST' && /^se\/(v\d+\/)?generic\/gn_attachment\/2\.0\/attachment_action\.php\?/.test(resto))) return false;
    if (metodo === 'POST' && /^se\/ws\/dc_ws\.php$/.test(resto)) return SE_SOAP_LECTURA.includes(String((cab || {}).SOAPAction || ''));
    if (metodo === 'GET' && /^se\/(v\d+\/)?generic\/gn_defaultframe\/2\.0\/defaultframe_list\.php\?/.test(resto)) return /[?&]classname=tmc_taskexecplan(&|$)/.test(resto);
    if (metodo === 'POST' && /^se\/(v\d+\/)?common\/baseclass\/ext_grid_json\.php\??$/.test(resto)) return true;
    if (metodo === 'GET' && /^se\/(v\d+\/)?timecontrol\/act\/act_data\.php\?/.test(resto)) {
      if (/[?&]view=1(&|$)/.test(resto) && !q.has('actmode')) return true;
      // v1.8.0: el formulario de ejecución (solo lectura de la página; no guarda nada)
      return soloValor(q, 'actmode', 'execution') && soloValor(q, 'action', '2') && soloValor(q, 'classname', '/TimeControl/Act/Action/ActionData');
    }
    if (metodo === 'GET' && resto === 'softexpert/rest/zarabatana/userBasicInfo') return true;
    // v1.8.0: «Guardar» de los Datos generales de la acción (type=2) o «Enviar a la próxima etapa» (type=3 con sendnextstep=1)
    if (metodo === 'POST' && /^se\/(v\d+\/)?timecontrol\/act\/act_action\.php\?/.test(resto)) {
      const cuerpo = new URLSearchParams(typeof (d && d.cuerpo) === 'string' ? d.cuerpo : '');
      const cuerpoLimpio = !cuerpo.has('sendnextstep') && !cuerpo.has('type') && !cuerpo.has('action');
      const tipoOk = (soloValor(q, 'type', '2') && !q.has('sendnextstep')) || (soloValor(q, 'type', '3') && soloValor(q, 'sendnextstep', '1'));
      return soloValor(q, 'action', '2') && soloValor(q, 'classSrc', 'action') && soloValor(q, 'actmode', 'execution') && tipoOk && cuerpoLimpio;
    }
    // v1.8.0: Adjunto: subir UN archivo (action=1) o borrar UN adjunto (action=3 con su attachmentcode). Nunca editar (2)
    if (metodo === 'POST' && /^se\/(v\d+\/)?generic\/gn_attachment\/2\.0\/attachment_action\.php\?/.test(resto)) {
      if (archivo) {
        const okArchivo = typeof archivo.nombre === 'string' && archivo.nombre && archivo.campo === 'userfile' && archivo.bytes && (archivo.bytes.byteLength || 0) > 0 && archivo.bytes.byteLength <= SE_ADJ_MAX;
        return !!okArchivo && !(d && d.cuerpo) && soloValor(q, 'action', '1') && soloValor(q, 'deleteTempFiles', '1') && !q.has('attachmentcode') && !Object.keys((d && d.campos) || {}).some((k) => /^(action|attachmentcode)$/i.test(k));
      }
      const cuerpo = new URLSearchParams(typeof (d && d.cuerpo) === 'string' ? d.cuerpo : '');
      return soloValor(q, 'action', '3') && !q.has('attachmentcode') && cuerpo.getAll('attachmentcode').length === 1 && /^[A-Za-z0-9_-]{1,40}$/.test(cuerpo.get('attachmentcode')) && !cuerpo.has('action');
    }
    // v1.9.0: licencia de acceso de la sesión: leer la lista (como «Modificar licencia de acceso») y cambiar a otra licencia de la lista,
    // sin cerrar otras sesiones (logout siempre «undefined»)
    if (metodo === 'POST' && resto === 'softexpert/json/COLicenseKeyLogic/getMenuChangeKeyLogin') return !(d && d.cuerpo);
    if (metodo === 'POST' && resto === 'softexpert/json/COLicenseKeyLogic/changeLicense') {
      const cuerpo = new URLSearchParams(typeof (d && d.cuerpo) === 'string' ? d.cuerpo : '');
      return [...cuerpo.keys()].length === 1 && /^\[\{"outherLicenseKey":"[0-9a-f]{32}"\}, \{"logout":"undefined"\}\]$/.test(cuerpo.get('json') || '');
    }
    // v1.12.0: archivo de un documento como lo pide el visor de SoftExpert (solo lectura): página del visor, descriptor .jnlp y el archivo temporal
    if (metodo === 'GET' && /^se\/(v\d+\/)?document\/dc_view_document\/api_view_document\.php\?cddocument=\d+(&nrrev=[A-Za-z0-9]*)?$/.test(resto)) return true;
    if (metodo === 'GET' && /^se\/(v\d+\/)?generic\/gn_eletronicfile_view\/1\.1\/view_eletronic_file\.php\?/.test(resto)) return soloValor(q, 'resource', 'document') && soloValor(q, 'view', '1') && /^\d+$/.test(q.get('cddocument') || '');
    if (metodo === 'GET' && /^se\/(v\d+\/)?generic\/gn_eletronicfile_view\/1\.1\/gn_select_files_list\.php\?/.test(resto)) return soloValor(q, 'resource', 'document') && soloValor(q, 'action', '1') && /^\d+$/.test(q.get('cdcomplexfilecont') || '');
    if (metodo === 'GET' && /^se\/(v\d+\/)?temp\/[A-Za-z0-9_-]+(\.jnlp|\.[A-Za-z0-9]{2,5}(\.gz)?)$/.test(resto)) return true;
    // v1.8.0: lista de adjuntos de la acción (lectura)
    if (metodo === 'POST' && /^se\/(v\d+\/)?generic\/rest\/genAttachmentGrid\.php\?/.test(resto)) return true;
    return false;
  }
  // v1.12.0: ayudante local de PDF (rmd-ayudante-pdf.ps1, solo 127.0.0.1): estado y convertir un Word a PDF con Word de la PC
  const AYUDANTE = 'http://127.0.0.1:47321/';
  const textoDe = (b) => { try { return b ? new TextDecoder().decode(new Uint8Array(b).slice(0, 2000)) : ''; } catch (e) { return ''; } };
  function permitidoAyudante(metodo, url) {
    const resto = url.slice(AYUDANTE.length);
    return (metodo === 'GET' && resto === 'estado') || (metodo === 'POST' && /^convertir\?[A-Za-z0-9_.%=&+-]*$/.test(resto));
  }
  function permitido(metodo, url, cab, d) {
    if (typeof url === 'string' && url.startsWith(AYUDANTE)) return permitidoAyudante(metodo, url);
    if (typeof url === 'string' && url.startsWith(SE)) return permitidoSe(metodo, url, cab, d);
    if (metodo === 'GET' && typeof url === 'string' && lecturaGeneral(url)) return true;
    // v1.5.0: solo lectura de las tablas de especificaciones vigentes (lista de archivos o contenido de un archivo de esa carpeta, sin subcarpetas)
    if (metodo === 'GET' && typeof url === 'string' && url.startsWith(API_GC)) {
      const resto = url.slice(API_GC.length);
      if (!/^web\/(GetFolderByServerRelativePath\(DecodedUrl=@a\)\/Files|GetFileByServerRelativePath\(DecodedUrl=@a\)\/\$value)\?@a='[^']*'(&\$select=[A-Za-z,]+)?$/.test(resto)) return false;
      const r = rutaCitada(resto), dentro = (r + '/').toLowerCase().startsWith(ESPEC_VIGENTES.toLowerCase()) && !r.includes('/..');
      return dentro && (resto.includes('/Files?') ? (r + '/').toLowerCase() === ESPEC_VIGENTES.toLowerCase() : !r.slice(ESPEC_VIGENTES.length).includes('/'));
    }
    if (typeof url !== 'string' || !url.startsWith(API)) return false;
    const resto = url.slice(API.length);
    if (metodo === 'GET') {
      if (/^search\/query\?/.test(resto)) return true;
      // v1.4.0: lista de archivos o de subcarpetas (solo nombres) de una carpeta dentro de 3.-CONTINGENCIA
      if (/^web\/GetFolderByServerRelativePath\(DecodedUrl=@a\)\/(Files|Folders)\?@a='[^']*'(&\$select=[A-Za-z,]+)?$/.test(resto)) {
        const c = (() => { try { return decodeURIComponent(/@a='([^']*)'/.exec(resto)[1]).replace(/''/g, "'"); } catch (e) { return ''; } })();
        if ((c + '/').startsWith(CONTINGENCIA) && !c.includes('/..')) return true;
      }
      // solo lectura de la carpeta de caracterización: su lista de archivos o el contenido de un archivo de ella
      if (!/^web\/(GetFolderByServerRelativePath\(DecodedUrl=@a\)\/Files|GetFileByServerRelativePath\(DecodedUrl=@a\)\/\$value)\?@a='[^']*'(&\$select=[A-Za-z,]+)?$/.test(resto)) return false;
      const r = (() => { try { return decodeURIComponent(/@a='([^']*)'/.exec(resto)[1]).replace(/''/g, "'"); } catch (e) { return ''; } })();
      return (r + '/').toLowerCase().startsWith(CARACTERIZACION.toLowerCase()) && !r.includes('/../') && !r.includes('/..');
    }
    if (metodo !== 'POST') return false;
    if (resto === 'contextinfo') return true;
    // escrituras: todas las rutas citadas (@a, @b, @n con la carpeta) dentro de 3.-CONTINGENCIA
    if (!/^web\/(GetFolderByServerRelativePath\(DecodedUrl=@a\)\/Files\/AddUsingPath|Folders\/AddUsingPath|GetFileByServerRelativePath\(DecodedUrl=@a\)\/MoveToUsingPath)\(/.test(resto)) return false;
    const rutas = [...resto.matchAll(/@[ab]='([^']*)'/g)].map((m) => { try { return decodeURIComponent(m[1]).replace(/''/g, "'"); } catch (e) { return ''; } });
    return rutas.length > 0 && rutas.every((r) => r.startsWith(CONTINGENCIA) && !r.includes('/../'));
  }
  // v1.8.0: multipart/form-data con los campos de texto y un solo archivo
  function multipart(d) {
    const fd = new FormData();
    Object.entries(d.campos || {}).forEach(([k, v]) => fd.append(k, String(v)));
    fd.append(d.archivo.campo, new Blob([d.archivo.bytes], { type: d.archivo.tipo || 'application/octet-stream' }), d.archivo.nombre);
    return fd;
  }
  window.addEventListener('message', (e) => {
    const d = e.data; if (e.origin !== location.origin || !d || d.tipo !== 'rmd-sp-pedido') return;
    if (comparar(raiz.getAttribute('data-rmd-cargador-max'), CARGADOR) > 0) return;   // v1.8.1: responde el cargador más nuevo   // (en el sandbox de Tampermonkey, window no es e.source)
    const responder = (estado, texto, bytes) => window.postMessage({ tipo: 'rmd-sp-respuesta', id: d.id, estado, texto, bytes: bytes || null, cargador: CARGADOR }, location.origin);
    if (!permitido(d.metodo, d.url, d.cabeceras, d)) { responder(400, 'pedido no permitido por el cargador'); return; }
    window.postMessage({ tipo: 'rmd-sp-acuse', id: d.id, cargador: CARGADOR }, location.origin);   // v1.11.0: «lo atiendo yo» (ver cabecera)
    const cab = {}; Object.entries(d.cabeceras || {}).forEach(([k, v]) => { if (/^(Accept|Content-Type|X-RequestDigest|SOAPAction|X-Requested-With)$/i.test(k)) cab[k] = String(v); });
    if (d.archivo) Object.keys(cab).forEach((k) => { if (/^content-type$/i.test(k)) delete cab[k]; });   // el límite del multipart lo pone el navegador
    GM_xmlhttpRequest({
      method: d.metodo, url: d.url, headers: cab, timeout: 300000, data: d.archivo ? multipart(d) : d.cuerpo ? new Blob([d.cuerpo], { type: cab['Content-Type'] || 'application/octet-stream' }) : undefined,
      responseType: d.binario && (d.metodo === 'GET' || d.url.startsWith(AYUDANTE)) ? 'arraybuffer' : undefined,
      onload: (r) => (d.binario && (d.metodo === 'GET' || d.url.startsWith(AYUDANTE)) ? responder(r.status, r.status >= 200 && r.status < 300 ? '' : textoDe(r.response) || ('respondió ' + r.status), r.response) : responder(r.status, r.responseText)),
      onerror: () => responder(0, d.url.startsWith(AYUDANTE) ? 'sin conexión con el ayudante de PDF' : d.url.startsWith(SE) ? 'sin conexión con SoftExpert' : 'sin conexión con SharePoint'), ontimeout: () => responder(0, d.url.startsWith(SE) ? 'SoftExpert no respondió a tiempo' : 'SharePoint no respondió a tiempo'),
    });
  });
  revisar(false).then(() => { if (!inyectada) { const q = GM_getValue('paquete', null); if (q && q.codigo) inyectar(q); } });
})();
