import { Camera, type CameraRef, Map as MapLibre } from "@maplibre/maplibre-react-native";
import type { chat } from "@tokuly/api";
import { ACTIONS } from "@tokuly/core/actions";
import type { OutgoingPlace } from "@tokuly/core/chat";
import { LOCATION_NAME_MAX, locationNameRule } from "@tokuly/core/chat/rules";
import { distanceMeters } from "@tokuly/core/format";
import { wherePath } from "@tokuly/core/map";
import { DEFAULT_CENTER, type FoundPlace, type LatLng } from "@tokuly/core/places";
import { type Href, router } from "expo-router";
import { LocateFixed, MapPin, MapPinned, Send, X } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { useAppForm } from "#/components/form";
import { FullScreenModal, useScreenInsets } from "#/components/full-screen-modal";
import { IconButton } from "#/components/icon-button";
import { askPermission } from "#/components/permission";
import { ACTION_ICONS } from "#/features/engagement/action-icons";
import { devicePosition } from "#/features/places/data";
import { PickPlaceSheet } from "#/features/places/place-finder";
import { useMapStyle } from "#/lib/map-style";
import { openInMaps } from "#/lib/maps";
import { useTheme } from "#/lib/theme";

const DirectionsIcon = ACTION_ICONS[ACTIONS.directions.icon];

const ZOOM = 15;
/** A pin this near to the place that was looked for still stands on it. */
const SAME_SPOT_M = 10;

/** The map with the pin standing on its middle; moving the map moves the spot. */
function PinMap({
  start,
  camera,
  onMove,
}: {
  start: LatLng;
  camera?: React.RefObject<CameraRef | null>;
  onMove?(spot: LatLng): void;
}) {
  const mapStyle = useMapStyle();
  return (
    <View className="flex-1">
      <MapLibre
        testID="chat-place-map"
        style={{ flex: 1 }}
        mapStyle={mapStyle}
        logo={false}
        attribution={false}
        compass={false}
        touchRotate={false}
        touchPitch={false}
        onRegionDidChange={(event) => {
          const [lng, lat] = event.nativeEvent.center;
          if (event.nativeEvent.userInteraction) onMove?.({ lat, lng });
        }}
      >
        <Camera ref={camera} initialViewState={{ center: [start.lng, start.lat], zoom: ZOOM }} />
      </MapLibre>
      {/* The pin: its tip on the middle of the map. */}
      <View
        pointerEvents="none"
        style={{ position: "absolute", left: 0, right: 0, bottom: "50%" }}
        className="items-center"
      >
        <View className="size-11 items-center justify-center rounded-full bg-pink">
          <MapPin size={24} color="#ffffff" />
        </View>
        <View className="h-3 w-[3px] bg-ink" />
      </View>
      <Text className="absolute right-2 bottom-1 text-[10px] text-ink-soft">© OpenStreetMap</Text>
    </View>
  );
}

function TopBar({ title, lead, onClose }: { title: string; lead?: string; onClose(): void }) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    // Drawn by hand: the bar of a page that lies over the chat.
    <View
      className="flex-row items-center gap-3 border-b border-line bg-surface px-4 pb-3"
      style={{ paddingTop: insets.top + 12 }}
    >
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="text-lg font-black text-ink">
          {title}
        </Text>
        {lead ? <Text className="text-xs text-ink-soft">{lead}</Text> : null}
      </View>
      <Pressable
        testID="chat-place-close"
        accessibilityRole="button"
        accessibilityLabel={t("actions.close")}
        onPress={onClose}
        className="size-11 items-center justify-center rounded-full bg-surface-2"
      >
        <X size={20} color={colors.ink} />
      </Pressable>
    </View>
  );
}

/**
 * "Share a place": the map opens on where the phone is, when the app may already know; moving it
 * puts the pin somewhere else (a meeting point), and a name can be added. The button on the map
 * asks for the position, with the explanation first.
 */
export function PlaceShare({
  visible,
  onClose,
  onShare,
}: {
  visible: boolean;
  onClose(): void;
  onShare(place: OutgoingPlace): void;
}) {
  return (
    <FullScreenModal visible={visible} onClose={onClose}>
      <PlaceShareBody onClose={onClose} onShare={onShare} />
    </FullScreenModal>
  );
}

function PlaceShareBody({
  onClose,
  onShare,
}: {
  onClose(): void;
  onShare(place: OutgoingPlace): void;
}) {
  const { t } = useTranslation(["chat", "places"]);
  const { colors } = useTheme();
  const insets = useScreenInsets();
  const camera = useRef<CameraRef>(null);
  const [spot, setSpot] = useState<LatLng>(DEFAULT_CENTER);
  /** Whether the app knows where the phone is: until then the lead says to move the map. */
  const [located, setLocated] = useState(false);
  const [locating, setLocating] = useState(false);
  const moved = useRef(false);
  const [finding, setFinding] = useState(false);
  /** The place that was looked for: its address goes along while the pin and the name are its own. */
  const [found, setFound] = useState<FoundPlace>();

  const form = useAppForm({
    defaultValues: { name: "" },
    onSubmit: ({ value }) => {
      const name = value.name.trim();
      const same =
        found && distanceMeters(spot, found.location) < SAME_SPOT_M && name === found.name;
      onShare({ lat: spot.lat, lng: spot.lng, name, address: same ? found.address : "" });
      onClose();
    },
  });

  const goTo = (position: LatLng) => {
    setSpot({ lat: position.lat, lng: position.lng });
    setLocated(true);
    camera.current?.easeTo({ center: [position.lng, position.lat], zoom: ZOOM, duration: 600 });
  };

  // Opening reads the position only where it is already allowed: the question waits for a tap.
  // Once, when the sheet opens.
  useEffect(() => {
    let live = true;
    void devicePosition().then((position) => {
      if (live && position && !moved.current) goTo(position);
    });
    return () => {
      live = false;
    };
  }, []);

  const toDevice = async () => {
    setLocating(true);
    try {
      if (!(await askPermission("location", { reason: t("location.why") }))) return;
      const position = await devicePosition();
      if (position) goTo(position);
    } finally {
      setLocating(false);
    }
  };

  return (
    <View testID="chat-place-share" className="flex-1 bg-page">
      <TopBar
        title={t("location.shareTitle")}
        lead={located ? t("location.shareLead") : t("location.denied")}
        onClose={onClose}
      />
      <View className="flex-1">
        <PinMap
          start={spot}
          camera={camera}
          onMove={(next) => {
            moved.current = true;
            setSpot(next);
          }}
        />
        <View className="absolute top-3 right-3">
          <IconButton
            testID="chat-place-here"
            label={t("location.here")}
            icon={<LocateFixed size={20} color={colors.ink} />}
            disabled={locating}
            onPress={() => void toDevice()}
          />
        </View>
      </View>
      <View
        className="gap-3 border-t border-line bg-surface px-4 pt-3"
        style={{ paddingBottom: insets.bottom + 12 }}
      >
        <View className="items-start">
          <Button
            testID="chat-place-find"
            size="sm"
            variant="secondary"
            icon={<MapPinned size={16} color={colors.ink} />}
            onPress={() => setFinding(true)}
          >
            {t("places:search.label")}
          </Button>
        </View>
        <PickPlaceSheet
          forOthers
          visible={finding}
          onClose={() => setFinding(false)}
          onPick={(place) => {
            moved.current = true;
            setFound(place);
            goTo(place.location);
            form.setFieldValue("name", place.name);
          }}
        />
        <form.AppField name="name" validators={{ onChange: locationNameRule }}>
          {(field) => (
            <field.TextField
              namespace="chat"
              testID="chat-place-name"
              label={t("location.name")}
              placeholder={t("location.namePlaceholder")}
              maxLength={LOCATION_NAME_MAX}
            />
          )}
        </form.AppField>
        <form.AppForm>
          <form.SubmitButton
            testID="chat-place-send"
            block
            icon={<Send size={18} color={colors["on-brand"]} />}
          >
            {t("location.send")}
          </form.SubmitButton>
        </form.AppForm>
      </View>
    </View>
  );
}

/** A shared place on the map, with 経路 as every place has it. */
export function PlaceView({
  place,
  onClose,
}: {
  place: chat.LocationShare | null;
  onClose(): void;
}) {
  const { t } = useTranslation(["chat", "map", "places"]);
  const { colors } = useTheme();
  const insets = useScreenInsets();
  const position = place?.position;
  return (
    <FullScreenModal visible={Boolean(place && position)} onClose={onClose}>
      {place && position && (
        <View testID="chat-place-view" className="flex-1 bg-page">
          <TopBar
            title={place.name || t("location.shared")}
            lead={place.address || undefined}
            onClose={onClose}
          />
          <PinMap start={position} />
          <View
            className="gap-2 border-t border-line bg-surface px-4 pt-3"
            style={{ paddingBottom: insets.bottom + 12 }}
          >
            <Button
              testID="chat-place-on-map"
              block
              variant="secondary"
              icon={<MapPinned size={18} color={colors.ink} />}
              onPress={() => {
                onClose();
                router.push(wherePath({ location: position }) as Href);
              }}
            >
              {t("map:actions.showOnMap")}
            </Button>
            <Button
              testID="chat-place-directions"
              block
              variant="ghost"
              icon={<DirectionsIcon size={18} color={colors.ink} />}
              onPress={() => openInMaps({ ...place, location: position })}
            >
              {t(ACTIONS.directions.label)}
            </Button>
          </View>
        </View>
      )}
    </FullScreenModal>
  );
}
