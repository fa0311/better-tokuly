import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type geo, toMillis } from "@tokuly/api";
import {
  alertPlaceName,
  alertRow,
  alertsChanged,
  SOS_HOLD_MS,
  SOS_TIMEOUT_MS,
  sosEnded,
} from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import { BellPlus, Check, Siren, Trash2, X } from "lucide-react";
import { type Ref, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { DecisionPlace, type Hold, useDecided } from "#/components/decided";
import { useNameOf } from "#/components/identity";
import { onDemand } from "#/components/on-demand";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Notice } from "#/components/ui/notice";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { useVibrate } from "#/features/settings/preferences";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { focusOnOpen } from "#/lib/focus";
import { compactAge } from "#/lib/format";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useFlyToUser } from "./camera";
import { safetyClient, useActiveSos, useMapWords, usePlaceAlerts, useServerNow } from "./data";
import { MapSheet, SheetSection, useCoveredInset, useLeavesFocusToMap } from "./sheet";
import { startSosCountdown } from "./sos-countdown";
import { STATUS_CARD } from "./status-chip";
import { useMapUi } from "./ui-store";

// Making an alert picks a person, a place and more: it loads when somebody makes one.
const CreateAlertDialog = onDemand(
  () => import("./create-alert").then((module) => module.CreateAlertDialog),
  "toast",
  "nothing",
);

function AlertRow({
  alert,
  mine,
  said,
  gone,
  hold = (answer) => answer,
  onDecided,
}: {
  alert: geo.PlaceAlert;
  mine: boolean;
  /** What was answered to it here; it is `gone` once it is no alert any more. */
  said?: string;
  gone?: boolean;
  hold?: Hold;
  onDecided?(alert: geo.PlaceAlert, said: string): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("map");
  const words = useMapWords();
  const queryClient = useQueryClient();
  const [deleting, setDeleting] = useState(false);
  const refresh = () => alertsChanged(queryClient);
  const respond = useMutation({
    mutationFn: (approve: boolean) =>
      hold(safetyClient().respondPlaceAlert({ alertId: alert.id, approve })),
    onSuccess: (response, approve) => {
      onDecided?.(response.alert ?? alert, t(approve ? "safety.approved" : "safety.declined"));
      refresh();
      say(MAP_ANSWERS, approve ? "safety.approved" : "safety.declined");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "map" })),
  });
  const remove = useMutation({
    mutationFn: () => safetyClient().deletePlaceAlert({ alertId: alert.id }),
    onSuccess: () => {
      if (said !== undefined) onDecided?.(alert, t("safety.deleted"));
      refresh();
      say(MAP_ANSWERS, "safety.deleted");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "map" })),
  });

  const { other, sentence: key, status, asksMe } = alertRow(alert, mine);
  const sentence = t(key, { name: nameOf({ user: other }), place: alertPlaceName(alert, words) });

  return (
    <li data-testid="alert-row" className="rounded-2xl bg-surface-2 p-3">
      <div className="flex items-start gap-3">
        <Avatar user={other} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="text-sm leading-snug font-bold">{sentence}</p>
          <p className="mt-1 flex min-h-5.5 flex-wrap items-center gap-1.5 text-[11px] font-bold text-ink-soft">
            {!gone && (
              <span
                className={cn(
                  "rounded-full px-2 py-0.5",
                  status === "active"
                    ? "bg-mint/50 text-ink"
                    : status === "pending"
                      ? "bg-sun/60 text-[#17122b]"
                      : "bg-surface-3",
                )}
              >
                {t(`safety.status.${status}`)}
              </span>
            )}
            <span>{alert.recurring ? t("safety.everyTime") : t("safety.once")}</span>
            {toMillis(alert.lastFiredAt) > 0 && (
              <span>
                {t("safety.lastFired", { age: compactAge(i18n, toMillis(alert.lastFiredAt)) })}
              </span>
            )}
          </p>
        </div>
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label={t("safety.delete")}
          title={t("safety.delete")}
          disabled={gone}
          onClick={() => setDeleting(true)}
        >
          <Trash2 className="size-4 text-danger" />
        </Button>
      </div>
      {(asksMe || said !== undefined) && (
        <DecisionPlace said={said} className="mt-2 text-sm">
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="secondary"
              icon={<X className="size-4" />}
              loading={respond.isPending && respond.variables === false}
              onClick={() => respond.mutate(false)}
            >
              {t("safety.decline")}
            </Button>
            <Button
              size="sm"
              variant="lime"
              icon={<Check className="size-4" />}
              loading={respond.isPending && respond.variables === true}
              onClick={() => respond.mutate(true)}
            >
              {t("safety.approve")}
            </Button>
          </div>
        </DecisionPlace>
      )}
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={t("safety.deleteTitle")}
        description={sentence}
        confirmLabel={t("safety.delete")}
        danger
        send={() => remove.mutateAsync()}
      />
    </li>
  );
}

/**
 * The SOS button: hold it, then a countdown you can still cancel
 * (`SosCountdown`), then every friend gets your exact live position — whatever
 * ghost mode says — until you resolve it.
 */
function SosTrigger({ ref }: { ref?: Ref<HTMLButtonElement> }) {
  const vibrate = useVibrate();
  const { t } = useTranslation("map");
  const [progress, setProgress] = useState(0);
  const hold = useRef<{ startedAt: number; frame: number } | null>(null);

  const stopHold = () => {
    if (hold.current) cancelAnimationFrame(hold.current.frame);
    hold.current = null;
    setProgress(0);
  };
  const startHold = () => {
    if (hold.current) return;
    const startedAt = performance.now();
    const tick = (time: number) => {
      const done = Math.min(1, (time - startedAt) / SOS_HOLD_MS);
      setProgress(done);
      if (done >= 1) {
        stopHold();
        vibrate(80);
        startSosCountdown();
        return;
      }
      if (hold.current) hold.current.frame = requestAnimationFrame(tick);
    };
    hold.current = { startedAt, frame: requestAnimationFrame(tick) };
  };
  useEffect(() => stopHold, []);

  return (
    <>
      <button
        ref={ref}
        type="button"
        data-testid="sos-hold"
        onPointerDown={startHold}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        onKeyDown={(event) =>
          (event.key === " " || event.key === "Enter") && !event.repeat && startHold()
        }
        onKeyUp={stopHold}
        // Tabbing away with the key still down must not finish the hold.
        onBlur={stopHold}
        onContextMenu={(event) => event.preventDefault()}
        className="relative flex h-16 w-full touch-none items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-danger bg-danger/10 font-black text-danger select-none"
      >
        <span
          className="absolute inset-y-0 left-0 bg-danger/30"
          style={{ width: `${progress * 100}%` }}
          aria-hidden
        />
        <Siren className="relative size-5" />
        <span className="relative">{progress > 0 ? t("sos.keepHolding") : t("sos.hold")}</span>
      </button>
      <p className="mt-1.5 text-[11px] leading-relaxed font-bold text-ink-faint">
        {t("sos.explain")}
      </p>
    </>
  );
}

/** Resolving my own SOS. */
function useResolveSos() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sosId: string) =>
      safetyClient().resolveSos({ sosId }, { timeoutMs: SOS_TIMEOUT_MS }),
    onSuccess: (_, sosId) => {
      // The server said it is over: the banner comes down now, not after a second request.
      sosEnded(queryClient, sosId);
      say(MAP_ANSWERS, "sos.resolved");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "map" })),
  });
}

/** My own running SOS, and what ends it. */
function OwnSos({ sos }: { sos: geo.Sos }) {
  const { t } = useTranslation("map");
  const resolve = useResolveSos();
  const covers = useCoveredInset<HTMLDivElement>("piece");
  useLeavesFocusToMap();
  return (
    <div
      ref={covers}
      role="alert"
      data-testid="sos-mine"
      className={cn(
        STATUS_CARD,
        "sticker-sm min-h-15 flex-wrap gap-y-2 bg-danger py-2 text-[#17122b]",
      )}
    >
      <Siren className="size-5 shrink-0 animate-wiggle" />
      <p className="min-w-[9rem] flex-1 text-sm leading-snug font-black">
        {t("sos.active")}
        <span className="block text-xs font-bold">
          {t("sos.activeBody", { count: sos.notifiedUserIds.length })}
        </span>
      </p>
      <Button
        size="sm"
        variant="secondary"
        className="ml-auto"
        loading={resolve.isPending}
        onClick={() => resolve.mutate(sos.id)}
      >
        {t("sos.resolve")}
      </Button>
    </div>
  );
}

/** A friend's running SOS; a tap leads to them. */
function FriendSos({ sos }: { sos: geo.Sos }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("map");
  const flyToUser = useFlyToUser();
  const open = useMapUi((state) => state.open);
  const now = useServerNow(30_000);
  const covers = useCoveredInset<HTMLButtonElement>("piece");
  return (
    <button
      ref={covers}
      type="button"
      data-testid="sos-friend"
      onClick={() => {
        if (!sos.user) return;
        open({ kind: "friend", userId: sos.user.id });
        flyToUser(sos.user.id);
      }}
      className={cn(STATUS_CARD, "sticker-sm pressable min-h-15 bg-danger py-2 text-[#17122b]")}
    >
      <Avatar user={sos.user} size="sm" outlined />
      <span className="min-w-0 flex-1 text-sm leading-snug font-black">
        {t("sos.friendActive", { name: nameOf({ user: sos.user }) })}
        <span className="block truncate text-xs font-bold">
          {sos.message || t("sos.since", { age: compactAge(i18n, toMillis(sos.startedAt), now) })}
        </span>
      </span>
      <Siren className="size-5 shrink-0" />
    </button>
  );
}

/** My own running SOS, and friends who need help. */
export function SosStatus() {
  // Unread is quiet: the status line says it (`UnreadStatus`).
  const { data } = useActiveSos();
  if (!data) return null;
  return (
    <>
      {data.mine && <OwnSos sos={data.mine} />}
      {data.friends.map((sos) => (
        <FriendSos key={sos.id} sos={sos} />
      ))}
    </>
  );
}

/** Sending an SOS, or ending the one that runs: both in the same place. */
function SosControl() {
  const { t } = useTranslation("map");
  const { data: sos } = useActiveSos();
  const resolve = useResolveSos();
  return sos?.mine ? (
    <Notice
      tone="danger"
      title={t("sos.active")}
      action={
        <Button
          block
          variant="secondary"
          loading={resolve.isPending}
          onClick={() => sos.mine && resolve.mutate(sos.mine.id)}
        >
          {t("sos.resolve")}
        </Button>
      }
    >
      {t("sos.activeBody", { count: sos.mine.notifiedUserIds.length })}
    </Notice>
  ) : (
    // Where the button that ended it was.
    <SosTrigger ref={resolve.isSuccess ? focusOnOpen : undefined} />
  );
}

/** SOS by itself: what もっと has first. */
export function SosSheet() {
  const { t } = useTranslation("map");
  const { close } = useMapUi();
  return (
    <MapSheet testId="sos-sheet" title={t("sos.title")} onClose={close}>
      <SosControl />
    </MapSheet>
  );
}

/** みまもり: SOS and place alerts. */
export function SafetyPart() {
  const { t } = useTranslation("map");
  const alerts = usePlaceAlerts();
  const about = alerts.data?.aboutMe ?? [];
  const aboutMe = useDecided(about, ({ id }) => id);
  const [creating, setCreating] = useState(false);
  // Stays once opened, so that it can close in its own time.
  const [opened, setOpened] = useState(false);
  if (creating && !opened) setOpened(true);

  return (
    <div data-testid="safety-panel">
      <SheetSection title={t("sos.title")}>
        <SosControl />
      </SheetSection>

      <SheetSection
        title={t("safety.mine")}
        action={
          <Button
            size="sm"
            variant="lime"
            icon={<BellPlus className="size-4" />}
            onClick={() => setCreating(true)}
          >
            {t("safety.new")}
          </Button>
        }
      >
        {notRead(alerts) ? (
          <NotRead compact query={alerts} namespace="map" loading={<Skeleton className="h-16" />} />
        ) : alerts.data.mine.length > 0 ? (
          <ul className="space-y-2">
            {alerts.data.mine.map((alert) => (
              <AlertRow key={alert.id} alert={alert} mine />
            ))}
          </ul>
        ) : (
          <EmptyState
            compact
            emoji="🔔"
            title={t("safety.emptyTitle")}
            body={t("safety.emptyBody")}
          />
        )}
      </SheetSection>

      {aboutMe.rows.length > 0 && (
        <SheetSection title={t("safety.aboutMe")}>
          <ul className="space-y-2">
            {aboutMe.rows.map((alert) => (
              <AlertRow
                key={alert.id}
                alert={alert}
                mine={false}
                said={aboutMe.saidOf(alert)}
                gone={!about.some(({ id }) => id === alert.id)}
                hold={(answer) => aboutMe.hold(answer, alert)}
                onDecided={aboutMe.decide}
              />
            ))}
          </ul>
        </SheetSection>
      )}
      {opened && <CreateAlertDialog open={creating} onOpenChange={setCreating} />}
    </div>
  );
}
