/** Characters XML 1.0 can't hold at all, not even as references: they would make the whole document unreadable */
const ILLEGAL = /[^\t\n\r\u{20}-\u{D7FF}\u{E000}-\u{FFFD}\u{10000}-\u{10FFFF}]/gu

/** Text for an XML (or HTML) element or a quoted attribute */
export const escapeXml = (text: string) =>
  text.replace(ILLEGAL, "").replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)

/** A CDATA section. It can't hold its own end, `]]>`: that is split between two sections. */
export const cdata = (text: string) => `<![CDATA[${text.replace(ILLEGAL, "").replaceAll("]]>", "]]]]><![CDATA[>")}]]>`
