import { useStore } from "@tanstack/react-form";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { common, media } from "@tokuly/api";
import { PLACE_FOR } from "@tokuly/core/audience";
import {
  CATEGORIES,
  EMOJI_CHOICES,
  fixedPrivate,
  LABEL_ORDER,
  LABELS,
  labelMeta,
  newPlaceForm,
  type PlaceDraft,
  type PlaceForm,
  placeFormOf,
  placeQueries,
  placeRequest,
  RADIUS,
  withLabel,
} from "@tokuly/core/places";
import { PLACES_ANSWERS } from "@tokuly/core/places/answers";
import { PLACE_FIELD_OF_REASON, PLACE_NAME_MAX, placeNameRule } from "@tokuly/core/places/rules";
import { Crosshair, ImagePlus, LocateFixed, SmilePlus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { AudienceField } from "#/components/audience-field";
import { useLeaveGuard } from "#/components/leave-guard";
import { usePictureUpload } from "#/components/picture-upload";
import { Button, buttonLook } from "#/components/ui/button";
import { isUnsaved, savedWhole, showRefusal, useAppForm } from "#/components/ui/form";
import { NotRead } from "#/components/ui/not-read";
import { Page } from "#/components/ui/page";
import { PlainButton } from "#/components/ui/plain-button";
import { SelectField } from "#/components/ui/select";
import { Slider } from "#/components/ui/slider";
import { PaneSpinner } from "#/components/ui/spinner";
import { EmojiPicker } from "#/features/engagement";
import {
  cameraMs,
  circlePolygon,
  GeoLayer,
  MapClick,
  MapFrame,
  Pin,
  useIsDark,
  useMap,
  zoomForRadius,
} from "#/features/map";
import { type MediaRules, useAddMedia } from "#/features/media";
import { cn } from "#/lib/cn";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { currentPosition, DEFAULT_CENTER, type LatLng, placeClient, placeKeys } from "./api";
import { GazetteerCredit } from "./credit";

const NO_CATEGORY = "none";

/** Asked for with the page: it opens on a spinner, and what the form then says is not to come in later. */
const EDITOR_WORDS = ["places", "audience"];

/** `/places/new`: a new place, pin first. */
export function NewPlaceScreen({ draft }: { draft: PlaceDraft }) {
  const { t } = useTranslation(EDITOR_WORDS);
  // Without a spot to start from, the pin starts where the device is.
  // Unread is quiet: the pin starts at the middle of the map instead.
  const here = useQuery({
    queryKey: ["geo", "device-position"],
    queryFn: currentPosition,
    enabled: !draft.center,
    staleTime: 30_000,
    retry: false,
  });
  if (!draft.center && here.isPending) return <EditorSkeleton title={t("editor.newTitle")} />;
  return (
    <PlaceEditor
      title={t("editor.newTitle")}
      unreadable={draft.unreadable}
      initial={newPlaceForm(draft, draft.center ?? here.data ?? DEFAULT_CENTER, (label) =>
        t(`labels.${labelMeta(label).key}`),
      )}
    />
  );
}

/** `/places/<id>/edit`: change a place of mine. */
export function EditPlaceScreen({ placeId }: { placeId: string }) {
  const { t } = useTranslation(EDITOR_WORDS);
  const query = useQuery(placeQueries.place(placeClient, placeId));
  const data = query.data;
  if (query.isPending) return <EditorSkeleton title={t("editor.editTitle")} />;
  const place = data?.place;
  const initial = place && placeFormOf(place);
  if (!place || !initial) {
    return (
      <Page title={t("editor.editTitle")} back="/places" wide>
        <NotRead
          query={query}
          namespace="places"
          gone={
            <Link to="/places" className={buttonLook()}>
              {t("places:toList")}
            </Link>
          }
        />
      </Page>
    );
  }
  return <PlaceEditor title={t("editor.editTitle")} placeId={place.id} initial={initial} />;
}

function EditorSkeleton({ title }: { title: string }) {
  return (
    <Page title={title} back="/places" wide>
      <PaneSpinner />
    </Page>
  );
}

/** A place's photo: one picture, cut and cleaned up as people like. */
const PHOTO: MediaRules = { kinds: ["image"], max: 1 };

function PlaceEditor({
  title,
  placeId,
  initial,
  unreadable = false,
}: {
  title: string;
  placeId?: string;
  initial: PlaceForm;
  /** The address named a spot that cannot be read. */
  unreadable?: boolean;
}) {
  const { t, i18n } = useTranslation("places");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const editor = useAppForm({
    defaultValues: initial,
    onSubmit: async ({ value, formApi }) => {
      const shared = placeRequest(value);
      try {
        const { place } = placeId
          ? await placeClient().updatePlace({
              placeId,
              ...shared,
              photoAssetId: value.photoAssetId,
            })
          : await placeClient().createPlace({ ...shared, photoAssetId: value.photoAssetId ?? "" });
        await queryClient.invalidateQueries({ queryKey: placeKeys.all });
        say(PLACES_ANSWERS, placeId ? "editor.updated" : "editor.created");
        if (place && (!placeId || savedWhole(formApi, value)))
          await guard.leave(() =>
            navigate({ to: "/places/$placeId", params: { placeId: place.id }, replace: true }),
          );
      } catch (error) {
        showRefusal(formApi, error, PLACE_FIELD_OF_REASON, "places");
      }
    },
  });
  const [drawn, setDrawn] = useState<boolean>();
  const guard = useLeaveGuard(useStore(editor.store, () => isUnsaved(editor)));
  const form = useStore(editor.store, (state) => state.values);
  const picture = usePictureUpload({
    purpose: media.AssetPurpose.PLACE_PHOTO,
    namespace: "places",
  });
  const photo = useAddMedia({
    rules: PHOTO,
    onAdd: ([file]) => void pickPhoto(file),
    label: t("editor.photo"),
  });
  const set = (change: Partial<PlaceForm>) => {
    for (const [name, value] of Object.entries(change))
      editor.setFieldValue(name as keyof PlaceForm, value);
  };
  const isFixedPrivate = fixedPrivate(form);

  const area = useQuery({
    queryKey: placeKeys.reverse(form.center, i18n.language),
    queryFn: () => placeClient().reverseGeocode({ position: form.center, language: i18n.language }),
    staleTime: 10 * 60_000,
    retry: false,
    // While the pin moves, the name of where it was stays until the next is known.
    placeholderData: keepPreviousData,
  });
  const areaName = [area.data?.result?.name, area.data?.result?.region]
    .filter((part, index, all) => part && all.indexOf(part) === index)
    .join(" · ");

  const pickPhoto = async (file: File | undefined) => {
    if (!file) return;
    const sent = await picture.send(file);
    if (sent) set({ photoAssetId: sent.asset.id, photoUrl: sent.url });
  };
  const photoUrl = picture.sending ?? form.photoUrl;

  return (
    <Page title={title} back={placeId ? `/places/${placeId}` : "/places"} wide>
      {guard.question}
      {unreadable && (
        <p role="alert" className="mb-3 px-1 text-sm font-bold text-danger">
          {t("editor.unreadableSpot")}
        </p>
      )}
      <editor.AppForm>
        <editor.Form className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
          <div className="lg:sticky lg:top-20">
            <MapFrame
              center={form.center}
              zoom={zoomForRadius(form.radius)}
              className="sticker h-[20rem] rounded-card lg:h-[calc(100dvh-10rem)]"
              onDrawn={setDrawn}
            >
              <EditorMap form={form} onMove={(center) => set({ center })} />
            </MapFrame>
            <p className="mt-2 px-1 text-sm font-bold text-ink-soft">
              {t(drawn === false ? "editor.pinHintNoMap" : "editor.pinHint")}
            </p>
            {/* Its lines stay where nothing has a name: the form under the map does not jump as the pin moves. */}
            <div className={cn("mt-1 px-1", !areaName && "invisible")}>
              <p className="text-sm font-bold" data-testid="place-area">
                📍 {areaName}
              </p>
              <GazetteerCredit />
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <fieldset>
              <legend className="px-1 text-sm font-bold text-ink-soft">{t("editor.kind")}</legend>
              <div className="mt-1.5 grid grid-cols-4 gap-2">
                {LABEL_ORDER.map((label) => {
                  const meta = LABELS[label];
                  const selected = form.label === label;
                  return (
                    <button
                      key={meta.key}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => set({ label, emoji: withLabel(form, label).emoji })}
                      className={cn(
                        "pressable flex flex-col items-center gap-1 rounded-2xl border-2 px-1 py-2.5 text-xs font-black",
                        selected
                          ? cn("border-ink text-[#17122b]", meta.tint)
                          : "border-line bg-surface text-ink-soft",
                      )}
                    >
                      <span className="text-2xl" aria-hidden>
                        {meta.emoji}
                      </span>
                      {t(`labels.${meta.key}`)}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <editor.AppField name="name" validators={{ onChange: placeNameRule }}>
              {(field) => (
                <field.TextField
                  namespace="places"
                  label={t("editor.name")}
                  placeholder={t("editor.namePlaceholder")}
                  maxLength={PLACE_NAME_MAX}
                />
              )}
            </editor.AppField>

            <fieldset>
              <legend className="px-1 text-sm font-bold text-ink-soft">{t("editor.icon")}</legend>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {EMOJI_CHOICES.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    aria-pressed={form.emoji === emoji}
                    aria-label={emoji}
                    onClick={() => set({ emoji })}
                    className={cn(
                      "grid size-10 place-items-center rounded-xl border-2 text-xl",
                      form.emoji === emoji
                        ? "border-ink bg-lime"
                        : "border-transparent bg-surface-2",
                    )}
                  >
                    {emoji}
                  </button>
                ))}
                {!EMOJI_CHOICES.includes(form.emoji) && form.emoji && (
                  <span
                    className="grid size-10 place-items-center rounded-xl border-2 border-ink bg-lime text-xl"
                    role="img"
                    aria-label={form.emoji}
                  >
                    {form.emoji}
                  </span>
                )}
                <EmojiPicker
                  onPick={(emoji) => set({ emoji })}
                  trigger={
                    <button
                      type="button"
                      aria-label={t("editor.moreEmoji")}
                      title={t("editor.moreEmoji")}
                      className="grid size-10 place-items-center rounded-xl border-2 border-dashed border-line text-ink-soft"
                    >
                      <SmilePlus className="size-5" />
                    </button>
                  }
                />
              </div>
            </fieldset>

            <div>
              <div className="flex items-baseline justify-between px-1">
                <span className="text-sm font-bold text-ink-soft">{t("editor.radius")}</span>
                <span className="font-black tabular-nums">{form.radius} m</span>
              </div>
              <Slider
                value={form.radius}
                min={RADIUS.min}
                max={RADIUS.max}
                step={RADIUS.step}
                label={t("editor.radius")}
                valueText={`${form.radius} m`}
                onChange={(radius) => set({ radius })}
              />
              <p className="px-1 text-xs text-ink-faint">{t("editor.radiusHint")}</p>
            </div>

            <AudienceField
              offer={PLACE_FOR}
              value={isFixedPrivate ? common.Visibility.PRIVATE : form.visibility}
              onChange={(visibility) => set({ visibility })}
              disabled={isFixedPrivate}
              note={isFixedPrivate ? t("editor.visibilityFixed") : undefined}
            />

            <SelectField
              label={t("editor.category")}
              value={form.category || NO_CATEGORY}
              onChange={(category) => set({ category: category === NO_CATEGORY ? "" : category })}
              options={[
                { value: NO_CATEGORY, label: t("categories.none") },
                ...CATEGORIES.map((category) => ({
                  value: category as string,
                  label: t(`categories.${category}`),
                })),
                // A category set elsewhere (another client, an older version) stays selectable.
                ...(form.category &&
                !CATEGORIES.includes(form.category as (typeof CATEGORIES)[number])
                  ? [{ value: form.category, label: form.category }]
                  : []),
              ]}
            />

            <div>
              <p className="px-1 text-sm font-bold text-ink-soft">{t("editor.photo")}</p>
              <div className="mt-1.5 flex items-center gap-3">
                {photoUrl ? (
                  <span className="sticker-sm relative size-20 overflow-hidden rounded-2xl">
                    <img src={photoUrl} alt="" className="size-full object-cover" />
                    {picture.veil}
                  </span>
                ) : (
                  <span className="grid size-20 place-items-center rounded-2xl border-2 border-dashed border-line text-ink-faint">
                    <ImagePlus className="size-6" />
                  </span>
                )}
                <div className="flex flex-col items-start gap-1">
                  {photo.node}
                  <Button variant="secondary" size="sm" loading={picture.busy} onClick={photo.open}>
                    {photoUrl ? t("editor.photoChange") : t("editor.photoAdd")}
                  </Button>
                  {photoUrl && !picture.busy && (
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<Trash2 className="size-4" />}
                      onClick={() => set({ photoAssetId: "", photoUrl: undefined })}
                    >
                      {t("editor.photoRemove")}
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <editor.SubmitButton size="lg" block disabled={picture.busy}>
              {placeId ? t("editor.save") : t("editor.create")}
            </editor.SubmitButton>
          </div>
        </editor.Form>
      </editor.AppForm>
    </Page>
  );
}

/** The pin to drag, the circle that shows the radius, and a button that brings the pin to the device. */
function EditorMap({ form, onMove }: { form: PlaceForm; onMove(center: LatLng): void }) {
  const { t } = useTranslation("places");
  const map = useMap();
  const dark = useIsDark();
  const [locating, setLocating] = useState(false);

  // Keep the whole circle in view when the radius grows.
  useEffect(() => {
    const zoom = zoomForRadius(form.radius);
    if (map.getZoom() > zoom) map.easeTo({ zoom, duration: cameraMs(300) });
  }, [map, form.radius]);

  const toDevice = async () => {
    setLocating(true);
    try {
      const position = await currentPosition();
      if (!position) return;
      onMove(position);
      map.easeTo({ center: [position.lng, position.lat], duration: cameraMs(600) });
    } catch {
      say(PLACES_ANSWERS, "editor.noPosition");
    } finally {
      setLocating(false);
    }
  };

  const tint = dark ? "#9a82ff" : "#7c5cff";
  return (
    <>
      <GeoLayer
        id="place-radius"
        data={circlePolygon(form.center, form.radius)}
        layers={[
          {
            id: "place-radius-fill",
            type: "fill",
            paint: { "fill-color": tint, "fill-opacity": 0.18 },
          },
          {
            id: "place-radius-edge",
            type: "line",
            paint: { "line-color": tint, "line-width": 2.5, "line-dasharray": [2, 1.5] },
          },
        ]}
      />
      <MapClick onClick={onMove} />
      <Pin position={form.center} zIndex={5} onDragEnd={onMove}>
        <div
          className="flex cursor-grab flex-col items-center active:cursor-grabbing"
          data-testid="place-pin"
          role="img"
          aria-label={t("editor.pin")}
        >
          <span
            className={cn(
              "sticker grid size-14 place-items-center rounded-[1.25rem] text-3xl",
              labelMeta(form.label).tint,
            )}
          >
            {form.emoji || labelMeta(form.label).emoji}
          </span>
          <span className="h-3 w-[3px] bg-ink" aria-hidden />
          <span className="size-2 rounded-full bg-ink" aria-hidden />
        </div>
      </Pin>
      <button
        type="button"
        aria-label={t("editor.toCentre")}
        title={t("editor.toCentre")}
        onClick={() => onMove({ lat: map.getCenter().lat, lng: map.getCenter().lng })}
        className="glass sticker-sm pressable absolute top-[4.25rem] right-3 z-10 grid size-11 place-items-center rounded-full"
      >
        <Crosshair className="size-5" />
      </button>
      <PlainButton
        aria-label={t("editor.toDevice")}
        title={t("editor.toDevice")}
        sending={locating}
        onClick={() => void toDevice()}
        className="glass sticker-sm pressable absolute top-3 right-3 z-10 grid size-11 place-items-center rounded-full aria-disabled:opacity-50"
      >
        <LocateFixed className="size-5" />
      </PlainButton>
    </>
  );
}
