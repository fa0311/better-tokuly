import { answers } from "../answers";

/** What quest says (`../answers`). */
export const QUEST_ANSWERS = answers("quest", {
  "missions.claimed": { tone: "done", detail: "celebrate.claim.bonus" },
  "missions.rerolled": "done",
  "badge.shown": "done",
  "badge.hidden": "done",
  "badge.titleOn": "done",
  "badge.titleOff": "done",
  "streaks.restored": "done",
  "errors:INSUFFICIENT_COINS": { tone: "failed", step: "streaks.buyCoins" },
  "live.xp": { tone: "told", icon: "⚡", staysMs: 2500 },
  "live.levelUp": { tone: "done", detail: "live.levelUpCoins", step: "live.open" },
  "live.badge": { tone: "done", step: "live.open" },
  "live.missionDone": { tone: "done", step: "live.claim" },
  "live.streakMilestone": "done",
  "live.streakExtended": { tone: "told", icon: "🔥" },
  "live.streakExpiring": { tone: "warned", step: "live.sendMessage", staysMs: 10_000 },
  "live.streakLost": { tone: "told", icon: "💔", step: "live.restore", staysMs: 10_000 },
  "live.streakRestored": "done",
});
