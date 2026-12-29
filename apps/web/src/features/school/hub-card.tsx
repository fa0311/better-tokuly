import { formatMinute } from "@tokuly/core/format";
import { classWhen, currentClass } from "@tokuly/core/school";
import { Row } from "#/components/ui/row";
import { useAccountNow } from "#/lib/account-time";
import { useTranslation } from "#/lib/use-translation";
import { useClassNow } from "./api";

/**
 * The school tile of the "じぶん" hub: leads to the school area and says
 * what class is on, or which one comes next.
 */
export default function SchoolHubCard() {
  const { t, i18n } = useTranslation("school");
  const { data } = useClassNow();
  const { ms: now, date: today } = useAccountNow(30_000);
  const current = currentClass(data, now);
  const next = data?.next;
  const line = current
    ? t("now.tileCurrent", {
        subject: current.subject?.name ?? "",
        end: formatMinute(i18n.language, current.endMinute),
      })
    : next
      ? t("now.tileNext", {
          subject: next.subject?.name ?? "",
          when: classWhen(i18n, next, today),
        })
      : t("now.tileEmpty");
  return (
    <Row
      card
      link={{ to: "/school" }}
      leading={
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-lime text-2xl">
          🏫
        </span>
      }
      title={t("title")}
      note={line}
    />
  );
}
