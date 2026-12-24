import { WifiOff } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "#/lib/cn";
import { useEmbedded } from "#/lib/embedded";
import { useOnline } from "#/lib/online";
import { useTranslation } from "#/lib/use-translation";

/** Whether the page says that the device is offline: inside the app the app's own header does. */
function useOfflineSaid(): boolean {
  const online = useOnline();
  const embedded = useEmbedded();
  return !online && !embedded;
}

/**
 * Says that the device is offline: what is on screen is what was last seen, not what is true now.
 * It stands in room the screen keeps for it (under the title of a `PageHeader`, beside a `BackRow`),
 * or in the place of a second line that can wait (`OfflineInstead`), so that it covers nothing and
 * moves nothing when the connection comes and goes. A screen reader is told once, by `OfflineStatus`.
 */
export function OfflineLine({ className }: { className?: string }) {
  const { t } = useTranslation("common");
  if (!useOfflineSaid()) return null;
  return (
    <span
      aria-hidden
      data-testid="offline-line"
      className={cn(
        "pointer-events-none flex min-w-0 items-center gap-1 text-[11px] leading-4 font-black text-ink-soft",
        className,
      )}
    >
      <WifiOff className="size-3 shrink-0" />
      <span className="truncate">{t("state.offline")}</span>
    </span>
  );
}

/**
 * A second line that can wait (who is online, how many are watching, the map's region), which the
 * offline line takes the place of while there is no connection. The line's room stays as it was.
 */
export function OfflineInstead({
  children,
  className,
}: {
  children: ReactNode;
  /** How the offline line looks here, when it is not as everywhere (over the map). */
  className?: string;
}) {
  const offline = useOfflineSaid();
  return (
    <span className="relative block min-w-0">
      <span className={cn("block", offline && "invisible")}>{children}</span>
      <OfflineLine className={cn("absolute inset-0", className)} />
    </span>
  );
}
