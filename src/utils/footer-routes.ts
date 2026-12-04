const HIDDEN = ["/matricole/guida"]

/** Whether the page at `pathname` shows the footer: full-screen routes don't */
export function hasFooter(pathname: string): boolean {
  return !HIDDEN.includes(pathname)
}
