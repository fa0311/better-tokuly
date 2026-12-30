import { type TriedRead, tryAgain } from "@tokuly/core/query";
import { useTranslation } from "react-i18next";
import { Button, type ButtonProps } from "./button";

/**
 * The button for another try of what failed. It stands until there is an answer (`failuresStand` of
 * `@tokuly/core/query`), says that it is busy whoever asked again, and a press meanwhile joins that.
 */
export function TryAgain({
  reads,
  ...button
}: { reads: readonly TriedRead[] } & Pick<
  ButtonProps,
  "variant" | "size" | "center" | "block" | "testID"
>) {
  const { t } = useTranslation("common");
  return (
    <Button
      variant="secondary"
      {...button}
      busy={reads.some((read) => read.isFetching)}
      onPress={() => tryAgain(reads)}
    >
      {t("actions.retry")}
    </Button>
  );
}
