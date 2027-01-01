import type { common, geo, social } from "@tokuly/api";
import { listed } from "@tokuly/core/format";
import { type FriendMark, PIN, pinMarks, pinState } from "@tokuly/core/map";
import { Check, Ghost } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { UserFace, useNameOf } from "#/components/identity";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { useFriendName } from "./data";
import { pinLabel } from "./pin-label";

/** As wide as a name gets under a pin, as on the web. */
const NAME_ROOM = 144;

/** On the face of whoever is picked to meet halfway. */
export function PickedMark() {
  const { colors } = useTheme();
  return (
    <View
      className="absolute -right-1.5 -bottom-1.5 z-10 size-6 items-center justify-center rounded-full bg-lime"
      style={sticker(colors, "sm")}
    >
      <Check size={14} strokeWidth={4} color={INK_ON_BRIGHT} />
    </View>
  );
}

/** What they are up to now, at the foot of their face: its own corner, whatever else the pin wears. */
function Marks({ marks }: { marks: readonly FriendMark[] }) {
  const { colors } = useTheme();
  return (
    <View
      testID="pin-marks"
      className="absolute -bottom-1 -left-2 h-6 flex-row items-center rounded-full bg-surface px-1"
      style={sticker(colors, "sm")}
    >
      {marks.map(({ id, emoji }) => (
        <Text key={id} allowFontScaling={false} className="text-sm leading-5">
          {emoji}
        </Text>
      ))}
    </View>
  );
}

/** A friend on the map: their face as a sticker, a pill with how fresh the pin is, and whose it is. */
export function FriendPin({
  friend,
  location,
  online,
  now,
  sos = false,
  marks = [],
  picked,
  named,
  onPress,
  onHeight,
}: {
  friend: social.Friend | undefined;
  location: geo.FriendLocation;
  online: boolean;
  now: number;
  /** They have an SOS running: the pin says that and nothing else, in the same room. */
  sos?: boolean;
  /** What they are up to now. */
  marks?: readonly FriendMark[];
  /** Whether they are picked to meet halfway, while somebody picks. */
  picked?: boolean;
  /** Whether their name is under the pin: it hangs below the spot, so nothing of the pin moves. */
  named: boolean;
  onPress(): void;
  /** From the top of the face to the point it stands on: larger text makes the pill taller. */
  onHeight?(height: number): void;
}) {
  const friendName = useFriendName();
  const faded = !sos && pinState(location, now) !== "live";
  const label = sos ? "SOS" : pinLabel(location, now);
  const worn = sos ? [] : pinMarks(marks);
  return (
    <Pressable
      testID={`friend-pin-${friend?.user?.handle ?? location.userId}`}
      accessibilityRole="button"
      accessibilityLabel={[friendName(friend), label, ...worn.map(({ text }) => text)].join(" · ")}
      accessibilityState={{ selected: picked }}
      onPress={onPress}
      onLayout={(event) => onHeight?.(Math.round(event.nativeEvent.layout.height))}
      className="items-center"
      style={{ opacity: faded ? 0.6 : 1 }}
    >
      <PinBody
        user={friend?.user}
        label={label}
        sos={sos}
        online={online}
        marks={worn}
        picked={picked}
      />
      {named && (
        <View
          pointerEvents="none"
          className="absolute top-full mt-1 items-center"
          style={{ width: NAME_ROOM, left: "50%", marginLeft: -NAME_ROOM / 2 }}
        >
          {/* Drawn by hand: a label on the map under its pin, half see-through as the web's, no chip of a page. */}
          <Text
            testID="pin-name"
            numberOfLines={1}
            className="overflow-hidden rounded-full bg-surface/90 px-2 py-0.5 text-[11px] font-bold text-ink"
          >
            {friendName(friend)}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

/** A face as a sticker, over a pill that stands on the spot. */
function PinBody({
  user,
  label,
  sos = false,
  online = false,
  marks = [],
  picked = false,
}: {
  user: common.UserSummary | undefined;
  label: string;
  sos?: boolean;
  online?: boolean;
  marks?: readonly FriendMark[];
  picked?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <>
      <View>
        {sos && <View className="absolute -inset-1.5 rounded-3xl bg-danger" />}
        <UserFace link={false} user={user} size={PIN.face} outlined online={online && !sos} />
        {marks.length > 0 && <Marks marks={marks} />}
        {picked && <PickedMark />}
      </View>
      <View
        className={`mt-1 rounded-full px-2 py-0.5 ${sos ? "bg-danger" : "bg-surface"}`}
        style={sticker(colors, "sm")}
      >
        <Text
          numberOfLines={1}
          className={`text-[11px] font-black ${sos ? "text-[#17122b]" : "text-ink"}`}
        >
          {label}
        </Text>
      </View>
    </>
  );
}

/** Who was on their way at the moment a replay is at: nothing to open, they are not there now. */
export function TravellerPin({ user }: { user: common.UserSummary }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("map");
  const name = nameOf({ user });
  return (
    <View
      testID="replay-traveller"
      accessible
      accessibilityLabel={t("replay.onTheWay", { name })}
      pointerEvents="none"
      className="max-w-28 items-center"
    >
      <PinBody user={user} label={name} />
    </View>
  );
}

/**
 * Friends too close to tell apart at this zoom: up to three faces fanned like cards, and how many. A tap
 * fans them out around it, each with a pin of their own.
 */
export function CrowdPin({
  members,
  label,
  expanded,
  picked = false,
  onPress,
}: {
  members: (common.UserSummary | undefined)[];
  label: string;
  /** They are fanned out: what stays of it is pale and small, in their middle. */
  expanded: boolean;
  /** Everybody in it is picked to meet halfway. */
  picked?: boolean;
  onPress(): void;
}) {
  return (
    <Pressable
      testID="crowd-pin"
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ expanded }}
      onPress={onPress}
      className="flex-row px-2 pt-2"
      style={expanded && { opacity: 0.6, transform: [{ scale: 0.75 }] }}
    >
      <Fan members={members} badge={members.length} />
      {picked && <PickedMark />}
    </Pressable>
  );
}

/** The caption's height and its gap, above the faces too: the spot is in the middle of the faces. */
const CAPTION = 26;

/** Friends together in one spot, as the web's: their faces, 🔥 unless it is somebody's home, and how many. */
export function GatheringPin({
  members,
  party,
  picked = false,
  onPress,
}: {
  members: common.UserSummary[];
  party: boolean;
  picked?: boolean;
  onPress(): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("map");
  const { colors } = useTheme();
  return (
    <View pointerEvents="box-none" style={{ paddingTop: CAPTION }}>
      <Pressable
        testID="gathering-pin"
        accessibilityRole="button"
        accessibilityLabel={t("gathering.label", {
          count: members.length,
          names: listed(
            i18n.language,
            members.map((user) => nameOf({ user })),
          ),
        })}
        onPress={onPress}
        className="items-center"
      >
        <View className="flex-row px-2 pt-2">
          <Fan members={members} badge={party ? "🔥" : members.length} />
          {picked && <PickedMark />}
        </View>
        <View className="justify-end" style={{ height: CAPTION }}>
          <View className="rounded-full bg-sun px-2.5 py-0.5" style={sticker(colors, "sm")}>
            <Text
              allowFontScaling={false}
              numberOfLines={1}
              className="text-[11px] font-black"
              style={{ color: INK_ON_BRIGHT }}
            >
              {t("gathering.count", { count: members.length })}
            </Text>
          </View>
        </View>
      </Pressable>
    </View>
  );
}

function Fan({
  members,
  badge,
}: {
  members: (common.UserSummary | undefined)[];
  badge: number | string;
}) {
  const { colors } = useTheme();
  const faces = members.slice(0, 3);
  return (
    <>
      {faces.map((user, index) => (
        <View
          key={user?.id ?? index}
          style={{
            marginLeft: index > 0 ? -24 : 0,
            zIndex: faces.length - index,
            transform: [{ rotate: `${(index - 1) * 7}deg` }],
          }}
        >
          <UserFace link={false} user={user} size="md" outlined />
        </View>
      ))}
      <View
        className="absolute top-0 right-0 z-10 h-6 min-w-6 items-center justify-center rounded-full bg-brand px-1.5"
        style={sticker(colors, "sm")}
      >
        <Text className="text-xs font-black text-on-brand">{badge}</Text>
      </View>
    </>
  );
}

/** Where this device is: my own face in the brand's colour, red while my SOS runs. It opens my own sheet. */
export function OwnPin({
  user,
  sos,
  hidden,
  onPress,
}: {
  user: common.UserSummary;
  sos: boolean;
  /** Ghost mode hides me from somebody. */
  hidden: boolean;
  onPress(): void;
}) {
  const { t } = useTranslation("map");
  const { colors } = useTheme();
  const label = sos ? "SOS" : t("you");
  const box = sos ? "bg-danger" : "bg-brand";
  return (
    <Pressable
      testID="own-pin"
      accessibilityRole="button"
      accessibilityLabel={`${label} · ${t("me.open")}`}
      onPress={onPress}
      className="items-center"
    >
      <View>
        <View className={`absolute -inset-1 rounded-3xl ${box}`} />
        <UserFace link={false} user={user} size={PIN.face} outlined />
        {hidden && (
          <View
            className="absolute -top-2 -left-2 size-6 items-center justify-center rounded-full bg-ink"
            style={sticker(colors, "sm")}
          >
            <Ghost size={12} color={colors.surface} />
          </View>
        )}
      </View>
      <View className={`mt-1 rounded-full px-2 py-0.5 ${box}`} style={sticker(colors, "sm")}>
        <Text
          numberOfLines={1}
          className="text-[11px] font-black"
          style={{ color: sos ? INK_ON_BRIGHT : colors["on-brand"] }}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}
