// Adds a Content-Security-Policy meta tag to every exported page that allows only that
// page's own inline scripts, by their SHA-256 hashes. The _headers policy still allows
// 'unsafe-inline' (Next.js writes inline scripts into each page), and a browser applies both
// policies, so an injected inline script that isn't in the page's list never runs.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'out'
const INLINE = /<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi
const MARK = 'data-csp="inline-hashes"'

function pages(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return pages(path)
    return entry.name.endsWith('.html') ? [path] : []
  })
}

let count = 0
for (const page of pages(OUT)) {
  const html = readFileSync(page, 'utf8')
  if (html.includes(MARK)) continue
  const hashes = new Set()
  for (const [, body] of html.matchAll(INLINE)) {
    hashes.add(`'sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}'`)
  }
  const policy = ["script-src 'self'", ...hashes].join(' ')
  const meta = `<meta http-equiv="Content-Security-Policy" ${MARK} content="${policy}">`
  const head = html.search(/<head\b[^>]*>/i)
  if (head < 0) throw new Error(`${page} has no <head>`)
  const at = html.indexOf('>', head) + 1
  writeFileSync(page, html.slice(0, at) + meta + html.slice(at))
  count += 1
}
console.log(`CSP hashes added to ${count} pages.`)
