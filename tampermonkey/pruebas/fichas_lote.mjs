// Lee todas las fichas logísticas de una carpeta con el lector del userscript (bloque ==FICHALOG==) y resume qué campos salen.
// Uso: node fichas_lote.mjs <carpeta con los PDF> [salida.json]   (Node 18+; no necesita paquetes)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const aqui = path.dirname(fileURLToPath(import.meta.url));
const fuente = fs.readFileSync(path.join(aqui, '..', 'rmd-ui-mejoras.user.js'), 'utf8');
const a = fuente.indexOf('// ==FICHALOG-INICIO=='), b = fuente.indexOf('// ==FICHALOG-FIN==');
const FL = new Function(fuente.slice(a, b) + '\nreturn FichaLog;')();
const dir = process.argv[2], salida = process.argv[3];
const archivos = fs.readdirSync(dir).filter((n) => /\.pdf$/i.test(n));
const res = [], cuenta = {}, fallas = [];
const campos = { numero: (f) => f.numero, fecha: (f) => f.fecha, descripcion: (f) => f.descripcion, masterU: (f) => f.masterU, dist: (f) => f.dist.largo && f.dist.ancho && f.dist.alto, bultosCama: (f) => f.bultosCama, camadas: (f) => f.camadas,
  bultosPallet: (f) => f.bultosPallet, unidPallet: (f) => f.unidPallet, cajaCodigo: (f) => f.emb.codigo, cajaDim: (f) => f.emb.l && f.emb.a && f.emb.h, codigos: (f) => f.codigos.length, cruzar: (f) => f.cruzar != null, plantilla: (f) => f.plantilla };
const t0 = Date.now();
for (const n of archivos) {
  const u8 = new Uint8Array(fs.readFileSync(path.join(dir, n)));
  try {
    const p = await FL.pdfLineas(u8), f = FL.leerFicha(p, n); f.archivo = n; res.push(f);
    for (const [k, fn] of Object.entries(campos)) if (fn(f)) cuenta[k] = (cuenta[k] || 0) + 1;
    const falta = ['numero', 'masterU', 'dist', 'bultosCama', 'camadas', 'bultosPallet', 'codigos'].filter((k) => !campos[k](f));
    if (falta.length || f.avisos.length) fallas.push({ n, falta, avisos: f.avisos });
  } catch (e) { fallas.push({ n, error: e.message }); }
}
console.log(`${archivos.length} PDF en ${((Date.now() - t0) / 1000).toFixed(1)} s`);
console.log('Campos leídos:', cuenta);
const pl = {}; res.forEach((f) => { pl[f.plantilla || '?'] = (pl[f.plantilla || '?'] || 0) + 1; }); console.log('Plantillas:', pl);
console.log(`Con faltas o avisos: ${fallas.length}`); fallas.slice(0, 60).forEach((x) => console.log(' -', x.n, x.error || '', (x.falta || []).join(','), (x.avisos || []).join(' / ')));
if (salida) fs.writeFileSync(salida, JSON.stringify(res, null, 1));
