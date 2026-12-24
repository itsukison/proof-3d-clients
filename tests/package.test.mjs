import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { readdirSync } from 'node:fs'

async function start(t, args) {
  const server = spawn(process.execPath, ['server.mjs', '--host', '127.0.0.1', ...args], {
    env: { ...process.env, PORT: '0' }, stdio: ['ignore', 'pipe', 'inherit']
  })
  t.after(() => server.kill())
  const [message] = await Promise.race([
    once(server.stdout, 'data'),
    once(server, 'exit').then(([code]) => { throw Error('Server exited early with ' + code) })
  ])
  return 'http://127.0.0.1:' + /localhost:(\d+)/.exec(message.toString())[1] + '/'
}

test('preview serves the project and all local assets', async t => {
  const url = await start(t, [])
  const html = await (await fetch(url)).text()
  assert.match(html, /clients-3d.js/)
  const photos = readdirSync('public/photos').filter(name => name.endsWith('.jpg'))
  assert.equal(photos.length, 29)
  const files = [...html.matchAll(/(?:src|href)="(?!data:)([^"]+)"/g)].map(m => m[1])
  for (const file of [...files, 'inter-tight.woff2', ...photos.map(name => 'photos/' + name)]) {
    const response = await fetch(url + file)
    assert.equal(response.status, 200, file)
    assert.ok((await response.arrayBuffer()).byteLength, file)
  }
  assert.equal((await fetch(url + 'package.json')).status, 404)
  assert.equal((await fetch(url + '.git/config')).status, 404)
})

test('portable build has inline styles, scripts, font and all photographs', async t => {
  execFileSync(process.execPath, ['build.mjs'])
  const url = await start(t, ['--preview', '--port', '0'])
  const html = await (await fetch(url)).text()
  assert.doesNotMatch(html, /<script src=|<link rel="stylesheet"/)
  assert.match(html, /data:font\/woff2;base64,/)
  assert.equal(html.match(/data:image\/jpeg;base64,/g).length, 29)
  assert.equal((await fetch(url + 'studio.js')).status, 404)
})
