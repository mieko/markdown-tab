# Markdown Tab

A Chrome extension that renders Markdown right in the tab. Switch between
**Preview** and **Plain text** at any time. It follows your light or dark theme
and supports tables, task lists, and syntax highlighting.

![Markdown Tab in dark mode showing a pour-over recipe, a table, and highlighted JavaScript](preview.png)

## Install

With [Node.js](https://nodejs.org/) 20 or newer:

```sh
git clone https://github.com/mieko/markdown-tab.git
cd markdown-tab
npm ci
npm run build
```

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and select the `dist` folder inside `markdown-tab`.
3. [Open the recipe from the screenshot](https://raw.githubusercontent.com/mieko/markdown-tab/main/pour-over.md)
   and try switching between **Preview** and **Plain text**.

For local files, open the extension's **Details**, turn on **Allow access to
file URLs**, and drag a `.md` file into Chrome.

## Why does it need site access?

Any URL can serve Markdown. The extension checks the document type and leaves
ordinary web pages alone. It also recognizes `.md`, `.markdown`, `.mdown`, and
`.mkd` files served as plain text.

Rendering happens in your browser. Images in the document can still load from
other sites.
