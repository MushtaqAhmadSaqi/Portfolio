import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site: 'https://mushtaqahmad.vercel.app',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [mdx()],
  devToolbar: { enabled: false },
});
