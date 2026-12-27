import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'genieone-splash-logo',
      transformIndexHtml(html) {
        const logo = readFileSync(new URL('./public/genieone-logo.svg', import.meta.url), 'utf8');
        return html.replace('<!-- genieone-splash-logo -->', logo.replace('<svg ', '<svg class="sp-emblem animated" '));
      },
    },
  ],
  server: { port: 5273, strictPort: true },
  preview: { port: 5273, strictPort: true },
  build: {
    target: 'es2020',
    modulePreload: { polyfill: false },
  },
});
