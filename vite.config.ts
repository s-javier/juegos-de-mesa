import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import catalog from './src/app/catalog.json' with { type: 'json' }
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

const libraries = [
  'react',
  'react-dom',
  'lucide-react',
  '@fontsource/kalam',
  '@fontsource/lilita-one',
  '@fontsource-variable/nunito',
]
const notices = libraries
  .map((name) => name + '\n' + readFileSync(`node_modules/${name}/LICENSE`, 'utf8'))
  .join('\n\n')

const site = 'https://s-javier.github.io/juegos-de-mesa/'

export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? '/juegos-de-mesa/' : './',
  plugins: [
    react(),
    tailwindcss(),
    mode !== 'pages' && viteSingleFile(),
    {
      name: 'resource-licenses',
      transformIndexHtml(html) {
        return html.replace('</body>', () => `<!--\n${notices}\n-->\n</body>`)
      },
    },
    {
      name: 'catalog-pages',
      enforce: 'post',
      generateBundle: {
        order: 'post',
        handler(_, bundle) {
          const index = bundle['index.html']
          if (index?.type !== 'asset') this.error('Falta la portada del catálogo')
          for (const { id, title, description } of catalog) {
            const path = `juegos/${id}/`
            const name = `${title} · Juegos de mesa`
            const head = `<title>${name}</title>
              <meta name="description" content="${description}" />
              <link rel="canonical" href="${site}${path}" />
              <meta property="og:type" content="website" />
              <meta property="og:title" content="${name}" />
              <meta property="og:description" content="${description}" />
              <meta property="og:url" content="${site}${path}" />
              <meta property="og:image" content="${site}${path}cover.svg" />`
            const source = String(index.source)
              .replace(/<title>.*?<\/title>\s*<meta name="description"[^>]*>/, head)
              .replace(/<h1>.*?<\/h1>\s*<p>.*?<\/p>/, `<h1>${title}</h1><p>${description}</p>`)
            this.emitFile({ type: 'asset', fileName: path + 'index.html', source })
            this.emitFile({
              type: 'asset',
              fileName: path + 'cover.svg',
              source: readFileSync(`src/games/${id}/assets/cover.svg`),
            })
          }
        },
      },
    },
  ],
}))
