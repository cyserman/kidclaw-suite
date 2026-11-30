import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  // Note: GEMINI_API_KEY is intentionally NOT read or inlined here. It must
  // never reach the client bundle -- the browser calls this app's own
  // /api/* routes, which are handled by server/index.ts and hold the key
  // server-side only. See DEVELOPER_HANDOVER.md.
  return {
    base: './',
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify -- file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      proxy: {
        '/api': {
          target: `http://localhost:${process.env.PORT || 3001}`,
          changeOrigin: true,
        },
      },
    },
  };
});
