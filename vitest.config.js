import { cloudflareTest } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.js'],
    setupFiles: ['./test/setup-sin-pausas.js'],
  },
  plugins: [
    cloudflareTest({
      wrangler: { configPath: './wrangler.toml' },
      // El binding de Workers AI (notas de voz) solo existe en la nube: los
      // tests lo simulan con un objeto propio, así que no hace falta conectarse
      // a Cloudflare (y no pide token en CI ni en el deploy).
      remoteBindings: false,
    }),
  ],
});
