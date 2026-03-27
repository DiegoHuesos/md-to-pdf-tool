/**
 * md-to-pdf — Markdown + Mermaid → PDF
 *
 * Uso:
 *   node convert.mjs <archivo.md> [salida.pdf]
 *
 * Ejemplos:
 *   node convert.mjs documento.md
 *   node convert.mjs documento.md reporte.pdf
 *   node convert.mjs ../otro-proyecto/informe.md
 *
 * Requisitos:
 *   - Node.js 18+
 *   - Google Chrome instalado (ver CHROME_PATH abajo)
 *   - npm install  (instala marked y puppeteer-core)
 */

import { readFileSync, writeFileSync, unlinkSync, existsSync } from "fs";
import { resolve, dirname, basename, extname } from "path";
import { fileURLToPath } from "url";
import { marked } from "marked";
import puppeteer from "puppeteer-core";

// ── Configuración ─────────────────────────────────────────────────────────────

// Ruta a Chrome. Ajusta si está en otra ubicación.
// Windows (default): "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
// macOS:             "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
// Linux:             "/usr/bin/google-chrome"
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

// ── Argumentos ────────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
if (args.length === 0) {
  console.error("Uso: node convert.mjs <archivo.md> [salida.pdf]");
  process.exit(1);
}

const __dirname = dirname(fileURLToPath(import.meta.url));
const MD_FILE  = resolve(args[0]);
const PDF_FILE = args[1]
  ? resolve(args[1])
  : resolve(dirname(MD_FILE), basename(MD_FILE, extname(MD_FILE)) + ".pdf");
const IMG_BASE = dirname(MD_FILE);

if (!existsSync(MD_FILE)) {
  console.error("Archivo no encontrado:", MD_FILE);
  process.exit(1);
}

console.log("Procesando:", MD_FILE);

// ── 1. Leer markdown ──────────────────────────────────────────────────────────
let md = readFileSync(MD_FILE, "utf-8");

// ── 2. Reescribir rutas de imágenes relativas a file:// absolutas ─────────────
md = md.replace(/!\[([^\]]*)\]\((?!https?:\/\/|file:\/\/)([^)]+)\)/g, (_, alt, rel) => {
  const abs = resolve(IMG_BASE, rel).replace(/\\/g, "/");
  return `![${alt}](file:///${abs})`;
});

// ── 3. Extraer bloques mermaid antes de que marked los toque ──────────────────
md = md.replace(/```mermaid\n([\s\S]*?)```/g, (_, code) => {
  return `<div class="mermaid">${code.trim()}</div>`;
});

// ── 4. Convertir markdown → HTML ─────────────────────────────────────────────
const body = marked.parse(md);

// ── 5. Armar página HTML completa ─────────────────────────────────────────────
const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<script src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"></script>
<style>
  * { box-sizing: border-box; }
  body {
    font-family: "Segoe UI", Arial, sans-serif;
    font-size: 11pt;
    line-height: 1.6;
    color: #1a1a1a;
    max-width: 900px;
    margin: 0 auto;
    padding: 32px 40px;
  }
  h1 { font-size: 22pt; margin-top: 0; page-break-before: avoid; }
  h2 { font-size: 16pt; margin-top: 2em; border-bottom: 2px solid #e0e0e0; padding-bottom: 4px; page-break-after: avoid; }
  h3 { font-size: 13pt; margin-top: 1.6em; page-break-after: avoid; }
  h4 { font-size: 11pt; margin-top: 1.4em; page-break-after: avoid; }
  p  { margin: 0.6em 0; orphans: 3; widows: 3; }
  code {
    font-family: "Consolas", "Courier New", monospace;
    background: #f5f5f5;
    padding: 1px 4px;
    border-radius: 3px;
    font-size: 9.5pt;
  }
  pre {
    background: #f5f5f5;
    padding: 12px 16px;
    border-radius: 6px;
    overflow-x: auto;
    font-size: 9pt;
    page-break-inside: avoid;
  }
  pre code { background: none; padding: 0; }
  table {
    border-collapse: collapse;
    width: 100%;
    margin: 1em 0;
    font-size: 10pt;
    page-break-inside: auto;
  }
  th {
    background: #2c3e50;
    color: #fff;
    padding: 7px 10px;
    text-align: left;
  }
  td { padding: 6px 10px; border-bottom: 1px solid #e0e0e0; vertical-align: top; }
  tr:nth-child(even) td { background: #f9f9f9; }
  img {
    max-width: 100%;
    height: auto;
    border-radius: 6px;
    display: block;
    margin: 10px auto;
    page-break-inside: avoid;
  }
  blockquote {
    border-left: 4px solid #0A84FF;
    margin: 1em 0;
    padding: 8px 16px;
    background: #f0f7ff;
    border-radius: 0 6px 6px 0;
    page-break-inside: avoid;
  }
  blockquote p { margin: 0.3em 0; }
  .mermaid {
    text-align: center;
    margin: 1.5em auto;
    page-break-inside: avoid;
  }
  hr { border: none; border-top: 1px solid #ddd; margin: 2em 0; }
  ul, ol { padding-left: 1.5em; }
  li { margin: 0.25em 0; }
  @media print {
    body { padding: 0; }
    a { color: inherit; text-decoration: none; }
  }
</style>
</head>
<body>
${body}
<script>
  mermaid.initialize({ startOnLoad: true, theme: "default", securityLevel: "loose" });
</script>
</body>
</html>`;

const htmlFile = resolve(__dirname, "_temp_render.html");
writeFileSync(htmlFile, html, "utf-8");

// ── 6. Abrir Chrome y generar PDF ─────────────────────────────────────────────
console.log("Abriendo Chrome...");
const browser = await puppeteer.launch({
  executablePath: CHROME_PATH,
  headless: true,
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
});

const page = await browser.newPage();
await page.goto(`file:///${htmlFile.replace(/\\/g, "/")}`, { waitUntil: "networkidle0" });

// Esperar a que mermaid termine de renderizar todos los diagramas
await page.waitForFunction(() => {
  const nodes = document.querySelectorAll(".mermaid");
  return nodes.length === 0 || [...nodes].every(n => n.querySelector("svg"));
}, { timeout: 15000 }).catch(() => console.warn("Mermaid timeout — continuando de todas formas"));

await page.pdf({
  path: PDF_FILE,
  format: "A4",
  margin: { top: "20mm", right: "18mm", bottom: "20mm", left: "18mm" },
  printBackground: true,
});

await browser.close();
unlinkSync(htmlFile);

console.log("PDF generado:", PDF_FILE);
