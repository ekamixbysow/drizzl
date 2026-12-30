// Serves dist/ on this computer only, with no packages to install.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { exec } from 'node:child_process'
import { join, normalize, extname, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(fileURLToPath(new URL('.', import.meta.url)), 'dist')
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.webp': 'image/webp' }
let port = 5173

const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(req.url.split('?')[0])
    const file = normalize(join(root, path === '/' ? 'index.html' : path))
    if (!file.startsWith(root + sep)) throw 0
    const body = await readFile(file)
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' })
    res.end(body)
  } catch { res.writeHead(404); res.end('Not found') }
})
server.on('error', e => {
  if (e.code === 'EADDRINUSE' && port < 5200) server.listen(++port, 'localhost')
  else { console.error(e.message); process.exit(1) }
})
server.on('listening', () => {
  const url = `http://localhost:${port}`
  console.log(`\n  DRIZZL is running at ${url}\n  Keep this window open. Close it to stop.\n`)
  if (process.platform === 'win32') exec(`start "" "${url}"`)
})
server.listen(port, 'localhost')
