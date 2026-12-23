// Prueba del motor con plantillas o borradores .html reales (no van al repositorio: tienen datos de SAP).
//   node lote-virtual/prueba.mjs <archivo.html> [...]            resumen de cada RMD
//   node lote-virtual/prueba.mjs --falla 4.4.7 <archivo.html>     además exige que el lote se detenga en ese paso
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const AQUI = dirname(fileURLToPath(import.meta.url)), require = createRequire(import.meta.url);
const US = readFileSync(join(AQUI, '..', 'tampermonkey', 'rmd-ui-mejoras.user.js'), 'utf8').split('\n');
const a = US.findIndex((l) => l.startsWith('  function ppNucleo() {')), b = US.findIndex((l, i) => i > a && l === '  }');
const PPN = new Function(US.slice(a, b + 1).join('\n') + '\nreturn ppNucleo();')();
const { loteVirtual } = require('./motor.js');
const args = process.argv.slice(2); let falla = null; const archivos = [];
for (let i = 0; i < args.length; i++) if (args[i] === '--falla') falla = args[++i]; else archivos.push(args[i]);
let mal = 0;
for (const f of archivos) {
  const s = readFileSync(f, 'utf8'), m = /<script[^>]*id="rmd-datos"[^>]*>([\s\S]*?)<\/script>/.exec(s);
  const paq = JSON.parse(gunzipSync(Buffer.from(m[1].trim(), 'base64')).toString('utf8'));
  const L = loteVirtual(paq, null, PPN), d = paq.rmd, primera = L.primera != null ? L.pasos[L.primera].num : null;
  console.log(`${d.codigo} v${d.version} ${d.etapa}: ${primera ? 'se detiene en ' + primera : 'llega al final'} · ${L.fallas} fallas · ${L.revisar} por revisar`);
  L.frenos.filter((x) => x.nivel === 'falla').forEach((x) => console.log(`   ${L.pasos[x.paso].num} ${x.texto}`));
  if (falla && primera !== falla) { console.log(`   ERROR: se esperaba que se detenga en ${falla}`); mal++; }
}
process.exit(mal ? 1 : 0);
