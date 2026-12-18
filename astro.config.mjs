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
    // A look file holds two colour blocks: its default theme on :root and the other under prefers-color-scheme. The
    // theme switch sets data-theme on <html>, so the system block applies only when no choice is set, and the same
    // block is copied under [data-theme] for a visitor who picks it. The look files stay as written (contrast.mjs reads them).
    plugins: [{
      name: 'theme-choice', enforce: 'pre',
      transform(code, id) {
        if (!/\/styles\/looks\/s[123](-r3)?\.css$/.test(id)) return
        const out = code.replace(/@media \(prefers-color-scheme: (light|dark)\) \{\s*:root \{([\s\S]*?)\}\s*\}/,
          (_, name, body) => `@media (prefers-color-scheme: ${name}) { :root:not([data-theme]) {${body}} }\n:root[data-theme='${name}'] {${body}}`)
        if (out === code) throw new Error(`${id}: no prefers-color-scheme block for the theme switch`)
        return out
      },
    }],
    resolve: { alias: { '@look': fileURLToPath(new URL(`./src/styles/looks/${LOOK}.css`, import.meta.url)) } },
    define: { __LOOK__: JSON.stringify(LOOK) },
  },
})
