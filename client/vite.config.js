import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');

  return {
    plugins: [react(), tailwindcss()],
    server: {
      // Same shape as production, where Netlify proxies /api to Render.
      proxy: {
        '/api': env.VITE_DEV_API_TARGET || 'http://localhost:5000',
      },
    },
  };
});
