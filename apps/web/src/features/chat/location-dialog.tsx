import { Link } from "@tanstack/react-router";
import type { chat } from "@tokuly/api";
import { ACTIONS } from "@tokuly/core/actions";
import { LOCATION_NAME_MAX, locationNameRule } from "@tokuly/core/chat/rules";
import { distanceMeters } from "@tokuly/core/format";
import type { FoundPlace, LatLng } from "@tokuly/core/places";
import { LocateFixed, MapPinned, Send } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { onDemand } from "#/components/on-demand";
import { Button, buttonLook } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { PaneSpinner } from "#/components/ui/spinner";
import { UnsentChoices } from "#/components/unsent-choices";
import { ActionIcon } from "#/features/engagement";
import { PickPlaceDialog } from "#/features/places/find-place";
import { useKnownPosition } from "#/features/places/known-position";
import { openInMaps } from "#/lib/maps";
import { useTranslation } from "#/lib/use-translation";

const LocationMap = onDemand(
  () => import("./location-map").then((module) => module.default),
  "notice",
);

/** A pin this near to the place that was looked for still stands on it. */
const SAME_SPOT_M = 10;

/** Shibuya crossing: where the map opens when the device will not say where it is. */
const FALLBACK = { lat: 35.6595, lng: 139.7005 };

/**
 * "Share a place": the map opens on where the person is; dragging it moves
 * the pin somewhere else (a meeting point), a place can be looked for, and a name can be added.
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
  const { t } = useTranslation(["chat", "places"]);
  const device = useKnownPosition(open, t("location.why"));
  const [chosen, setChosen] = useState<LatLng | null>(null);
  const [finding, setFinding] = useState(false);
  /** Whether the map shows where the pin is: without one (a browser that draws none) nobody saw `FALLBACK`. */
  const [drawn, setDrawn] = useState<boolean>();
  /** The place that was looked for: its address goes along while the pin and the name are its own. */
  const [found, setFound] = useState<FoundPlace>();
  // Each opening starts from the device's position again.
  useEffect(() => {
    if (open) return;
    setChosen(null);
    setFound(undefined);
    setDrawn(undefined);
  }, [open]);
  const start = device.position ?? FALLBACK;
  const { lat, lng } = chosen ?? start;
  const form = useAppForm({
    defaultValues: { name: "" },
    onSubmit: ({ value }) => {
      // Which place is still to be said.
      if (!chosen && !device.position && !drawn) return setFinding(true);
      const name = value.name.trim();
      const same =
        found && distanceMeters({ lat, lng }, found.location) < SAME_SPOT_M && name === found.name;
      onShare({ lat, lng, name, address: same ? found.address : "" });
      onOpenChange(false);
    },
  });

  const nowhere = !device.position && !device.reading && !chosen;
  // What can be done here: without a map there is none to move.
  const lead =
    drawn === false
      ? chosen
        ? "location.noMapFound"
        : nowhere
          ? "location.noMapDenied"
          : "location.noMapHere"
      : nowhere
        ? "location.denied"
        : "location.shareLead";

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("location.shareTitle")}
        description={t(lead)}
        cancelLabel={false}
        submitLabel={t("location.send")}
        submitProps={{ icon: <Send className="size-4" /> }}
        formClassName="flex flex-col gap-3"
      >
        {/* A place that was looked for is as much work as a name typed; a map only moved is not. */}
        <UnsentChoices changed={found !== undefined} />
        <div className="relative h-64 overflow-hidden rounded-card border-2 border-line bg-surface-2">
          {open && (
            <Suspense fallback={<PaneSpinner />}>
              <LocationMap lat={lat} lng={lng} onMove={setChosen} onDrawn={setDrawn} />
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
        <Button
          variant="secondary"
          size="sm"
          className="self-start"
          icon={<MapPinned className="size-4" />}
          onClick={() => setFinding(true)}
        >
          {t("places:search.label")}
        </Button>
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
      {finding && (
        <PickPlaceDialog
          forOthers
          onClose={() => setFinding(false)}
          onPick={(place) => {
            setFound(place);
            setChosen(place.location);
            form.setFieldValue("name", place.name);
          }}
        />
      )}
    </form.AppForm>
  );
}

/** A shared place on the map, with 経路 as every place has it. */
export function LocationViewDialog({
  location,
  onClose,
}: {
  location: chat.LocationShare | null;
  onClose(): void;
}) {
  const { t } = useTranslation(["chat", "map", "places"]);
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
            className={buttonLook({ variant: "secondary" })}
          >
            <MapPinned className="size-4" />
            {t("map:actions.showOnMap")}
          </Link>
          <Button
            variant="secondary"
            icon={<ActionIcon name={ACTIONS.directions.icon} className="size-4" />}
            onClick={() => openInMaps({ location: position })}
          >
            {t(ACTIONS.directions.label)}
          </Button>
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
