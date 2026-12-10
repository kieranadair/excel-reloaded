import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  build: { rollupOptions: { input: { game: 'index.html', layoutLab: 'layout-lab.html' } } },
});
