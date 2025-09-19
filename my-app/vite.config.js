import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Garante compatibilidade com funcionalidades modernas do JavaScript, como import.meta.
    target: 'esnext'
  },
  esbuild: {
    target: 'esnext'
  }
})

