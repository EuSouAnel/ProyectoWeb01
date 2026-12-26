import { defineConfig } from 'vite';
export default defineConfig({ root: '.', server: { open: '/index/index.html' }, build: { rollupOptions: { input: 'index/index.html' } } });
