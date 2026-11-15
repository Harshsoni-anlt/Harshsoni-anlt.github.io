import { defineConfig } from 'astro/config'

// The public address: free GitHub Pages user site. Swap for a custom domain later (or set SITE in CI).
export default defineConfig({
  site: process.env.SITE ?? 'https://harshsoni-anlt.github.io',
  devToolbar: { enabled: false },
  // The v5 field log folded into the Research section; old links land there instead of a 404.
  redirects: { '/log': '/#research' },
})
