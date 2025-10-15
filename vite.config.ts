import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Proxy API calls during development to avoid CORS
      '/api': {
        target: 'http://localhost:4002',
        changeOrigin: true,
        // keep the /api prefix when forwarding, since backend likely serves /api/v1
        // If your backend does not include /api, uncomment the rewrite below
        // rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
});


