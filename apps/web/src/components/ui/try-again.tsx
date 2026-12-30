import { type TriedRead, tryAgain } from "@tokuly/core/query";
import type { ReactNode } from "react";
import { useTranslation } from "#/lib/use-translation";
import { Button, type ButtonProps } from "./button";

/**
 * The button for another try of what failed. It stands until there is an answer (`failuresStand` of
 * `@tokuly/core/query`), says that it is busy whoever asked again, and a press meanwhile joins that.
 */
export function TryAgain({
  reads,
  children,
  ...button
}: {
  reads: readonly TriedRead[];
  /** Its words, where the place has its own. */
  children?: ReactNode;
} & Pick<ButtonProps, "variant" | "size" | "className">) {
  const { t } = useTranslation("common");
  return (
    <Button
      variant="secondary"
      {...button}
      busy={reads.some((read) => read.isFetching)}
      onClick={() => tryAgain(reads)}
    >
      {children ?? t("actions.retry")}
    </Button>
  );
}
