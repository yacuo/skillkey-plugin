#!/usr/bin/env node
/**
 * 本地开发用的 api.skillkey.org 替身。
 *
 * 直接静态托管 ../../skillkey-api/public，并补上生产 Worker 同样的 CORS 头，
 * 让 DSH 里的插件（localhost:7923）可以跨域读取 index.en.json。
 *
 * 用法：
 *   node ops/serve-api.mjs                 # http://127.0.0.1:7842
 *   node ops/serve-api.mjs --port=7842
 *   SKILLKEY_API_ROOT=/path/to/public node ops/serve-api.mjs
 */

import http from 'node:http'
import { createReadStream, promises as fs } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const OPS_DIR = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(process.env.SKILLKEY_API_ROOT || path.join(OPS_DIR, '../../skillkey-api/public'))

let port = 7842
for (const arg of process.argv.slice(2)) {
  if (arg.startsWith('--port=')) port = Number(arg.slice('--port='.length))
  else {
    console.error(`[skillkey-api] unknown argument: ${arg}`)
    process.exit(1)
  }
}

const MIME = {
  '.json': 'application/json; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Max-Age': '86400',
}

function resolveFile(pathname) {
  const decoded = decodeURIComponent(pathname)
  const normalized = path.posix.normalize(decoded).replace(/^(\.\.(\/|$))+/, '')
  const file = path.join(ROOT, normalized)
  return file === ROOT || file.startsWith(`${ROOT}${path.sep}`) ? file : null
}

const server = http.createServer(async (request, response) => {
  if (request.method === 'OPTIONS') {
    response.writeHead(204, CORS)
    response.end()
    return
  }

  const url = new URL(request.url ?? '/', 'http://127.0.0.1')
  const pathname = url.pathname === '/' ? '/index.en.json' : url.pathname
  const file = resolveFile(pathname)

  try {
    if (file === null) throw new Error('forbidden')
    const stat = await fs.stat(file)
    if (!stat.isFile()) throw new Error('not a file')

    const ext = path.extname(file)
    response.writeHead(200, {
      ...CORS,
      'Content-Type': MIME[ext] ?? 'application/octet-stream',
      'Content-Length': stat.size,
      'Cache-Control': ext === '.json' ? 'no-store' : 'public, max-age=300',
    })
    if (request.method === 'HEAD') {
      response.end()
      return
    }
    createReadStream(file).pipe(response)
  } catch {
    response.writeHead(404, { ...CORS, 'Content-Type': 'text/plain; charset=utf-8' })
    response.end(`Not found: ${pathname}\n`)
  }
})

server.listen(port, '127.0.0.1', async () => {
  const index = path.join(ROOT, 'index.en.json')
  try {
    await fs.access(index)
    console.log(`[skillkey-api] serving ${ROOT}`)
    console.log(`[skillkey-api] http://127.0.0.1:${port}/index.en.json`)
  } catch {
    console.error(`[skillkey-api] missing ${index}`)
    console.error('[skillkey-api] run: (cd ../skillkey-api && npm run build)')
    server.close()
    process.exit(1)
  }
})
