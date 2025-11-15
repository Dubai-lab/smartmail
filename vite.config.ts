import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('services/smtp')) {
            return 'smtp';
          }
          if (id.includes('services/apikeys')) {
            return 'apikeys';
          }
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
})
