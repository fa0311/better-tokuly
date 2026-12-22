import { useQuery } from "@tanstack/react-query";
import { create, identity, maxItems } from "@tokuly/api";
import { audiencesOf } from "@tokuly/core/profile";
import { TAG_NAME_MAX, tagNameRule } from "@tokuly/core/profile/rules";
import { X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import * as v from "valibot";
import { Button } from "#/components/button";
import { SelectField } from "#/components/form-rows";
import { Section } from "#/components/page";
import { profileClient } from "#/lib/api";
import { useTheme } from "#/lib/theme";
import { AudienceRow, NS, type PartProps, RuleField, SaveBar, useSavePart } from "./shared";

const MAX_TAGS = maxItems(identity.ProfileTagListSchema, "items") ?? Infinity;
const CATEGORIES = [
  "MUSIC",
  "GAMES",
  "FOOD",
  "ANIME_MANGA",
  "SPORTS",
  "MOVIES_TV",
  "BOOKS",
  "FASHION",
  "OTHER",
] as const;
type Category = (typeof CATEGORIES)[number];

const draftOf = (extras: identity.ProfileExtras) => ({
  audience: audiencesOf(extras).tags,
  tags: extras.tags.map(({ category, name }) => ({ category, name })),
});

/** 好きなもの: chips by category, typed or picked from what others wrote. */
export function TagsPart({ extras }: PartProps) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const [draft, setDraft] = useState(() => draftOf(extras));
  const [category, setCategory] = useState<Category>("MUSIC");
  const [name, setName] = useState("");
  const [tried, setTried] = useState(false);
  const save = useSavePart({ extras }, (saved) => setDraft(draftOf(saved)));
  const suggestions = useQuery({
    queryKey: ["identity", "tag-suggestions", category, name.trim()],
    queryFn: async () =>
      (
        await profileClient().suggestProfileTags({
          category: identity.ProfileTagCategory[category],
          query: name.trim(),
        })
      ).suggestions,
    staleTime: 60_000,
  });
  const full = draft.tags.length >= MAX_TAGS;
  const add = (typed: string) => {
    const tag = { category: identity.ProfileTagCategory[category], name: typed.trim() };
    setDraft((now) =>
      now.tags.some((other) => other.category === tag.category && other.name === tag.name)
        ? now
        : { ...now, tags: [...now.tags, tag] },
    );
  };
  const addTyped = () => {
    setTried(true);
    if (full || !v.is(tagNameRule, name)) return;
    add(name);
    setName("");
    setTried(false);
  };
  return (
    <Section title={t("tags.title")} lead={t("tags.lead")}>
      {draft.tags.length > 0 && (
        <View className="flex-row flex-wrap gap-2 p-4">
          {draft.tags.map((tag) => (
            <Pressable
              key={`${tag.category}-${tag.name}`}
              testID={`book-tag-${tag.name}`}
              accessibilityRole="button"
              accessibilityLabel={t("tags.remove", { name: tag.name })}
              onPress={() =>
                setDraft((now) => ({ ...now, tags: now.tags.filter((other) => other !== tag) }))
              }
              className="h-10 flex-row items-center gap-1.5 rounded-full bg-surface-2 px-3 active:opacity-70"
            >
              <Text className="text-xs text-ink-soft">
                {t(`category.${identity.ProfileTagCategory[tag.category]}`)}
              </Text>
              <Text className="text-sm font-bold text-ink">{tag.name}</Text>
              <X size={14} color={colors["ink-soft"]} />
            </Pressable>
          ))}
        </View>
      )}
      <SelectField<Category>
        testID="book-tag-category"
        label={t("tags.category")}
        value={category}
        options={CATEGORIES.map((value) => ({ value, label: t(`category.${value}`) }))}
        onChange={setCategory}
      />
      <View className="gap-3 border-b border-line p-4">
        <RuleField
          testID="book-tag-name"
          rule={tagNameRule}
          tried={tried}
          label={t("tags.name")}
          value={name}
          onChangeText={setName}
          maxLength={TAG_NAME_MAX}
          returnKeyType="done"
          submitBehavior="submit"
          onSubmitEditing={addTyped}
        />
        <Button testID="book-tag-add" variant="secondary" disabled={full} onPress={addTyped}>
          {t("tags.add")}
        </Button>
        {(suggestions.data?.length ?? 0) > 0 && (
          <View className="gap-2">
            <Text className="px-1 text-xs font-bold text-ink-soft">{t("tags.suggestions")}</Text>
            <View className="flex-row flex-wrap gap-2">
              {suggestions.data?.slice(0, 10).map((suggestion) => (
                <Pressable
                  key={suggestion.name}
                  testID={`book-tag-suggestion-${suggestion.name}`}
                  accessibilityRole="button"
                  disabled={full}
                  onPress={() => add(suggestion.name)}
                  className="h-10 flex-row items-center gap-1 rounded-full border-2 border-line px-3 active:bg-surface-2"
                >
                  <Text className="text-sm font-bold text-ink">{suggestion.name}</Text>
                  <Text className="text-xs text-ink-soft">{suggestion.count}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}
      </View>
      <AudienceRow
        testID="book-audience-tags"
        what={t("tags.title")}
        value={draft.audience}
        onChange={(audience) => setDraft((now) => ({ ...now, audience }))}
      />
      <SaveBar
        testID="book-tags-save"
        saving={save.isPending}
        onPress={() =>
          save.mutate({
            patch: { tags: create(identity.ProfileTagListSchema, { items: draft.tags }) },
            audiences: { tags: draft.audience },
          })
        }
      />
    </Section>
  );
}
