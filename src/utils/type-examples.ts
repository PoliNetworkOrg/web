/** Each letter typed and erased, and how long an example stays before it is erased (ms) */
const TYPE = 40
const ERASE = 14
const HOLD = 750

/** The texts shown one after the other, each with how long it stays (ms), ending with the field's own placeholder */
export function typingSteps(examples: string[], placeholder: string) {
  const steps: { text: string; ms: number }[] = []
  for (const example of examples) {
    for (let end = 1; end < example.length; end++) steps.push({ text: example.slice(0, end), ms: TYPE })
    steps.push({ text: example, ms: HOLD })
    for (let end = example.length - 1; end >= 0; end--) steps.push({ text: example.slice(0, end), ms: ERASE })
  }
  for (let end = 1; end <= placeholder.length; end++) steps.push({ text: placeholder.slice(0, end), ms: ERASE })
  return steps
}

/** Once per visit: whoever comes back to the page has already seen it */
const visit: { shown: boolean } = { shown: false }

/**
 * Shows what can be searched: the examples type themselves in the field's placeholder, once and for less than five
 * seconds, `delay` ms from now. The field is never busy: touching it ends the examples and gives the placeholder back.
 * It writes to the element, so nothing renders while it runs; the field keeps its name from `aria-label`. Returns how
 * to stop it.
 */
export function typeExamples(field: HTMLInputElement, examples: string[], delay: number) {
  if (visit.shown || document.activeElement === field || field.value) return () => {}
  const placeholder = field.placeholder
  const steps = typingSteps(examples, placeholder)
  let next = 0
  let timer = setTimeout(type, delay)

  function type() {
    // In a tab in the background the examples would run unseen: they are left for the next time
    if (document.hidden) return stop()
    const step = steps[next++]
    if (!step) return stop()
    visit.shown = true
    field.dataset.examples = ""
    field.placeholder = step.text
    timer = setTimeout(type, step.ms)
  }
  function stop() {
    clearTimeout(timer)
    field.placeholder = placeholder
    delete field.dataset.examples
    field.removeEventListener("focus", stop)
  }
  field.addEventListener("focus", stop)
  return stop
}
