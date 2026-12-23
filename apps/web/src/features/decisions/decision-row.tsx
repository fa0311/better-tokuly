import type { admin } from "@tokuly/api";
import { decisionState, decisionTitleKey } from "@tokuly/core/decisions";
import { ChevronRight } from "lucide-react";
import { useTranslation } from "#/lib/use-translation";
import { useMoment } from "./decision-view";

/** A decision in a list: what it was, about what (or why), and where it stands. The row around it is the control. */
export function DecisionRow({ decision }: { decision: admin.Decision }) {
  const { t } = useTranslation("decisions");
  const moment = useMoment();
  const about = decision.subjectTitle || decision.reason;
  return (
    <span className="flex items-center gap-3 px-4 py-3 text-left">
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-bold leading-snug">{t(decisionTitleKey(decision))}</span>
        {about && <span className="truncate text-sm text-ink-soft">{about}</span>}
        <span className="text-xs text-ink-soft">
          {moment(decision.createdAt)} · {t(`states.${decisionState(decision)}`)}
        </span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-ink-faint rtl:-scale-x-100" aria-hidden />
    </span>
  );
}
