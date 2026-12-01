import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { runInNewContext } from "node:vm"
import test from "node:test"
import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { transformWithOxc } from "vite"

async function load(path, globals = {}) {
  const source = readFileSync(new URL(path, import.meta.url), "utf8")
  const { code } = await transformWithOxc(source, path, { lang: "tsx", jsx: { runtime: "classic" } })
  const exports = {}
  runInNewContext(code
    .replace(/^export\s+function\s+(\w+)/gm, (_, name) => `exports.${name} = ${name};\nfunction ${name}`)
    .replace(/^export\s+const\s+(\w+)\s*=/gm, "const $1 = exports.$1 ="),
    { exports, React, ...globals })
  return exports
}

const { FaqAnswer } = await load("../src/components/faqs/faq-answer.tsx")
const answer = (text) => renderToStaticMarkup(React.createElement(FaqAnswer, { text }))

test("FAQ links preserve balanced parentheses while leaving sentence punctuation outside", () => {
  const html = answer("Consulta https://example.it/guide_(2026). Oppure (https://example.it/altro).")
  assert.match(html, /href="https:\/\/example.it\/guide_\(2026\)"/)
  assert.match(html, /guide_\(2026\)<\/a>\. Oppure \(/)
  assert.match(html, /href="https:\/\/example.it\/altro"/)
  assert.match(html, /altro<\/a>\)\./)
})

test("a titled FAQ link keeps its title and excludes trailing sentence punctuation", () => {
  const html = answer("Iscrizione: https://example.it/iscrizione.")
  assert.match(html, /href="https:\/\/example.it\/iscrizione"/)
  assert.match(html, />Iscrizione<\/a>\./)
  assert.match(html, /target="_blank" rel="noopener noreferrer"/)
})

test("FAQ answers keep line breaks and escape HTML instead of rendering it", () => {
  const html = answer('Prima riga\n<script>alert(1)</script>\nLink: https://example.it?a=1&b=2')
  assert.ok(html.includes('Prima riga\n&lt;script&gt;alert(1)&lt;/script&gt;\n'))
  assert.ok(html.includes('href="https://example.it?a=1&amp;b=2"'))
  assert.equal((html.match(/<a /g) ?? []).length, 1)
  assert.doesNotMatch(answer("javascript:alert(1)"), /<a /)
})


test("multiple titled URLs on one line remain independent clickable links", () => {
  const html = answer("Portale: https://example.it Guida: https://example.org")
  assert.equal((html.match(/<a /g) ?? []).length, 2)
  assert.match(html, /href="https:\/\/example.it"/)
  assert.match(html, /href="https:\/\/example.org"/)
})
