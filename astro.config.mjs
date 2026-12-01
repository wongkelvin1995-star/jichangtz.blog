import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://jichangtz.blog',
  trailingSlash: 'always',
  server: {
    port: 3000,
  },
  preview: {
    port: 3000,
  },
  build: {
    format: 'directory',
  },
  compressHTML: false,
});
