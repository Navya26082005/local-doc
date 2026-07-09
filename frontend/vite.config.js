import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],
  server: {
    port: 3000,
    host: true, // Listen on all network interfaces inside Docker
    strictPort: true,
    watch: {
      usePolling: true // Ensure updates sync smoothly on file mounts
    }
  }
})
