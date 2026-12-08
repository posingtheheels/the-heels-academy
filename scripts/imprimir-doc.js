/**
 * Imprime a PDF los documentos largos de varias páginas.
 *
 *   node scripts/imprimir-doc.js                     todos
 *   node scripts/imprimir-doc.js camino-a-la-tarima  uno
 *
 * No es lo mismo que `imprimir-pdf.js`: aquél saca los descargables de una
 * cara que viven en `docs/imprimibles/`, y éste saca documentos de varias
 * páginas que cada uno va a su sitio. Comparten la forma de hacerlo —Chrome en
 * modo headless— y el estilo, porque todos enlazan `imprimibles/base.css`.
 */

const { execFileSync } = require("child_process");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const RAIZ = path.resolve(__dirname, "..");

/** Cada documento: de dónde sale y adónde va. */
const DOCUMENTOS = {
  // Interno: el plan de la campaña de navidad.
  "navidad-2026-hoja-de-ruta": {
    origen: "docs/navidad-2026-hoja-de-ruta.html",
    destino: "docs/navidad-2026-hoja-de-ruta.pdf",
    que: "Hoja de ruta de la campaña de navidad (interno)",
  },
  // De cara al cliente: se manda a quien pregunta por el programa, y se sirve
  // desde public/ para poder enlazarlo sin que haga falta cuenta.
  "camino-a-la-tarima": {
    origen: "docs/camino-a-la-tarima.html",
    destino: "public/programa/camino-a-la-tarima.pdf",
    que: "Dossier del programa de doce semanas (para posibles alumnas)",
    // Su enlace lleva `?v=`, asi que al imprimirlo hay que sellar la version.
    sella: "src/lib/dossier.ts",
  },
};

const NAVEGADORES = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
];

function buscarNavegador() {
  const encontrado = NAVEGADORES.find((p) => fs.existsSync(p));
  if (!encontrado) {
    console.error("No encuentro Chrome ni Edge. Instala uno de los dos.");
    process.exit(1);
  }
  return encontrado;
}

/** Cuenta las páginas del PDF, que es la única forma barata de ver si algo se ha desbordado. */
function paginas(ruta) {
  const b = fs.readFileSync(ruta, "latin1");
  const m = b.match(/\/Type\s*\/Page[^s]/g);
  return m ? m.length : "?";
}

/**
 * Escribe el md5 del PDF en `DOSSIER.version`.
 *
 * El enlace que se manda por correo es siempre la misma URL, y la PWA
 * precachea el PDF: sin un `?v=` que cambie, quien ya lo habia abierto seguia
 * viendo la version vieja despues de corregir el documento.
 */
function sellarVersion(archivoTs, pdf) {
  const md5 = crypto
    .createHash("md5")
    .update(fs.readFileSync(pdf))
    .digest("hex")
    .slice(0, 12);

  const ruta = path.join(RAIZ, archivoTs);
  const antes = fs.readFileSync(ruta, "utf8");
  const despues = antes.replace(
    /(version:\s*")[^"]*(")/,
    (_, a, b) => a + md5 + b
  );

  if (antes === despues) {
    console.error(`  ojo: no he encontrado donde poner la version en ${archivoTs}`);
    return null;
  }
  fs.writeFileSync(ruta, despues);
  return md5;
}

function imprimir(navegador, nombre) {
  const doc = DOCUMENTOS[nombre];
  if (!doc) {
    console.error(`  ${nombre}: no está en la lista de documentos`);
    return false;
  }

  const origen = path.join(RAIZ, doc.origen);
  if (!fs.existsSync(origen)) {
    console.error(`  ${nombre}: no existe ${doc.origen}`);
    return false;
  }

  const salida = path.join(RAIZ, doc.destino);
  fs.mkdirSync(path.dirname(salida), { recursive: true });

  execFileSync(navegador, [
    "--headless",
    "--disable-gpu",
    "--no-sandbox",
    // Margen para que bajen las fuentes de Google antes de imprimir. Sin esto
    // el PDF sale con la tipografía de respaldo y canta.
    "--virtual-time-budget=15000",
    "--no-pdf-header-footer",
    `--print-to-pdf=${salida}`,
    "file:///" + origen.split(path.sep).join("/"),
  ], { stdio: "ignore" });

  const kb = Math.round(fs.statSync(salida).size / 1024);
  console.log(`  ${nombre} -> ${doc.destino} (${kb} KB, ${paginas(salida)} páginas)`);

  if (doc.sella) {
    const v = sellarVersion(doc.sella, salida);
    if (v) console.log(`  version del enlace: ?v=${v}`);
  }
  return true;
}

const pedidos = process.argv.slice(2).map((n) => n.replace(/\.html$/, ""));
const lista = pedidos.length ? pedidos : Object.keys(DOCUMENTOS);

if (pedidos.length === 0) {
  console.log("Documentos:");
  Object.entries(DOCUMENTOS).forEach(([k, d]) => console.log(`  ${k.padEnd(28)}${d.que}`));
  console.log("");
}

const navegador = buscarNavegador();
console.log(`Imprimiendo ${lista.length} documento(s):`);
const fallos = lista.filter((n) => !imprimir(navegador, n));

if (fallos.length) {
  console.error(`\n${fallos.length} no se han podido imprimir.`);
  process.exit(1);
}
console.log("\nListo.");
