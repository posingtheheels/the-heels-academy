/**
 * Genera el vale regalo en PDF, listo para mandárselo a quien lo ha comprado.
 *
 *   node scripts/vale.js --sku bono5 --para "Ana" --de "Mamá" --mensaje "Te lo mereces"
 *
 * Saca el PDF a `vales/` y apunta la venta en `vales/vales.csv`, que es el
 * registro con el que después se canjea: cuando la alumna te mande su código,
 * lo buscas ahí y le acreditas el bono desde el panel.
 *
 * Usa Chrome o Edge en modo headless, igual que `imprimir-pdf.js`.
 */

const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const RAIZ = path.resolve(__dirname, "..");
const PLANTILLA = path.join(RAIZ, "docs", "imprimibles", "vale-regalo.html");
const SALIDA = path.join(RAIZ, "vales");
const REGISTRO = path.join(SALIDA, "vales.csv");

const { codigoDeSesion } = require("../src/lib/vale-codigo");

const CATALOGO = JSON.parse(
  fs.readFileSync(path.join(RAIZ, "src", "lib", "regalo-referencias.json"), "utf8")
);

const NAVEGADORES = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
];

/** --clave valor, y también --clave=valor. */
function argumentos() {
  const out = {};
  const a = process.argv.slice(2);
  for (let i = 0; i < a.length; i++) {
    if (!a[i].startsWith("--")) continue;
    const [clave, pegado] = a[i].slice(2).split("=");
    out[clave] = pegado !== undefined ? pegado : a[++i];
  }
  return out;
}

/**
 * El código que va impreso en el vale.
 *
 * Sin I, O, 0 ni 1: alguien lo va a copiar a mano desde un PDF en el móvil y no
 * quiero discusiones sobre si eso era un uno o una ele.
 */
function nuevoCodigo() {
  const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let c = "";
  for (let i = 0; i < 5; i++) c += letras[Math.floor(Math.random() * letras.length)];
  return "HEELS-" + c;
}

/** Lo que escribe el comprador acaba dentro de un HTML: hay que escaparlo. */
function escapar(s) {
  return String(s === undefined || s === null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function ayuda(mensaje) {
  if (mensaje) console.error("\n" + mensaje + "\n");
  console.log("Uso:");
  console.log('  node scripts/vale.js --sku <id> --para "Nombre" --de "Quien regala" [--mensaje "..."]');
  console.log("");
  console.log("Si la compra entro por la web, pasa la sesion de Stripe y el codigo");
  console.log("sale igual que el que ya ha visto en pantalla quien pago:");
  console.log("  ... --session cs_live_a1b2c3");
  console.log("");
  console.log("Referencias disponibles:");
  CATALOGO.referencias.forEach(function (r) {
    console.log("  " + r.id.padEnd(10) + r.nombre + " — " + r.precio + " €");
  });
  process.exit(mensaje ? 1 : 0);
}

const args = argumentos();
if (args.help || args.h) ayuda();

const ref = CATALOGO.referencias.find(function (r) { return r.id === args.sku; });
if (!ref) ayuda(args.sku ? "No existe la referencia «" + args.sku + "»." : "Falta --sku.");
if (!args.para) ayuda("Falta --para: el nombre de quien recibe el regalo.");

const navegador = NAVEGADORES.find(function (p) { return fs.existsSync(p); });
if (!navegador) {
  console.error("No encuentro Chrome ni Edge. Instala uno de los dos.");
  process.exit(1);
}

/**
 * De mas fuerte a mas debil: el que se pase a mano, el derivado del pago, y
 * un sorteo nuevo para las ventas que entran por privado.
 *
 * El del pago no es un capricho: /vale ya le ha ensenado ese codigo a quien
 * compro, y dos codigos para la misma compra es un lio garantizado el dia que
 * la alumna escriba para canjear.
 */
const codigo =
  args.codigo || (args.session ? codigoDeSesion(args.session) : nuevoCodigo());

const huecos = {
  PARA: escapar(args.para),
  REGALO: escapar(ref.nombre),
  DETALLE: escapar(ref.detalleVale),
  MENSAJE: args.mensaje ? "«" + escapar(args.mensaje) + "»" : "",
  DE: args.de ? escapar("— " + args.de) : "",
  CODIGO: escapar(codigo),
  CADUCIDAD: escapar(CATALOGO.caducidad),
};

let html = fs.readFileSync(PLANTILLA, "utf8");
for (const clave of Object.keys(huecos)) {
  html = html.split("{{" + clave + "}}").join(huecos[clave]);
}

fs.mkdirSync(SALIDA, { recursive: true });

// El temporal vive junto a la plantilla para que `base.css` siga resolviendo.
// Lleva guion bajo delante porque `imprimir-pdf.js` ignora esos ficheros.
const temporal = path.join(RAIZ, "docs", "imprimibles", "_vale-temporal.html");
const destino = path.join(SALIDA, codigo + ".pdf");

fs.writeFileSync(temporal, html);
try {
  execFileSync(navegador, [
    "--headless",
    "--disable-gpu",
    "--no-sandbox",
    "--virtual-time-budget=10000",
    "--no-pdf-header-footer",
    "--print-to-pdf=" + destino,
    "file:///" + temporal.split(path.sep).join("/"),
  ], { stdio: "ignore" });
} finally {
  fs.unlinkSync(temporal);
}

// El registro: es lo que se mira cuando alguien manda su código para canjear.
if (!fs.existsSync(REGISTRO)) {
  fs.writeFileSync(REGISTRO, "codigo,fecha,sku,referencia,precio,para,de,canjeado\n", "utf8");
}
const fila = [
  codigo,
  new Date().toISOString().slice(0, 10),
  ref.id,
  ref.nombre,
  ref.precio,
  args.para,
  args.de || "",
  "no",
].map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(",");
fs.appendFileSync(REGISTRO, fila + "\n", "utf8");

const kb = Math.round(fs.statSync(destino).size / 1024);
console.log("");
console.log("  Código:  " + codigo);
console.log("  Regalo:  " + ref.nombre + " — " + ref.precio + " €");
console.log("  Para:    " + args.para + (args.de ? "   De: " + args.de : ""));
console.log("  PDF:     " + path.relative(RAIZ, destino) + " (" + kb + " KB)");
console.log("  Apuntado en " + path.relative(RAIZ, REGISTRO));
console.log("");
