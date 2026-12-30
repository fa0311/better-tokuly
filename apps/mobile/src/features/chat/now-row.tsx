import type { common } from "@tokuly/api";
import { nowChips, type TogetherKindId } from "@tokuly/core/spaces";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text, useWindowDimensions, View } from "react-native";
import { UserFace, useNameOf } from "#/components/identity";
import { itemsOf, useFollowedThreads } from "#/features/community/data";
import { FreeRow } from "#/features/plans/free/strip";
import { useTogether } from "#/features/spaces/data";

/**
 * What goes on now with the people one talks with, over the conversations: a chip for each kind of
 * place somebody is in, which leads to its cards in ルーム, one for followed threads with news, and
 * who is free. One row of one height, whatever is in it (`FreeRow`).
 */
export function NowRow() {
  const nameOf = useNameOf();
  const { t } = useTranslation("spaces");
  // Unread is quiet: both are said beside the conversations, and have screens of their own.
  const together = useTogether();
  // Unread is quiet: as above.
  const followed = useFollowedThreads();
  const chips = nowChips(together.data ?? []);
  const threads = itemsOf(followed.data).filter((thread) => thread.viewer?.unread);
  const pill = ({
    id,
    emoji,
    count,
    people,
  }: {
    id: TogetherKindId;
    emoji: string;
    count: number;
    people: common.UserSummary[];
  }) => {
    const kind = t(`together.kinds.${id}`);
    const name = nameOf({ user: people[0] });
    const more = people.length - 1;
    return (
      <Pill
        key={id}
        testID={`now-${id}`}
        emoji={emoji}
        title={kind}
        count={count}
        text={more > 0 ? `${name} +${more}` : name}
        label={
          more > 0
            ? t("together.chipMore", { kind, name, count: more })
            : t("together.chip", { kind, name })
        }
        user={people[0]}
        onPress={() => router.push(`/spaces?kind=${id}`)}
      />
    );
  };
  return (
    <FreeRow waiting={together.isLoading || followed.isLoading}>
      {chips.length + threads.length > 0 && (
        <>
          {chips.map(pill)}
          {threads.length > 0 && (
            <Pill
              testID="now-threads"
              emoji="🧵"
              title={t("together.threads")}
              count={threads.length}
              text={t("together.threadsNew")}
              onPress={() => router.push("/communities")}
            />
          )}
        </>
      )}
    </FreeRow>
  );
}

function Pill({
  testID,
  emoji,
  title,
  count,
  text,
  label,
  user,
  onPress,
}: {
  testID: string;
  emoji: string;
  title: string;
  count: number;
  text: string;
  /** What is read aloud, where it is more than the words. */
  label?: string;
  user?: common.UserSummary;
  onPress(): void;
}) {
  // As tall as the row's own.
  const height = 48 * Math.max(1, useWindowDimensions().fontScale);
  return (
    <Pressable
      testID={testID}
      accessibilityRole="link"
      accessibilityLabel={label}
      onPress={onPress}
      style={{ height }}
      className="max-w-64 flex-row items-center gap-2 rounded-full border-2 border-line bg-surface px-3 active:bg-surface-2"
    >
      <Text className="text-lg">{emoji}</Text>
      <View className="shrink">
        <Text numberOfLines={1} className="text-sm font-black text-ink">
          {count > 1 ? `${title} ${count}` : title}
        </Text>
        <Text numberOfLines={1} className="text-[11px] font-bold text-ink-soft">
          {text}
        </Text>
      </View>
      {user && <UserFace user={user} size="xs" link={false} />}
    </Pressable>
  );
}
