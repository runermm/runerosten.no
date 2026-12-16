import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as pagefind from 'pagefind';
import { SITE } from './src/config';

import mdx from '@astrojs/mdx';

export default defineConfig({
  site: SITE.url,
  integrations: [sitemap(), {
    // GitHub Pages trenger en CNAME-fil med domenet. Den lages fra SITE.url.
    name: 'cname',
    hooks: {
      'astro:build:done': ({ dir }) => {
        fs.writeFileSync(new URL('CNAME', dir), new URL(SITE.url).hostname + '\n');
      },
    },
  }, {
    // Søk: Pagefind lager en søkeindeks av de ferdige sidene (synspunkt og bokmeldinger) etter byggingen.
    // Alt ligger på nettstedet selv, uten ekstern tjeneste. Se src/pages/sok.astro.
    name: 'sok',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const { index } = await pagefind.createIndex({ forceLanguage: 'nb' });
        if (!index) throw new Error('Pagefind startet ikke');
        await index.addDirectory({ path: fileURLToPath(dir) });
        await index.writeFiles({ outputPath: fileURLToPath(new URL('pagefind/', dir)) });
        await pagefind.close();
        logger.info('Søkeindeks laget.');
      },
    },
  }, mdx()],
  // Sider som har flyttet. Gamle lenker sendes videre til ny adresse.
  redirects: {
    '/artikler/stanford-inc': '/anmeldelser/stanford-inc/',
    '/artikler/datakraft-vs-dommekraft': '/anmeldelser/datakraft-vs-dommekraft/',
  },
});