import { useUnsent } from "#/lib/followed-link";
import { useTranslation } from "#/lib/use-translation";
import { ConfirmDialog } from "./ui/confirm";

/** The question of a followed link before what is over the page closes with unsent words in it. */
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
      onConfirm={() => {
        answered();
        question?.discard();
      }}
    />
  );
}
