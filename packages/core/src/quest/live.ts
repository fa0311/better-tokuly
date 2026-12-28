import { type common, quest } from "@tokuly/api";
import type { i18n as I18n } from "i18next";
import { type Client, messageTo } from "../actions";
import type { Answers, Values } from "../answers";
import type { QUEST_ANSWERS } from "./answers";
import type { Loudness } from "./moments";
import { localized } from "./text";

/** Away from the quest pages, XP is announced at most this often (with everything earned since). */
const XP_EVERY_MS = 20_000;

/**
 * Badges that come with signing up. They are pushed like any other, but a new account must not be
 * interrupted on whatever it is doing: they are only celebrated where badges live.
 */
const QUIET_BADGES = new Set(["welcome"]);

/** A moment worth more than a toast. */
export type Reveal =
  | { kind: "badge"; badge: quest.Badge }
  | { kind: "level"; level: number; coins: number }
  | { kind: "streak"; days: number; friendName: string }
  | { kind: "claim"; mission: quest.Mission; reward?: quest.Reward; bonus?: quest.Reward };

type Line = typeof QUEST_ANSWERS extends Answers<infer Key> ? Key : never;

/** What a pushed event is worth telling. */
export interface Moment {
  say: Line;
  values: Values;
  /** Whether the line's second half has something to say. */
  detail?: boolean;
  /** Said again under the same one, it takes the place of what stands there. */
  id?: string;
  /** Where its step leads: a page, or the chat with a friend. Without one there is no step. */
  to?: { page: string } | { chatWith: string };
  /** Drawn instead of said, where celebrations are drawn. */
  reveal?: Reveal;
  /** Rains down beside the words, where celebrations are drawn. */
  rain?: string[];
}

/** Where the person is, and how the app speaks. */
export interface Here {
  /** The path of the page in front. */
  path: string;
  /** How loud celebrations are now. */
  loud: Loudness;
  client: Client;
  i18n: I18n;
  nameOf(who: { user: common.UserSummary }): string;
  now: number;
}

/**
 * What quest tells about its pushed events, by one rule for every app: XP, level-ups, badges,
 * finished missions and streaks. `forget` drops the XP not announced yet when the account leaves.
 */
export function questMoments(): {
  of(event: quest.QuestEvent, here: Here): Moment | undefined;
  forget(): void;
} {
  let pendingXp = 0;
  let lastXp = 0;

  const of = ({ event }: quest.QuestEvent, here: Here): Moment | undefined => {
    const { path, loud, i18n } = here;
    const onQuest = path.startsWith("/quest");
    const text = (value: common.LocalizedText | undefined) => localized(value, i18n.language);

    switch (event.case) {
      case "xpGained": {
        const gained = event.value.xp;
        if (gained <= 0) return undefined;
        // Earning is constant while chatting: only the quest pages say it, and lively settings
        // now and then elsewhere. XP nobody will be told about is not saved up for later.
        if (!onQuest && loud === "toast") {
          pendingXp = 0;
          return undefined;
        }
        pendingXp += gained;
        if (!onQuest && here.now - lastXp < XP_EVERY_MS) return undefined;
        lastXp = here.now;
        const xp = pendingXp;
        pendingXp = 0;
        return { say: "live.xp", values: { xp }, id: "quest-xp" };
      }
      case "levelUp": {
        const { level, coins } = event.value;
        return {
          say: "live.levelUp",
          values: { level, count: coins, coins },
          detail: coins > 0,
          to: onQuest ? undefined : { page: "/quest" },
          reveal: { kind: "level", level, coins },
        };
      }
      case "badgeUnlocked": {
        const badge = event.value;
        if (QUIET_BADGES.has(badge.key) && !onQuest) return undefined;
        const name = text(badge.name) || i18n.t("badges.secretName", { ns: "quest" });
        return {
          say: "live.badge",
          values: { emoji: badge.emoji, name },
          to: { page: `/quest/badges/${badge.key}` },
          reveal: { kind: "badge", badge },
        };
      }
      case "missionCompleted": {
        const mission = event.value;
        return {
          say: "live.missionDone",
          values: { title: text(mission.title) },
          id: `quest-mission-${mission.id}`,
          to: path === "/quest" ? undefined : { page: "/quest" },
          rain: [mission.emoji || "🎯", "✨"],
        };
      }
      case "streakChanged":
        return ofStreak(event.value, here, onQuest);
      default:
        return undefined;
    }
  };

  return {
    of,
    forget: () => {
      pendingXp = 0;
    },
  };
}

function ofStreak(
  { streak, change }: quest.StreakChanged,
  { loud, client, nameOf }: Here,
  onQuest: boolean,
): Moment | undefined {
  const friend = streak?.friend;
  if (!streak || !friend) return undefined;
  const name = nameOf({ user: friend });
  const id = `quest-streak-${friend.id}`;
  const values = { name, count: streak.days };
  switch (change) {
    case quest.StreakChange.MILESTONE:
      return {
        say: "live.streakMilestone",
        values,
        id,
        reveal: { kind: "streak", days: streak.days, friendName: name },
      };
    case quest.StreakChange.EXTENDED:
      return onQuest || loud !== "toast" ? { say: "live.streakExtended", values, id } : undefined;
    case quest.StreakChange.EXPIRING:
      return {
        say: "live.streakExpiring",
        values,
        id,
        to: messageTo(friend, streak.reach, client) && { chatWith: friend.id },
      };
    case quest.StreakChange.LOST:
      // A streak of one day is not offered back, so there is nothing to do about it.
      if (!streak.restorableUntil) return undefined;
      return {
        say: "live.streakLost",
        values: { name, count: streak.lostDays },
        id,
        to: onQuest ? undefined : { page: "/quest/streaks" },
      };
    case quest.StreakChange.RESTORED:
      return { say: "live.streakRestored", values, id };
    default:
      return undefined;
  }
}
