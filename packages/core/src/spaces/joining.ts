/** How long a press on 入る holds for the page it leads to. */
const JOIN_WITHIN_MS = 20_000;
let asked = { id: "", at: 0 };

/**
 * One press joins: the card remembers the place it was pressed on, and the place's own page, which
 * knows how to join it and what to say when it cannot, takes that up when it opens. It is not in the
 * address, so a link never joins anything by itself.
 */
export function askToJoin(id: string, now = Date.now()): void {
  asked = { id, at: now };
}

/** Whether `id` was pressed to be joined; said once. */
export function takeJoin(id: string, now = Date.now()): boolean {
  if (asked.id !== id || now - asked.at > JOIN_WITHIN_MS) return false;
  asked = { id: "", at: 0 };
  return true;
}
