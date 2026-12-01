import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Publicado en https://angelzgarcia.github.io/skadi-catalog/
export default defineConfig({
  base: '/skadi-catalog/',
  plugins: [react()],
  define: { __DATA_VERSION__: JSON.stringify(Date.now().toString(36)) },
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/@mui') || id.includes('@emotion')) return 'mui'
        },
      },
    },
  },
})
