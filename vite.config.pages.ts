import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Static build for GitHub Pages. No Workers plugin: Pages serves plain files.
// The site lives at https://<user>.github.io/portfolio/, so base is /portfolio/.
export default defineConfig({
  base: '/portfolio/',
  plugins: [react(), tailwindcss()],
  build: { outDir: 'dist-pages' },
})
