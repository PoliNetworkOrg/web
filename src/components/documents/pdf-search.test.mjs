import assert from "node:assert/strict"
import { test } from "node:test"
import { findPdfMatches, highlightPdfText } from "./pdf-search.ts"

test("PDF content is escaped even without a match", () => {
  assert.equal(
    highlightPdfText('<img src=x onerror="alert(1)"> &'),
    "&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp;"
  )
})

test("search finds literal, case-insensitive matches and numbers them", () => {
  const { count, segments } = findPdfMatches([{ str: "A+B a+b <script>" }], "a+b", 3)
  assert.equal(count, 2)
  assert.equal(
    highlightPdfText("A+B a+b <script>", segments.get(0)),
    '<mark data-match="3">A+B</mark> <mark data-match="4">a+b</mark> &lt;script&gt;'
  )
  const escaped = findPdfMatches([{ str: "<script>" }], "<script>")
  assert.equal(highlightPdfText("<script>", escaped.segments.get(0)), '<mark data-match="0">&lt;script&gt;</mark>')
  assert.equal(findPdfMatches([{ str: "[a].*" }], "[a].*").count, 1)
  assert.equal(findPdfMatches([{ str: "anything" }], "").count, 0)
})

test("a match split across pieces of text is marked in each of them", () => {
  const items = [{ str: "Poli" }, { str: "Network", hasEOL: true }, { str: "polinetwork" }]
  const { count, segments } = findPdfMatches(items, "polinetwork")
  assert.equal(count, 2)
  assert.deepEqual(segments.get(0), [{ start: 0, end: 4, match: 0 }])
  assert.deepEqual(segments.get(1), [{ start: 0, end: 7, match: 0 }])
  assert.deepEqual(segments.get(2), [{ start: 0, end: 11, match: 1 }])
})
