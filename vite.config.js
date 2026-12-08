import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Avoids CORS errors during local development only
  server: { proxy: { '/api': { target: 'https://trenzaq.com', changeOrigin: true } } },
});
