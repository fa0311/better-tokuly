import { useQueryClient } from "@tanstack/react-query";
import { MapPin, MapPinOff } from "lucide-react";
import { useEffect, useState } from "react";
import { usePermission } from "#/components/permission";
import { Button } from "#/components/ui/button";
import { cn } from "#/lib/cn";
import { browserFamily, type PermissionState, requestPermission } from "#/lib/permissions";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { useSharing, useSharingState, useUndeliveredBody } from "./own-location";

/**
 * Sharing where I am, on or off, outside the map: the first run's step and the
 * privacy settings. This card is our explanation, so its button opens the
 * browser's prompt; refused, it names this browser's steps to allow it again.
 * The map itself says the same at the moment it matters (`SharingNotice`).
 */
export function SharingOffer({ className }: { className?: string }) {
  const { t } = useTranslation(["map", "permissions"]);
  const userId = useMe()?.user?.id ?? null;
  // Outside the signed-in shell (the first run) nothing has told the store whose choice it is yet.
  useEffect(() => {
    if (userId) useSharing.getState().setUser(userId);
  }, [userId]);
  const watched = usePermission("location").state;
  // The prompt's answer counts at once: not every browser tells the page that it changed.
  const [answered, setAnswered] = useState<PermissionState | null>(null);
  const permission = answered ?? watched;
  const choice = useSharing((state) => state.choice);
  const { start, stop } = useSharing();
  const queryClient = useQueryClient();
  const undelivered = useUndeliveredBody();
  const reachesFriends = useSharingState() !== "undelivered";

  const state =
    permission === "unsupported"
      ? "unsupported"
      : permission === "denied"
        ? "blocked"
        : choice === "on" && permission === "granted"
          ? reachesFriends
            ? "sharing"
            : "undelivered"
          : choice === "off"
            ? "stopped"
            : "needsConsent";

  const turnOn = async () => {
    const answer = await requestPermission("location");
    setAnswered(answer);
    if (answer === "granted") start(queryClient);
  };

  return (
    <div
      className={cn("flex items-start gap-3", className)}
      data-testid="sharing-offer"
      data-state={state}
    >
      <span
        className={cn(
          "sticker-sm grid size-12 shrink-0 place-items-center rounded-2xl text-[#17122b]",
          state === "sharing" ? "bg-lime" : "bg-surface-3 text-ink",
        )}
        aria-hidden
      >
        {state === "sharing" || state === "undelivered" ? (
          <MapPin className="size-6" />
        ) : (
          <MapPinOff className="size-6" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-black leading-snug">{t(`sharing.${state}.title`)}</p>
        <p className="mt-1 text-sm leading-relaxed text-ink-soft">
          {state === "blocked"
            ? t(`permissions:browser.${browserFamily()}`, {
                name: t("permissions:kinds.location.name"),
              })
            : state === "undelivered"
              ? undelivered
              : t(`sharing.${state}.body`)}
        </p>
        {state === "sharing" || state === "undelivered" ? (
          <Button className="mt-3" size="sm" variant="secondary" onClick={() => void stop()}>
            {t("sharing.stop")}
          </Button>
        ) : state === "needsConsent" || state === "stopped" ? (
          <Button className="mt-3" size="sm" onClick={() => void turnOn()}>
            {state === "stopped" ? t("sharing.resume") : t("sharing.turnOn")}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
