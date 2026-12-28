import { forAdults, notThere, saysWhyNot } from "@tokuly/api";
import type { ReactNode } from "react";
import { AdultsRating } from "#/components/adults-rating";
import { Button } from "#/components/ui/button";
import { EmptyState } from "#/components/ui/page";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";

/**
 * A read that failed, in place of the content: what went wrong in the person's words
 * (`errorMessage`) and the way to try again; `compact` in a sheet, a panel of the map or a card among
 * others on a page. A thing that is not there is no failure: that is `Gone`. A screen draws it through
 * `NotRead`, which tells the two apart.
 */
export function LoadFailed({
  error,
  retry,
  namespace,
  compact,
  "data-testid": testId,
}: {
  error: unknown;
  retry(): void;
  /** The namespace that holds the area's refusals. */
  namespace?: string;
  compact?: boolean;
  "data-testid"?: string;
}) {
  const { t } = useTranslation("common");
  // For adults only: nothing went wrong, and trying again shows nothing else.
  const refused = forAdults(error);
  if (notThere(error)) return <Gone error={error} namespace={namespace} compact={compact} />;
  const State = compact ? SmallState : EmptyState;
  return (
    <div role="alert" data-testid={testId}>
      <AdultsRating on={refused} />
      <State
        emoji={refused ? "🔞" : "😵‍💫"}
        title={errorMessage(error, namespace ? { namespace } : undefined)}
        action={
          !refused && (
            <Button variant="secondary" size={compact ? "sm" : undefined} onClick={retry}>
              {t("actions.retry")}
            </Button>
          )
        }
      />
    </div>
  );
}

/**
 * What is not there for this person: deleted, taken down, over, or not theirs to see. The server does
 * not always tell which, so it is said in the same words everywhere; given the `error` of the read, a
 * reason the server did tell keeps its own words. `action` is where to go instead.
 */
export function Gone({
  error,
  namespace,
  action,
  compact,
  "data-testid": testId = "gone",
}: {
  error?: unknown;
  /** The namespace that holds the area's refusals. */
  namespace?: string;
  action?: ReactNode;
  compact?: boolean;
  "data-testid"?: string;
}) {
  const { t } = useTranslation("common");
  const told = saysWhyNot(error);
  const State = compact ? SmallState : EmptyState;
  return (
    <div data-testid={testId}>
      <State
        emoji={told ? "🔒" : "🫥"}
        title={told ? errorMessage(error, namespace ? { namespace } : undefined) : t("state.gone")}
        body={told ? undefined : t("state.goneBody")}
        action={action}
      />
    </div>
  );
}

/** `EmptyState` for a place that has no room for its picture. */
function SmallState({
  title,
  body,
  action,
}: {
  emoji: string;
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-2xl bg-surface-2 px-4 py-5 text-center">
      <p className="text-sm font-bold text-ink-soft">{title}</p>
      {body && <p className="text-xs leading-relaxed text-ink-soft">{body}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
