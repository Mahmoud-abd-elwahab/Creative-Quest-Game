// Standalone build of the Creative Quest shell game. Works from a plain file:// double-click
// (classic script, relative paths) and from any static server. Output: dist/shell/
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const projectRoot = dirname(fileURLToPath(import.meta.url));
const classicScript = () => ({
  name: 'classic-script-for-file-protocol',
  enforce: 'post',
  transformIndexHtml(html) {
    return html.replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/g, '<script defer src="$1"></script>')
      .replace(/<link rel="stylesheet" crossorigin /g, '<link rel="stylesheet" ');
  }
});
export default defineConfig({
  root: resolve(projectRoot, 'dev/g1/shell'),
  base: './',
  publicDir: false,
  plugins: [classicScript()],
  build: {
    outDir: resolve(projectRoot, 'dist/shell'),
    emptyOutDir: true,
    modulePreload: false,
    assetsInlineLimit: 0,
    rollupOptions: { output: { format: 'iife', inlineDynamicImports: true } }
  }
});
