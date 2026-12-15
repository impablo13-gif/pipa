import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const csp = {
  name: 'pipa-csp',
  apply: 'build',
  transformIndexHtml: (html) =>
    html.replace(
      '<head>',
      `<head><meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; connect-src 'self'; media-src 'self' blob:; frame-src 'none'; object-src 'none'; form-action 'none'; base-uri 'self'">`,
    ),
};

function offlineVersion() {
  let publicDir;
  return {
    name: 'pipa-offline-version',
    apply: 'build',
    configResolved(config) { publicDir = config.publicDir; },
    writeBundle(output, bundle) {
      const worker = readFileSync(resolve(publicDir, 'sw.js'), 'utf8');
      const hash = createHash('sha256').update(worker);
      for (const name of Object.keys(bundle).sort()) {
        hash.update(name);
        if (bundle[name].type === 'asset') hash.update(bundle[name].source);
      }
      const voiceDir = resolve(publicDir, 'voice');
      const voiceFiles = existsSync(voiceDir)
        ? readdirSync(voiceDir).filter((name) => name === 'index.json' || name.endsWith('.mp3')).sort()
        : [];
      const files = ['manifest.webmanifest', 'logo-pipa.png', 'icon-192.png', 'icon-512.png', 'carmen-avatar.png'];
      for (const name of [...files, ...voiceFiles.map((name) => 'voice/' + name)]) {
        hash.update(name);
        hash.update(readFileSync(resolve(publicDir, name)));
      }
      const versioned = worker.replace('__VERSION__', hash.digest('hex').slice(0, 12));
      writeFileSync(resolve(output.dir, 'sw.js'), versioned);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), csp, offlineVersion()],
  test: { environment: 'node', include: ['tests/**/*.test.js'] },
});
