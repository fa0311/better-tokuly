import { forAdults } from "@tokuly/api";
import { AdultsRating } from "#/components/adults-rating";
import { Button } from "#/components/ui/button";
import { EmptyState } from "#/components/ui/page";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";

/**
 * A read that failed, in place of the content: what went wrong in the person's words
 * (`errorMessage`) and the way to try again. Not for a thing that is not there (`isNotFound`):
 * that is an `EmptyState` of its own.
 */
export function LoadFailed({
  error,
  retry,
  namespace,
  "data-testid": testId,
}: {
  error: unknown;
  retry(): void;
  /** The namespace that holds the area's refusals. */
  namespace?: string;
  "data-testid"?: string;
}) {
  const { t } = useTranslation("common");
  // For adults only: nothing went wrong, and trying again shows nothing else.
  const refused = forAdults(error);
  return (
    <div role="alert" data-testid={testId}>
      <AdultsRating on={refused} />
      <EmptyState
        emoji={refused ? "🔞" : "😵‍💫"}
        title={errorMessage(error, namespace ? { namespace } : undefined)}
        action={
          !refused && (
            <Button variant="secondary" onClick={retry}>
              {t("actions.retry")}
            </Button>
          )
        }
      />
    </div>
  );
}
