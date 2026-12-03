// Plugins for `npm run build:single`: the whole app in one HTML file that
// opens with a double click (file://), with nothing to install. A page opened
// from a file cannot load module scripts, workers or data from other files,
// so the scripts, styles, fonts, worker and example datasets all go inside it.
import fs from 'node:fs'
import path from 'node:path'

const PUBLIC = path.resolve(__dirname, 'public')
const SAMPLES_ID = 'virtual:biochartist-samples'

/**
 * The example datasets, as `{ fileName: text }` in the single-file build and
 * `null` otherwise (the app then fetches them from public/sample-datasets).
 */
export function embeddedSamples(single) {
  return {
    name: 'biochartist-embedded-samples',
    resolveId: (id) => (id === SAMPLES_ID ? '\0' + SAMPLES_ID : null),
    load(id) {
      if (id !== '\0' + SAMPLES_ID) return null
      if (!single) return 'export default null'
      const dir = path.join(PUBLIC, 'sample-datasets')
      const files = {}
      for (const f of fs.readdirSync(dir)) files[f] = fs.readFileSync(path.join(dir, f), 'utf8')
      return `export default ${JSON.stringify(files)}`
    },
  }
}

/** A worker started from a file:// page has to come from a blob, not a file. */
export function inlineWorker() {
  return {
    name: 'biochartist-inline-worker',
    enforce: 'pre',
    transform(code, id) {
      if (!/[\\/]src[\\/]worker[\\/]index\.js$/.test(id)) return null
      return code.replace(/\?worker(['"])/g, '?worker&inline$1')
    },
  }
}

const dataUri = (file, type) => `data:${type};base64,${fs.readFileSync(file).toString('base64')}`
const FONT_TYPES = { '.woff2': 'font/woff2', '.woff': 'font/woff' }
// a `</script` inside the code would end the inline script early; a `<!--` followed by `<script` would
// move the HTML parser to its double-escaped state. "\x3C" is "<" in strings, templates and regular
// expressions alike (unicode ones included, where "<\!--" would be a syntax error).
export const safeScript = (code) => code.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '\\x3C!--')

/** Moves every script and style of the build into index.html. */
export function singleFile() {
  return {
    name: 'biochartist-single-file',
    apply: 'build',
    enforce: 'post',
    config: () => ({
      base: './',
      build: {
        outDir: 'build-single',
        copyPublicDir: false,
        cssCodeSplit: false,
        assetsInlineLimit: () => true,
        chunkSizeWarningLimit: 100000,
        modulePreload: false,
        rollupOptions: { output: { inlineDynamicImports: true } },
      },
    }),
    generateBundle(_, bundle) {
      const html = bundle['index.html']
      let page = html.source
      for (const [name, item] of Object.entries(bundle)) {
        if (name === 'index.html') continue
        const ref = new RegExp(`<script[^>]*src="[^"]*${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*></script>`)
        const css = new RegExp(`<link[^>]*href="[^"]*${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`)
        if (item.type === 'chunk' && ref.test(page)) {
          page = page.replace(ref, () => `<script type="module">${safeScript(item.code)}</script>`)
          delete bundle[name]
        } else if (name.endsWith('.css') && css.test(page)) {
          // IBM Plex Mono is referenced from public/fonts, which is not bundled
          const text = String(item.source).replace(/url\(\s*(['"]?)[^'")]*?fonts\/(IBM-Plex-Mono\/[^'")]+)\1\s*\)/g, (m, q, rel) => {
            const file = path.join(PUBLIC, 'fonts', rel)
            return fs.existsSync(file) ? `url(${dataUri(file, FONT_TYPES[path.extname(file)] || 'font/woff2')})` : m
          })
          page = page.replace(css, () => `<style>${text}</style>`)
          delete bundle[name]
        }
      }
      page = page
        .replace(/<link rel="icon" href="[^"]*favicon\.svg"[^>]*>/, () => `<link rel="icon" href="${dataUri(path.join(PUBLIC, 'favicon.svg'), 'image/svg+xml')}" type="image/svg+xml" />`)
        .replace(/\s*<link rel="(icon|apple-touch-icon|manifest)" href="[^"]*\.(ico|png|json)"[^>]*>/g, '')
      const left = Object.keys(bundle).filter((n) => n !== 'index.html')
      if (left.length) this.error(`Files left outside index.html: ${left.join(', ')}`)
      html.source = page
    },
  }
}
