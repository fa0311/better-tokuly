import { common, engagement } from "@tokuly/api";
import { type SubjectTypeKey, subjectTypeKey } from "../engagement/subjects";
import type { ClientSource } from "../query";

/**
 * Links to this instance's own things, as cards (`docs/domains/engagement.md`,
 * "Links to things"): a text that links to a note, a video, a place or a
 * profile shows a card of that thing, as far as the viewer may see it. The
 * server answers what a link names (`EngagementService.ResolveLinks`); here
 * are which links to ask about, the batched loader, the query keys and the
 * card as both apps draw it.
 */

/** `ResolveLinks` takes at most this many links. */
const BATCH_LIMIT = 20;

export const linkTargetKeys = {
  all: ["engagement", "link-target"] as const,
  target: (url: string) => ["engagement", "link-target", url] as const,
};

/** What one link names; `null` when the server does not know it as a thing. */
export type LinkTargetLoader = (url: string) => Promise<engagement.LinkTarget | null>;

interface Waiter {
  url: string;
  resolve(target: engagement.LinkTarget | null): void;
  reject(error: unknown): void;
}

/**
 * Links resolved in batches: the cards of one moment (a conversation
 * opening, a timeline page) share one `ResolveLinks` call. One per app.
 */
export function linkTargetLoader(
  client: ClientSource<typeof engagement.EngagementService>,
): LinkTargetLoader {
  let waiting: Waiter[] = [];
  let scheduled = false;

  async function flush(): Promise<void> {
    scheduled = false;
    const waiters = waiting;
    waiting = [];
    const urls = [...new Set(waiters.map((waiter) => waiter.url))];
    for (let start = 0; start < urls.length; start += BATCH_LIMIT) {
      const chunk = urls.slice(start, start + BATCH_LIMIT);
      const mine = waiters.filter((waiter) => chunk.includes(waiter.url));
      try {
        const response = await client().resolveLinks({ urls: chunk });
        const found = new Map(response.targets.map((target) => [target.url, target]));
        for (const waiter of mine) waiter.resolve(found.get(waiter.url) ?? null);
      } catch (error) {
        for (const waiter of mine) waiter.reject(error);
      }
    }
  }

  return (url) =>
    new Promise((resolve, reject) => {
      waiting.push({ url, resolve, reject });
      if (scheduled) return;
      scheduled = true;
      setTimeout(() => void flush(), 10);
    });
}

/** What is going on with the thing right now. */
export type LinkCardState = "upcoming" | "onAir" | "ended";

/**
 * The card of a link: `plain` when it names no thing (drawn as any link),
 * `unavailable` when the viewer may not see the thing or it is gone (the
 * server says no more than that, and neither does the card), else what to
 * show.
 */
export type LinkCard =
  | { status: "plain" }
  | { status: "unavailable"; kind: SubjectTypeKey }
  | {
      status: "available";
      kind: SubjectTypeKey;
      subject: { type: common.SubjectType; id: string };
      title: string;
      imageUrl: string;
      /** Who it is by, where the thing carries a byline (a profile, a note, a story, a moment). */
      owner?: common.UserSummary;
      state?: LinkCardState;
    };

const STATES: Partial<Record<engagement.SubjectState, LinkCardState>> = {
  [engagement.SubjectState.UPCOMING]: "upcoming",
  [engagement.SubjectState.ON_AIR]: "onAir",
  [engagement.SubjectState.ENDED]: "ended",
};

export function toLinkCard(target: engagement.LinkTarget | null | undefined): LinkCard {
  const preview = target?.subject;
  const type = preview?.subject?.type;
  if (!target || !preview || type === undefined || type === common.SubjectType.UNSPECIFIED)
    return { status: "plain" };
  const kind = subjectTypeKey(type);
  if (!preview.available) return { status: "unavailable", kind };
  return {
    status: "available",
    kind,
    subject: { type, id: preview.subject?.id ?? "" },
    title: preview.title,
    imageUrl: preview.imageUrl,
    owner: target.owner,
    state: STATES[target.state],
  };
}
