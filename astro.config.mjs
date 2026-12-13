import { defineConfig } from 'astro/config';

export default defineConfig({
  base: process.env.LOVDLX_BASE || '/',
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  build: { format: 'directory' },
});
