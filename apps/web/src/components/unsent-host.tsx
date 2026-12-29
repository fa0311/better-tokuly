import { useUnsent } from "#/lib/followed-link";
import { useTranslation } from "#/lib/use-translation";
import { ConfirmDialog } from "./ui/confirm";

/** Where a followed link asks before what is over the page closes with unsent words in it. */
export function UnsentHost() {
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
