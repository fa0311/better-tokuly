import type { geo, social } from "@tokuly/api";
import { pinState } from "@tokuly/core/map";
import { Pressable, Text, View } from "react-native";
import { UserFace } from "#/components/identity";
import { sticker, useTheme } from "#/lib/theme";
import { friendName } from "./data";
import { pinLabel } from "./pin-label";

/** A friend on the map: their face as a sticker, and a pill with how fresh the pin is. */
export function FriendPin({
  friend,
  location,
  online,
  now,
  sos = false,
  onPress,
  onHeight,
}: {
  friend: social.Friend | undefined;
  location: geo.FriendLocation;
  online: boolean;
  now: number;
  /** They have an SOS running: the pin says that and nothing else, in the same room. */
  sos?: boolean;
  onPress(): void;
  /** From the top of the face to the point it stands on: larger text makes the pill taller. */
  onHeight?(height: number): void;
}) {
  const { colors } = useTheme();
  const faded = !sos && pinState(location, now) !== "live";
  const label = sos ? "SOS" : pinLabel(location, now);
  return (
    <Pressable
      testID={`friend-pin-${friend?.user?.handle ?? location.userId}`}
      accessibilityRole="button"
      accessibilityLabel={`${friendName(friend)} · ${label}`}
      onPress={onPress}
      onLayout={(event) => onHeight?.(Math.round(event.nativeEvent.layout.height))}
      className="items-center"
      style={{ opacity: faded ? 0.6 : 1 }}
    >
      <View>
        {sos && <View className="absolute -inset-1.5 rounded-3xl bg-danger" />}
        <UserFace link={false} user={friend?.user} size="md" outlined online={online && !sos} />
      </View>
      <View
        className={`mt-1 rounded-full px-2 py-0.5 ${sos ? "bg-danger" : "bg-surface"}`}
        style={sticker(colors, "sm")}
      >
        <Text
          numberOfLines={1}
          className={`text-[11px] font-black ${sos ? "text-white" : "text-ink"}`}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

/** Friends too close to tell apart at this zoom: up to three faces fanned like cards, and how many. */
export function CrowdPin({
  members,
  label,
  onPress,
}: {
  members: (social.Friend | undefined)[];
  label: string;
  onPress(): void;
}) {
  const { colors } = useTheme();
  const faces = members.slice(0, 3);
  return (
    <Pressable
      testID="crowd-pin"
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="flex-row px-2 pt-2"
    >
      {faces.map((friend, index) => (
        <View
          key={friend?.user?.id ?? index}
          style={{
            marginLeft: index > 0 ? -24 : 0,
            zIndex: faces.length - index,
            transform: [{ rotate: `${(index - 1) * 7}deg` }],
          }}
        >
          <UserFace link={false} user={friend?.user} size="md" outlined />
        </View>
      ))}
      <View
        className="absolute top-0 right-0 z-10 h-6 min-w-6 items-center justify-center rounded-full bg-brand px-1.5"
        style={sticker(colors, "sm")}
      >
        <Text className="text-xs font-black text-on-brand">{members.length}</Text>
      </View>
    </Pressable>
  );
}

/** Where this device is: a brand-coloured dot with a halo, red while an SOS runs. */
export function OwnDot({ sos = false }: { sos?: boolean }) {
  const { colors } = useTheme();
  return (
    <View
      className={`size-7 items-center justify-center rounded-full ${sos ? "bg-danger/25" : "bg-brand/25"}`}
    >
      <View
        className={`size-4 rounded-full ${sos ? "bg-danger" : "bg-brand"}`}
        style={sticker(colors, "sm")}
      />
    </View>
  );
}
