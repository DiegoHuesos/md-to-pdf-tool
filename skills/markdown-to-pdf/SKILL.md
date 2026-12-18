---
name: markdown-to-pdf
description: Convert a Markdown file to a PDF with local images, tables, fenced code and Mermaid diagrams, and verify the rendered pages.
---

# Markdown to PDF

Use the converter in the [node-markdown-to-pdf-tool-and-skill repository](https://github.com/DiegoHuesos/node-markdown-to-pdf-tool-and-skill). In a checkout, the converter is two directories above this file. If these instructions were installed separately, use an existing checkout or clone the repository. Run `npm ci` in its root to install dependencies on first use. The converter requires Node.js 18+ and Chrome.

1. Locate the original Markdown file and the requested PDF destination. Preserve the source folder structure so relative image links resolve. Paths containing spaces can use Markdown angle brackets, as in `![Plot](<figures/temperature plot.png>)`.
2. From the repository root, run the command below with the actual paths. Omit the output argument to write a PDF beside the Markdown file with the same base name. If Chrome is installed in a custom location, set the environment variable `CHROME_PATH` to its executable before running the command. Mermaid rendering requires access to `cdn.jsdelivr.net`.

   ```sh
   node convert.mjs "/path/to/report.md" "/path/to/report.pdf"
   ```

3. Open the resulting PDF in a viewer or render its pages to images (for example, `pdftoppm -png report.pdf page`). Compare the pages with the source: look for the actual local images and check the labels and connections of each Mermaid diagram. The converter can finish after a Mermaid timeout, so successful exit alone does not establish that the diagrams rendered. Return the PDF path and report what was verified.
