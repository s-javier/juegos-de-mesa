import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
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

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    viteSingleFile(),
    {
      name: 'resource-licenses',
      transformIndexHtml(html) {
        return html.replace('</body>', () => `<!--\n${notices}\n-->\n</body>`)
      },
    },
  ],
})
