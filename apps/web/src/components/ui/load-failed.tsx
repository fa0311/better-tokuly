import { beingPrepared, forAdults, notThere, saysWhyNot } from "@tokuly/api";
import type { TriedRead } from "@tokuly/core/query";
import type { ReactNode } from "react";
import { AdultsRating } from "#/components/adults-rating";
import { EmptyState } from "#/components/ui/page";
import { TryAgain } from "#/components/ui/try-again";
import { useErrorWords } from "#/lib/errors";
import { useSaid } from "#/lib/use-said";
import { useTranslation } from "#/lib/use-translation";

/**
 * A read that failed, in place of the content: what went wrong in the person's words
 * (`errorMessage`) and the way to try again (`TryAgain`: it stays, busy, until there is an answer); without a network that, and that it comes by itself once there is one; `compact` in a sheet, a panel of the map or a card among
 * others on a page. A thing that is not there is no failure: that is `Gone`. A screen draws it through
 * `NotRead`, which tells the two apart.
 */
export function LoadFailed({
  error,
  reads,
  namespace,
  compact,
  "data-testid": testId,
}: {
  error: unknown;
  /** What is asked for again. */
  reads: readonly TriedRead[];
  /** The namespace that holds the area's refusals. */
  namespace?: string;
  compact?: boolean;
  "data-testid"?: string;
}) {
  const { t } = useTranslation("common");
  const errorWords = useErrorWords();
  // For adults only: nothing went wrong, and trying again shows nothing else.
  const refused = forAdults(error);
  // Not yet: the screen that shows it asks again by itself.
  const waits = beingPrepared(error);
  const offline = useSaid(error, errorWords.offline(error));
  if (notThere(error)) return <Gone error={error} namespace={namespace} compact={compact} />;
  const State = compact ? SmallState : EmptyState;
  return (
    <div role="alert" data-testid={testId} className={compact ? "h-full" : undefined}>
      <AdultsRating on={refused} />
      <State
        emoji={refused ? "🔞" : waits ? "⏳" : offline ? "📡" : "😵‍💫"}
        title={errorWords.message(error, { offline, ...(namespace && { namespace }) })}
        body={offline ? t("state.offlineBody") : undefined}
        action={!refused && !waits && <TryAgain reads={reads} size={compact ? "sm" : undefined} />}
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
  const errorWords = useErrorWords();
  const told = saysWhyNot(error);
  const State = compact ? SmallState : EmptyState;
  return (
    <div data-testid={testId} className={compact ? "h-full" : undefined}>
      <State
        emoji={told ? "🔒" : "🫥"}
        title={
          told ? errorWords.message(error, namespace ? { namespace } : undefined) : t("state.gone")
        }
        body={told ? undefined : t("state.goneBody")}
        action={action}
      />
    </div>
  );
}

/**
 * `EmptyState` for a place that has no room for its picture: a row, no taller than the skeleton of
 * one row of a list, which it takes the place of; a larger place it fills.
 */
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
    <div className="h-full rounded-2xl bg-surface-2">
      {/* Drawn by hand: what stands in the place of a loading, at its top, so that it is in sight
          however large the place is. */}
      <div className="flex min-h-14 items-center gap-3 px-4 py-2">
        <div className="min-w-0 flex-1">
          <p className="text-sm leading-snug font-bold text-ink-soft">{title}</p>
          {body && <p className="text-xs leading-snug text-ink-soft">{body}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}
