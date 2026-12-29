import type { community } from "@tokuly/api";
import type { i18n as I18n } from "i18next";

/** What a save of the settings page may have changed, by the names the log stores, and what the form calls it. */
const FIELDS: Record<string, string> = {
  name: "community:form.name",
  handle: "community:form.handle",
  description: "community:form.description",
  category: "community:form.category",
  visibility: "community:form.visibility",
  language: "community:log.detail.language",
  tags: "community:form.tags",
  rules: "community:form.rules",
  join_questions: "community:form.questions",
  icon: "community:form.icon",
  banner: "community:form.banner",
  school_name: "community:form.school",
  settings: "community:form.permissions",
};

/** What else led to an entry, or how it was done. */
const FACTS: Record<string, string> = {
  "cause:muted_word": "community:manage.queue.mutedWord",
  "cause:account_deleted": "community:log.detail.accountDeleted",
  "how:cancelled": "community:log.detail.planCancelled",
  "how:deleted": "community:log.detail.planDeleted",
};

/** The order they are said in; the map they come in has none. */
const KEYS = [
  "how",
  "cause",
  "reports",
  "title",
  "name",
  "threads",
  "changed",
  "name_before",
  "handle_before",
  "description_before",
  "until",
  "expires_at",
  "seconds",
  "muted_words",
  "muted_words_added",
  "muted_words_removed",
  "auto_hide_reports",
];

const ROLES = ["member", "moderator", "admin", "owner"];

/**
 * What the moderation log says of an entry besides who, whom and why, in the reader's words: the values
 * of `ModerationLogEntry.details`, each under the name its form or list gives it. A value of a newer
 * server, which has no words here, is left out.
 */
export function logDetails(
  i18n: I18n,
  { details }: Pick<community.ModerationLogEntry, "details">,
  { when, duration }: { when(ms: number): string; duration(seconds: number): string },
): string[] {
  const t = (key: string, values: Record<string, unknown> = {}) => i18n.t(key, values);
  const pair = (label: string, value: string) => t("community:log.detail.pair", { label, value });
  const role = (name = "") => (ROLES.includes(name) ? t(`common:people.role.${name}`) : undefined);

  const said: (string | undefined)[] = KEYS.map((key) => {
    const value = details[key];
    if (value === undefined) return undefined;
    const fact = FACTS[`${key}:${value}`];
    if (fact) return t(fact);
    switch (key) {
      case "changed": {
        const fields = value.split(",").flatMap((field) => {
          const label = FIELDS[field];
          return label ? t(label) : [];
        });
        return fields.length > 0
          ? pair(t("community:log.detail.changed"), fields.join(t("community:log.detail.comma")))
          : undefined;
      }
      case "name_before":
      case "handle_before":
      case "description_before": {
        const label = t(FIELDS[key.slice(0, -"_before".length)] ?? "");
        return pair(
          t("community:log.detail.before", { label }),
          value || t("community:history.noText"),
        );
      }
      case "until":
      case "expires_at":
        return t("community:ban.until", { time: when(Date.parse(value)) });
      case "seconds":
        return Number(value) > 0 ? duration(Number(value)) : t("community:manage.safety.slowOff");
      case "reports":
        return t("community:manage.queue.reports", { count: Number(value) });
      case "muted_words":
        return pair(t("community:manage.safety.words"), value);
      case "muted_words_added":
        return value ? pair(t("community:log.detail.added"), value) : undefined;
      case "muted_words_removed":
        return value ? pair(t("community:log.detail.removed"), value) : undefined;
      case "auto_hide_reports":
        return pair(
          t("community:manage.safety.autoHide"),
          Number(value) > 0
            ? t("community:manage.safety.autoHideCount", { count: Number(value) })
            : t("community:manage.safety.autoHideDefault"),
        );
      case "title":
        return pair(t("community:compose.title"), value);
      case "name":
        return pair(t("community:manage.channels.name"), value);
      case "threads":
        return t("community:manage.channels.threads", { count: Number(value) });
      default:
        return undefined;
    }
  });
  const [from, to] = [role(details.from), role(details.to)];
  if (from && to) said.push(`${from} → ${to}`);
  return said.filter((text) => text !== undefined);
}
