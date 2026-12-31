import { useMutation } from "@tanstack/react-query";
import { admin } from "@tokuly/api";
import { Cake } from "lucide-react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { errorMessage } from "#/lib/errors";
import { focusOnOpen } from "#/lib/focus";
import { useTranslation } from "#/lib/use-translation";
import { moderationClient } from "../api";
import { formatDateTime } from "../format";
import { Section } from "../ui/console-page";
import { ToneChip } from "../ui/tone";
import { UserCell } from "../ui/user";
import { ageOn } from "../users/user-dialogs";

/**
 * Every change of the birthdate of the account an open case is about: from
 * and to, who made it, why, and what waits. Opening it is written to the
 * audit log first, so it takes a press.
 */
export function BirthdateRecord({ caseId }: { caseId: string }) {
  const { t } = useTranslation("admin");
  const look = useMutation({
    mutationFn: () => moderationClient().getCaseBirthdate({ caseId }),
    onError: (error) => toast.error(errorMessage(error, { namespace: "admin" })),
  });
  const changes = look.data?.changes;
  return (
    <Section title={t("moderation.birthdate.title")}>
      {changes ? (
        // It takes the place of the button that was pressed, and the focus with it.
        <div ref={focusOnOpen} tabIndex={-1} className="outline-none">
          {changes.length === 0 ? (
            <p className="p-4 text-sm text-ink-soft">{t("moderation.birthdate.empty")}</p>
          ) : (
            <ol className="divide-y divide-line" data-testid="birthdate-record">
              {changes.map((change) => (
                <Change key={change.id} change={change} />
              ))}
            </ol>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-start gap-2 p-4">
          <p className="text-sm text-ink-soft">{t("moderation.birthdate.lead")}</p>
          <Button
            size="sm"
            variant="secondary"
            icon={<Cake className="size-4" />}
            loading={look.isPending}
            onClick={() => look.mutate()}
          >
            {t("moderation.birthdate.open")}
          </Button>
        </div>
      )}
    </Section>
  );
}

const STATE_TONES = {
  [admin.BirthdateChangeState.UNSPECIFIED]: "neutral",
  [admin.BirthdateChangeState.DONE]: "good",
  [admin.BirthdateChangeState.WAITING]: "warn",
  [admin.BirthdateChangeState.REFUSED]: "neutral",
} as const;

function Change({ change }: { change: admin.BirthdateChange }) {
  const { t, i18n } = useTranslation("admin");
  const withAge = (date: string) =>
    date
      ? t("users.facts.birthdateAge", { date, age: ageOn(date, new Date()) })
      : t("moderation.birthdate.none");
  return (
    <li className="flex flex-col gap-1.5 p-4 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <ToneChip tone={STATE_TONES[change.state] ?? "neutral"}>
          {t(`enums.birthdateState.${admin.BirthdateChangeState[change.state] ?? "UNSPECIFIED"}`)}
        </ToneChip>
        <span className="text-xs text-ink-soft">
          {t(
            `enums.birthdateOrigin.${admin.BirthdateChangeOrigin[change.origin] ?? "UNSPECIFIED"}`,
          )}
          {" · "}
          {formatDateTime(i18n.language, change.createdAt)}
        </span>
      </div>
      <p className="font-bold">
        {withAge(change.previous)} → {withAge(change.birthdate)}
      </p>
      {change.reason && (
        <p className="break-words whitespace-pre-wrap text-ink-soft">{change.reason}</p>
      )}
      {change.decidedAt && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-soft">
          {t("moderation.birthdate.decided", {
            at: formatDateTime(i18n.language, change.decidedAt),
          })}
          <UserCell user={change.decidedBy} fallback={t("common.system")} />
        </div>
      )}
    </li>
  );
}
