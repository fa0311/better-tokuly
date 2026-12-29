import type { admin } from "@tokuly/api";
import { decisionState, decisionTitleKey } from "@tokuly/core/decisions";
import { Row, type RowProps } from "#/components/ui/row";
import { useTranslation } from "#/lib/use-translation";
import { useMoment } from "./decision-view";

/** A decision in a list: what it was, about what (or why), and where it stands. */
export function DecisionRow({
  decision,
  ...opens
}: { decision: admin.Decision } & Pick<RowProps, "link" | "onClick">) {
  const { t } = useTranslation("decisions");
  const moment = useMoment();
  return (
    <Row
      {...opens}
      leads
      title={t(decisionTitleKey(decision))}
      twoLines
      note={decision.subjectTitle || decision.reason}
      below={
        <span className="text-xs text-ink-soft">
          {moment(decision.createdAt)} · {t(`states.${decisionState(decision)}`)}
        </span>
      }
    />
  );
}
