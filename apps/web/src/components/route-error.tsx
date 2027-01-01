import { type ErrorComponentProps, useRouter } from "@tanstack/react-router";
import { NetworkError } from "@tokuly/core/errors";
import { useCallback, useEffect } from "react";
import { CannotShow, NoMap, withoutWebGl } from "#/components/cannot-show";
import { BackButton, useDefaultBack } from "#/components/ui/page";
import { reportClientError } from "#/lib/client-errors";
import { useOnline } from "#/lib/online";
import { useTranslation } from "#/lib/use-translation";
import { whenServed } from "#/lib/when-served";

/**
 * What a page shows in its place when it fails: its code did not arrive, or
 * it threw. Every route has one (`defaultErrorComponent`, the root's too: never
 * a blank page), so a failed page leaves the app's layout, the tab bar and
 * the rail in place. "Try again"
 * loads the page again (`router.invalidate()`): resetting the boundary alone
 * would render the same failure. A page whose code did not arrive is loaded
 * again by itself once the server hands out code again.
 */
export function RouteError({ error, reset }: ErrorComponentProps) {
  const { t } = useTranslation(["errors", "common"]);
  const router = useRouter();
  const back = useDefaultBack();
  // A page that failed is something the operator wants to hear of (once per error).
  useEffect(() => reportClientError(error, "render"), [error]);
  const again = useCallback(() => void router.invalidate().finally(reset), [router, reset]);
  useEffect(() => (error instanceof NetworkError ? whenServed(again) : undefined), [error, again]);
  // Not by `useErrorWords`: every page has this component, and would load the words of all errors with it.
  const offline = !useOnline() && error instanceof NetworkError;
  const [emoji, title, body] = offline
    ? ["📡", t("common:state.offline"), t("common:state.offlineBody")]
    : ["😵‍💫", t("route.title"), t("route.body")];
  return (
    <div className="relative grid min-h-dvh place-items-center p-6 text-center">
      {back && (
        <div className="absolute top-4 start-4">
          <BackButton to={back} />
        </div>
      )}
      {withoutWebGl(error) ? (
        <NoMap onRetry={again} />
      ) : (
        <CannotShow emoji={emoji} title={title} body={body} onRetry={again} />
      )}
    </div>
  );
}
