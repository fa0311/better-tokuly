import {
  Camera,
  type CameraRef,
  GeoJSONSource,
  Layer,
  Map as MapLibre,
} from "@maplibre/maplibre-react-native";
import { useStore } from "@tanstack/react-form";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { common, media } from "@tokuly/api";
import { PLACE_FOR } from "@tokuly/core/audience";
import { circleRing } from "@tokuly/core/map";
import {
  CATEGORIES,
  DEFAULT_CENTER,
  EMOJI_CHOICES,
  fixedPrivate,
  LABEL_ORDER,
  LABELS,
  type LatLng,
  labelMeta,
  newPlaceForm,
  type PlaceForm,
  placeDraft,
  placeFormOf,
  placeKeys,
  placeRequest,
  RADIUS,
  withLabel,
  zoomForRadius,
} from "@tokuly/core/places";
import { PLACES_ANSWERS } from "@tokuly/core/places/answers";
import { PLACE_FIELD_OF_REASON, PLACE_NAME_MAX, placeNameRule } from "@tokuly/core/places/rules";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { ImagePlus, LocateFixed } from "lucide-react-native";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { AudienceField } from "#/components/audience-field";
import { Button } from "#/components/button";
import { isUnsaved, savedWhole, showRefusal, useAppForm } from "#/components/form";
import { SelectField } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { useUnsavedGuard } from "#/components/leave-guard";
import { ErrorNote, Gone, NotRead, notRead, Page, Section, Spinner } from "#/components/page";
import { askPermission } from "#/components/permission";
import { ScrollView } from "#/components/scroll-view";
import { Slider } from "#/components/slider";
import { Field } from "#/components/text-field";
import { GazetteerCredit } from "#/features/history/parts";
import { useAddMedia } from "#/features/media/add-media";
import { usePictureUpload } from "#/features/media/picture-upload";
import type { LocalMedia } from "#/features/media/posts";
import type { Account } from "#/features/session/account";
import { useMapStyle } from "#/lib/map-style";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { asAccount, devicePosition, NS, placeClient, useDevicePosition, usePlace } from "./data";

const NO_CATEGORY = "none";

/** Only the spot of the phone's position: a place has no "when". */
const spotOf = (position: { lat: number; lng: number } | null | undefined): LatLng | null =>
  position ? { lat: position.lat, lng: position.lng } : null;

/**
 * `/places/new`: a new place, pin first. A suggestion or a search hit
 * gives it a spot, a name or a kind (`placeDraft` reads them);
 * without a spot the pin starts where the phone is.
 */
export function NewPlaceScreen() {
  const { t } = useTranslation(NS);
  const draft = placeDraft(useLocalSearchParams());
  // Unread is quiet: the pin starts at the middle of the map instead.
  const here = useDevicePosition(!draft.center);
  if (!draft.center && here.isPending) return <Spinner />;
  return (
    <PlaceEditor
      unreadable={draft.unreadable}
      initial={newPlaceForm(draft, draft.center ?? spotOf(here.data) ?? DEFAULT_CENTER, (label) =>
        t(`labels.${labelMeta(label).key}`),
      )}
    />
  );
}

/** `/places/<id>/edit`: change a place of mine. */
export function EditPlaceScreen({ placeId }: { placeId: string }) {
  const { t } = useTranslation(NS);
  const query = usePlace(placeId);
  const place = query.data?.place;
  const initial = place && placeFormOf(place);
  const onward = <Button onPress={() => router.replace("/places")}>{t("toList")}</Button>;
  if (notRead(query)) return <NotRead query={query} namespace={NS} gone={onward} />;
  if (!place || !initial) {
    return (
      <Page testID="place-editor">
        <Gone action={onward} />
      </Page>
    );
  }
  return <PlaceEditor placeId={placeId} initial={initial} />;
}

function PlaceEditor({
  placeId,
  initial,
  unreadable = false,
}: {
  placeId?: string;
  initial: PlaceForm;
  /** The address named a spot that cannot be read. */
  unreadable?: boolean;
}) {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const picture = usePictureUpload({ purpose: media.AssetPurpose.PLACE_PHOTO, namespace: NS });

  const save = useMutation({
    mutationFn: (value: PlaceForm) =>
      asAccount(async () => {
        const shared = placeRequest(value);
        if (placeId)
          return (
            await placeClient().updatePlace({
              placeId,
              ...shared,
              photoAssetId: value.photoAssetId,
            })
          ).place;
        return (
          await placeClient().createPlace({ ...shared, photoAssetId: value.photoAssetId ?? "" })
        ).place;
      }),
    onSuccess: async (place) => {
      if (!place) return;
      await queryClient.invalidateQueries({ queryKey: placeKeys.all });
      say(PLACES_ANSWERS, placeId ? "editor.updated" : "editor.created");
    },
  });

  const editor = useAppForm({
    defaultValues: initial,
    onSubmit: async ({ value, formApi }) => {
      try {
        const place = await save.mutateAsync(value);
        if (place && (!placeId || savedWhole(formApi, value)))
          guard.leave(() => router.replace(`/places/${place.id}`));
      } catch (error) {
        showRefusal(formApi, error, PLACE_FIELD_OF_REASON, NS);
      }
    },
  });
  const guard = useUnsavedGuard(useStore(editor.store, () => isUnsaved(editor)));
  const form = useStore(editor.store, (state) => state.values);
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

  const photo = useAddMedia({
    rules: { kinds: ["image"], max: 1 },
    onAdd: ([image], account) => void uploadPhoto(image, account),
  });
  const uploadPhoto = async (image: LocalMedia, account: Account) => {
    const sent = await picture.send(image, account);
    if (sent) set({ photoAssetId: sent.asset.id, photoUrl: sent.uri });
  };
  const photoUrl = picture.sending ?? form.photoUrl;

  return (
    <Page testID="place-editor">
      {unreadable && <ErrorNote>{t("editor.unreadableSpot")}</ErrorNote>}
      <EditorMap form={form} onMove={(center) => set({ center })} />
      <Text className="px-1 text-sm font-bold text-ink-soft">{t("mobile:places.pinHint")}</Text>
      {/* Its lines stay where nothing has a name: what is under it does not jump as the pin moves. */}
      <View
        className="px-1"
        style={{ opacity: areaName ? 1 : 0 }}
        pointerEvents={areaName ? "auto" : "none"}
        accessibilityElementsHidden={!areaName}
        importantForAccessibility={areaName ? "auto" : "no-hide-descendants"}
      >
        <Text testID="place-area" className="text-sm font-bold text-ink">
          📍 {areaName}
        </Text>
        <GazetteerCredit />
      </View>

      <Field label={t("editor.kind")}>
        <View className="flex-row gap-2" accessibilityRole="radiogroup">
          {LABEL_ORDER.map((label) => {
            const meta = LABELS[label];
            const selected = form.label === label;
            return (
              <Pressable
                key={meta.key}
                testID={`place-kind-${meta.key}`}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => set({ label, emoji: withLabel(form, label).emoji })}
                className={`flex-1 items-center gap-1 rounded-2xl border-2 px-1 py-2.5 ${selected ? `border-ink ${meta.tint}` : "border-line bg-surface"}`}
              >
                <Text className="text-2xl">{meta.emoji}</Text>
                <Text
                  className={`text-xs font-black ${selected ? "" : "text-ink-soft"}`}
                  style={selected ? { color: INK_ON_BRIGHT } : undefined}
                >
                  {t(`labels.${meta.key}`)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Field>

      <editor.AppField name="name" validators={{ onChange: placeNameRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="place-name"
            label={t("editor.name")}
            placeholder={t("editor.namePlaceholder")}
            maxLength={PLACE_NAME_MAX}
          />
        )}
      </editor.AppField>

      <Field label={t("editor.icon")}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="flex-row gap-1.5 px-1">
            {(EMOJI_CHOICES.includes(form.emoji) || !form.emoji
              ? EMOJI_CHOICES
              : [form.emoji, ...EMOJI_CHOICES]
            ).map((emoji) => (
              <Pressable
                key={emoji}
                accessibilityRole="radio"
                accessibilityLabel={emoji}
                accessibilityState={{ selected: form.emoji === emoji }}
                onPress={() => set({ emoji })}
                className={`size-11 items-center justify-center rounded-xl border-2 ${form.emoji === emoji ? "border-ink bg-lime" : "border-transparent bg-surface-2"}`}
              >
                <Text className="text-xl">{emoji}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </Field>

      <View className="gap-1.5">
        <Slider
          testID="place-radius"
          label={t("editor.radius")}
          value={form.radius}
          min={RADIUS.min}
          max={RADIUS.max}
          step={RADIUS.step}
          valueText={`${form.radius} m`}
          onChange={(radius) => set({ radius })}
        />
        <Text className="px-1 text-xs text-ink-faint">{t("editor.radiusHint")}</Text>
      </View>

      <Section>
        {isFixedPrivate ? (
          <AudienceField
            testID="place-visibility"
            offer={{ private: common.Visibility.PRIVATE }}
            value={common.Visibility.PRIVATE}
            onChange={() => {}}
            note={t("editor.visibilityFixed")}
          />
        ) : (
          <AudienceField
            testID="place-visibility"
            offer={PLACE_FOR}
            value={form.visibility}
            onChange={(visibility) => set({ visibility })}
          />
        )}
        <SelectField
          testID="place-category"
          label={t("editor.category")}
          value={form.category || NO_CATEGORY}
          options={[
            { value: NO_CATEGORY, label: t("categories.none") },
            ...CATEGORIES.map((category) => ({
              value: category as string,
              label: t(`categories.${category}`),
            })),
            // A category set elsewhere (another client, an older version) stays selectable.
            ...(form.category && !(CATEGORIES as readonly string[]).includes(form.category)
              ? [{ value: form.category, label: form.category }]
              : []),
          ]}
          onChange={(category) => set({ category: category === NO_CATEGORY ? "" : category })}
        />
      </Section>

      <Field label={t("editor.photo")}>
        <View className="flex-row items-center gap-3">
          {photoUrl ? (
            <View
              key="photo"
              className="size-20 overflow-hidden rounded-2xl"
              style={sticker(colors, "sm")}
            >
              <Image
                source={{ uri: photoUrl }}
                contentFit="cover"
                style={{ width: "100%", height: "100%" }}
              />
              {picture.veil}
            </View>
          ) : (
            <View
              key="none"
              className="size-20 items-center justify-center rounded-2xl border-2 border-dashed border-line"
            >
              <ImagePlus size={24} color={colors["ink-faint"]} />
            </View>
          )}
          <View className="items-start gap-1">
            <Button
              testID="place-photo"
              variant="secondary"
              size="sm"
              loading={picture.busy}
              onPress={photo.open}
            >
              {photoUrl ? t("editor.photoChange") : t("editor.photoAdd")}
            </Button>
            {photoUrl && !picture.busy && (
              <Button
                variant="ghost"
                size="sm"
                onPress={() => set({ photoAssetId: "", photoUrl: undefined })}
              >
                {t("editor.photoRemove")}
              </Button>
            )}
          </View>
        </View>
      </Field>

      <editor.AppForm>
        <editor.SubmitButton testID="place-save" size="lg" block disabled={picture.busy}>
          {placeId ? t("editor.save") : t("editor.create")}
        </editor.SubmitButton>
      </editor.AppForm>
      {photo.node}
    </Page>
  );
}

/**
 * The place's spot: the pin stays in the middle and the map moves under it;
 * the circle shows the radius. A button brings the map to the phone.
 */
function EditorMap({ form, onMove }: { form: PlaceForm; onMove(center: LatLng): void }) {
  const { t } = useTranslation(NS);
  const theme = useTheme();
  const mapStyle = useMapStyle();
  const camera = useRef<CameraRef>(null);
  const [locating, setLocating] = useState(false);
  const tint = theme.dark ? "#9a82ff" : "#7c5cff";
  const [start] = useState(form.center);

  const toDevice = async () => {
    // Refused, the pin is moved by hand: nothing to say.
    if (!(await askPermission("location"))) return;
    setLocating(true);
    const position = await devicePosition();
    setLocating(false);
    if (!position) {
      say(PLACES_ANSWERS, "editor.noPosition");
      return;
    }
    onMove(spotOf(position)!);
    camera.current?.easeTo({ center: [position.lng, position.lat], duration: 600 });
  };

  return (
    <View className="h-72 overflow-hidden rounded-card" style={sticker(theme.colors)}>
      <MapLibre
        testID="place-map"
        style={{ flex: 1 }}
        mapStyle={mapStyle}
        logo={false}
        attribution={false}
        compass={false}
        touchRotate={false}
        touchPitch={false}
        onRegionDidChange={(event) => {
          const [lng, lat] = event.nativeEvent.center;
          if (event.nativeEvent.userInteraction) onMove({ lat, lng });
        }}
      >
        <Camera
          ref={camera}
          initialViewState={{ center: [start.lng, start.lat], zoom: zoomForRadius(form.radius) }}
        />
        <GeoJSONSource
          id="place-radius"
          data={{
            type: "Feature",
            properties: {},
            geometry: { type: "Polygon", coordinates: [circleRing(form.center, form.radius)] },
          }}
        >
          <Layer
            id="place-radius-fill"
            type="fill"
            paint={{ "fill-color": tint, "fill-opacity": 0.18 }}
          />
          <Layer
            id="place-radius-edge"
            type="line"
            paint={{ "line-color": tint, "line-width": 2.5, "line-dasharray": [2, 1.5] }}
          />
        </GeoJSONSource>
      </MapLibre>
      {/* The pin: its tip on the middle of the map. */}
      <View
        pointerEvents="none"
        // Its bottom on the middle, less half the dot: the dot is on the spot.
        style={{ position: "absolute", left: 0, right: 0, bottom: "50%", marginBottom: -4 }}
        className="items-center"
        accessible
        accessibilityRole="image"
        accessibilityLabel={t("editor.pin")}
      >
        <View className="items-center">
          <View
            className={`size-14 items-center justify-center rounded-[20px] ${labelMeta(form.label).tint}`}
            style={sticker(theme.colors)}
          >
            <Text className="text-3xl">{form.emoji || labelMeta(form.label).emoji}</Text>
          </View>
          <View className="h-3 w-[3px] bg-ink" />
          <View className="size-2 rounded-full bg-ink" />
        </View>
      </View>
      <View className="absolute top-3 right-3">
        <IconButton
          testID="place-to-device"
          label={t("editor.toDevice")}
          icon={<LocateFixed size={20} color={theme.colors.ink} />}
          disabled={locating}
          onPress={() => void toDevice()}
        />
      </View>
      <Text className="absolute right-2 bottom-1 text-[10px] text-ink-soft">© OpenStreetMap</Text>
    </View>
  );
}
