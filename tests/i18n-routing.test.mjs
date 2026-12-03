import assert from "node:assert/strict"
import { registerHooks } from "node:module"
import test from "node:test"
import { createMemoryHistory, createRootRoute, createRouter, RouterContextProvider } from "@tanstack/react-router"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

// Resolve the app's TypeScript imports while loading the switcher's hook outside Vite.
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/")) return next(new URL(`../src/${specifier.slice(2)}.ts`, import.meta.url).href, context)
    if (specifier === "./config") return next("./config.ts", context)
    return next(specifier, context)
  },
})
const { useLanguageHref } = await import("../src/components/language/use-language-href.ts")
hooks.deregister()

function renderLanguageLink(path, locale) {
  const router = createRouter({
    routeTree: createRootRoute(),
    history: createMemoryHistory({ initialEntries: [path] }),
  })
  function LanguageLink() {
    return createElement("a", { href: useLanguageHref(locale) }, locale)
  }
  return renderToStaticMarkup(createElement(RouterContextProvider, { router }, createElement(LanguageLink)))
}

test("the server can cache language links by pathname without sharing a visitor's query", () => {
  assert.equal(renderLanguageLink("/team?review=first", "en"), '<a href="/en/team">en</a>')
  assert.equal(renderLanguageLink("/team?review=second", "en"), '<a href="/en/team">en</a>')
})

test("the language switch on a malformed URL's 404 leads to the other language's home", () => {
  assert.equal(renderLanguageLink("/_not-found", "en"), '<a href="/en">en</a>')
  assert.equal(renderLanguageLink("/_not-found", "it"), '<a href="/">it</a>')
})
