import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
  // flags stay separate files instead of 300 KB of base64 in the CSS
  build: { assetsInlineLimit: 0 },
});
