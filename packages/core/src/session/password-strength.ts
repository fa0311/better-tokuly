import type { identity } from "@tokuly/api";

/**
 * How hard a new password is to guess, said while it is typed. The server
 * judges it with zxcvbn (identity's `password.rs`) and says the least score
 * it takes (`AuthCapabilities.password_min_score`); this is the same
 * estimator's JavaScript, zxcvbn-ts, with the word lists both have in
 * common. On odd passwords the two can differ by a step, so a form never
 * refuses one by this: the server's answer (`PASSWORD_TOO_WEAK`) decides.
 *
 * The estimator and its lists are 240 kB gzipped. They load when
 * `loadPasswordScore` is called, which a form does at the first character of
 * a new password.
 */

/** What others know about the person: guessed first, so a password must not lean on it. */
export interface PasswordOwner {
  handle?: string;
  displayName?: string;
  email?: string;
}

/** The owner of an account that exists. */
export const accountOwner = (me: identity.Me): PasswordOwner => ({
  handle: me.user?.handle,
  displayName: me.user?.displayName,
  email: me.email,
});

/** A password's score, 0 to 4. */
export type PasswordScore = (password: string, owner: PasswordOwner) => number;

/** The words a password must not lean on, as the server lists them (`Owner::words`). */
export function passwordWords({ handle = "", displayName = "", email = "" }: PasswordOwner) {
  const at = email.lastIndexOf("@");
  const words = new Set<string>();
  for (const said of ["tokuly", handle, displayName, at < 0 ? email : email.slice(0, at)]) {
    const text = said.trim().toLowerCase();
    for (const word of [text, ...text.split(/[^\p{Alphabetic}\p{N}]/u)])
      if ([...word].length >= 3) words.add(word);
  }
  return [...words];
}

let loading: Promise<PasswordScore> | undefined;

/** Loads the estimator, once; a load that failed is tried again by the next call. */
export function loadPasswordScore(): Promise<PasswordScore> {
  loading ??= load().catch((failure: unknown) => {
    loading = undefined;
    throw failure;
  });
  return loading;
}

async function load(): Promise<PasswordScore> {
  const [{ ZxcvbnFactory }, { adjacencyGraphs, dictionary }] = await Promise.all([
    import("@zxcvbn-ts/core"),
    import("@zxcvbn-ts/language-common"),
  ]);
  // The server's estimator reads the first 100 characters.
  const estimator = new ZxcvbnFactory({ graphs: adjacencyGraphs, dictionary, maxLength: 100 });
  return (password, owner) => estimator.check(password, passwordWords(owner)).score;
}

/** Whether a form says a password is easy to guess or hard to. */
export type PasswordStrength = "weak" | "strong";

/** `score` against the server's least one; nothing while the server has not said it. */
export function passwordStrength(score: number, least: number): PasswordStrength | undefined {
  if (least <= 0) return undefined;
  return score < least ? "weak" : "strong";
}
