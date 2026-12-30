import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The build is one plain script (no module loader), so it also runs from a
// sandboxed frame, a sub-folder or a USB stick.
const classicScript = {
  name: 'classic-script',
  enforce: 'post',
  transformIndexHtml: html =>
    html.replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, '<script defer src="$1"></script>')
        .replace(/ crossorigin(?= href="\.\/)/g, '')
}

export default defineConfig({
  base: './',
  plugins: [react(), classicScript],
  build: {
    modulePreload: false,
    rollupOptions: { output: { format: 'iife', entryFileNames: 'assets/drizzl.js', assetFileNames: 'assets/[name][extname]' } }
  }
})
