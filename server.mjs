import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'

const { values } = parseArgs({ options: {
  port: { type: 'string', short: 'p' },
  host: { type: 'string' },
  preview: { type: 'boolean' },
  strictPort: { type: 'boolean' }
}, args: process.argv.slice(2).map((arg, i, args) =>
  arg === '--host' && !args[i + 1]?.match(/^[^-]/) ? '--host=0.0.0.0' : arg) })

const root = new URL(values.preview ? './dist/' : './public/', import.meta.url)
const host = values.host || '0.0.0.0'
const port = Number(values.port || process.env.PORT || 3000)
const types = {
  html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8', jpg: 'image/jpeg',
  woff2: 'font/woff2', txt: 'text/plain; charset=utf-8'
}

const server = createServer(async (req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  const path = req.url.split('?')[0]
  const file = path === '/' ? 'index.html' : path.slice(1)
  const type = types[file.split('.').pop()]
  if (!type || !/^(?:photos\/)?[\w-]+\.[a-z0-9]+$/.test(file)) {
    res.writeHead(404).end()
    return
  }
  try {
    const data = await readFile(new URL(file, root))
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': data.length, 'Cache-Control': 'no-cache' })
    res.end(req.method === 'HEAD' ? undefined : data)
  } catch {
    res.writeHead(404).end('File unavailable')
  }
})
server.listen(port, host, () => console.log('Proof ready at http://localhost:' + server.address().port + '/'))
