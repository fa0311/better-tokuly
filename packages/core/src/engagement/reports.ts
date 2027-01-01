import { engagement } from "@tokuly/api";

const { ReportCategory } = engagement;

/**
 * What can be wrong with something that is reported, in the order the reasons are offered, each with the emoji that
 * leads its row. Their names are `report.categories.<key>` of the `engagement` strings.
 */
export const REPORT_CATEGORIES = [
  { category: ReportCategory.SPAM, key: "SPAM", emoji: "📮" },
  { category: ReportCategory.HARASSMENT, key: "HARASSMENT", emoji: "😣" },
  { category: ReportCategory.HATE, key: "HATE", emoji: "🚫" },
  { category: ReportCategory.SEXUAL, key: "SEXUAL", emoji: "🔞" },
  { category: ReportCategory.VIOLENCE, key: "VIOLENCE", emoji: "💢" },
  { category: ReportCategory.SELF_HARM, key: "SELF_HARM", emoji: "🫂" },
  { category: ReportCategory.ILLEGAL, key: "ILLEGAL", emoji: "⚖️" },
  { category: ReportCategory.IMPERSONATION, key: "IMPERSONATION", emoji: "🎭" },
  { category: ReportCategory.COPYRIGHT, key: "COPYRIGHT", emoji: "©️" },
  { category: ReportCategory.OTHER, key: "OTHER", emoji: "💬" },
] as const;

/** The reason a report was sent with, as it was offered; one this app does not know is the last, "other". */
export function reportCategory(category: engagement.ReportCategory) {
  const [other] = REPORT_CATEGORIES.slice(-1) as [(typeof REPORT_CATEGORIES)[number]];
  return REPORT_CATEGORIES.find((entry) => entry.category === category) ?? other;
}
