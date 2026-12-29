import { useUnsent } from "#/lib/unsent";
import { useTranslation } from "#/lib/use-translation";
import { ConfirmDialog } from "./ui/confirm";

/** The question before what is over the page closes with something unsent in it (`lib/unsent.ts`). */
export default function UnsentQuestion() {
  const { t } = useTranslation("common");
  const question = useUnsent((state) => state.question);
  const answered = () => useUnsent.setState({ question: undefined });
  return (
    <ConfirmDialog
      open={question !== undefined}
      onOpenChange={answered}
      layer="z-[70]"
      title={t("unsent.title")}
      confirmLabel={t("unsent.discard")}
      cancelLabel={t("unsent.keep")}
      danger
      instead={
        question?.keep && {
          label: question.keep.label,
          onClick: () => {
            answered();
            question.keep?.run();
          },
        }
      }
      onConfirm={() => {
        answered();
        question?.discard();
      }}
    />
  );
}
