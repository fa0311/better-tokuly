import { useQuery } from "@tanstack/react-query";
import type { TurfSpot } from "@tokuly/core/footprints/turf";
import type { FootprintsOf } from "@tokuly/core/map";
import { personQuery } from "@tokuly/core/profile";
import { ChartNoAxesColumn } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { UserRow, useNameOf } from "#/components/identity";
import { Tabs } from "#/components/tabs";
import { TryingOver } from "#/components/trying-over";
import type { NumbersPart } from "#/features/footprints/numbers";
import { profileClient } from "#/lib/api";
import { useTheme } from "#/lib/theme";
import { useFriendsById, useFriendsKnown } from "../data";
import { MapStateBar } from "../state-bar";
import { useLayerSays } from "./store";

/** Who knows a cell of everyone's: the few who know it best, each leading to their profile. */
export function TurfPanel({ spot }: { spot: TurfSpot }) {
  const { t } = useTranslation("map");
  const friends = useFriendsById();
  const known = useFriendsKnown();
  // Who stops being a friend meanwhile leaves this too.
  const named = spot.friends.filter(({ id }) => !known || friends[id]);
  return (
    <View testID="turf-panel">
      {named.length === 0 && spot.mine && (
        <Text className="py-4 text-center text-sm font-bold text-ink-soft">
          {t("turf.onlyMine")}
        </Text>
      )}
      {named.map((user) => (
        <UserRow key={user.id} user={user} outlined testID={`turf-person-${user.handle}`} />
      ))}
      {spot.more > 0 && (
        <Text className="px-4 pt-2 text-sm font-bold text-ink-soft">
          {t("turf.more", { count: spot.more })}
        </Text>
      )}
    </View>
  );
}

/** The layer's bar: whose あしあと the map shows, one line about it, and the way to its numbers. */
export function FootprintsBar({
  of,
  onOf,
  onNumbers,
  onHeight,
  onLeave,
}: {
  of: FootprintsOf;
  onOf(of: FootprintsOf): void;
  onNumbers(): void;
  onHeight(height: number): void;
  onLeave(): void;
}) {
  const { t } = useTranslation(["map", "common"]);
  const { colors } = useTheme();
  const nameOf = useNameOf();
  const { note, line, trying, retry } = useLayerSays();
  const person = of !== "me" && of !== "all";
  const { data } = useQuery({ ...personQuery(profileClient, of), enabled: person });
  return (
    <MapStateBar
      state="footprints"
      phase={note}
      note={line}
      failed={note === "failed"}
      action={
        note === "failed" &&
        retry && (
          <Pressable
            testID="footprints-retry"
            accessibilityRole="button"
            accessibilityState={{ busy: trying }}
            onPress={retry}
            className="h-11 justify-center rounded-full px-3 active:bg-surface-2"
          >
            <TryingOver trying={trying} color={colors["word-brand"]}>
              <Text className="text-xs font-black text-brand">{t("common:actions.retry")}</Text>
            </TryingOver>
          </Pressable>
        )
      }
      onHeight={onHeight}
      onLeave={onLeave}
    >
      <View className="flex-row items-center justify-between gap-2 px-2 pb-1">
        <Tabs<string>
          testID="footprints-of"
          items={[
            { value: "me", label: t("footprints.me") },
            { value: "all", label: t("footprints.all") },
            ...(person ? [{ value: of, label: nameOf({ user: data?.profile?.user }) || "…" }] : []),
          ]}
          value={of}
          onChange={onOf}
        />
        <Button
          testID="footprints-numbers"
          variant="secondary"
          size="sm"
          icon={<ChartNoAxesColumn size={16} color={colors.ink} />}
          onPress={onNumbers}
        >
          {t("footprints.numbers")}
        </Button>
      </View>
    </MapStateBar>
  );
}

/** The tabs of the sheet with one's own numbers. */
export function NumbersTabs({
  part,
  onPart,
}: {
  part: NumbersPart;
  onPart(part: NumbersPart): void;
}) {
  const { t } = useTranslation(["map", "footprints"]);
  return (
    <Tabs<NumbersPart>
      testID="footprints-part"
      items={[
        { value: "record", label: t("footprints.numbers") },
        { value: "regions", label: t("footprints:leaderboard.region") },
        { value: "ranking", label: t("footprints:leaderboard.title") },
      ]}
      value={part}
      onChange={onPart}
    />
  );
}
