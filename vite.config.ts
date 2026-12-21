import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
// base: './' ensures the built assets work seamlessly on any GitHub Pages path (e.g. username.github.io/repo-name/)
export default defineConfig({
  plugins: [react()],
  base: './',
});
