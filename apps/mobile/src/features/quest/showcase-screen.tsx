import { SHOWCASE_SIZE } from "@tokuly/core/quest";
import { router, Stack } from "expo-router";
import { Check, X } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Card } from "#/components/card";
import { IconButton } from "#/components/icon-button";
import { NotRead, notRead, Page, Skeleton } from "#/components/page";
import { Sortable, SortableGrip } from "#/components/sortable";
import { Nothing } from "#/features/create/nothing";
import { useMe } from "#/features/session/store";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { useBadgeChoices } from "./actions";
import { useLocalized, useUserBadges } from "./data";
import { BadgeFace, BadgeMedal, TitlePill, useBadgeName } from "./parts";

/**
 * `/quest/showcase`: which badges (up to five, in which order) sit on the profile, and which
 * title (称号) is worn next to the name. Every change is saved as it is made.
 */
export function ShowcaseScreen() {
  const { t } = useTranslation("quest");
  const { colors } = useTheme();
  const text = useLocalized();
  const badgeName = useBadgeName();
  const me = useMe()?.user;
  const mine = useUserBadges("");
  const { showcase, toggle, title } = useBadgeChoices();

  if (notRead(mine))
    return (
      <Page>
        <NotRead
          query={mine}
          namespace="quest"
          testID="quest-showcase-failed"
          loading={
            <>
              <Skeleton className="h-40 w-full" />
              <Skeleton className="h-56 w-full" />
            </>
          }
        />
      </Page>
    );

  const shown = mine.data.showcase;
  const keys = shown.map((badge) => badge.key);
  const full = shown.length >= SHOWCASE_SIZE;
  // Every place that can be filled stands from the start, so the badges below stay under the finger.
  const places = Math.min(SHOWCASE_SIZE, mine.data.badges.length);
  const free = Array.from({ length: places - shown.length }, (_, at) => shown.length + at);
  const titled = mine.data.badges.filter((badge) => text(badge.title));
  const wearing = title.isPending ? title.variables : (mine.data.title?.badgeKey ?? "");
  const wear = (key: string) => {
    if (key !== wearing) title.mutate(key);
  };

  return (
    <Page testID="quest-showcase-screen" refresh={() => mine.refetch()}>
      <Stack.Screen
        options={{
          headerRight: () =>
            me && (
              <Pressable
                testID="showcase-profile"
                accessibilityRole="link"
                hitSlop={8}
                onPress={() => router.push(`/u/${me.handle}`)}
              >
                <Text className="text-sm font-black text-brand">{t("showcase.viewProfile")}</Text>
              </Pressable>
            ),
        }}
      />
      <View className="gap-2">
        <Heading action={t("showcase.slots", { count: shown.length, max: SHOWCASE_SIZE })}>
          {t("showcase.shown")}
        </Heading>
        <Text className="px-1 text-sm text-ink-soft">{t("showcase.shownHint")}</Text>
        {shown.length > 0 && (
          <Sortable
            testID="showcase-shown"
            grab="handle"
            items={shown}
            getKey={(badge) => badge.key}
            onReorder={(badges) => showcase.mutate(badges.map((badge) => badge.key))}
          >
            {(badge) => (
              <View
                className="h-[60px] flex-row items-center gap-3 rounded-2xl bg-surface pr-2 pl-1"
                style={sticker(colors, "sm")}
              >
                <SortableGrip label={t("showcase.move", { name: badgeName(badge) })} />
                <BadgeMedal badge={badge} owned size="sm" />
                <Text numberOfLines={1} className="min-w-0 flex-1 font-bold text-ink">
                  {text(badge.name)}
                </Text>
                <IconButton
                  testID={`showcase-remove-${badge.key}`}
                  label={t("showcase.remove", { name: badgeName(badge) })}
                  icon={<X size={20} color={colors["ink-soft"]} />}
                  onPress={() => toggle(badge, true)}
                />
              </View>
            )}
          </Sortable>
        )}
        {free.map((slot) => (
          <View
            key={slot}
            testID="showcase-place"
            className="h-[60px] justify-center rounded-2xl border-2 border-dashed border-line px-4"
          >
            {slot === shown.length && (
              <Text className="text-center text-sm font-bold text-ink-soft">
                {t("showcase.empty")}
              </Text>
            )}
          </View>
        ))}
      </View>

      <View className="gap-2 pt-3">
        <Heading>{t("showcase.owned")}</Heading>
        {mine.data.badges.length === 0 ? (
          <Nothing of="badges" />
        ) : (
          <>
            {mine.data.badges.length > SHOWCASE_SIZE && (
              <Text
                accessibilityElementsHidden={!full}
                importantForAccessibility={full ? "auto" : "no-hide-descendants"}
                className={`px-1 text-sm font-bold text-ink-soft ${full ? "" : "opacity-0"}`}
              >
                {t("badge.showcaseFull", { count: SHOWCASE_SIZE })}
              </Text>
            )}
            <View className="-m-1 flex-row flex-wrap">
              {mine.data.badges.map((badge) => {
                const on = keys.includes(badge.key);
                const disabled = !on && full;
                return (
                  <View key={badge.key} className="w-1/3 p-1">
                    <Pressable
                      testID={`showcase-badge-${badge.key}`}
                      accessibilityRole="checkbox"
                      accessibilityLabel={badgeName(badge)}
                      accessibilityState={{ checked: on, disabled }}
                      disabled={disabled}
                      onPress={() => toggle(badge, on)}
                      className={`flex-1 items-center gap-2 rounded-2xl border-2 px-1 pt-3 pb-2 ${
                        on ? "border-ink bg-brand-soft" : "border-line bg-surface"
                      } ${disabled ? "opacity-40" : ""}`}
                    >
                      <BadgeFace badge={badge} />
                      {on && (
                        <View className="absolute top-1.5 right-1.5 size-5 items-center justify-center rounded-full border-2 border-ink bg-lime">
                          <Check size={10} strokeWidth={4} color={INK_ON_BRIGHT} />
                        </View>
                      )}
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </>
        )}
      </View>

      <View className="gap-2 pt-3">
        <Heading>{t("showcase.titles")}</Heading>
        <Text className="px-1 text-sm text-ink-soft">{t("showcase.titlesHint")}</Text>
        <Card accessibilityRole="radiogroup" className="p-2">
          <TitleOption
            testID="showcase-title-none"
            label={t("showcase.noTitle")}
            selected={wearing === ""}
            disabled={title.isPending}
            onPress={() => wear("")}
          />
          {titled.map((badge) => (
            <TitleOption
              key={badge.key}
              testID={`showcase-title-${badge.key}`}
              label={text(badge.title)}
              from={t("showcase.titleFrom", { emoji: badge.emoji, name: badgeName(badge) })}
              selected={wearing === badge.key}
              disabled={title.isPending}
              onPress={() => wear(badge.key)}
            />
          ))}
        </Card>
        {titled.length === 0 && (
          <Text className="px-1 text-sm font-bold text-ink-soft">{t("showcase.noTitles")}</Text>
        )}
      </View>
    </Page>
  );
}

function TitleOption({
  label,
  from,
  selected,
  disabled,
  onPress,
  testID,
}: {
  label: string;
  /** The badge the title comes with; none for "no title". */
  from?: string;
  selected: boolean;
  disabled: boolean;
  onPress(): void;
  testID: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`flex-row items-center gap-3 rounded-2xl px-3 py-2.5 ${selected ? "bg-brand-soft" : "active:bg-surface-2"}`}
    >
      <View
        className={`size-5 items-center justify-center rounded-full border-2 border-ink ${selected ? "bg-brand" : "bg-surface"}`}
      >
        {selected && <View className="size-2 rounded-full bg-on-brand" />}
      </View>
      <View className="min-w-0 flex-1 items-start gap-0.5">
        {from ? <TitlePill title={label} /> : <Text className="font-bold text-ink">{label}</Text>}
        {from && (
          <Text numberOfLines={1} className="text-xs font-bold text-ink-faint">
            {from}
          </Text>
        )}
      </View>
    </Pressable>
  );
}
