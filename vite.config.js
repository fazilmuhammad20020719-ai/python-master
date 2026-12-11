import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Runs api/account.js inside the Vite server (npm run dev / npm run preview),
// so accounts work on your computer the same way they do on Vercel.
function localApi() {
  const mount = server => {
    server.middlewares.use('/api/account', async (req, res) => {
      let raw = '';
      for await (const chunk of req) raw += chunk;
      req.body = raw;
      const { default: handler } = await import('./api/account.js');
      await handler(req, res);
    });
  };
  return { name: 'local-api', configureServer: mount, configurePreviewServer: mount };
}

export default defineConfig({
  plugins: [react(), localApi()],
});
