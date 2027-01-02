import { useStore } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { type common, identity, maxItems } from "@tokuly/api";
import { audiencesOf, TAG_CATEGORIES } from "@tokuly/core/profile";
import { TAG_NAME_MAX, tagNameRule } from "@tokuly/core/profile/rules";
import { X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { goesOn, SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { SelectField } from "#/components/form-rows";
import { useUnsavedForm } from "#/components/leave-guard";
import { Section } from "#/components/page";
import { profileClient } from "#/lib/api";
import { useTheme } from "#/lib/theme";
import { AudienceRow, NS, type PartProps, SaveBar, usePart } from "./shared";

const MAX_TAGS = maxItems(identity.ProfileTagListSchema, "items") ?? Infinity;
type Category = (typeof TAG_CATEGORIES)[number];

const valuesOf = (extras: identity.ProfileExtras) => ({
  audience: audiencesOf(extras).tags,
  tags: extras.tags.map(({ category, name }) => ({ category, name })),
});

/** 好きなもの: chips by category, typed or picked from what others wrote. */
export function TagsPart({ extras }: PartProps) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const { base, save } = usePart({ extras });
  const form = useAppForm({
    defaultValues: valuesOf(base),
    onSubmit: async ({ value, formApi }) => {
      try {
        const stored = await save({ tags: value.tags }, { tags: value.audience });
        if (stored) goesOn(formApi, value, valuesOf(stored));
      } catch (error) {
        showRefusal(formApi, error, {}, NS);
      }
    },
  });
  const { submitting } = useSubmitting(form);
  useUnsavedForm(useStore(form.store, (state) => !state.isDefaultValue));
  const tags = useStore(form.store, (state) => state.values.tags);
  const full = tags.length >= MAX_TAGS;
  const [category, setCategory] = useState<Category>("MUSIC");
  const add = (typed: string) => {
    const tag = { category: identity.ProfileTagCategory[category], name: typed.trim() };
    if (tags.some((other) => other.category === tag.category && other.name === tag.name)) return;
    form.pushFieldValue("tags", tag);
  };
  // Adding one is a form of its own: a name, by its rule.
  const adder = useAppForm({
    defaultValues: { name: "" },
    onSubmit: ({ value, formApi }) => {
      if (full) return;
      add(value.name);
      formApi.reset();
    },
  });
  const name = useStore(adder.store, (state) => state.values.name);
  // Unread is quiet: a tag is typed as well without suggestions.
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
  return (
    <Section title={t("tags.title")} lead={t("tags.lead")}>
      <SentFields sending={submitting} className="">
        {tags.length > 0 && (
          <View className="flex-row flex-wrap gap-2 p-4">
            {tags.map((tag, index) => (
              <Pressable
                key={`${tag.category}-${tag.name}`}
                testID={`book-tag-${tag.name}`}
                accessibilityRole="button"
                accessibilityLabel={t("tags.remove", { name: tag.name })}
                onPress={() => form.removeFieldValue("tags", index)}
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
          options={TAG_CATEGORIES.map((value) => ({ value, label: t(`category.${value}`) }))}
          onChange={setCategory}
        />
        <View className="gap-3 border-b border-line p-4">
          <adder.AppField name="name" validators={{ onChange: tagNameRule }}>
            {(field) => (
              <field.TextField
                sends
                namespace={NS}
                testID="book-tag-name"
                label={t("tags.name")}
                maxLength={TAG_NAME_MAX}
                returnKeyType="done"
              />
            )}
          </adder.AppField>
          <adder.AppForm>
            <adder.SubmitButton testID="book-tag-add" variant="secondary" disabled={full}>
              {t("tags.add")}
            </adder.SubmitButton>
          </adder.AppForm>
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
        <form.AppField name="audience">
          {(field) => (
            <field.Control>
              {(audience: common.Visibility, change) => (
                <AudienceRow
                  testID="book-audience-tags"
                  what={t("tags.title")}
                  value={audience}
                  onChange={change}
                />
              )}
            </field.Control>
          )}
        </form.AppField>
      </SentFields>
      <form.AppForm>
        <SaveBar>
          <form.SubmitButton testID="book-tags-save">{t("save")}</form.SubmitButton>
        </SaveBar>
      </form.AppForm>
    </Section>
  );
}
