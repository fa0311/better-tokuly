import { useStore } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { common, type video } from "@tokuly/api";
import {
  CATEGORIES,
  chapterAtMoment,
  DESCRIPTION_MAX,
  type DetailsDraft,
  MAX_CHAPTERS,
  MAX_TAGS,
  normalizeTag,
  TITLE_MAX,
  VIDEO_VISIBILITIES,
  validateChapters,
  videoKeys,
} from "@tokuly/core/video";
import { GAME_MAX, gameRule, videoDescriptionRule, videoTitleRule } from "@tokuly/core/video/rules";
import { Clock, Plus, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { Button } from "#/components/button";
import { ChipsField } from "#/components/chips-field";
import { FormTextField, reasonOf, useFieldContext, withForm } from "#/components/form";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { Section } from "#/components/page";
import { FieldRow } from "#/components/text-field";
import { useTheme } from "#/lib/theme";
import { CircleField, LockedNote } from "../audience";
import { videoClient } from "../data";

const NO_CATEGORY = "0";

/**
 * The details of a video, as the web's form: title and description, tags,
 * genre and game, chapters, who may see it, and the switches (comments,
 * telling subscribers, age restriction).
 */
export const DetailsForm = withForm({
  defaultValues: {} as DetailsDraft,
  props: {} as {
    durationSeconds: number;
    /** The preview player's position, for "add a chapter here"; undefined while there is no player. */
    playerTime?: () => number;
  },
  render: function Details({ form, durationSeconds, playerTime }) {
    const { t } = useTranslation("video");
    const { colors } = useTheme();
    const draft = useStore(form.store, (state) => state.values);
    const { chapters } = draft;
    const here = playerTime !== undefined && chapters.length > 0;
    // What is wrong with a row is about the rows before it too: a changed time has all looked at.
    const times = chapters.map((_, index) => `chapters[${index}].time` as const);
    /** The problem of a row, for the one of its two fields it is about. */
    const wrongIn =
      (part: "time" | "title", index: number) =>
      ({ fieldApi }: { fieldApi: { form: { state: { values: DetailsDraft } } } }) => {
        const rows = fieldApi.form.state.values.chapters;
        const error = validateChapters(rows, durationSeconds)[index];
        return error && (error === "title") === (part === "title")
          ? t(`studio.chapters.errors.${error}`)
          : undefined;
      };

    return (
      <View className="gap-5">
        <Section title={t("studio.editor.basics")}>
          <View className="gap-4 p-4">
            <form.AppField
              name="title"
              validators={{
                onChange: ({ value }) =>
                  value.trim() ? reasonOf(videoTitleRule, value) : t("studio.editor.titleRequired"),
              }}
            >
              {(field) => (
                <field.TextField
                  live
                  namespace="video"
                  testID="editor-title"
                  label={t("studio.editor.title")}
                  maxLength={TITLE_MAX}
                  placeholder={t("studio.editor.titlePlaceholder")}
                />
              )}
            </form.AppField>
            <form.AppField name="description" validators={{ onChange: videoDescriptionRule }}>
              {(field) => (
                <field.TextField
                  namespace="video"
                  testID="editor-description"
                  label={t("studio.editor.description")}
                  maxLength={DESCRIPTION_MAX}
                  multiline
                  placeholder={t("studio.editor.descriptionPlaceholder")}
                  hint={t("studio.editor.descriptionHint")}
                />
              )}
            </form.AppField>
            <ChipsField
              testID="editor-tags"
              chipTestID="editor-tag"
              label={t("studio.editor.tags")}
              hint={t("studio.editor.tagsHint", { count: draft.tags.length, max: MAX_TAGS })}
              placeholder={t("studio.editor.tagsPlaceholder")}
              items={draft.tags}
              max={MAX_TAGS}
              show={(tag) => `#${tag}`}
              removeLabel={(tag) => t("studio.editor.removeTag", { tag })}
              add={(typed) => {
                const next = typed
                  .split(/[,、\s]+/)
                  .map(normalizeTag)
                  .filter(Boolean);
                form.setFieldValue(
                  "tags",
                  [...new Set([...draft.tags, ...next])].slice(0, MAX_TAGS),
                );
              }}
              onRemove={(tag) =>
                form.setFieldValue(
                  "tags",
                  draft.tags.filter((existing) => existing !== tag),
                )
              }
            />
            <form.AppField name="game" validators={{ onChange: gameRule }}>
              {() => <GameField />}
            </form.AppField>
          </View>
          <SelectField
            testID="editor-category"
            label={t("studio.editor.category")}
            value={String(draft.category)}
            onChange={(value) =>
              form.setFieldValue("category", Number(value) as video.VideoCategory)
            }
            options={[
              { value: NO_CATEGORY, label: t("studio.editor.noCategory") },
              ...CATEGORIES.map((entry) => ({
                value: String(entry.value),
                label: `${entry.emoji} ${t(`category.${entry.key}`)}`,
              })),
            ]}
          />
        </Section>

        <Section title={t("studio.chapters.title")} lead={t("studio.chapters.lead")}>
          <View className="gap-3 p-4">
            <form.AppField name="chapters" mode="array">
              {(list) => (
                <>
                  {chapters.length === 0 && (
                    <Text className="text-sm text-ink-faint">{t("studio.chapters.empty")}</Text>
                  )}
                  {chapters.map((_, index) => (
                    <View key={index} testID="chapter-row">
                      <FieldRow className="flex-row items-center gap-2">
                        <View className="w-24">
                          <form.AppField
                            name={`chapters[${index}].time`}
                            validators={{
                              onChangeListenTo: times,
                              onChange: wrongIn("time", index),
                            }}
                          >
                            {(field) => (
                              <field.TextField
                                testID={`chapter-time-${index}`}
                                label={t("studio.chapters.time", { index: index + 1 })}
                                labelHidden
                                keyboardType="numbers-and-punctuation"
                                placeholder="0:00"
                              />
                            )}
                          </form.AppField>
                        </View>
                        <View className="min-w-0 flex-1">
                          <form.AppField
                            name={`chapters[${index}].title`}
                            validators={{
                              onChangeListenTo: times,
                              onChange: wrongIn("title", index),
                            }}
                          >
                            {(field) => (
                              <field.TextField
                                testID={`chapter-name-${index}`}
                                label={t("studio.chapters.name", { index: index + 1 })}
                                labelHidden
                                maxLength={100}
                                placeholder={t("studio.chapters.namePlaceholder")}
                              />
                            )}
                          </form.AppField>
                        </View>
                        <Pressable
                          testID={`chapter-remove-${index}`}
                          accessibilityRole="button"
                          accessibilityLabel={t("studio.chapters.remove", { index: index + 1 })}
                          hitSlop={6}
                          onPress={() => void list.removeValue(index)}
                          className="size-9 items-center justify-center rounded-full active:bg-surface-2"
                        >
                          <X size={16} color={colors["ink-soft"]} />
                        </Pressable>
                      </FieldRow>
                    </View>
                  ))}
                  {chapters.length < MAX_CHAPTERS && (
                    <View className="items-start">
                      <Button
                        testID="chapter-add"
                        variant="secondary"
                        size="sm"
                        icon={
                          here ? (
                            <Clock size={16} color={colors.ink} />
                          ) : (
                            <Plus size={16} color={colors.ink} />
                          )
                        }
                        onPress={() => {
                          // Without a player the next row starts ten seconds after the last one.
                          const at = playerTime ? playerTime() : chapters.length * 10;
                          const { index, row } = chapterAtMoment(chapters, at);
                          void list.insertValue(index, row);
                        }}
                      >
                        {here ? t("studio.chapters.addHere") : t("studio.chapters.add")}
                      </Button>
                    </View>
                  )}
                </>
              )}
            </form.AppField>
          </View>
        </Section>

        <Section title={t("studio.editor.audience")} lead={t("studio.editor.audienceLead")}>
          <View className="gap-2 p-3" accessibilityRole="radiogroup">
            {VIDEO_VISIBILITIES.map((option) => {
              const selected = draft.visibility === option.value;
              return (
                <Pressable
                  key={option.value}
                  testID={`editor-visibility-${option.key}`}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  onPress={() => form.setFieldValue("visibility", option.value)}
                  className={`rounded-2xl border-2 p-3 ${
                    selected ? "border-ink bg-brand-soft" : "border-line bg-surface"
                  }`}
                >
                  <Text className="font-black text-ink">{t(`visibility.${option.key}`)}</Text>
                  <Text className="text-sm text-ink-soft">{t(`visibility.${option.key}Hint`)}</Text>
                </Pressable>
              );
            })}
          </View>
          {draft.visibility === common.Visibility.CIRCLE && (
            <CircleField
              value={draft.circleId}
              onChange={(circleId) => form.setFieldValue("circleId", circleId)}
            />
          )}
          {draft.visibility === common.Visibility.FRIENDS && (
            <SwitchRow
              testID="editor-allow-link"
              label={t("studio.editor.allowLink")}
              hint={t("studio.editor.allowLinkHint")}
              value={draft.allowLink}
              onChange={(value) => form.setFieldValue("allowLink", value)}
            />
          )}
          <LockedNote text={t("visibility.lockedNote")} />
        </Section>

        <Section title={t("studio.editor.options")}>
          <SwitchRow
            testID="editor-comments"
            label={t("studio.editor.comments")}
            hint={t("studio.editor.commentsHint")}
            value={draft.commentsEnabled}
            onChange={(value) => form.setFieldValue("commentsEnabled", value)}
          />
          <SwitchRow
            testID="editor-notify"
            label={t("studio.editor.notify")}
            hint={t("studio.editor.notifyHint")}
            value={draft.notifySubscribers}
            onChange={(value) => form.setFieldValue("notifySubscribers", value)}
          />
          <AdultsOnlySwitch
            value={draft.adultsOnly}
            onChange={(value) => form.setFieldValue("adultsOnly", value)}
          />
        </Section>
      </View>
    );
  },
});

/** The game being played, with titles other creators used offered while typing. */
function GameField() {
  const { t } = useTranslation("video");
  const field = useFieldContext<string>();
  const game = useStore(field.store, (state) => state.value);
  const [query, setQuery] = useState(game);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setQuery(game.trim()), 250);
    return () => clearTimeout(timer);
  }, [game]);
  const suggestions = useQuery({
    queryKey: videoKeys.games(query),
    queryFn: () => videoClient().suggestGames({ query, limit: 8 }),
    staleTime: 60_000,
    enabled: focused,
  });
  const offered = (suggestions.data?.games ?? []).filter((title) => title !== game.trim());
  return (
    <View className="gap-2">
      <FormTextField
        namespace="video"
        testID="editor-game"
        label={t("studio.editor.game")}
        maxLength={GAME_MAX}
        autoCorrect={false}
        placeholder={t("studio.editor.gamePlaceholder")}
        onFocus={() => setFocused(true)}
      />
      {focused && offered.length > 0 && (
        <View className="flex-row flex-wrap gap-1.5">
          {offered.map((title) => (
            <Pressable
              key={title}
              testID="editor-game-suggestion"
              accessibilityRole="button"
              onPress={() => field.handleChange(title)}
              className="h-8 justify-center rounded-full bg-surface-2 px-3 active:bg-surface-3"
            >
              <Text className="text-sm font-bold text-ink">{title}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}
