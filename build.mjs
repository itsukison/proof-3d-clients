// Produce a single HTML file for sandboxes that only accept one upload.
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs'

const read = (path, encoding = 'utf8') => readFileSync(new URL('./public/' + path, import.meta.url), encoding)
const photos = {}
for (const name of readdirSync(new URL('./public/photos/', import.meta.url)).sort()) {
  if (name.endsWith('.jpg')) photos[name.slice(0, -4)] = 'data:image/jpeg;base64,' + read('photos/' + name, 'base64')
}
const font = 'data:font/woff2;base64,' + read('inter-tight.woff2', 'base64')
const html = read('index.html')
  .replace(/<link rel="stylesheet" href="([^"?]+)(?:\?[^"]*)?">/g, (_, file) =>
    '<style>\n' + read(file).replace('inter-tight.woff2', font) + '</style>')
  .replace('<head>', () => '<head>\n<!--\n' + read('Inter-Tight-LICENSE.txt') + '\n-->')
  .replace('<body>', () => '<body>\n<script>window.proofPhotos=' + JSON.stringify(photos) + '</script>')
  .replace(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g, (_, file) =>
    '<script>\n' + read(file) + '\n</script>')

const output = new URL('./dist/', import.meta.url)
mkdirSync(output, {recursive: true})
writeFileSync(new URL('index.html', output), html)
console.log('Built dist/index.html with ' + Object.keys(photos).length + ' photos and Inter Tight.')
