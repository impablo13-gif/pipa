import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// CSP solo en build: bloquea cualquier conexión externa (privacidad por diseño).
const csp = {
  name: 'carmen-csp',
  apply: 'build',
  transformIndexHtml: (html) =>
    html.replace(
      '<head>',
      `<head><meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; connect-src 'self'; media-src 'self' blob:; frame-src 'none'; object-src 'none'; form-action 'none'; base-uri 'self'">`
    ),
};

export default defineConfig({
  base: './',
  plugins: [react(), csp],
  test: { environment: 'node', include: ['tests/**/*.test.js'] },
});
