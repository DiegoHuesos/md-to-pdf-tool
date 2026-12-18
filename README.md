# node-markdown-to-pdf-tool

Converts Markdown files to PDF, with full support for:
- Tables
- Local images
- Code blocks
- **Mermaid** diagrams (flowcharts, sequences, etc.)

Works with the Chrome you already have installed — no heavy extra downloads.

---

## Requirements

- **Node.js 18+**
- **Google Chrome** installed locally (set `CHROME_PATH` for a custom location)

---

## Installation

You only need to do this once:

```bash
git clone https://github.com/DiegoHuesos/node-markdown-to-pdf-tool.git
cd node-markdown-to-pdf-tool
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

### Use as an agent skill

Point your assistant at [the markdown-to-pdf skill](skills/markdown-to-pdf/SKILL.md), or register the `skills/markdown-to-pdf` directory with a skill runner that reads `SKILL.md`. The instructions use the same Node.js CLI as the terminal examples and work independently of the model or agent application. For example, ask it to “Convert `docs/report.md` to PDF and verify the local images and Mermaid diagrams.”

---

## How it works

```
file.md
    │
    ├─ marked ──────────────────────► HTML
    │   └─ resolve image URLs relative to the Markdown file
    │
    ├─ HTML + mermaid.js (CDN)
    │
    └─ puppeteer-core (Chrome headless)
        ├─ renders Mermaid code blocks as SVGs (LF or CRLF)
        └─ prints A4 PDF with margins and styles
```

**`marked`** — Markdown to HTML parser. Fast and with no extra dependencies.

**`puppeteer-core`** — controls Chrome programmatically. Unlike regular `puppeteer`, it does not download its own Chromium but uses the Chrome installed on the system.

**`mermaid.js` (CDN)** — loaded inside the generated HTML and renders diagrams as SVG before Chrome prints the PDF.

---

## Changing the Chrome path

The converter uses the standard Chrome installation for your platform by default. To select a different executable, set `CHROME_PATH` in the shell that runs the converter.

```powershell
$env:CHROME_PATH = 'D:\Apps\Chrome\chrome.exe'
```

```sh
export CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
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

Relative image paths resolve from the Markdown file's folder. Wrap a path containing spaces in angle brackets:

```markdown
![Photo](images/photo.png)
![Temperature plot](<field notes/temperature plot.png>)
![Photo from another folder](../other/image.jpg)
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
