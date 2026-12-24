import { useOnline } from "#/lib/online";
import { useTranslation } from "#/lib/use-translation";

/**
 * Tells a screen reader that the device is offline, when it happens. What is seen is each screen's
 * own `OfflineLine`. The (empty) region stays mounted: only then is a change of it announced.
 */
export function OfflineStatus() {
  const { t } = useTranslation("common");
  const online = useOnline();
  return (
    <div role="status" className="sr-only">
      {!online && t("state.offline")}
    </div>
  );
}
