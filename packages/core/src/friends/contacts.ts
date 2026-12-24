/**
 * The address book, as `FriendService.MatchContacts` takes it: SHA-256 of each email address
 * in the spelling accounts have (`emailSpelling`). Accounts are matched by their verified email only, so phone numbers stay on the device.
 */

import { emailSpelling } from "../hosts";

/** One call takes this many hashes (the server's limit). */
export const CONTACTS_PER_CALL = 2000;
/** A search sends at most this many calls: the server counts 5000 different hashes a day. */
export const CONTACT_CALLS = 2;

/** Where the account's agreement to search by contacts is kept on the device. */
export const contactsKey = (userId: string) => `tokuly.contacts.${userId}`;

/** The address as it is hashed, or null for something that is not an email address. */
export function contactEmail(raw: string): string | null {
  const email = emailSpelling(raw.trim());
  return email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

/**
 * The different addresses of an address book, each once, cut to what one search may send;
 * `left` counts the ones that did not fit.
 */
export function contactEmails(raw: readonly string[]): { emails: string[]; left: number } {
  const all = new Set<string>();
  for (const one of raw) {
    const email = contactEmail(one);
    if (email) all.add(email);
  }
  const emails = [...all].slice(0, CONTACTS_PER_CALL * CONTACT_CALLS);
  return { emails, left: all.size - emails.length };
}

/** `items` in the pieces one call takes. */
export function contactCalls<T>(items: readonly T[]): T[][] {
  const calls: T[][] = [];
  for (let at = 0; at < items.length; at += CONTACTS_PER_CALL)
    calls.push(items.slice(at, at + CONTACTS_PER_CALL));
  return calls;
}
