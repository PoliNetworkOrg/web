import assert from "node:assert/strict"
import test from "node:test"
import { extraLinkName, isHttpUrl, parseExtraLinks } from "../src/lib/association-links.ts"

const link = (platform, label, url = "https://example.com/x") => ({ platform, label, url })

test("missing extraLinks (older backend) yields undefined", () => {
  assert.equal(parseExtraLinks(undefined), undefined)
})

test("a malformed entry falls back instead of throwing", () => {
  const quiet = console.error
  console.error = () => {}
  try {
    assert.equal(parseExtraLinks([link("website", "Web"), link("x", "", "https://x.com")]), undefined)
    assert.equal(parseExtraLinks([link("website", "Web", "javascript:alert(1)")]), undefined)
  } finally {
    console.error = quiet
  }
})

test("valid links pass through", () => {
  assert.equal(parseExtraLinks([link("twitch", "Live")])?.length, 1)
})

test("accessible names distinguish links with the same icon", () => {
  assert.deepEqual(
    [link("website", "Web"), link("telegram", "Canale"), link("telegram", "Gruppo"), link("twitch", "Live"), link("other", "Blog")].map(extraLinkName),
    ["Web", "Telegram: Canale", "Telegram: Gruppo", "Twitch: Live", "Link: Blog"]
  )
})

test("a label that only repeats the platform reads as the platform", () => {
  assert.deepEqual(
    [link("website", "website"), link("telegram", "telegram"), link("website", "Web"), link("youtube", " YouTube "), link("website", "Blog")].map(
      extraLinkName
    ),
    ["Web", "Telegram", "Web", "Youtube", "Web: Blog"]
  )
})

test("a platform named like an Object property is unknown", () => {
  assert.deepEqual([link("constructor", "Blog"), link("__proto__", "Blog"), link("toString", "toString")].map(extraLinkName), [
    "Link: Blog",
    "Link: Blog",
    "Link",
  ])
})

test("image helper only accepts HTTP(S) URLs", () => {
  assert.equal(isHttpUrl("javascript:alert(1)"), false)
})
