import type { Council } from "./constants"

const normalize = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("it")

/** The words of a search, without accents and case: "Ingegneria  Informàtica" → ["ingegneria", "informatica"] */
export function searchWords(query: string) {
  return normalize(query).trim().split(/\s+/).filter(Boolean)
}

/** Whether a representative's name holds every word of the search */
export function nameMatches(name: string, words: string[]) {
  const text = normalize(name)
  return words.length > 0 && words.every((word) => text.includes(word))
}

/**
 * The councils a search finds, in their order: those whose course (as the page shows it) or one of whose
 * representatives holds every word. `course` gives a council's name in the page's language.
 */
export function filterCouncils(councils: Council[], words: string[], course: (council: Council) => string) {
  if (!words.length) return councils
  return councils.filter((council) => {
    const text = normalize(course(council))
    return (
      words.every((word) => text.includes(word)) || council.people.some((person) => nameMatches(person.name, words))
    )
  })
}
