/**
 * What is said once an action is done, or something happened by itself: the words, how they are
 * meant and the step that may go with them, once for every app (`docs/develop/ui.md`, "Messages").
 * Each area has its table in `<area>/answers.ts`; an app says a line of it with its `say`
 * (`#/lib/say`), and `answers.test.ts` holds that both say every line. What went wrong is said in
 * the server's words (`@tokuly/core/errors`).
 */
import type { i18n as I18n } from "i18next";

/** `done`: what the person asked for. `told`: something they may want to know. `failed`: it did not go. */
export type Tone = "done" | "told" | "warned" | "failed";

export interface Answer {
  tone: Tone;
  /** The key of a second line; whoever says it leaves it out when there is nothing of it to say. */
  detail?: string;
  /** The key of what its button says; where that leads is given with the values. */
  step?: string;
  icon?: string;
  /** How long it stays, where that is not what every other does. */
  staysMs?: number;
  /** The other app cannot say it: why. */
  only?: { client: "web" | "app"; because: string };
}

export interface Answers<Key extends string = string> {
  /** The i18n namespace its keys are in. */
  namespace: string;
  lines: Readonly<Record<Key, Tone | Answer>>;
}

export const answers = <Key extends string>(
  namespace: string,
  lines: Record<Key, Tone | Answer>,
): Answers<Key> => ({ namespace, lines });

/** Lines whose action only one app has: `because` says why the other cannot say them. */
export const onlyOn = <Key extends string>(
  client: "web" | "app",
  because: string,
  lines: Record<Key, Tone | Answer>,
): Record<Key, Answer> =>
  Object.fromEntries(
    Object.entries<Tone | Answer>(lines).map(([key, line]) => [
      key,
      { ...(typeof line === "string" ? { tone: line } : line), only: { client, because } },
    ]),
  ) as Record<Key, Answer>;

/** A line of a table, where which one it is is kept or handed on. */
export type AnswerKey<Table> = Table extends Answers<infer Key> ? Key : never;

export const answerOf = <Key extends string>({ lines }: Answers<Key>, key: Key): Answer => {
  const line: Tone | Answer = lines[key];
  return typeof line === "string" ? { tone: line } : line;
};

/** What the texts are filled with (a name, a `count`). */
export type Values = Record<string, string | number | undefined>;

/** An answer in the app's language, for its toast. */
export interface Words extends Pick<Answer, "tone" | "icon" | "staysMs"> {
  text: string;
  detail?: string;
  step?: string;
}

/** The namespaces what `key` says is in: an app that loads them one by one needs these first. */
export function namespacesOf<Key extends string>(table: Answers<Key>, key: Key): string[] {
  const { detail, step } = answerOf(table, key);
  return [key, detail, step].flatMap((name) =>
    name === undefined
      ? []
      : name.includes(":")
        ? name.slice(0, name.indexOf(":"))
        : table.namespace,
  );
}

export function wordsOf<Key extends string>(
  i18n: I18n,
  table: Answers<Key>,
  key: Key,
  values: Values = {},
  withDetail: boolean | Values | string = true,
): Words {
  const { tone, icon, staysMs, detail, step } = answerOf(table, key);
  const text = (name: string, own?: Values) =>
    i18n.t(name, { ...values, ...own, ns: table.namespace });
  return {
    tone,
    icon,
    staysMs,
    text: text(key),
    // A reason only the moment knows (what the server said) comes ready.
    detail:
      typeof withDetail === "string"
        ? withDetail
        : detail && withDetail
          ? text(detail, withDetail === true ? {} : withDetail)
          : undefined,
    step: step && text(step),
  };
}
