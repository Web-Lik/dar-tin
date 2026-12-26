import { defineConfig } from 'vite';

export default defineConfig({
  // Chemins relatifs : la démo marche à la racine du domaine ou dans un sous-dossier.
  base: './',
  build: {
    target: 'es2020',
    assetsInlineLimit: 4096,
  },
  server: {
    host: '127.0.0.1',
    port: 5176,
  },
});
