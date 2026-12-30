import { type FirstRead, tryAgain } from "@tokuly/core/query";
import { useTranslation } from "react-i18next";
import { errorMessage } from "#/lib/errors";
import { Button } from "./button";

/** In place of content that could not be read: what went wrong, and another try (the web's `LoadFailed`), which stays until there is an answer. */
export function LoadFailed({
  query,
}: {
  query: Pick<FirstRead, "error" | "isFetching" | "refetch">;
}) {
  const { t } = useTranslation("common");
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3">
      <p className="text-sm font-bold text-ink-soft">{errorMessage(query.error)}</p>
      <Button variant="ghost" size="sm" busy={query.isFetching} onClick={() => tryAgain([query])}>
        {t("actions.retry")}
      </Button>
    </div>
  );
}
