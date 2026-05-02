import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Cloudflare Pages serves 404.html, with a 404 status, for any path that is not
// a file or listed in public/_redirects. Without it every unknown URL answers
// 200 with the app, which Google reports as "soft 404" pages. The copy still
// loads the app, so visitors get the normal "Page not found" screen.
function spaNotFoundPage(): Plugin {
  return {
    name: 'spa-not-found-page',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const index = bundle['index.html']
      if (!index || index.type !== 'asset') return
      const html = String(index.source).replace(
        '<meta charset="UTF-8" />',
        '<meta charset="UTF-8" />\n    <meta name="robots" content="noindex" />',
      )
      this.emitFile({ type: 'asset', fileName: '404.html', source: html })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), spaNotFoundPage()],
})
