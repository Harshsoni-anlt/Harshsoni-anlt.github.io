import { fileURLToPath } from 'node:url'
import { defineConfig } from 'astro/config'

// The site's finish. One of the token files in src/styles/looks/; layout and markup are the same for all of them.
// To change it, change the default here (or set LOOK when building).
const LOOK = process.env.LOOK ?? 's3'
if (!/^s[123](-r3)?$/.test(LOOK)) throw new Error(`LOOK must be s1, s2 or s3, or one of those with -r3, got "${LOOK}"`)

// The public address: free GitHub Pages user site. Swap for a custom domain later (or set SITE in CI).
export default defineConfig({
  site: process.env.SITE ?? 'https://harshsoni-anlt.github.io',
  devToolbar: { enabled: false },
  // The v5 field log folded into the research page; old links land there instead of a 404.
  redirects: { '/log': '/research/' },
  vite: {
    resolve: { alias: { '@look': fileURLToPath(new URL(`./src/styles/looks/${LOOK}.css`, import.meta.url)) } },
    define: { __LOOK__: JSON.stringify(LOOK) },
  },
})
