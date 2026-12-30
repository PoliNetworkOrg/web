import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { registerHooks, stripTypeScriptTypes } from "node:module"
import test from "node:test"

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      return { url: new URL(`../src/${specifier.slice(2)}.ts`, import.meta.url).href, shortCircuit: true }
    }
    return nextResolve(specifier, context)
  },
  load(url, context, nextLoad) {
    if (url.endsWith(".ts")) {
      return { format: "module", source: stripTypeScriptTypes(readFileSync(new URL(url), "utf8")), shortCircuit: true }
    }
    return nextLoad(url, context)
  },
})

const { parseArticleBody } = await import("../src/lib/article-body.server.ts")

const IMAGE = {
  id: 7,
  width: 1600,
  height: 900,
  copies: [
    { url: "https://backend.example.test/7-640.webp", width: 640, height: 360 },
    { url: "https://backend.example.test/7-1600.webp", width: 1600, height: 900 },
  ],
}
const PICTURE = {
  src: "https://backend.example.test/7-1600.webp",
  width: 1600,
  height: 900,
  srcSet: [
    { src: "https://backend.example.test/7-640.webp", width: 640 },
    { src: "https://backend.example.test/7-1600.webp", width: 1600 },
  ],
}

const parse = (markdown) => parseArticleBody(markdown, { images: [IMAGE], siteOrigin: "https://site.example.test" })
const text = (value) => ({ type: "text", value })
const paragraph = (...children) => ({ type: "paragraph", children })
/** The only link in a paragraph, or undefined when the address was refused */
const linkTo = (address) => {
  const [block] = parse(`[parole](${address})`).blocks
  assert.equal(JSON.stringify(block).includes("parole"), true, `the words of ${address} are kept`)
  const link = block.children.find((node) => node.type === "link")
  return link && { kind: link.kind, href: link.href }
}

test("reads the marks inside a line", () => {
  assert.deepEqual(parse("a **b** *c* ~~d~~ `e`\\\nf").blocks, [
    paragraph(
      text("a "),
      { type: "strong", children: [text("b")] },
      text(" "),
      { type: "emphasis", children: [text("c")] },
      text(" "),
      { type: "delete", children: [text("d")] },
      text(" "),
      { type: "code", value: "e" },
      { type: "break" },
      text("f")
    ),
  ])
})

test("reads lists, quotes, code and dividers", () => {
  const { blocks } = parse("3. x\n4. y\n\n---\n\n- [x] a\n- [ ] b\n\n> q\n\n```js\n<b>1</b>\n```")
  assert.deepEqual(blocks, [
    {
      type: "list",
      start: 3,
      loose: false,
      items: [
        { checked: null, blocks: [paragraph(text("x"))] },
        { checked: null, blocks: [paragraph(text("y"))] },
      ],
    },
    { type: "divider" },
    {
      type: "list",
      start: null,
      loose: false,
      items: [
        { checked: true, blocks: [paragraph(text("a"))] },
        { checked: false, blocks: [paragraph(text("b"))] },
      ],
    },
    { type: "quote", blocks: [paragraph(text("q"))] },
    { type: "code", value: "<b>1</b>" },
  ])
  assert.equal(parse("- a\n\n- b").blocks[0].loose, true)
})

test("leaves out the note cited only in a table cell in excess", () => {
  const { blocks, notes } = parse("| a |\n| - |\n| x | y[^a] |\n\n[^a]: Note.")
  assert.equal(blocks[0].rows[0].length, 1)
  assert.deepEqual(notes, [])
})

test("gives every row of a table the columns of its header", () => {
  const [table] = parse("| a | b |\n| :-: | --: |\n| 1 |\n| 1 | 2 | 3 |").blocks
  assert.deepEqual(table, {
    type: "table",
    align: ["center", "right"],
    head: [[text("a")], [text("b")]],
    rows: [
      [[text("1")], []],
      [[text("1")], [text("2")]],
    ],
  })
})

test("leaves raw HTML out", () => {
  const { blocks } = parse('<script>alert("block")</script>\n\nprima <img src=x onerror=alert(1)> dopo\n\n<!-- nota -->')
  assert.deepEqual(blocks, [paragraph(text("prima "), text(" dopo"))])
})

test("links only to the web, to an email and to the site", () => {
  assert.deepEqual(linkTo("https://example.org/a"), { kind: "external", href: "https://example.org/a" })
  assert.deepEqual(linkTo("https://site.example.test/a"), { kind: "plain", href: "https://site.example.test/a" })
  assert.deepEqual(linkTo("mailto:a@example.org"), { kind: "plain", href: "mailto:a@example.org" })
  // Pages of the site follow the reader's language; files and addresses that name one don't
  assert.deepEqual(linkTo("/gruppi?q=1#x"), { kind: "page", href: "/gruppi?q=1#x" })
  assert.deepEqual(linkTo("/en/gruppi"), { kind: "plain", href: "/en/gruppi" })
  assert.deepEqual(linkTo("/a/guida.pdf"), { kind: "plain", href: "/a/guida.pdf" })

  for (const address of [
    "javascript:alert(1)",
    "JaVaScRiPt:alert(1)",
    "<java\tscript:alert(1)>",
    "&#106;avascript:alert(1)",
    "data:text/html,x",
    "vbscript:x",
    "ftp://example.org",
    "//example.org",
    "/\\example.org",
    "</\t/example.org>",
    "/&#10;/example.org",
    "relativo",
    "https://",
  ]) {
    assert.equal(linkTo(address), undefined, address)
  }
})

test("follows links by name, bare addresses and the first of two definitions", () => {
  const { blocks } = parse("[a][x] e https://example.org\n\n[x]: https://uno.example\n[x]: https://due.example")
  assert.deepEqual(
    blocks[0].children.filter((node) => node.type === "link").map((node) => node.href),
    ["https://uno.example", "https://example.org"]
  )
  assert.equal(JSON.stringify(parse("[a][x]\n\n[x]: javascript:alert(1)")).includes("javascript"), false)
})

test("headings start below the title and have ids of their own", () => {
  const { blocks } = parse(
    "# Perché *no*?\n\n## Perché no\n\n## Perché no 2\n\n### Footer legal\n\n## !!!\n\n## ![](image:99)"
  )
  assert.deepEqual(
    blocks.map(({ level, id, text }) => [level, id, text]),
    [
      [2, "perche-no", "Perché no?"],
      [2, "perche-no-2", "Perché no"],
      [2, "perche-no-2-2", "Perché no 2"],
      [3, "footer-legal-2", "Footer legal"],
      [2, "sezione", "!!!"],
    ]
  )
})

test("notes are numbered as they are met, once each, with a way back for every mention", () => {
  const { blocks, notes } = parse(
    "Uno[^b] due[^a] uno[^b] niente[^z].\n\n[^a]: Prima.\n[^b]: Seconda[^c].\n[^c]: Terza.\n[^d]: Mai citata."
  )
  assert.deepEqual(
    blocks[0].children.filter((node) => node.type === "noteReference").map((node) => [node.number, node.reference]),
    [
      [1, 1],
      [2, 1],
      [1, 2],
    ]
  )
  assert.deepEqual(notes, [
    {
      number: 1,
      references: 2,
      blocks: [paragraph(text("Seconda"), { type: "noteReference", number: 3, reference: 1 }, text("."))],
    },
    { number: 2, references: 1, blocks: [paragraph(text("Prima."))] },
    { number: 3, references: 1, blocks: [paragraph(text("Terza."))] },
  ])
})

test("a note mentioned inside a link goes after it", () => {
  const { blocks } = parse("[uno[^a] **due[^b]**](https://example.org/) [[^a]](https://example.org/)\n\n[^a]: A.\n[^b]: B.")
  const [link, first, second, ...after] = blocks[0].children
  assert.deepEqual(link.children, [text("uno"), text(" "), { type: "strong", children: [text("due")] }])
  assert.deepEqual(first, { type: "noteReference", number: 1, reference: 1 })
  assert.deepEqual(second, { type: "noteReference", number: 2, reference: 1 })
  assert.deepEqual(after, [text(" "), { type: "noteReference", number: 1, reference: 2 }])
})

test("notes that mention each other end", () => {
  const { notes } = parse("x[^a]\n\n[^a]: a[^b]\n[^b]: b[^a]")
  assert.deepEqual(
    notes.map(({ number, references }) => [number, references]),
    [
      [1, 2],
      [2, 1],
    ]
  )
})

test("an image becomes a figure between the text around it", () => {
  assert.deepEqual(parse('prima\n![Alt](image:7 "Didascalia")\ndopo').blocks, [
    paragraph(text("prima\n")),
    { type: "figure", image: PICTURE, alt: "Alt", caption: "Didascalia", link: null },
    paragraph(text("\ndopo")),
  ])
  assert.deepEqual(parse("[![Alt](image:7)](https://example.org)").blocks, [
    {
      type: "figure",
      image: PICTURE,
      alt: "Alt",
      caption: null,
      link: { kind: "external", href: "https://example.org" },
    },
  ])
  assert.deepEqual(
    parse('[![Alt](image:7 "Didascalia")][x]\n\n[x]: https://example.org').blocks,
    parse('[![Alt](image:7 "Didascalia")](https://example.org)').blocks
  )
  assert.equal(parse("[![Alt](image:7)](javascript:alert(1))").blocks[0].link, null)
})

test("an image the post doesn't have leaves nothing behind", () => {
  for (const address of ["image:8", "image:07", "image:7x", "https://example.org/a.png", "javascript:alert(1)"]) {
    assert.deepEqual(parse(`![Alt](${address})`).blocks, [], address)
    assert.deepEqual(parse(`[![Alt](${address})](https://example.org)`).blocks, [], address)
  }
  assert.deepEqual(parse("| a |\n| - |\n| ![x](image:8) |").blocks[0].rows, [[[]]])
})
