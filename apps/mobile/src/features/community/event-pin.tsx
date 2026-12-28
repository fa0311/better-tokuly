import { Camera, Map as MapLibre, Marker } from "@maplibre/maplibre-react-native";
import type { MapPoint } from "@tokuly/core/map";
import { DEFAULT_CENTER } from "@tokuly/core/places";
import { MapPin } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { useDevicePosition } from "#/features/places/data";
import { useMapStyle } from "#/lib/map-style";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { NS } from "./data";

/**
 * The map an event's pin is put on, as the web's `PlacePicker`: a tap puts the pin there. It opens
 * at the pin; without one where the phone is, when the app may know that already.
 */
export function EventPin({
  value,
  onChange,
}: {
  value: MapPoint | undefined;
  onChange(value: MapPoint | undefined): void;
}) {
  const { t } = useTranslation([NS, "mobile"]);
  const theme = useTheme();
  const mapStyle = useMapStyle();
  const [opened] = useState(value);
  // Unread is quiet: a phone that does not say where it is gets the map at its usual start.
  const here = useDevicePosition(!opened);
  const start = opened ?? here.data ?? DEFAULT_CENTER;
  return (
    <View className="gap-2">
      <View
        className="h-64 overflow-hidden rounded-card bg-surface-2"
        style={sticker(theme.colors, "sm")}
      >
        {/* Where it opens is only known once the phone has said where it is. */}
        {(opened || !here.isPending) && (
          <MapLibre
            testID="event-pin-map"
            style={{ flex: 1 }}
            mapStyle={mapStyle}
            logo={false}
            attribution={false}
            compass={false}
            touchRotate={false}
            touchPitch={false}
            onPress={({ nativeEvent }) => {
              const [lng, lat] = nativeEvent.lngLat;
              onChange({ lat, lng });
            }}
          >
            <Camera
              initialViewState={{
                center: [start.lng, start.lat],
                zoom: opened || here.data ? 15 : 11,
              }}
            />
            {value && (
              <Marker id="event-pin" lngLat={[value.lng, value.lat]} anchor="bottom">
                <View
                  testID="event-pin"
                  className="size-9 items-center justify-center rounded-full bg-sky"
                  style={sticker(theme.colors, "sm")}
                >
                  <MapPin size={18} color={INK_ON_BRIGHT} />
                </View>
              </Marker>
            )}
          </MapLibre>
        )}
        <Text className="absolute right-2 bottom-1 text-[10px] text-ink-soft">© OpenStreetMap</Text>
      </View>
      <View className="min-h-10 flex-row items-center gap-2">
        <Text className="min-w-0 flex-1 px-1 text-xs text-ink-soft">
          {t("mobile:places.tapPinHint")}
        </Text>
        {value && (
          <Button
            testID="event-pin-remove"
            variant="ghost"
            size="sm"
            onPress={() => onChange(undefined)}
          >
            {t("event.form.pinRemove")}
          </Button>
        )}
      </View>
    </View>
  );
}
