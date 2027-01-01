import { useQueryClient } from "@tanstack/react-query";
import { ArrowUp } from "lucide-react";
import { type RefObject, useEffect } from "react";
import { cn } from "#/lib/cn";
import { browserFamily } from "#/lib/permissions";
import { useUrgent } from "#/lib/toast-room";
import { useTranslation } from "#/lib/use-translation";
import { useActiveSos } from "./data";
import { GhostStatus } from "./ghost";
import { useSharing, useSharingState, useUndeliveredBody } from "./own-location";
import { SosStatus } from "./safety";
import { useCoveredInset } from "./sheet";
import { STATUS_CARD, StatusChip } from "./status-chip";
import { TripStatus } from "./trips";
import { useMapUi } from "./ui-store";
import { UnreadStatus } from "./unread-status";

/**
 * What is going on right now, in one line that scrolls sideways: an SOS first, always, then why my own pin is
 * missing or that friends still see where this device was, what of the map was not read, ghost mode, and the trips
 * that concern me. What stands below the line never moves for it: it has its room then, whatever is in it. The
 * notice of sharing is known here without any read, so it is there at once, and what is read comes after it:
 * nothing but an SOS pushes its button aside. Last is what comes and goes by itself and moves nothing there: that
 * positions do not get through, and what was posted today since.
 */
export function StatusLine({
  line,
  arrived,
  onArrived,
}: {
  line: RefObject<HTMLDivElement | null>;
  /** How many posts of today wait to come in over it (`DayRow`); a press shows them. */
  arrived: number;
  onArrived(): void;
}) {
  const { t } = useTranslation("map");
  const { data: sos } = useActiveSos();
  const stopFailed = useStopFailed();
  const undelivered = useSharingState() === "undelivered" && !stopFailed;
  const urgent = useUrgent(line);
  const running = [sos?.mine, ...(sos?.friends ?? [])].map((each) => each?.id ?? "").join("");
  // One that starts is seen, wherever the line was scrolled to.
  useEffect(() => {
    if (running) line.current?.scrollTo({ left: 0 });
  }, [running, line]);
  return (
    <div
      // No toast lies on what has to be pressed now.
      ref={running || stopFailed ? urgent : line}
      data-testid="map-status"
      className="scrollbar-none pointer-events-none -mx-4 -my-1 flex items-start gap-2 overflow-x-auto px-4 py-1 not-last:min-h-[4.25rem] md:-mx-6 md:px-6"
    >
      <SosStatus />
      {!undelivered && <SharingNotice />}
      <UnreadStatus />
      <GhostStatus />
      <TripStatus />
      {undelivered && <SharingNotice />}
      {arrived > 0 && (
        <StatusChip
          data-testid="day-arrived"
          icon={<ArrowUp className="size-4 shrink-0" />}
          label={t("stories.arrived", { count: arrived })}
          onClick={onArrived}
        />
      )}
    </div>
  );
}

/**
 * This device stopped sending (a stop, a revoked permission) but the server never heard: that
 * outranks what else is to be said of sharing, and stays until the server has been told.
 */
export function useStopFailed(): boolean {
  const state = useSharingState();
  const { stopFailed } = useSharing();
  return stopFailed && state !== "sessionEnded" && state !== "sharing" && state !== "starting";
}

/**
 * Says why my own pin is missing, at the moment it matters, with the one thing to do about it.
 * That positions do not get through (`undelivered`) comes and goes with the connection: it is as high
 * as the room of the line, so that nothing on the map's top moves for it, and my own sheet has the
 * rest of its words.
 */
function SharingNotice() {
  const { t } = useTranslation(["map", "permissions"]);
  const state = useSharingState();
  const { start, confirmStop } = useSharing();
  const failed = useStopFailed();
  const open = useMapUi((ui) => ui.open);
  const queryClient = useQueryClient();
  const undelivered = useUndeliveredBody();
  const covers = useCoveredInset<HTMLElement>("piece");
  if (state === "sharing" || state === "starting") return null;
  const copy = failed ? "stopFailed" : state;
  if (copy === "undelivered")
    return (
      <button
        ref={covers}
        type="button"
        data-testid="sharing-notice"
        data-state={copy}
        onClick={() => open({ kind: "me", part: "sharing" })}
        className={cn(STATUS_CARD, "glass sticker-sm pressable h-15")}
      >
        <span className="text-2xl" aria-hidden>
          📡
        </span>
        <span className="min-w-0 flex-1 text-xs leading-4 font-bold text-ink-soft">
          <span className="block truncate text-sm leading-5 font-black text-ink">
            {t("sharing.undelivered.title")}
          </span>
          <span className="line-clamp-2">{undelivered}</span>
        </span>
      </button>
    );
  const action = failed
    ? t("sharing.tellAgain")
    : state === "needsConsent" || state === "needsPermission"
      ? t("sharing.turnOn")
      : state === "stopped"
        ? t("sharing.resume")
        : state === "unavailable"
          ? t("sharing.retry")
          : state === "sessionEnded"
            ? t("sharing.reload")
            : null;
  const act = failed
    ? () => void confirmStop()
    : state === "sessionEnded"
      ? () => window.location.reload()
      : () => start(queryClient);
  return (
    <div
      ref={covers}
      className={cn(
        STATUS_CARD,
        "sticker-sm flex-wrap gap-y-2 py-2.5",
        failed ? "bg-danger text-[#17122b]" : "glass",
      )}
      role={failed ? "alert" : undefined}
      data-testid="sharing-notice"
      data-state={copy}
    >
      <span className="text-2xl" aria-hidden>
        {failed ? "⚠️" : state === "stopped" ? "⏸️" : state === "blocked" ? "🚫" : "📍"}
      </span>
      <p
        className={cn(
          "min-w-[11rem] flex-1 text-xs leading-relaxed font-bold",
          failed ? "text-white" : "text-ink-soft",
        )}
      >
        <span className={cn("block text-sm font-black", !failed && "text-ink")}>
          {t(`sharing.${copy}.title`)}
        </span>
        {copy === "blocked"
          ? // The steps of this browser to allow it again.
            t(`permissions:browser.${browserFamily()}`, {
              name: t("permissions:kinds.location.name"),
            })
          : t(`sharing.${copy}.body`)}
      </p>
      {action && (
        <button
          type="button"
          onClick={act}
          className="pressable sticker-sm ml-auto h-9 shrink-0 rounded-full bg-lime px-3.5 text-xs font-black text-[#17122b]"
        >
          {action}
        </button>
      )}
    </div>
  );
}
