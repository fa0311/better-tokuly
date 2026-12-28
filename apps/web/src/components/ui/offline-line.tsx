import { RefreshCw, WifiOff } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "#/lib/cn";
import { useEmbedded } from "#/lib/embedded";
import { useOnline } from "#/lib/online";
import { useTranslation } from "#/lib/use-translation";
import { useVersionNotice } from "#/lib/version-notice";

type CutOff = "offline" | "oldPage" | "oldServer";

/**
 * Why nothing gets through to the server, if so. Offline comes first, since it ends by itself;
 * inside the app the app's own header says that one.
 */
function useCutOff(): CutOff | undefined {
  const online = useOnline();
  const embedded = useEmbedded();
  const mismatch = useVersionNotice();
  if (!online && !embedded) return "offline";
  if (!mismatch) return undefined;
  return mismatch === "CLIENT_OUTDATED" ? "oldPage" : "oldServer";
}

/**
 * Says that nothing gets through (the device is offline, or the page and the server are of
 * different versions): what is on screen is what was last seen, not what is true now.
 * It stands in room the screen keeps for it (under the title of a `PageHeader`, beside a `BackRow`),
 * or in the place of a second line that can wait (`OfflineInstead`), so that it covers nothing and
 * moves nothing when it comes and goes. A screen reader is told once: by `OfflineStatus`, or by the
 * toast that offers the reload (`VersionToast`).
 */
export function OfflineLine({ className }: { className?: string }) {
  const { t } = useTranslation("common");
  const cutOff = useCutOff();
  if (!cutOff) return null;
  const Icon = cutOff === "offline" ? WifiOff : RefreshCw;
  return (
    <span
      aria-hidden
      data-testid={cutOff === "offline" ? "offline-line" : "version-line"}
      className={cn(
        "pointer-events-none flex min-w-0 items-center gap-1 text-[11px] leading-4 font-black text-ink-soft",
        className,
      )}
    >
      <Icon className="size-3 shrink-0" />
      <span className="truncate">
        {cutOff === "offline" ? t("state.offline") : t(`version.${cutOff}`)}
      </span>
    </span>
  );
}

/**
 * A second line that can wait (who is online, how many are watching, the map's region), which the
 * offline line takes the place of while nothing gets through. The line's room stays as it was.
 */
export function OfflineInstead({
  children,
  className,
}: {
  children: ReactNode;
  /** How the offline line looks here, when it is not as everywhere (over the map). */
  className?: string;
}) {
  const cutOff = useCutOff();
  return (
    <span className="relative block min-w-0">
      {/* In a line that ends in "…", this block is the one that ends it. */}
      <span className={cn("block overflow-x-clip text-ellipsis", cutOff && "invisible")}>
        {children}
      </span>
      <OfflineLine className={cn("absolute inset-0", className)} />
    </span>
  );
}
