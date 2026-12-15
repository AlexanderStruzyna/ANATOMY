# Public site vs private web version

- **Private web version (full simulators):** Cloudflare Pages project connected to this repo (branch main, no build
  command, output directory `/`), locked with Cloudflare Access (Zero Trust free plan, up to 50 users): only listed
  emails can sign in, with a one-time code sent to their inbox. Every merge to main redeploys it.
- **Public GitHub Pages (alexanderstruzyna.github.io/ANATOMY/):** only the legal and support pages, published by
  `.github/workflows/public-legal-pages.yml`, because the App Store listing and the app's paywall link to
  support.html, terms.html and privacy.html there. Repo Settings > Pages > Source must be "GitHub Actions".
- nav.js treats github.io, pages.dev and evbohealth.com hosts as the full site, so menu links stay on the same host.
- 2026-12-15: the private site is actually a Cloudflare **Worker** named `anatomy` (Workers Builds, deploy command
  `npx wrangler deploy`) using `wrangler.jsonc` static assets from the repo root; `.assetsignore` keeps xcode/, tools/,
  .github/ etc. out. Access is turned on from the Worker's Access tab / Zero Trust.
