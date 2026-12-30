import { type ErrorComponentProps, useRouter } from "@tanstack/react-router";
import { NetworkError } from "@tokuly/core/errors";
import { useCallback, useEffect } from "react";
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
  // The map needs WebGL2; say so plainly instead of a generic failure.
  const noWebGl = error instanceof Error && /WebGL/i.test(error.message);
  // Not by `useErrorWords`: every page has this component, and would load the words of all errors with it.
  const offline = !useOnline() && error instanceof NetworkError;
  const [emoji, title, body] = noWebGl
    ? ["🗺️", t("route.webGlTitle"), t("route.webGlBody")]
    : offline
      ? ["📡", t("common:state.offline"), t("common:state.offlineBody")]
      : ["😵‍💫", t("route.title"), t("route.body")];
  return (
    <div className="relative grid min-h-dvh place-items-center p-6 text-center">
      {back && (
        <div className="absolute top-4 start-4">
          <BackButton to={back} />
        </div>
      )}
      <div className="max-w-sm">
        <div className="text-6xl">{emoji}</div>
        <h1 className="mt-4 text-2xl font-black">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">{body}</p>
        <button
          type="button"
          onClick={again}
          className="pressable sticker mt-6 inline-flex h-12 items-center rounded-full bg-brand px-6 font-black text-on-brand"
        >
          {t("route.retry")}
        </button>
      </div>
    </div>
  );
}
