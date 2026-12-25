import type { DescMessage, Message } from "@bufbuild/protobuf";
import type { QueryClient } from "@tanstack/query-core";
import { common, nestedMessages } from "@tokuly/api";
import { heldValues, peekValues } from "../query/held-values";
import type { ChannelLike, IdentityProps, PersonLike } from "./index";

/**
 * Accounts and channels, held once for the whole app (rule 5 of `docs/domains/realtime.md#client-contract`).
 * The server puts a summary into every row at the moment it answers, so answers of different ages
 * hold different copies of one account. Every answer and event enters here (`holdNamed`), and what
 * draws or names somebody asks for the newest copy known of whom it was given.
 */

export type Kind = "user" | "channel";
export type Summary = common.UserSummary | common.ChannelSummary;
type Given = PersonLike | ChannelLike;

const keyOf = (kind: Kind) => ["held", kind] as const;
const summaries = nestedMessages([common.UserSummarySchema, common.ChannelSummarySchema]);

/** Holds every account and channel an answer or an event names, wherever in it they are. */
export function holdNamed(queryClient: QueryClient, schema: DescMessage, message: Message): void {
  const users: Summary[] = [];
  const channels: Summary[] = [];
  summaries(schema, message, (found) =>
    (found.$typeName === common.ChannelSummarySchema.typeName ? channels : users).push(
      found as Summary,
    ),
  );
  if (users.length > 0) heldValues<Summary>(queryClient, keyOf("user")).hold(users);
  if (channels.length > 0) heldValues<Summary>(queryClient, keyOf("channel")).hold(channels);
}

/** Whether `given` is a copy of an account or a channel here, which another copy can replace. */
const isCopy = (given: Given | null | undefined): given is Summary =>
  Boolean(given?.id && given.version);

/**
 * The newest copy known of `given`: itself, unless a newer one is held. What has no version is no copy
 * of anybody (someone on another server, a persona, whoever the server does not show) and stays.
 */
export function newestOf<T extends Given | null | undefined>(
  queryClient: QueryClient | undefined,
  kind: Kind,
  given: T,
): T {
  if (!queryClient || !isCopy(given)) return given;
  const held = peekValues<Summary>(queryClient, keyOf(kind))?.get(given.id);
  return held && held.version > given.version ? (held as unknown as T) : given;
}

/** Holds what is about to be drawn: it may be newer than what is held (an answer the device kept). */
export function holdDrawn(queryClient: QueryClient, kind: Kind, given: Given): void {
  if (isCopy(given)) heldValues<Summary>(queryClient, keyOf(kind)).hold([given]);
}

export function watchHeld(
  queryClient: QueryClient,
  kind: Kind,
  id: string,
  changed: () => void,
): () => void {
  return heldValues<Summary>(queryClient, keyOf(kind)).watch(id, changed);
}

/** Who is given, each as the newest copy known. */
export type Newest = (who: IdentityProps) => IdentityProps;

/** `Newest` as of now, where nothing is drawn (a list being filtered). A component takes its app's `useNewest`. */
export const newestIn =
  (queryClient: QueryClient): Newest =>
  ({ user, channel, author }) => ({
    user: newestOf(queryClient, "user", user),
    channel: newestOf(queryClient, "channel", channel),
    author: author && {
      user: newestOf(queryClient, "user", author.user),
      channel: newestOf(queryClient, "channel", author.channel),
    },
  });

interface Asked {
  kind: Kind;
  /** The copy that was answered: a newer one makes the answer old. */
  answered: Summary;
}

/**
 * Answers who somebody is now for a component that names several people, in words or in what it
 * hands on, and tells it when an answer it was given is no longer the newest. `current` is then
 * another function, so whatever was computed with the old one is computed again.
 */
export class HeldReader {
  private readonly asked = new Map<string, Asked>();
  private readonly watched = new Map<string, () => void>();
  private changed: (() => void) | undefined;
  private read: Newest;

  constructor(private readonly queryClient: QueryClient | undefined) {
    this.read = this.reader();
  }

  readonly current = (): Newest => this.read;

  readonly subscribe = (changed: () => void): (() => void) => {
    this.changed = changed;
    this.settle();
    return () => {
      this.changed = undefined;
      for (const stop of this.watched.values()) stop();
      this.watched.clear();
    };
  };

  /** After every render: watches whom it asked for, and nobody else. */
  readonly settle = (): void => {
    const { queryClient } = this;
    if (!queryClient || !this.changed) return;
    for (const [key, stop] of this.watched)
      if (!this.asked.has(key)) {
        stop();
        this.watched.delete(key);
      }
    let old = false;
    for (const [key, { kind, answered }] of this.asked) {
      holdDrawn(queryClient, kind, answered);
      if (!this.watched.has(key))
        this.watched.set(key, watchHeld(queryClient, kind, answered.id, this.renew));
      old ||= newestOf(queryClient, kind, answered) !== answered;
    }
    if (old) this.renew();
  };

  private readonly renew = (): void => {
    this.asked.clear();
    this.read = this.reader();
    this.changed?.();
  };

  private reader(): Newest {
    const newest = <T extends Given | null | undefined>(kind: Kind, given: T): T => {
      const now = newestOf(this.queryClient, kind, given);
      if (isCopy(now)) this.asked.set(`${kind}:${now.id}`, { kind, answered: now });
      return now;
    };
    return ({ user, channel, author }) => ({
      user: newest("user", user),
      channel: newest("channel", channel),
      author: author && {
        user: newest("user", author.user),
        channel: newest("channel", author.channel),
      },
    });
  }
}
