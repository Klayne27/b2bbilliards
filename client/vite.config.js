import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');

  // Same shape as production, where Netlify proxies /api to Render.
  const proxy = { '/api': env.VITE_DEV_API_TARGET || 'http://localhost:5000' };

  return {
    plugins: [react(), tailwindcss()],
    server: { proxy },
    preview: { proxy }, // `npm run preview` serves the production build with the same proxy
  };
});
