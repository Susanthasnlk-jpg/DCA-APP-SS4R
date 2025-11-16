# DCA Calculator — Static GitHub Pages Preview

This repository contains a simple static preview of the **DCA Calculator** React component that can be hosted on **GitHub Pages** or opened locally in your browser.

## Files

- `index.html` — Loads React (UMD), Tailwind (Play CDN) and Babel for in-browser JSX transform. **For quick previews only**.
- `app.jsx` — The React component (converted from module-style to UMD-friendly code).
- `README.md` — This file.

## How to use

### Option A — Quick local preview
1. Download the ZIP and extract.
2. Open `index.html` in a modern browser (Chrome/Firefox/Edge).
   - Note: some browsers block Babel/JS imports when opened via `file://`. If you see errors, use a simple local server:

### Option B — Run a simple local server (recommended)
From the folder in terminal:
```bash
# Python 3
python -m http.server 8000
# Then open http://localhost:8000 in your browser
```

### Option C — Deploy to GitHub Pages
1. Create a new GitHub repository and push all files.
2. In repository settings → Pages, choose branch `main` (or `gh-pages`) and directory `/ (root)`.
3. Save — GitHub will serve `index.html`.

## Notes & Troubleshooting
- This setup uses **Babel in-browser**, which is convenient for quick demos but **not** suitable for production.
- If you prefer a production-ready version (Vite, Create React App, or Next.js), ask me and I'll generate it.
- If any console errors appear, copy them and send them here — I'll debug them for you.

Happy testing! — SS's Assistant
