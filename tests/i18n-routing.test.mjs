import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { registerHooks } from "node:module"
import test from "node:test"
import { createMemoryHistory, createRootRoute, createRouter, RouterContextProvider } from "@tanstack/react-router"
import { transformSync } from "oxc-transform-react"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { localizePath, splitLocalePath } from "../src/i18n/config.ts"

// Resolve the app's imports and compile the link component outside Vite.
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/")) return next(new URL(`../src/${specifier.slice(2)}.ts`, import.meta.url).href, context)
    if (specifier === "./config") return next("./config.ts", context)
    return next(specifier, context)
  },
  load(url, context, next) {
    if (!url.endsWith("/components/link.tsx")) return next(url, context)
    const source = readFileSync(new URL(url), "utf8")
    const { code } = transformSync(url, source, { jsx: { runtime: "automatic" } })
    return { format: "module", source: code, shortCircuit: true }
  },
})
const { Link } = await import("../src/components/link.tsx")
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

function renderLink(currentPath, href) {
  const router = createRouter({
    routeTree: createRootRoute(),
    history: createMemoryHistory({ initialEntries: [currentPath] }),
    rewrite: {
      input: ({ url }) => {
        url.pathname = splitLocalePath(url.pathname).pathname
        return url
      },
      output: ({ url }) => {
        url.pathname = localizePath(url.pathname, splitLocalePath(currentPath).locale)
        return url
      },
    },
  })
  let destination
  const buildLocation = router.buildLocation
  router.buildLocation = (options) => {
    destination = buildLocation(options)
    return destination
  }
  const html = renderToStaticMarkup(
    createElement(RouterContextProvider, { router }, createElement(Link, { href }, "Project"))
  )
  return { html, destination }
}

test("links to an explicit English URL keep their prefix in both languages", () => {
  const href = "/en/progetti/web?source=thanks#demo"
  for (const page of ["/ringraziamenti", "/en/ringraziamenti"]) {
    assert.equal(renderLink(page, href).html, `<a href="${href}">Project</a>`)
  }
})

test("links to a site path localize it and let the router parse the query and fragment", () => {
  const { html, destination } = renderLink("/en/ringraziamenti", "/progetti/web?source=thanks#demo")
  assert.equal(html, '<a href="/en/progetti/web?source=thanks#demo">Project</a>')
  assert.equal(destination.pathname, "/progetti/web")
  assert.equal(destination.search.source, "thanks")
  assert.equal(destination.hash, "demo")
})
