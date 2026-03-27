# md-to-pdf-tool

Converts Markdown files to PDF, with full support for:
- Tables
- Local images
- Code blocks
- **Mermaid** diagrams (flowcharts, sequences, etc.)

Works with the Chrome you already have installed — no heavy extra downloads.

---

## Requirements

- **Node.js 18+**
- **Google Chrome** installed in the standard location

---

## Installation

You only need to do this once:

```bash
cd md-to-pdf-tool
npm install
```

This installs two small packages: `marked` and `puppeteer-core`.

---

## Usage

```bash
node convert.mjs <file.md>
node convert.mjs <file.md> <output.pdf>
```

### Examples

```bash
# Generates "document.pdf" in the same folder as the .md file
node convert.mjs document.md

# Custom output name
node convert.mjs report.md final-report.pdf

# File in another folder
node convert.mjs ../project/proposal.md ../project/proposal.pdf
```

---

## How it works

```
file.md
    │
    ├─ marked ──────────────────────► HTML
    │   └─ relative images → absolute file://
    │   └─ ```mermaid``` → <div class="mermaid">
    │
    ├─ HTML + mermaid.js (CDN)
    │
    └─ puppeteer-core (Chrome headless)
        ├─ waits for Mermaid to render SVGs
        └─ prints A4 PDF with margins and styles
```

**`marked`** — Markdown to HTML parser. Fast and with no extra dependencies.

**`puppeteer-core`** — controls Chrome programmatically. Unlike regular `puppeteer`, it does not download its own Chromium but uses the Chrome installed on the system.

**`mermaid.js` (CDN)** — loaded inside the generated HTML and renders diagrams as SVG before Chrome prints the PDF.

---

## Changing the Chrome path

If Chrome is not in the standard path, edit the line at the top of `convert.mjs`:

```js
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
```

Common paths by operating system:

| OS | Typical path |
|---|---|
| Windows | `C:\Program Files\Google\Chrome\Application\chrome.exe` |
| Windows (Edge) | `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe` |
| macOS | `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome` |
| Linux | `/usr/bin/google-chrome` |

---

## Images in Markdown

Images with **relative** paths are automatically resolved from the `.md` file's folder:

```markdown
![Description](images/photo.png)         ✅ works
![Description](../other/image.jpg)       ✅ works
![Description](https://example.com/img) ✅ works (external URL)
```

---

## PDF Styles

The generated PDF includes:
- Clean typography (Segoe UI / Arial)
- Tables with dark header and alternating rows
- Blockquotes (`>`) with blue border
- Code with gray background
- Centered images with rounded borders
- `page-break-inside: avoid` on tables, diagrams, and images to prevent cuts

To customize the style, edit the `<style>` block inside `convert.mjs`.
