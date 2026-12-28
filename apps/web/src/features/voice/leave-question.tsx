import type { LeaveQuestion } from "@tokuly/core/voice";
import { Suspense, useState } from "react";
import { onDemand } from "#/components/on-demand";
import { useTranslation } from "#/lib/use-translation";
import { useLeaveQuestion } from "./session";

const ConfirmDialog = onDemand(
  () => import("#/components/ui/confirm").then((module) => module.ConfirmDialog),
  "toast",
);

/** The one step from one voice room to another. Its last words stay while the dialog closes. */
export function LeaveQuestionDialog() {
  const asked = useLeaveQuestion((state) => state.asked);
  const [last, setLast] = useState<LeaveQuestion | null>(null);
  if (asked && asked !== last) setLast(asked);
  if (!last) return null;
  return (
    <Suspense fallback={null}>
      <Question question={last} open={asked !== null} onAnswer={(leave) => asked?.answer(leave)} />
    </Suspense>
  );
}

function Question({
  question: { left, title, to },
  open,
  onAnswer,
}: {
  question: LeaveQuestion;
  open: boolean;
  onAnswer(leave: boolean): void;
}) {
  const { t } = useTranslation("voice");
  return (
    <ConfirmDialog
      open={open}
      // Above the pill of the call it asks about.
      layer="z-[70]"
      onOpenChange={(next) => !next && onAnswer(false)}
      title={t(`leave.${left}.title`, { title })}
      description={t(`leave.${left}.body`)}
      confirmLabel={t(`leave.confirm.${to}`)}
      onConfirm={() => onAnswer(true)}
    />
  );
}
