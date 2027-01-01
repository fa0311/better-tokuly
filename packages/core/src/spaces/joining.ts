/** The press on 入る that still waits for its answer, and the addresses of the page that answers it. */
let press: { id: string; pages: readonly string[] } | undefined;

/**
 * One press joins: the card remembers the place it was pressed on, and the place's own page, which
 * knows how to join it and what to say when it cannot, takes that up (`joinAnswered`), however long it
 * takes to open. It is not in the address, so a link never joins anything by itself. `pages` are the
 * paths the press leads to: the page's own, and one that leads on to it.
 */
export function askToJoin(id: string, ...pages: string[]): void {
  press = { id, pages };
}

/** The app goes to `path`: a press that led to another page is over, whether or not that page had come. */
export function pageOpens(path: string): void {
  if (press && !press.pages.includes(path)) press = undefined;
}

/**
 * The page of `id` knows whether the person can be let in, and that ends the press. Whether there was
 * one, and they are to be let in now.
 */
export function joinAnswered(id: string, can: boolean): boolean {
  if (press?.id !== id) return false;
  press = undefined;
  return can;
}
