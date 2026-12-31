import { useQuery, useQueryClient } from "@tanstack/react-query";
import { reelQuery } from "@tokuly/core/happenings";
import { ME_PARTS, ME_SUBTITLES, type MePart, meCounts } from "@tokuly/core/map";
import { ChevronRight, Ghost, MapPinOff, Play } from "lucide-react";
import type { ComponentType } from "react";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Notice } from "#/components/ui/notice";
import { Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { Tabs } from "#/components/ui/tabs";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { useActiveTrips, useLiveShares, useMapViews, usePlaceAlerts, useServerNow } from "./data";
import { GhostPart, useGhostText } from "./ghost";
import { useSharing, useSharingState, useUndeliveredBody } from "./own-location";
import { SafetyPart } from "./safety";
import { SharesPart } from "./shares";
import { MapSheet, SheetSection } from "./sheet";
import { mapStoryClient } from "./stories-api";
import { TripsPart } from "./trips";
import { useMapUi } from "./ui-store";

/** What each sharing state reads as, and what the button offers. */
export function SharingStatus() {
  const { t } = useTranslation("map");
  const state = useSharingState();
  const { start, stop, confirmStop, stopFailed } = useSharing();
  const queryClient = useQueryClient();
  const undelivered = useUndeliveredBody();
  // Sharing is on here, whether or not friends have the newest position.
  const on = state === "sharing" || state === "starting" || state === "undelivered";
  const turnsOn =
    state === "stopped"
      ? t("sharing.resume")
      : state === "unavailable"
        ? t("sharing.retry")
        : state === "needsConsent" || state === "needsPermission"
          ? t("sharing.turnOn")
          : undefined;
  return (
    <div className="rounded-2xl bg-surface-2 p-3" data-testid="sharing-status" data-state={state}>
      <p className="flex items-center gap-2 text-sm font-black">
        <span
          className={
            state === "sharing"
              ? "size-2.5 rounded-full bg-success"
              : "size-2.5 rounded-full bg-ink-faint"
          }
          aria-hidden
        />
        {t(`sharing.${state}.title`)}
      </p>
      {/* Room for two lines: what is said is longer while it is on, and the button stays where it was pressed. */}
      <p className="mt-1 min-h-10 text-xs leading-relaxed font-bold text-ink-soft">
        {state === "undelivered" ? undelivered : t(`sharing.${state}.body`)}
      </p>
      {stopFailed && !on && state !== "sessionEnded" && (
        <Notice
          role="alert"
          tone="danger"
          className="mt-2"
          data-testid="stop-failed"
          action={
            <Button size="sm" variant="danger" onClick={() => void confirmStop()}>
              {t("sharing.tellAgain")}
            </Button>
          }
        >
          {t("sharing.stopFailed.title")} {t("sharing.stopFailed.body")}
        </Notice>
      )}
      {/* One button that is both: it keeps the focus when it is pressed. */}
      {(on || turnsOn) && (
        <Button
          className="mt-2"
          size="sm"
          variant={on ? "secondary" : "lime"}
          icon={on ? <MapPinOff className="size-4" /> : undefined}
          onClick={() => (on ? void stop() : start(queryClient))}
        >
          {on ? t("sharing.stop") : turnsOn}
        </Button>
      )}
    </div>
  );
}

/** Whether my position goes out and how, who looked, and how it looks to them. */
function SharingPart() {
  const { t } = useTranslation("map");
  const myId = useMe()?.user?.id ?? "";
  const { push, turn } = useMapUi();
  const ghost = useGhostText();
  const views = useMapViews();
  const reel = useQuery({
    ...reelQuery(mapStoryClient, myId, myId),
    enabled: Boolean(myId),
  });
  return (
    <div data-testid="sharing-panel">
      <SharingStatus />
      {/* Shared, and yet not seen as one is: the switch for it is the next tab. */}
      {ghost && (
        <button
          type="button"
          data-testid="sharing-ghost"
          onClick={() => turn({ kind: "me", part: "ghost" })}
          className="mt-2 flex min-h-11 w-full items-center gap-2 rounded-2xl bg-ink px-3 text-left text-sm font-black text-surface"
        >
          <Ghost className="size-4 shrink-0" />
          <span className="min-w-0 flex-1">{ghost.text}</span>
          <ChevronRight className="size-4 shrink-0" />
        </button>
      )}

      <SheetSection title={t("me.views")}>
        {notRead(views) ? (
          <NotRead compact query={views} namespace="map" loading={<Skeleton className="h-14" />} />
        ) : (
          <Row
            data-testid="map-views"
            leading={
              <span className="text-2xl" aria-hidden>
                👀
              </span>
            }
            title={
              views.data.viewerCount
                ? t("me.viewers", { count: views.data.viewerCount })
                : t("me.noViewers")
            }
            twoLines
            trailing={
              <span className="flex -space-x-2">
                {views.data.viewers.slice(0, 5).map((viewer) => (
                  <Avatar key={viewer.id} user={viewer} size="xs" outlined />
                ))}
              </span>
            }
          />
        )}
      </SheetSection>

      {notRead(reel) ? (
        <NotRead compact query={reel} namespace="map" loading={null} />
      ) : (
        reel.data &&
        reel.data.items.length > 0 && (
          <SheetSection title={t("stories.mine")}>
            <Button
              block
              variant="secondary"
              icon={<Play className="size-4" />}
              onClick={() => push({ kind: "story", userId: myId })}
            >
              {t("stories.playMine", { count: reel.data.items.length })}
            </Button>
          </SheetSection>
        )
      )}
    </div>
  );
}

const PARTS: Record<MePart, ComponentType> = {
  sharing: SharingPart,
  ghost: GhostPart,
  trips: TripsPart,
  shares: SharesPart,
  safety: SafetyPart,
};

/** My own sheet, the one place for how I am seen: each part of it is a tab. */
export function MeSheet({ part }: { part: MePart }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("map");
  const me = useMe();
  const { stack, back, close, turn } = useMapUi();
  const { data: trips } = useActiveTrips();
  const { data: shares } = useLiveShares();
  const { data: alerts } = usePlaceAlerts();
  const counts = meCounts(useServerNow(60_000), { trips, shares, alerts });
  const Part = PARTS[part];

  return (
    <MapSheet
      testId="me-sheet"
      tall
      title={nameOf({ user: me?.user }) || t("you")}
      subtitle={t(ME_SUBTITLES[part])}
      leading={<Avatar user={me?.user} size="md" outlined />}
      tabs={
        <div className="px-4 pt-1 pb-3">
          <Tabs
            items={ME_PARTS.map((value) => ({
              value,
              label: t(`me.parts.${value}`),
              badge: counts[value],
            }))}
            value={part}
            onChange={(next) => turn({ kind: "me", part: next })}
          />
        </div>
      }
      view={part}
      onBack={stack.length > 1 ? back : undefined}
      onClose={close}
    >
      <Part />
    </MapSheet>
  );
}
