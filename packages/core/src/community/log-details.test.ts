import { expect, it } from "vitest";
import { testI18n } from "../testing/i18n";
import { logDetails } from "./log-details";

const as = { when: (ms: number) => new Date(ms).toISOString(), duration: (s: number) => `${s}s` };
const [ja, en] = [testI18n("ja"), testI18n("en")];
const say = (i18n: typeof ja, details: Record<string, string>) =>
  logDetails(i18n, { details }, as).join(" / ");

/** Everything `LogEntry::detail` of `backend/crates/community` writes. */
const STORED: [Record<string, string>, string, string][] = [
  [
    { name_before: "3-B", changed: "name,join_questions" },
    "変えたところ: なまえ・参加するときの質問 / 前のなまえ: 3-B",
    "Changed: Name, Questions for joining / Name before: 3-B",
  ],
  [
    { until: "2026-12-29T09:00:00+00:00" },
    "2026-12-29T09:00:00.000Zまで",
    "Until 2026-12-29T09:00:00.000Z",
  ],
  [{ from: "member", to: "moderator" }, "メンバー → モデレーター", "Member → Moderator"],
  [{ seconds: "0" }, "オフ", "Off"],
  [{ seconds: "30" }, "30s", "30s"],
  [{ cause: "reports", reports: "3" }, "通報 3件", "Reports: 3"],
  [{ how: "cancelled", title: "Tea" }, "中止にした / タイトル: Tea", "Called off / Title: Tea"],
  [{ name: "General", threads: "4" }, "", "Board name: General / Threads 4"],
  [
    {
      muted_words: "2",
      muted_words_added: "a, b",
      muted_words_removed: "",
      auto_hide_reports: "0",
    },
    "",
    "Muted words: 2 / Added: a, b / Hide automatically after reports: Default",
  ],
];

it("says every stored value in words, in both languages", () => {
  for (const [details, inJa, inEn] of STORED) {
    if (inJa) expect(say(ja, details)).toBe(inJa);
    expect(say(ja, details)).not.toMatch(/_|undefined/);
    expect(say(en, details)).toBe(inEn);
  }
});

it("leaves out what a newer server says", () => {
  expect(say(en, { changed: "mood", planet: "mars", cause: "whim" })).toBe("");
});
