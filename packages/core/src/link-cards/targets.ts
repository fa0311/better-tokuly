import { common, engagement } from "@tokuly/api";
import { SUBJECT_TYPE_EMOJI, type SubjectTypeKey, subjectTypeKey } from "../engagement/subjects";
import type { ClientSource } from "../query";
import { together } from "../query/together";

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

/**
 * Links resolved in batches: the cards of one moment (a conversation
 * opening, a timeline page) share one `ResolveLinks` call. One per app.
 */
export function linkTargetLoader(
  client: ClientSource<typeof engagement.EngagementService>,
): LinkTargetLoader {
  return together(
    async (urls) => {
      const response = await client().resolveLinks({ urls: [...urls] });
      const found = new Map(response.targets.map((target) => [target.url, target]));
      return urls.map((url) => found.get(url) ?? null);
    },
    { atOnce: BATCH_LIMIT, sameAs: (url: string) => url },
  );
}

/** What is going on with the thing right now. */
export type LinkCardState = "upcoming" | "onAir" | "ended";

/**
 * The card of a link: `plain` when it names no thing (drawn as any link; `unread`: what it names
 * could not be read, so nobody knows),
 * `unavailable` when the viewer may not see the thing or it is gone (the
 * server says no more than that, and neither does the card), else what to
 * show.
 */
export type LinkCard =
  | { status: "plain"; unread?: true }
  | { status: "unavailable"; kind: SubjectTypeKey }
  | {
      status: "available";
      kind: SubjectTypeKey;
      subject: { type: common.SubjectType; id: string };
      title: string;
      imageUrl: string;
      /** Stands where the picture would: its own (a place's), else its kind's. */
      emoji: string;
      /** The page of it in the web app. */
      path: string;
      /** Who it is by, where the thing carries a byline (a profile, a note, a story, a moment). */
      owner?: common.UserSummary;
      state?: LinkCardState;
      /** What a date poll asks, and how many answered (`askedDays` words the days). */
      askedDates?: engagement.AskedDates;
    };

const STATES: Partial<Record<engagement.SubjectState, LinkCardState>> = {
  [engagement.SubjectState.UPCOMING]: "upcoming",
  [engagement.SubjectState.ON_AIR]: "onAir",
  [engagement.SubjectState.ENDED]: "ended",
};

/** The card from the app's read of a link; `undefined` while it is on its way. */
export function linkCardOf(read: {
  data: engagement.LinkTarget | null | undefined;
  isPending: boolean;
  isLoadingError: boolean;
}): LinkCard | undefined {
  if (read.isLoadingError) return { status: "plain", unread: true };
  return read.isPending ? undefined : toLinkCard(read.data);
}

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
    emoji: preview.emoji || SUBJECT_TYPE_EMOJI[kind],
    path: preview.path,
    owner: target.owner,
    state: STATES[target.state],
    askedDates: target.askedDates,
  };
}
