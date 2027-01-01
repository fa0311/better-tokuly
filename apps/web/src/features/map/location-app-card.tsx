import { X } from "lucide-react";
import { Button } from "#/components/ui/button";
import { useAppStoreUrl } from "#/lib/app-store";
import { cn } from "#/lib/cn";
import { useEmbedded } from "#/lib/embedded";
import { nudgeDismissed, useNudgeResting } from "#/lib/nudge";
import { useTranslation } from "#/lib/use-translation";
import { useSharingState } from "./own-location";
import { useCoveredInset } from "./sheet";

/**
 * The app where location is the point: the web (and the installed web app) sends where someone is
 * only while Tokuly is open, the app also in the background. So while this device shares from the
 * web, the map and the location-sharing settings offer the app, where it is to be had for this
 * phone (a store page or the APK, `useAppStoreUrl`); where it is not (an iPhone today), nothing.
 * Never inside the app's own web views. "Later" rests it like the other offers, as a kind of its
 * own (`location-app`). It sits in the flow of the page (on the map, in the top chrome, whose
 * height the camera leaves free), never floating over the map's own cards.
 */
export function LocationAppCard({ className }: { className?: string }) {
  const { t } = useTranslation("map");
  const store = useAppStoreUrl();
  const embedded = useEmbedded();
  const resting = useNudgeResting("location-app");
  const state = useSharingState();
  const covers = useCoveredInset<HTMLDivElement>("piece");
  // Stays while positions do not get through: it does not leave the map for a gap in the connection.
  const sharing = state === "sharing" || state === "undelivered";
  if (!store || embedded || resting || !sharing) return null;

  const dismiss = () => nudgeDismissed("location-app");
  return (
    <div
      ref={covers}
      className={cn(
        "sticker-sm pointer-events-auto relative flex w-full max-w-md flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl bg-sun px-4 py-2.5 text-[#17122b]",
        className,
      )}
      data-testid="location-app-card"
    >
      <span className="text-2xl" aria-hidden>
        🛰️
      </span>
      <p className="min-w-[11rem] flex-1 text-sm leading-snug font-black [word-break:auto-phrase]">
        {t("sharing.app.title")}
      </p>
      <Button
        size="sm"
        className="ml-auto shrink-0"
        onClick={() => {
          window.open(store, "_blank", "noopener");
          dismiss();
        }}
      >
        {t("sharing.app.get")}
      </Button>
      <button
        type="button"
        aria-label={t("sharing.app.later")}
        onClick={dismiss}
        className="sticker-sm absolute -top-3 -right-2 grid size-7 place-items-center rounded-full bg-surface text-ink-soft before:absolute before:-inset-2 before:content-[''] hover:text-ink"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
