import {
  insideWords,
  isTogetherKind,
  TOGETHER_KINDS,
  type TogetherEntry,
  type TogetherKindId,
  togetherChips,
  togetherEntries,
} from "@tokuly/core/spaces";
import { askToJoin } from "@tokuly/core/spaces/joining";
import { type Href, router } from "expo-router";
import { LogIn } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { useHeld } from "#/components/held";
import { useNameOf } from "#/components/identity";
import { NotRead, notRead } from "#/components/page";
import { hrefOf } from "#/features/navigation/destinations";
import { sticker, useTheme } from "#/lib/theme";
import { useTogether } from "./data";
import { Faces } from "./parts";

/**
 * Everything that is open now with somebody the person knows inside, whatever kind of place it is:
 * rooms, hangouts, study rooms, watch parties and group calls, one card each; the chips leave one kind.
 */
export function TogetherList({
  kind,
  onKind,
}: {
  kind: TogetherKindId | undefined;
  onKind(kind: TogetherKindId | undefined): void;
}) {
  const { t } = useTranslation("spaces");
  const together = useTogether();
  useHeld(together);
  const entries = togetherEntries(together.data ?? []);
  const chips = togetherChips(entries);
  const shown = kind ? entries.filter((entry) => entry.kind === kind) : entries;
  return (
    <View testID="spaces-together" className="gap-3 pb-6">
      <Heading>{t("together.title")}</Heading>
      {notRead(together) ? (
        <NotRead query={together} namespace="spaces" compact />
      ) : (
        <>
          <ChoiceChips
            testID="together-kind"
            label={t("together.filter")}
            value={kind ?? "all"}
            onChange={(next) => onKind(isTogetherKind(next) ? next : undefined)}
            options={[
              { value: "all", label: t("together.all") },
              ...TOGETHER_KINDS.map(({ id, emoji }) => ({
                value: id,
                label: `${emoji} ${t(`together.kinds.${id}`)}`,
                badge: chips.find((chip) => chip.id === id)?.count,
              })),
            ]}
          />
          {shown.map((entry) => (
            <TogetherCard key={entry.place.id} entry={entry} />
          ))}
          {shown.length === 0 && (
            <Text className="rounded-card border-2 border-dashed border-line px-4 py-10 text-center text-sm font-bold text-ink-faint">
              {t("together.nobody")}
            </Text>
          )}
        </>
      )}
    </View>
  );
}

/** One place, the same card for every kind: what it is, who is in it, one button to join. */
export function TogetherCard({ entry }: { entry: TogetherEntry }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("spaces");
  const { colors } = useTheme();
  const { place, kind, emoji, people } = entry;
  const inside = insideWords(entry);
  const title = place.title || t(`together.kinds.${kind}`);
  const href = hrefOf(place.path);
  const open = () => router.push(href as Href);
  return (
    <Pressable
      testID={`together-${kind}`}
      accessibilityRole="link"
      accessibilityLabel={title}
      onPress={open}
      className="gap-3 rounded-card bg-surface p-4"
      style={sticker(colors)}
    >
      <View className="flex-row items-center gap-3">
        <View className="size-12 items-center justify-center rounded-2xl bg-lime">
          <Text className="text-2xl">{emoji}</Text>
        </View>
        <View className="flex-1">
          <Text className="text-xs font-bold text-ink-soft">{t(`together.kinds.${kind}`)}</Text>
          {/* Drawn by hand: the name of a room on its card. */}
          <Text numberOfLines={1} className="text-lg font-black text-ink">
            {title}
          </Text>
        </View>
      </View>
      <View className="flex-row items-center gap-2">
        <Faces users={people} max={3} />
        <Text numberOfLines={1} className="flex-1 text-xs font-bold text-ink-soft">
          {t(inside.key, { name: nameOf({ user: people[0] }), count: inside.count })}
        </Text>
        <Button
          testID={`together-join-${kind}`}
          size="sm"
          variant={place.joined ? "secondary" : "primary"}
          icon={<LogIn size={14} color={place.joined ? colors.ink : colors["on-brand"]} />}
          onPress={() => {
            if (!place.joined) askToJoin(place.id, href.replace(/[?#].*$/, ""));
            open();
          }}
        >
          {t(place.joined ? "together.open" : "together.join")}
        </Button>
      </View>
    </Pressable>
  );
}
