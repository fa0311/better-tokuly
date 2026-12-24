import { Link } from "@tanstack/react-router";
import type { chat } from "@tokuly/api";
import { LOCATION_NAME_MAX, locationNameRule } from "@tokuly/core/chat/rules";
import { ExternalLink, LocateFixed, MapPinned, Send } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { onDemand } from "#/components/on-demand";
import { askPermission } from "#/components/permission";
import { Dialog } from "#/components/ui/dialog";
import { useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { PaneSpinner } from "#/components/ui/spinner";
import { currentPosition, permissionState } from "#/lib/permissions";
import { useTranslation } from "#/lib/use-translation";
import { useLocations } from "#/stores/locations";

const LocationMap = onDemand(
  () => import("./location-map").then((module) => module.default),
  "notice",
);

/** Shibuya crossing: where the map opens when the device will not say where it is. */
const FALLBACK = { lat: 35.6595, lng: 139.7005 };

interface Position {
  lat: number;
  lng: number;
}

/**
 * The device's position (the app's own tracker may know it already): read when the dialog opens
 * only where the browser already allows it; otherwise `locate` asks, from the tap on the button.
 */
function useDevicePosition(
  enabled: boolean,
  reason: string,
): { position: Position | null; denied: boolean; locate(): void } {
  const tracked = useLocations((state) => state.own);
  const [asked, setAsked] = useState<Position | null>(null);
  const [denied, setDenied] = useState(false);
  const known = Boolean(tracked);
  const read = async (cancelled: () => boolean) => {
    try {
      const result = await currentPosition({
        enableHighAccuracy: true,
        timeout: 10_000,
        maximumAge: 60_000,
      });
      if (!cancelled()) setAsked({ lat: result.coords.latitude, lng: result.coords.longitude });
    } catch {
      if (!cancelled()) setDenied(true);
    }
  };
  useEffect(() => {
    if (!enabled || known) return;
    let cancelled = false;
    void permissionState("location").then((state) => {
      if (cancelled) return;
      if (state === "granted") void read(() => cancelled);
      else setDenied(true);
    });
    return () => {
      cancelled = true;
    };
  }, [enabled, known]);
  return {
    position: tracked ? { lat: tracked.lat, lng: tracked.lng } : asked,
    denied: denied && !tracked && !asked,
    locate: () =>
      void askPermission("location", { reason }).then((granted) => {
        if (granted) void read(() => false);
      }),
  };
}

/**
 * "Share a place": the map opens on where the person is; dragging it moves
 * the pin somewhere else (a meeting point), and a name can be added.
 */
export function LocationShareDialog({
  open,
  onOpenChange,
  onShare,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  onShare(location: { lat: number; lng: number; name: string; address: string }): void;
}) {
  const { t } = useTranslation("chat");
  const device = useDevicePosition(open, t("location.why"));
  const [chosen, setChosen] = useState<Position | null>(null);
  // Each opening starts from the device's position again.
  useEffect(() => {
    if (!open) setChosen(null);
  }, [open]);
  const start = device.position ?? FALLBACK;
  const { lat, lng } = chosen ?? start;
  const form = useAppForm({
    defaultValues: { name: "" },
    onSubmit: ({ value }) => {
      onShare({ lat, lng, name: value.name.trim(), address: "" });
      onOpenChange(false);
    },
  });

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("location.shareTitle")}
        description={device.denied ? t("location.denied") : t("location.shareLead")}
        cancelLabel={false}
        submitLabel={t("location.send")}
        submitProps={{ icon: <Send className="size-4" /> }}
        formClassName="flex flex-col gap-3"
      >
        <div className="relative h-64 overflow-hidden rounded-card border-2 border-line bg-surface-2">
          {open && (
            <Suspense fallback={<PaneSpinner />}>
              <LocationMap lat={lat} lng={lng} onMove={setChosen} />
            </Suspense>
          )}
          {(!device.position || chosen) && (
            <button
              type="button"
              aria-label={t("location.here")}
              title={t("location.here")}
              onClick={() => {
                setChosen(null);
                if (!device.position) device.locate();
              }}
              // At the top: the map's attribution lies along the bottom, as wide as its sources
              // make it, until the map is first moved.
              className="pressable sticker-sm absolute top-3 right-3 grid size-11 place-items-center rounded-full bg-surface"
            >
              <LocateFixed className="size-5" />
            </button>
          )}
        </div>
        <form.AppField name="name" validators={{ onChange: locationNameRule }}>
          {(field) => (
            <field.TextField
              label={t("location.name")}
              placeholder={t("location.namePlaceholder")}
              maxLength={LOCATION_NAME_MAX}
            />
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}

/** A shared place on the map, with a way out to a maps app for directions. */
export function LocationViewDialog({
  location,
  onClose,
}: {
  location: chat.LocationShare | null;
  onClose(): void;
}) {
  const { t } = useTranslation(["chat", "map"]);
  // The last place stays while the dialog animates out.
  const [shown, setShown] = useState(location);
  if (location && location !== shown) setShown(location);
  const position = shown?.position;
  if (!shown || !position) return null;
  return (
    <Dialog
      open={location !== null}
      onOpenChange={(open) => !open && onClose()}
      title={shown.name || t("location.shared")}
      description={shown.address || undefined}
      footer={
        <>
          <Link
            to="/map"
            search={{ at: `${position.lat},${position.lng}` }}
            onClick={onClose}
            className="pressable sticker inline-flex h-11 items-center gap-2 rounded-full bg-surface px-5 font-bold"
          >
            <MapPinned className="size-4" />
            {t("map:actions.showOnMap")}
          </Link>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${position.lat},${position.lng}`}
            target="_blank"
            rel="noreferrer"
            className="pressable sticker inline-flex h-11 items-center gap-2 rounded-full bg-surface px-5 font-bold"
          >
            <ExternalLink className="size-4" />
            {t("location.directions")}
          </a>
        </>
      }
    >
      <div className="h-72 overflow-hidden rounded-card border-2 border-line bg-surface-2">
        {location !== null && (
          <Suspense fallback={<PaneSpinner />}>
            <LocationMap lat={position.lat} lng={position.lng} />
          </Suspense>
        )}
      </div>
    </Dialog>
  );
}
