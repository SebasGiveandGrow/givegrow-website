/* PUBLICAR SIN LOS COMENTARIOS (31 dic 2026).

   La mitad de lo que se descargaba de styles.css y un tercio de app.js eran
   comentarios. Son la memoria del proyecto y se quedan en el repo, pero cada
   visita los bajaba antes de ver nada. Esto quita comentarios y espacios de app.js, styles.css y js/*.js
   JUSTO ANTES de `wrangler deploy`, sobre el checkout desechable de Actions.
   Nadie commitea el resultado.

   Uso:
     node scripts/compactar.mjs                      solo en GitHub Actions: escribe encima
     node scripts/compactar.mjs --ensayo CARPETA     en tu máquina: carpeta vacía y fuera del repo

   SOLO ESPACIOS Y COMENTARIOS. Los nombres no cambian: los `data-act`, las
   funciones que js/*.js le pide a app.js y un js/x.js viejo en caché dependen
   de ellos.

   EL `?v=` ES EL md5 DEL ORIGINAL, no el de lo publicado, y está bien así:
   · Para el navegador es una etiqueta, no una firma: solo tiene que CAMBIAR
     cuando cambia el archivo. El mismo original con el mismo esbuild da siempre
     los mismos bytes.
   · Si solo cambia un comentario, cambia el `?v=` y ese archivo se publica con
     los mismos bytes: quien vuelve lo baja una vez de más y nada se rompe.
   · Por eso el md5 de producción NO es el del repo. Para saber qué corre:
     /api/ping y ops/en-produccion.mjs, que comparan versiones y commits.
   · OJO: si algún día lo compactado saliera mal, no basta con quitar este paso.
     El `?v=` sería el mismo y /app.js se guarda un año (`immutable`): hay que
     cambiar también el archivo —un comentario basta— con su huella.

   SI ALGO NO CUADRA, NO SE DESPLIEGA. Se escribe solo cuando TODOS los archivos
   pasaron, así que nunca queda medio sitio compactado. */

import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const RAIZ = realpathSync(fileURLToPath(new URL("..", import.meta.url)));
const morir = (m) => { console.error("✘ compactar: " + m); process.exit(1); };

/* ── DÓNDE ESCRIBE ── Encima del árbol solo en Actions, donde el checkout se
   tira al terminar. Se mira GITHUB_ACTIONS y no CI: hay herramientas locales
   que ponen CI=1. */
const args = process.argv.slice(2);
let salida = RAIZ;
if (args.length) {
  if (args[0] !== "--ensayo" || !args[1] || args.length > 2) morir("uso: node scripts/compactar.mjs --ensayo CARPETA");
  salida = resolve(args[1]);
  /* La carpeta puede no existir todavía: se resuelve el primer ancestro real,
     para que un enlace simbólico no la meta en el repo por la puerta de atrás. */
  let real = salida, cola = "";
  while (!existsSync(real)) { cola = sep + basename(real) + cola; real = dirname(real); }
  real = realpathSync(real) + cola;
  if (real === RAIZ || real.startsWith(RAIZ + sep)) morir("la carpeta de ensayo no puede estar dentro del repo.");
  if (existsSync(salida) && readdirSync(salida).length) morir(salida + " no está vacía: no se escribe encima de nada.");
} else if (process.env.GITHUB_ACTIONS !== "true") {
  morir("esto borra los comentarios de app.js, styles.css y js/, y solo corre en GitHub Actions.\n" +
        "  Para ver qué saldría: node scripts/compactar.mjs --ensayo /tmp/gg-compacto");
}

let esbuild;
try { esbuild = await import("esbuild"); }
catch (e) { morir("no encontré esbuild en node_modules (¿corrió `npm ci`?): " + e.message); }

/* ── QUÉ SE COMPRUEBA ──
   Las funciones y el diccionario no se buscan con una expresión regular: los lee
   el motor. Al correr un script clásico, sus funciones de primer nivel quedan
   como globales aunque la primera línea que pida `document` falle, e I18N está
   al principio de app.js. Con regex, el "image/*" de js/mmc.js parecía abrir un
   comentario y se tragaba cuatro funciones. */
function globales(codigo, nombre) {
  const c = vm.createContext({});
  const ver = () => vm.runInContext("Object.getOwnPropertyNames(globalThis)", c);
  const antes = new Set(ver());
  const script = new vm.Script(codigo, { filename: nombre });   // si no es un script válido, lanza
  try { script.runInContext(c, { timeout: 5000 }); } catch { /* sin `document` se para, y es lo esperado */ }
  return {
    nombres: ver().filter((k) => !antes.has(k)),
    es: JSON.parse(vm.runInContext('JSON.stringify(typeof I18N === "object" && I18N && I18N.es || {})', c)),
  };
}
/* Las funciones con nombre que viven DENTRO de otra no son globales: esas sí se
   buscan en el texto. Solo se exigen las que siguen ahí al quitar comentarios. */
const conNombre = (s) => [...s.matchAll(/\bfunction\s*\*?\s*([\w$]+)\s*\(/g)].map((m) => m[1]);
const sinComentarios = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[\s;{},()[\]])\/\/[^\n]*/g, "$1");
const bloques = (css) => (css.replace(/\/\*[\s\S]*?\*\//g, "").match(/\{/g) || []).length;
const lista = (a) => a.slice(0, 8).join(", ") + (a.length > 8 ? "… (" + a.length + ")" : "");

function revisar(f, original, compacto) {
  if (!compacto.trim()) return ["quedó vacío"];
  const mal = [];
  if (f.endsWith(".css")) {
    if (bloques(original) !== bloques(compacto)) mal.push("tenía " + bloques(original) + " bloques de reglas y quedaron " + bloques(compacto));
    return mal;
  }
  const a = globales(original, f), b = globales(compacto, f);
  const quedan = new Set([...b.nombres, ...conNombre(compacto)]);
  const faltan = [...new Set([...a.nombres, ...conNombre(sinComentarios(original))])].filter((k) => !quedan.has(k));
  if (!a.nombres.length) mal.push("no pude leer sus funciones en el original");
  if (faltan.length) mal.push("perdió función(es) o variable(s) global(es): " + lista(faltan));
  if (f === "app.js") {
    const claves = Object.keys(a.es);
    if (!claves.length) mal.push("no pude leer el diccionario ES del original");
    const rotas = claves.filter((k) => a.es[k] !== b.es[k]);
    if (rotas.length) mal.push("clave(s) del diccionario perdidas o con otro texto: " + lista(rotas));
  }
  return mal;
}

/* ── A TRABAJAR ── */
const archivos = ["app.js", "styles.css", ...readdirSync(join(RAIZ, "js")).filter((f) => f.endsWith(".js")).sort().map((f) => "js/" + f)];
const tmp = mkdtempSync(join(tmpdir(), "gg-compactar-"));
const listos = [], fallos = [];
try {
  for (const f of archivos) {
    const original = readFileSync(join(RAIZ, f), "utf8");
    try {
      const r = await esbuild.transform(original, {
        loader: f.endsWith(".css") ? "css" : "js", sourcefile: f,
        minifyWhitespace: true, charset: "utf8", legalComments: "none",
      });
      for (const w of r.warnings) console.log("  aviso de esbuild · " + f + ":" + (w.location ? w.location.line : "?") + " · " + w.text);
      const mal = revisar(f, original, r.code);
      if (f.endsWith(".js")) {
        const copia = join(tmp, f.replace("/", "-"));
        writeFileSync(copia, r.code);
        try { execFileSync(process.execPath, ["--check", copia], { stdio: "pipe" }); }
        catch (e) { mal.push("no pasa node --check: " + String(e.stderr || e.message).split("\n").slice(0, 5).join(" ")); }
      }
      if (mal.length) fallos.push(...mal.map((m) => f + " " + m));
      else listos.push({ f, codigo: r.code, antes: Buffer.byteLength(original), ahora: Buffer.byteLength(r.code) });
    } catch (e) { fallos.push(f + " no se pudo compactar o leer: " + e.message); }
  }
} finally { rmSync(tmp, { recursive: true, force: true }); }

if (fallos.length) morir("no se escribió nada.\n" + fallos.map((x) => "  · " + x).join("\n"));

for (const { f, codigo, antes, ahora } of listos) {
  mkdirSync(dirname(join(salida, f)), { recursive: true });
  writeFileSync(join(salida, f), codigo);
  console.log("  " + f.padEnd(22) + String(antes).padStart(7) + " → " + String(ahora).padStart(7) + " bytes");
}
console.log("✔ compactar: " + listos.length + " archivos en " + (salida === RAIZ ? "el checkout" : salida));
