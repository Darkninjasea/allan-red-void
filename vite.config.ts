import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// `--mode preview` builds a copy that runs from any folder (relative paths, #hash routes).
export default defineConfig(({ mode }) => ({
  base: mode === 'preview' ? './' : (process.env.BASE_PATH ?? '/'), // GitHub Pages serves the site from a folder named after the repository
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: {
    outDir: mode === 'preview' ? 'dist-preview' : 'dist',
    target: 'es2022',
    chunkSizeWarningLimit: 700,
  },
}))
