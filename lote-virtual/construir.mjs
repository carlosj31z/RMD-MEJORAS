// Arma «Lote virtual RMD.html»: un solo archivo, sin conexión, con el núcleo del editor copiado del userscript (reglas de revisión,
// numeración, equipos) y el motor del lote (motor.js).
//   node lote-virtual/construir.mjs [--salida <archivo.html>] [--demo <plantilla o borrador .html> ...]
// --demo incluye esos RMD para abrirlos sin elegir archivos. La copia con demo lleva datos de SAP: no se sube al repositorio.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const US = readFileSync(join(AQUI, '..', 'tampermonkey', 'rmd-ui-mejoras.user.js'), 'utf8').split('\n');
function bloque(inicio, fin) {
  const a = US.findIndex((l) => l.startsWith(inicio)); if (a < 0) throw new Error('no se encontró ' + inicio);
  const b = US.findIndex((l, i) => i > a && l === fin); if (b < 0) throw new Error('no se encontró el fin de ' + inicio);
  return US.slice(a, b + 1).map((l) => l.replace(/^ {2}/, '')).join('\n');
}
const args = process.argv.slice(2), demo = [];
let salida = join(AQUI, 'Lote virtual RMD.html');
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--salida') salida = args[++i];
  else if (args[i] === '--demo') {
    while (args[i + 1] && !args[i + 1].startsWith('--')) {
      const f = args[++i], s = readFileSync(f, 'utf8'), m = /<script[^>]*id="rmd-datos"[^>]*>([\s\S]*?)<\/script>/.exec(s);
      if (!m) throw new Error('sin datos del RMD: ' + f);
      let trabajo = null; const mb = /<script[^>]*id="rmd-(?:borrador|propuesta)"[^>]*>([\s\S]*?)<\/script>/.exec(s);
      if (mb) { try { trabajo = JSON.parse(mb[1]).trabajo || null; } catch (e) { trabajo = null; } }
      demo.push({ nombre: basename(f), datos: m[1].trim(), trabajo });
    }
  }
}
const sinCierre = (js) => js.replace(/<\/script/gi, '<\\/script');
const VERSION = /const VERSION = '([^']+)'/.exec(US.join('\n'))[1];
const partes = {
  '@@NUCLEO@@': sinCierre(`// núcleo del editor del userscript ${VERSION}\n` + bloque('  function ppNucleo() {', '  }')),
  '@@MOTOR@@': sinCierre(readFileSync(join(AQUI, 'motor.js'), 'utf8')),
  '@@DEMO@@': JSON.stringify(demo).replace(/</g, '\\u003c'),
};
let html = readFileSync(join(AQUI, 'pagina.fuente.html'), 'utf8');
for (const [k, v] of Object.entries(partes)) html = html.split(k).join(v);
writeFileSync(salida, html);
console.log(`${salida}\n${(html.length / 1048576).toFixed(2)} MB · núcleo ${VERSION}${demo.length ? ' · demo: ' + demo.map((d) => d.nombre).join(', ') : ''}`);
