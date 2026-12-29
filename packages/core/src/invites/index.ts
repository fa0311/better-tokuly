import type { InfiniteData, QueryClient, QueryKey } from "@tanstack/query-core";
import type { common } from "@tokuly/api";
import type { i18n as I18n } from "i18next";
import { answers } from "../answers";

export { READ_AS_OPENED } from "./landing";
export {
  ROOM_INVITE_REFUSALS,
  type RoomKindKey,
  roomInviteHref,
  roomInviteQuery,
  roomInviteSubject,
  roomKindOf,
  roomLinks,
} from "./rooms";

/**
 * Inviting somebody to a room, whatever the room is: a link with its QR code, and friends. Each kind
 * of room says here what its links can do (`RoomLinks`) and how a friend is asked in (`RoomFriends`);
 * one sheet per client (`features/invites`) shows it, and one landing page shows what a link opens.
 */

/** A link that lets whoever holds it into a room, as far as the room's own rule goes. */
export interface InviteLink {
  id: string;
  code: string;
  url: string;
  /** It can be used now: not ended, expired or used up. */
  active: boolean;
  /** Unset where nobody is told who made it. */
  creator?: common.UserSummary;
  /** Unset where the number would say who somebody is (an anonymous group). */
  useCount?: number;
  /** 0: no limit. */
  maxUses: number;
  /** In milliseconds; unset: for good. */
  expiresAt?: number;
  /** What its makers call it, for themselves. */
  note: string;
}

/** What a link is limited to when it is made; 0 is no limit. */
export interface InviteTerms {
  expiresInSeconds: number;
  maxUses: number;
  note: string;
}

export const INVITE_EXPIRIES = [3600, 86_400, 604_800, 2_592_000, 0] as const;
export const INVITE_USES = [0, 1, 5, 10, 50, 100] as const;
/** The link one tap makes. */
export const USUAL_TERMS: InviteTerms = { expiresInSeconds: 604_800, maxUses: 0, note: "" };

/** The rule of a note is `community/rules`, whose links alone have one. */
export const INVITE_NOTE_LENGTH = 100;

const EXPIRY_KEYS = {
  0: "link.noExpiry",
  3600: "link.expiryHour",
  86400: "link.expiryDay",
  604800: "link.expiryWeek",
  2592000: "link.expiryMonth",
} as const;

/** The key under `invites:` that names one of [`INVITE_EXPIRIES`]. */
export const inviteExpiryKey = (seconds: (typeof INVITE_EXPIRIES)[number]) => EXPIRY_KEYS[seconds];

export interface InviteLinkPage {
  items: InviteLink[];
  nextCursor?: string;
}

/** Somebody who came in by a link. */
export interface InviteUse {
  user?: common.UserSummary;
  /** In milliseconds. */
  joinedAt: number;
}

export interface InviteUsePage {
  items: InviteUse[];
  nextCursor?: string;
}

/** The links of a room, for whoever may make them there. */
export interface RoomLinks {
  key: QueryKey;
  /** The strings' namespace with this area's words for a refusal of these. */
  namespace: string;
  list(cursor: string): Promise<InviteLinkPage>;
  make(terms: InviteTerms): Promise<InviteLink | undefined>;
  /** Ends it: the link and its QR code stop working at once. */
  end(link: InviteLink): Promise<unknown>;
  /** Ends it and makes one in its place with the same limits, in one step. */
  renew?(link: InviteLink): Promise<InviteLink | undefined>;
  /** Who came in by a link, for whoever is told. */
  uses?: {
    key(link: InviteLink): QueryKey;
    list(link: InviteLink, cursor: string): Promise<InviteUsePage>;
  };
  /** False: a limit of uses would say who somebody is (an anonymous group). */
  limitsUses: boolean;
  /** A link can have a note for its makers. */
  notes?: boolean;
  /** The code is also typed in by hand somewhere, so it is shown by itself. */
  codes?: boolean;
}

const nextOf = (page: { nextCursor?: string }) => page.nextCursor || undefined;

export const inviteQueries = {
  links: (links: RoomLinks) => ({
    queryKey: links.key,
    queryFn: ({ pageParam }: { pageParam: string }) => links.list(pageParam),
    initialPageParam: "",
    getNextPageParam: nextOf,
  }),
  uses: (uses: NonNullable<RoomLinks["uses"]>, link: InviteLink) => ({
    queryKey: uses.key(link),
    queryFn: ({ pageParam }: { pageParam: string }) => uses.list(link, pageParam),
    initialPageParam: "",
    getNextPageParam: nextOf,
  }),
};

/** The link the sheet shows first: the newest that works. */
export const workingLink = (links: readonly InviteLink[] | undefined): InviteLink | undefined =>
  links?.find((link) => link.active);

/** Puts a change of a room's links into the list at once, then reads the list again. */
export function linksChanged(
  queryClient: QueryClient,
  links: RoomLinks,
  { made, ended }: { made?: InviteLink; ended?: InviteLink },
): void {
  queryClient.setQueryData<InfiniteData<InviteLinkPage, string>>(
    links.key,
    (data) =>
      data && {
        ...data,
        pages: data.pages.map((page, index) => ({
          ...page,
          items: [
            ...(made && index === 0 ? [made] : []),
            ...page.items.map((link) =>
              link.id === ended?.id ? { ...link, active: false } : link,
            ),
          ],
        })),
      },
  );
  void queryClient.invalidateQueries({ queryKey: links.key });
}

/** Friends asked into a room by the room itself. A room without this sends them its link. */
export interface RoomFriends {
  /** What being asked in brings a friend, which a link does not. */
  lead?: string;
  /** Who is in already. */
  taken: readonly string[];
  /** How many can be asked at once. */
  limit?: number;
  /** They are in at once, without an answer of their own (a group). */
  adds?: boolean;
  /** Answers with how many were asked: 0 when all of them had been. */
  invite(userIds: string[]): Promise<number>;
}

/** How many talks a link goes to at once: as many as sharing sends a thing to (`share-to-chat`). */
export const SENT_AT_ONCE = 10;

/** What inviting says (`../answers`). */
export const INVITES_ANSWERS = answers("invites", {
  "link.resetDone": "done",
  "link.revoked": "done",
  "friends.sent": "done",
  "friends.sentNone": "told",
  "friends.added": "done",
  "landing.welcome": { tone: "done", icon: "🎉" },
  "landing.asked": "done",
  "landing.cancelled": "told",
});

/** What a link allows, in words: how many used it, and until when it works. */
export function inviteTermsText(i18n: I18n, link: InviteLink): string {
  const t = i18n.getFixedT(null, "invites");
  const until = !link.active
    ? t("link.ended")
    : link.expiresAt
      ? t("link.expires", { time: inviteTime(i18n, link.expiresAt) })
      : t("link.noExpiry");
  if (link.useCount === undefined) return until;
  const uses =
    link.maxUses > 0
      ? t("link.usesOf", { count: link.useCount, max: link.maxUses })
      : t("link.uses", { count: link.useCount });
  return `${uses} · ${until}`;
}

/** A day and time of an invite, as short as it is clear. */
export const inviteTime = (i18n: I18n, ms: number): string =>
  new Date(ms).toLocaleString(i18n.language, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
