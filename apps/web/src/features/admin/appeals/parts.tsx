import { admin } from "@tokuly/api";
import { useTranslation } from "#/lib/use-translation";
import { appealOutcomeKey, appealOutcomeTone, appealStateKey } from "../labels";
import { ToneChip } from "../ui/tone";

/** Where an appeal stands: waiting, taken, or how it was answered. */
export function AppealChip({
  state,
  outcome,
}: {
  state: admin.AppealState;
  outcome?: admin.AppealOutcome;
}) {
  const { t } = useTranslation("admin");
  if (state === admin.AppealState.ANSWERED && outcome)
    return <ToneChip tone={appealOutcomeTone(outcome)}>{t(appealOutcomeKey(outcome))}</ToneChip>;
  return (
    <ToneChip tone={state === admin.AppealState.SENT ? "warn" : "neutral"}>
      {t(appealStateKey(state))}
    </ToneChip>
  );
}
