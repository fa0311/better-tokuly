import { school } from "@tokuly/api";
import {
  audienceKey,
  otherRooms,
  phaseKey,
  roomTimerSeconds,
  timerText,
} from "@tokuly/core/school";
import { router } from "expo-router";
import { Globe, Lock, Plus, Users } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { UserFace, UserName } from "#/components/identity";
import { NotRead, notRead, Page, Skeleton } from "#/components/page";
import { Nothing } from "#/features/create/nothing";
import { useNow } from "#/lib/clock";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { timerAt } from "./clock";
import { NS, useRooms } from "./data";
import { Block } from "./parts";

type RoomTab = "friends" | "public";

/** `/school/rooms` (もくもく部屋): the room the caller is in, the rooms of friends and invitations, the public ones. */
export function RoomsScreen() {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const [tab, setTab] = useState<RoomTab>("friends");
  const mine = useRooms(school.RoomScope.MINE);
  const rooms = useRooms(tab === "friends" ? school.RoomScope.FRIENDS : school.RoomScope.PUBLIC);
  const others = otherRooms(rooms.data, mine.data);
  const create = () => router.push("/school/new-room");

  return (
    <Page testID="school-rooms" refresh={() => Promise.all([mine.refetch(), rooms.refetch()])}>
      <Text className="rounded-card bg-surface-2 px-4 py-3 text-sm text-ink-soft">
        {t("rooms.lead")}
      </Text>
      <Button
        testID="rooms-create"
        block
        icon={<Plus size={18} color={colors["on-brand"]} />}
        onPress={create}
      >
        {t("rooms.create")}
      </Button>
      {(mine.data ?? []).length > 0 && (
        <Block title={t("rooms.mine")}>
          {(mine.data ?? []).map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </Block>
      )}
      <Block title={t("rooms.open_")}>
        <ChoiceChips
          label={t("common:choose.show")}
          testID="rooms-tab"
          value={tab}
          onChange={setTab}
          options={[
            { value: "friends", label: t("rooms.tabs.friends") },
            { value: "public", label: t("rooms.tabs.public") },
          ]}
        />
        {notRead(rooms) || notRead(mine) ? (
          <NotRead
            query={[rooms, mine]}
            namespace={NS}
            loading={
              <>
                <Skeleton className="h-28 w-full" />
                <Skeleton className="h-28 w-full" />
              </>
            }
          />
        ) : others.length === 0 ? (
          <Nothing
            of={tab === "friends" ? "studyRooms" : "studyRoomsPublic"}
            runs={{ studyRoom: create }}
          />
        ) : (
          <View className="gap-3">
            {others.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </View>
        )}
      </Block>
    </Page>
  );
}

/** A room in a list: its title and host, who is inside, and where its timer stands. */
function RoomCard({ room }: { room: school.StudyRoom }) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const view = timerAt(room.timer, useNow(1000));
  const audience = audienceKey(room.audience);
  const AudienceIcon = audience === "public" ? Globe : audience === "invited" ? Lock : Users;
  const running = view.state === school.TimerState.RUNNING;
  return (
    <Pressable
      testID={`room-${room.id}`}
      accessibilityRole="link"
      accessibilityLabel={room.title}
      onPress={() => router.push(`/school/room?roomId=${room.id}`)}
      className="gap-3 rounded-card bg-surface p-4"
      style={sticker(colors)}
    >
      <View className="flex-row items-start gap-3">
        <View className="flex-1 gap-0.5">
          <Text numberOfLines={1} className="text-lg font-black text-ink">
            {room.title}
          </Text>
          <View className="flex-row items-center gap-1.5">
            <UserFace link={false} user={room.host} size="xs" />
            <UserName link={false} user={room.host} size="sm" className="font-bold text-ink-soft" />
            <AudienceIcon
              size={14}
              color={colors["ink-soft"]}
              accessibilityLabel={t(`audience:who.${audience}.label`)}
            />
          </View>
        </View>
        <Text
          className={`overflow-hidden rounded-full px-2.5 py-1 text-xs font-black ${running ? "bg-brand text-on-brand" : "bg-surface-3 text-ink-soft"}`}
          style={{ fontVariant: ["tabular-nums"] }}
        >
          {t(`timer.phase.${phaseKey(view)}`)}
          {view.state !== school.TimerState.IDLE ? ` ${timerText(roomTimerSeconds(view))}` : ""}
        </Text>
      </View>
      <View className="flex-row items-center gap-2">
        <View className="flex-row">
          {room.members.slice(0, 6).map((member, index) => (
            <View key={member.user?.id} style={index > 0 ? { marginLeft: -8 } : undefined}>
              <UserFace link={false} user={member.user} size="sm" outlined />
            </View>
          ))}
        </View>
        <Text className="text-sm font-bold text-ink-soft">
          {t("rooms.memberCount", { count: room.memberCount, cap: room.memberCap })}
        </Text>
        <View className="ml-auto flex-row gap-1.5">
          {room.invited && !room.joined && (
            <Text
              className="overflow-hidden rounded-full bg-sun px-2 py-0.5 text-xs font-black"
              style={{ color: INK_ON_BRIGHT }}
            >
              {t("rooms.invitedBadge")}
            </Text>
          )}
          {room.joined && (
            <Text
              className="overflow-hidden rounded-full bg-lime px-2 py-0.5 text-xs font-black"
              style={{ color: INK_ON_BRIGHT }}
            >
              {t("rooms.joinedBadge")}
            </Text>
          )}
        </View>
      </View>
    </Pressable>
  );
}
