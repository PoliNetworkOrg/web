/**
 * Measures the page for the scene `el` (the `.shape-scene` element) and gives the number of generated segments it
 * needs. The scene's data attributes say what to measure: `data-footer="none"` has no footer, `data-freeze` keeps the
 * content height it was first measured at (until the width changes), `data-page` also keeps the page's height.
 *
 * Self-contained, without imports or outer variables: the root layout also inlines its source in a script right after
 * the footer, so the first paint already has the measured values and nothing moves when the page hydrates.
 */
export function measureScene(el: HTMLElement | null) {
  const page = el?.parentElement
  if (!el || !page) return 0
  const footer = el.dataset.footer === "none" ? null : page.querySelector<HTMLElement>(":scope > footer")
  // the region from the top of the footer to the end of the page, which Figma's footer shapes are spread over
  const prevFooter = el.style.getPropertyValue?.("--bg-footer")
  if (footer) {
    const nextFooter = `${el.offsetHeight - footer.offsetTop}px`
    if (prevFooter !== nextFooter) el.style.setProperty("--bg-footer", nextFooter)
  } else if (prevFooter !== "") {
    el.style.removeProperty("--bg-footer")
  }
  // the width the content height was frozen at: a resized window lays the page out again, so it is measured again
  const width = String(el.offsetWidth)
  if (el.dataset.freeze !== undefined && el.dataset.frozen !== width) {
    el.dataset.frozen = width
    el.style.setProperty("--bg-content", `${footer ? footer.offsetTop : el.offsetHeight}px`)
    if (el.dataset.page !== undefined) el.style.setProperty("--bg-page", `${el.offsetHeight}px`)
  }
  // Shown from now on (see `.shape-scene` in background.css). "parse": measured by the inline script, while the page
  // was still loading, so the shapes fade in
  el.dataset.measured ||= document.readyState === "loading" ? "parse" : "1"
  if (el.dataset.freeze !== undefined) return 0
  const segment = Number.parseFloat(getComputedStyle(el).getPropertyValue("--bg-segment"))
  return Math.max(1, Math.ceil(el.offsetHeight / segment))
}

/** The inline script: measures the scene of the page wrapper it is in, as soon as the footer has been parsed */
export const MEASURE_SCRIPT = `(${measureScene})(document.currentScript.parentElement.querySelector(":scope > .shape-scene"))`
