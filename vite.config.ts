import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [sveltekit()],
  server: {
    // The catalog is a sibling GitHub Pages site; proxy it during development.
    proxy: { '/agent-skills': { target: 'https://johnbuhay.github.io', changeOrigin: true } }
  }
});
