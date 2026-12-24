import {
  type Catalog,
  customChoice,
  type EmojiChoice,
  findEmoji,
  searchEmoji,
  type UnicodeTable,
  unicodeChoice,
} from "@tokuly/core/emoji";
import { Search, Star, X } from "lucide-react-native";
import { type ReactNode, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  FlatList,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { EmptyState, Spinner } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { tilesAcross, useLayout } from "#/lib/layout";
import { useTheme } from "#/lib/theme";
import { useCatalog } from "./catalog";
import { NS, recordEmojiUse, useDeck, useRecentEmoji } from "./data";
import { EmojiImage } from "./emoji-image";
import { useUnicodeTable } from "./unicode";

/** Seven in a row on a phone. */
const TILES = { phone: 7, tile: 60 };
/** The rail's first tab: the deck and the ones used last. */
const HOME = "home";
/** Recently used ones shown under the deck, as on the web. */
const RECENT_SHOWN = 24;

/**
 * Which emoji a place takes, as the web's picker names them. Unicode ones
 * unless `unicode` is false; custom ones (`:name:`) unless `custom` is false;
 * sensitive custom ones unless `hideSensitive`; and with `only`, just those
 * (a subject that carries as many different emoji as it may can only gain
 * one that is there).
 */
export interface EmojiOffer {
  unicode?: boolean;
  custom?: boolean;
  hideSensitive?: boolean;
  /** As written in text: `:name:` or the character, in the order shown. */
  only?: readonly string[];
}

/** Whether `choice` is one `offer` takes. */
export function offers(offer: EmojiOffer, choice: EmojiChoice): boolean {
  if (choice.kind === "custom") {
    if (offer.custom === false) return false;
    if (offer.hideSensitive && choice.custom.sensitive) return false;
  } else if (offer.unicode === false) return false;
  return !offer.only || offer.only.includes(choice.emoji);
}

/**
 * An emoji as written in text, as a choice: a custom one from the catalogue
 * (none once it left it), a Unicode one by its name in the table when it has
 * one there.
 */
export function choiceOf(
  catalog: Catalog,
  unicode: UnicodeTable | undefined,
  emoji: string,
): EmojiChoice | undefined {
  if (emoji.startsWith(":")) {
    const found = findEmoji(catalog, emoji);
    return found ? customChoice(found) : undefined;
  }
  if (!emoji) return undefined;
  const found = unicode?.all.find((entry) => entry.emoji === emoji);
  return found ? unicodeChoice(found) : { kind: "unicode", emoji, name: emoji };
}

const choicesOf = (
  catalog: Catalog,
  unicode: UnicodeTable | undefined,
  items: readonly { emoji: string }[] | undefined,
): EmojiChoice[] =>
  (items ?? []).flatMap((item) => {
    const choice = choiceOf(catalog, unicode, item.emoji);
    return choice ? [choice] : [];
  });

type Line =
  | { key: string; title: string; section: string }
  | { key: string; emojis: EmojiChoice[]; section: string };

/** A section of the panel, and the tab of the rail that shows it (its icon there, if it leads the tab). */
interface Section {
  key: string;
  tab: string;
  title: string;
  icon: ReactNode;
  emojis: EmojiChoice[];
}

const rows = (section: string, emojis: EmojiChoice[], columns: number): Line[] =>
  Array.from({ length: Math.ceil(emojis.length / columns) }, (_, index) => ({
    key: `${section}:${index}`,
    section,
    emojis: emojis.slice(index * columns, index * columns + columns),
  }));

const linesOf = (sections: Section[], columns: number): Line[] =>
  sections.flatMap((section) => [
    { key: `${section.key}:title`, title: section.title, section: section.key },
    ...rows(section.key, section.emojis, columns),
  ]);

/**
 * The emoji to choose from, as the web's picker: a search by name and alias
 * (Japanese and English) over everything offered, or the deck and the ones
 * used last, the custom categories and CLDR's Unicode groups, with a rail
 * that jumps to each; with `only`, just those. `selected` ones (the
 * reactions the viewer already gave) are lit. Holding an emoji shows its
 * name underneath. `onPick` gets the tapped one.
 */
export function EmojiPanel({
  onPick,
  selected,
  ...offer
}: EmojiOffer & {
  onPick(choice: EmojiChoice): void;
  selected?: readonly string[];
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const catalog = useCatalog();
  const unicode = useUnicodeTable(offer.unicode !== false);
  const deck = useDeck();
  const recent = useRecentEmoji();
  const [query, setQuery] = useState("");
  const [held, setHeld] = useState<EmojiChoice | null>(null);
  const [tab, setTab] = useState(HOME);
  const { width } = useLayout();
  const columns = tilesAcross(width - 24, TILES);
  const cell = Math.floor((width - 24) / columns);
  const { custom, hideSensitive, only } = offer;
  const withUnicode = offer.unicode !== false;

  const sections = useMemo((): Section[] => {
    const offered = { unicode: withUnicode, custom, hideSensitive, only };
    const allowed = (choices: EmojiChoice[]) => choices.filter((choice) => offers(offered, choice));
    const found: Section[] = [];
    const add = (key: string, title: string, icon: ReactNode, emojis: EmojiChoice[], tab = key) => {
      const shown = allowed(emojis);
      if (shown.length > 0) found.push({ key, tab, title, icon, emojis: shown });
    };
    if (query.trim()) {
      const customs = custom === false ? [] : catalog.emojis;
      add("found", t("picker.results"), null, searchEmoji(query, customs, unicode?.all ?? [], 96));
      return found;
    }
    if (only) {
      add(
        "only",
        t("picker.onlyThese"),
        null,
        choicesOf(
          catalog,
          unicode,
          only.map((emoji) => ({ emoji })),
        ),
      );
      return found;
    }
    const star = <Star size={18} color={colors["ink-soft"]} />;
    add("deck", t("picker.deck"), star, choicesOf(catalog, unicode, deck.data?.items), HOME);
    add(
      "recent",
      t("picker.recent"),
      found.length === 0 ? star : null,
      choicesOf(catalog, unicode, recent.data).slice(0, RECENT_SHOWN),
      HOME,
    );
    const byCategory = new Map<string, EmojiChoice[]>();
    for (const entry of catalog.emojis)
      byCategory.set(entry.category, [
        ...(byCategory.get(entry.category) ?? []),
        customChoice(entry),
      ]);
    const customTab = (key: string, title: string, emojis: EmojiChoice[]) => {
      // The rail shows an emoji of the category that everyone may see as it is.
      const face = emojis.find((choice) => choice.kind === "custom" && !choice.custom.sensitive);
      add(
        key,
        title,
        face?.kind === "custom" ? <EmojiImage entry={face.custom} size={20} /> : null,
        emojis,
      );
    };
    for (const category of catalog.categories)
      customTab(`c-${category.name}`, category.name, byCategory.get(category.name) ?? []);
    customTab(
      "c-",
      t(catalog.categories.length > 0 ? "picker.uncategorized" : "picker.custom"),
      byCategory.get("") ?? [],
    );
    for (const group of unicode?.groups ?? [])
      add(
        `u-${group.key}`,
        group.name,
        <Text className="text-lg">{group.icon}</Text>,
        group.emoji.map(unicodeChoice),
      );
    return found;
  }, [
    query,
    catalog,
    unicode,
    deck.data,
    recent.data,
    withUnicode,
    custom,
    hideSensitive,
    only,
    colors,
    t,
  ]);

  // Searching or `only` shows everything found; otherwise the rail's tab, as the web's picker.
  const rail = sections.filter((section) => section.icon !== null);
  const searching = query.trim() !== "" || only !== undefined;
  const shownTab = rail.some((section) => section.tab === tab) ? tab : (rail[0]?.tab ?? "");
  const lines = useMemo(
    () =>
      linesOf(
        searching ? sections : sections.filter((section) => section.tab === shownTab),
        columns,
      ),
    [sections, searching, shownTab, columns],
  );
  const lit = useMemo(() => new Set(selected), [selected]);
  const loading =
    catalog.emojis.length === 0 && (withUnicode ? !unicode : catalog.status !== "error");

  return (
    <View className="flex-1">
      <View className="mx-3 mb-2 h-10 flex-row items-center gap-2 rounded-full bg-surface-2 px-3">
        <Search size={16} color={colors["ink-faint"]} />
        <TextInput
          testID="emoji-search"
          value={query}
          onChangeText={setQuery}
          placeholder={t("picker.search")}
          placeholderTextColor={colors["ink-faint"]}
          accessibilityLabel={t("picker.search")}
          autoCapitalize="none"
          autoCorrect={false}
          className="flex-1 text-base text-ink"
        />
        {query !== "" && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("picker.clear")}
            hitSlop={8}
            onPress={() => setQuery("")}
          >
            <X size={16} color={colors["ink-soft"]} />
          </Pressable>
        )}
      </View>
      {!searching && rail.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          className="grow-0"
          contentContainerClassName="gap-0.5 px-2 pb-1"
          accessibilityRole="tablist"
        >
          {rail.map((section) => {
            const active = section.tab === shownTab;
            return (
              <Pressable
                key={section.key}
                testID={`emoji-tab-${section.tab}`}
                accessibilityRole="tab"
                accessibilityLabel={section.title}
                accessibilityState={{ selected: active }}
                onPress={() => setTab(section.tab)}
                className={`h-9 min-w-10 items-center justify-center rounded-xl px-1.5 ${
                  active ? "bg-brand-soft" : "opacity-70"
                }`}
              >
                {section.icon}
              </Pressable>
            );
          })}
        </ScrollView>
      )}
      {loading ? (
        <Spinner />
      ) : catalog.status === "error" && lines.length === 0 && !query ? (
        <EmptyState emoji="😵" title={t("browse.error")} body={t("browse.errorBody")} />
      ) : lines.length === 0 ? (
        <EmptyState
          emoji="🔍"
          title={query ? t("picker.noResults") : t("browse.empty")}
          body={query ? undefined : t("browse.emptyBody")}
        />
      ) : (
        <FlatList
          key={searching ? "found" : shownTab}
          data={lines}
          keyExtractor={(line) => line.key}
          keyboardShouldPersistTaps="handled"
          contentContainerClassName="px-3 pb-4"
          initialNumToRender={12}
          renderItem={({ item: line }) =>
            "title" in line ? (
              <Text className="px-1 pt-3 pb-1 text-xs font-black text-ink-soft" numberOfLines={1}>
                {line.title}
              </Text>
            ) : (
              <View className="flex-row" style={{ height: cell }}>
                {line.emojis.map((choice) => {
                  const on = lit.has(choice.emoji);
                  return (
                    <Pressable
                      key={choice.emoji}
                      testID={`emoji-${choice.kind === "custom" ? choice.name : choice.emoji}`}
                      accessibilityRole="button"
                      accessibilityLabel={choice.kind === "custom" ? choice.emoji : choice.name}
                      accessibilityState={{ selected: on }}
                      onPress={() => onPick(choice)}
                      onLongPress={() => setHeld(choice)}
                      style={{ width: cell, height: cell }}
                      className={`items-center justify-center rounded-xl ${
                        on ? "bg-brand-soft" : "active:bg-surface-2"
                      }`}
                    >
                      {choice.kind === "custom" ? (
                        <EmojiImage entry={choice.custom} size={cell - 14} />
                      ) : (
                        <Text style={{ fontSize: Math.round((cell - 14) * 0.8) }}>
                          {choice.emoji}
                        </Text>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            )
          }
        />
      )}
      <View
        testID="emoji-held"
        className="h-9 flex-row items-center gap-2 border-t-2 border-line px-4"
      >
        {held ? (
          <>
            {held.kind === "custom" ? (
              <EmojiImage entry={held.custom} size={22} />
            ) : (
              <Text className="text-lg">{held.emoji}</Text>
            )}
            <Text className="shrink font-bold text-ink" numberOfLines={1}>
              {held.kind === "custom" ? held.emoji : held.name === held.emoji ? "" : held.name}
            </Text>
            {held.kind === "custom" && held.custom.aliases.length > 0 && (
              <Text className="shrink text-xs text-ink-faint" numberOfLines={1}>
                {held.custom.aliases.slice(0, 4).join(" · ")}
              </Text>
            )}
          </>
        ) : (
          <Text className="text-xs font-bold text-ink-faint" numberOfLines={1}>
            {t("picker.holdHint")}
          </Text>
        )}
      </View>
    </View>
  );
}

/**
 * The emoji picker, from the bottom of the screen: custom and Unicode emoji
 * as `offer` says (both unless told otherwise). For writing it stays open so
 * several can be added in a row; with `once` (a reaction) a pick closes it.
 * What is picked counts as used ("recently used", popularity). `onPick` gets
 * `:name:` or the character.
 */
export function EmojiPicker({
  visible,
  onPick,
  onClose,
  once = false,
  title,
  selected,
  ...offer
}: EmojiOffer & {
  visible: boolean;
  onPick(code: string): void;
  onClose(): void;
  once?: boolean;
  /** The sheet's title: what the pick is for. */
  title?: string;
  /** Lit: the reactions already given, which a pick takes back. */
  selected?: readonly string[];
}) {
  const { t } = useTranslation(NS);
  const { t: tc } = useTranslation("common");
  const { height } = useWindowDimensions();
  return (
    <Sheet visible={visible} onClose={onClose} testID="emoji-picker">
      <View className="-mx-2 flex-shrink" style={{ height: Math.round(height * 0.6) }}>
        <View className="flex-row items-center justify-between px-4 pb-2">
          <Text className="shrink text-base font-black text-ink" numberOfLines={1}>
            {title ?? t("picker.title")}
          </Text>
          <Pressable
            testID="emoji-picker-done"
            accessibilityRole="button"
            onPress={onClose}
            className="rounded-full bg-surface-2 px-3 py-1.5"
          >
            <Text className="text-sm font-black text-ink">{tc("actions.close")}</Text>
          </Pressable>
        </View>
        {visible && (
          <EmojiPanel
            {...offer}
            selected={selected}
            onPick={(choice) => {
              recordEmojiUse([choice.emoji]);
              if (once) onClose();
              onPick(choice.emoji);
            }}
          />
        )}
      </View>
    </Sheet>
  );
}
