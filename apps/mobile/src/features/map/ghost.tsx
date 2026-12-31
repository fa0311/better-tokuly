import { useMutation, useQueryClient } from "@tanstack/react-query";
import { geo } from "@tokuly/api";
import { compactDuration } from "@tokuly/core/format";
import {
  GHOST_MODES,
  GHOST_SAID,
  GHOST_SEARCH_FROM,
  GHOST_TIMERS,
  type GhostRow,
  ghostForEveryone,
  ghostModeKey,
  ghostRows,
  ghostSummary,
  mapKeys,
} from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import type { TFunction } from "i18next";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ChoiceChips } from "#/components/choice-chips";
import { UserRow } from "#/components/identity";
import { NotRead, notRead } from "#/components/page";
import { SearchField } from "#/components/search-field";
import { ShortText } from "#/components/short-text";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { sticker, useTheme } from "#/lib/theme";
import {
  locationClient,
  useAllFriends,
  useFriendName,
  useFriendsById,
  useGhostSettings,
} from "./data";
import { PanelLoading, PanelSection } from "./panel-parts";

/** Sets ghost mode for everyone (`userIds` empty) or for some friends. */
export function useSetGhost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { userIds: string[]; mode: geo.GhostMode; durationSeconds: number }) =>
      locationClient().setGhostMode(input),
    onSuccess: (response, { mode }) => {
      if (response.settings) queryClient.setQueryData(mapKeys.ghost, response.settings);
      say(MAP_ANSWERS, GHOST_SAID[ghostModeKey(mode)], {}, { id: "ghost-set" });
    },
    onError: (error) => {
      toast.error(errorMessage(error, { namespace: "map" }));
      void queryClient.invalidateQueries({ queryKey: mapKeys.ghost });
    },
  });
}

/** Three-way switch: precise, blurred, frozen. */
export function GhostPick({
  current,
  onPick,
  label,
}: {
  current: geo.GhostMode;
  onPick(mode: geo.GhostMode): void;
  label: string;
}) {
  const { t } = useTranslation("map");
  const { colors } = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} className="flex-row gap-2">
      {GHOST_MODES.map(({ mode, key, emoji }) => {
        const on = current === mode;
        return (
          <Pressable
            key={key}
            testID={`ghost-${key}`}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => !on && onPick(mode)}
            className={`flex-1 items-center gap-1 rounded-control py-2.5 ${on ? "bg-brand" : "bg-surface-2"}`}
            style={on ? sticker(colors, "sm") : undefined}
          >
            <Text className="text-xl">{emoji}</Text>
            <ShortText className={`text-xs font-black ${on ? "text-on-brand" : "text-ink"}`}>
              {t(`ghost.mode.${key}`)}
            </ShortText>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Ghost mode: how precisely friends see me, everyone or one by one, with a timer. */
export function GhostPanel({ now }: { now: number }) {
  const friendName = useFriendName();
  const { t, i18n } = useTranslation("map");
  const read = useGhostSettings();
  const settings = read.data;
  const friendsRead = useAllFriends();
  const friends = Object.values(useFriendsById());
  const setGhost = useSetGhost();
  const [timer, setTimer] = useState(0);
  const [search, setSearch] = useState("");
  const { mode: everyone, until } = ghostForEveryone(settings, now);
  const rows = ghostRows(friends, settings, now, search, friendName);
  if (notRead(read))
    return <NotRead compact query={read} namespace="map" loading={<PanelLoading />} />;
  return (
    <View className="gap-4" testID="ghost-panel">
      <PanelSection title={t("ghost.everyone")}>
        <GhostPick
          current={everyone}
          label={t("ghost.everyone")}
          onPick={(mode) => setGhost.mutate({ userIds: [], mode, durationSeconds: timer })}
        />
        <Text className="rounded-control bg-surface-2 px-3 py-2 text-xs font-bold text-ink-soft">
          {t(`ghost.explain.${ghostModeKey(everyone)}`)}
          {everyone !== geo.GhostMode.PRECISE && until > now
            ? `\n${t("ghost.backIn", { time: compactDuration(i18n.language, until - now) })}`
            : ""}
        </Text>
      </PanelSection>
      <PanelSection title={t("ghost.timer")}>
        <ChoiceChips
          wrap
          testID="ghost-timer"
          label={t("ghost.timer")}
          value={timer}
          onChange={setTimer}
          options={GHOST_TIMERS.map((option) => ({
            value: option.seconds,
            label: t(`ghost.timers.${option.key}`),
          }))}
        />
        <Text className="px-1 text-xs font-bold text-ink-soft">{t("ghost.timerHint")}</Text>
      </PanelSection>
      <PanelSection title={t("ghost.perFriend")}>
        {friends.length >= GHOST_SEARCH_FROM && (
          <SearchField
            testID="ghost-search"
            value={search}
            onChange={setSearch}
            placeholder={t("list.search")}
          />
        )}
        {notRead(friendsRead) ? (
          <NotRead compact query={friendsRead} namespace="map" loading={null} />
        ) : (
          rows.length === 0 && (
            <Text className="py-4 text-center text-sm text-ink-soft">
              {t(friends.length ? "list.noMatch" : "ghost.noFriends")}
            </Text>
          )
        )}
        {rows.map((row) => (
          <FriendRow
            key={row.userId}
            row={row}
            now={now}
            onPick={(mode) =>
              setGhost.mutate({ userIds: [row.userId], mode, durationSeconds: timer })
            }
          />
        ))}
      </PanelSection>
    </View>
  );
}

/** How one friend sees me, and the three ways to choose from. */
function FriendRow({
  row: { friend, name, mode, exception, until },
  now,
  onPick,
}: {
  row: GhostRow;
  now: number;
  onPick(mode: geo.GhostMode): void;
}) {
  const { t, i18n } = useTranslation("map");
  const { colors } = useTheme();
  const handle = friend.user?.handle;
  return (
    <UserRow
      testID={`ghost-friend-${handle}`}
      user={friend.user}
      nickname={friend.nickname}
      size="sm"
      link={false}
      hideHandle
      note={
        exception && (
          <Text numberOfLines={2} className="text-[11px] font-bold text-brand">
            {t("ghost.exception")}
            {until > now &&
              ` · ${t("ghost.timeLeft", { time: compactDuration(i18n.language, until - now) })}`}
          </Text>
        )
      }
    >
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={t("ghost.forThisFriend", { name })}
        className="flex-row rounded-full bg-surface-2"
      >
        {GHOST_MODES.map((option) => {
          const on = option.mode === mode;
          return (
            <Pressable
              key={option.key}
              testID={`ghost-friend-${handle}-${option.key}`}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={t(`ghost.mode.${option.key}`)}
              onPress={() => !on && onPick(option.mode)}
              className={`size-11 items-center justify-center rounded-full ${on ? "bg-brand" : ""}`}
              style={on ? sticker(colors, "sm") : undefined}
            >
              <Text className="text-lg">{option.emoji}</Text>
            </Pressable>
          );
        })}
      </View>
    </UserRow>
  );
}

/** The chip on the map while ghost mode hides me from anyone. */
export function ghostChipText(
  settings: geo.GetGhostSettingsResponse | undefined,
  now: number,
  t: TFunction<"map">,
  language: string,
): string | null {
  const summary = ghostSummary(settings, now);
  if (!summary) return null;
  const mode = ghostModeKey(summary.mode);
  const scope =
    summary.scope === "everyone"
      ? t("ghost.scopeEveryone")
      : t("ghost.scopeSome", { count: summary.hiddenCount });
  const left =
    summary.until && summary.until > now
      ? ` · ${t("ghost.timeLeft", { time: compactDuration(language, summary.until - now) })}`
      : "";
  return `${t(`ghost.on.${mode}`)} · ${scope}${left}`;
}
