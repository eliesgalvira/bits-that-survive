import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': new URL('./src', import.meta.url).pathname,
    },
  },
  // KaTeX and its renderer are most of the single bundle (about 190 kB gzipped).
  build: { chunkSizeWarningLimit: 700 },
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    environment: 'node',
    // theme-tokens.test.ts reads the stylesheet; without this Vitest empties it.
    css: true,
  },
})
