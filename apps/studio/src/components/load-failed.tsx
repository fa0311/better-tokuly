import { useTranslation } from "react-i18next";
import { errorMessage } from "#/lib/errors";
import { Button } from "./button";

/** In place of content that could not be read: what went wrong, and another try (the web's `LoadFailed`). */
export function LoadFailed({
  query,
}: {
  query: { error: unknown; isFetching?: boolean; refetch(): unknown };
}) {
  const { t } = useTranslation("common");
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3">
      <p className="text-sm font-bold text-ink-soft">{errorMessage(query.error)}</p>
      <Button
        variant="ghost"
        size="sm"
        loading={query.isFetching}
        onClick={() => void query.refetch()}
      >
        {t("actions.retry")}
      </Button>
    </div>
  );
}
