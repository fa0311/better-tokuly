import type { DayLine, DayMark } from "@tokuly/core/plans";
import { router } from "expo-router";
import { Pin, Repeat, Users } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { UserFace } from "#/components/identity";
import { hrefOf } from "#/features/navigation/destinations";
import { useTheme } from "#/lib/theme";

const MARKS = { yearly: Repeat, pinned: Pin, shared: Users } satisfies Record<DayMark, unknown>;

/**
 * あと◯日, as on the web: the days that are counted to, one line each: the list's and a profile's
 * card's. Each line opens the thing itself.
 */
export function DayLines({ lines, testID }: { lines: readonly DayLine[]; testID: string }) {
  return (
    <View testID={testID} className="rounded-card bg-surface p-1.5">
      {lines.map((line) => (
        <Line key={line.key} line={line} />
      ))}
    </View>
  );
}

function Line({ line }: { line: DayLine }) {
  const { t } = useTranslation("plans");
  const { colors } = useTheme();
  const { count, state, person, path } = line;
  const ink = line.passed ? "text-ink-soft" : "text-ink";
  const tint = line.passed ? "bg-surface-2" : line.tint.split(" ")[0];
  return (
    // Drawn by hand: a day with how long it is until then.
    <Pressable
      testID={`${line.kind}-card-${line.id}`}
      accessibilityRole={path ? "link" : undefined}
      disabled={!path}
      onPress={() => path && router.push(hrefOf(path) as never)}
      className="min-h-16 flex-row items-center gap-3 rounded-2xl px-2.5 py-2 active:bg-surface-2"
    >
      <View>
        <View
          className={`size-11 items-center justify-center rounded-2xl border-2 border-ink ${tint}`}
        >
          <Text className="text-2xl">{line.emoji}</Text>
        </View>
        {person && (
          <View className="absolute -right-1.5 -bottom-1.5">
            <UserFace link={false} user={person} size="xs" />
          </View>
        )}
      </View>
      <View className="min-w-0 flex-1">
        <View className="flex-row items-center gap-1.5">
          <Text numberOfLines={2} className={`shrink font-black ${ink}`}>
            {line.title}
          </Text>
          {line.marks.map((mark) => {
            const Icon = MARKS[mark];
            return (
              <Icon
                key={mark}
                size={14}
                color={colors["ink-soft"]}
                accessibilityLabel={t(`countdown.${mark}`)}
              />
            );
          })}
        </View>
        {line.detail ? (
          <Text numberOfLines={2} className="text-sm text-ink-soft">
            {line.detail}
          </Text>
        ) : null}
      </View>
      {count ? (
        <Text className={`text-xs font-black ${ink}`}>
          {count.lead ? `${count.lead} ` : ""}
          <Text className="text-2xl">{count.number}</Text>
          {count.unit ? ` ${count.unit}` : ""}
        </Text>
      ) : state ? (
        <Text className="max-w-32 text-right text-sm font-black text-ink">{state}</Text>
      ) : null}
    </Pressable>
  );
}
