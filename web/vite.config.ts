import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: true,
    // During development, pass API calls to NestJS so the browser sees one address.
    proxy: { '/api': 'http://localhost:3000' },
  },
});
