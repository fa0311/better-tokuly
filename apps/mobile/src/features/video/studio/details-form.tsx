import { useQuery } from "@tanstack/react-query";
import { common, social, type video } from "@tokuly/api";
import { circleKeys, isCloseFriends } from "@tokuly/core/friends";
import {
  CATEGORIES,
  type ChapterDraft,
  DESCRIPTION_MAX,
  type DetailsDraft,
  MAX_CHAPTERS,
  MAX_TAGS,
  normalizeTag,
  offeredVisibilities,
  TITLE_MAX,
  VIDEO_VISIBILITIES,
  validateChapters,
  videoKeys,
  withChapterAt,
} from "@tokuly/core/video";
import { Clock, Lock, Plus, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, TextInput, View } from "react-native";
import { Button } from "#/components/button";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { Section, Spinner } from "#/components/page";
import { TextField } from "#/components/text-field";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { videoClient } from "../data";

const NO_CATEGORY = "0";

/**
 * The details of a video, as the web's form: title and description, tags,
 * genre and game, chapters, who may see it, and the switches (comments,
 * telling subscribers, age restriction).
 */
export function DetailsForm({
  draft,
  onChange,
  durationSeconds,
  playerTime,
}: {
  draft: DetailsDraft;
  onChange(draft: DetailsDraft): void;
  durationSeconds: number;
  /** The preview player's position, for "add a chapter here"; undefined while there is no player. */
  playerTime?: () => number;
}) {
  const { t } = useTranslation("video");
  const set = <K extends keyof DetailsDraft>(key: K, value: DetailsDraft[K]) =>
    onChange({ ...draft, [key]: value });
  // Under 16 nothing open to everyone is offered (what a video has stays).
  const limited = useMe()?.publicPostingLimited ?? false;
  const visibilities = offeredVisibilities(
    VIDEO_VISIBILITIES,
    (option) => option.value,
    limited,
    draft.visibility,
  );

  return (
    <View className="gap-5">
      <Section title={t("studio.editor.basics")}>
        <View className="gap-4 p-4">
          <TextField
            testID="editor-title"
            label={t("studio.editor.title")}
            value={draft.title}
            maxLength={TITLE_MAX}
            placeholder={t("studio.editor.titlePlaceholder")}
            error={draft.title.trim() ? undefined : t("studio.editor.titleRequired")}
            onChangeText={(text) => set("title", text)}
          />
          <TextField
            testID="editor-description"
            label={t("studio.editor.description")}
            value={draft.description}
            maxLength={DESCRIPTION_MAX}
            multiline
            placeholder={t("studio.editor.descriptionPlaceholder")}
            hint={t("studio.editor.descriptionHint")}
            onChangeText={(text) => set("description", text)}
          />
          <TagsField tags={draft.tags} onChange={(tags) => set("tags", tags)} />
          <GameField game={draft.game} onChange={(game) => set("game", game)} />
        </View>
        <SelectField
          testID="editor-category"
          label={t("studio.editor.category")}
          value={String(draft.category)}
          onChange={(value) => set("category", Number(value) as video.VideoCategory)}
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
          <ChaptersField
            chapters={draft.chapters}
            durationSeconds={durationSeconds}
            playerTime={playerTime}
            onChange={(chapters) => set("chapters", chapters)}
          />
        </View>
      </Section>

      <Section title={t("studio.editor.audience")} lead={t("studio.editor.audienceLead")}>
        <View className="gap-2 p-3" accessibilityRole="radiogroup">
          {visibilities.map((option) => {
            const selected = draft.visibility === option.value;
            return (
              <Pressable
                key={option.value}
                testID={`editor-visibility-${option.key}`}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                onPress={() => set("visibility", option.value)}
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
          <CircleField value={draft.circleId} onChange={(circleId) => set("circleId", circleId)} />
        )}
        {draft.visibility === common.Visibility.FRIENDS && (!limited || draft.allowLink) && (
          <SwitchRow
            testID="editor-allow-link"
            label={t("studio.editor.allowLink")}
            hint={t("studio.editor.allowLinkHint")}
            value={draft.allowLink}
            onChange={(value) => set("allowLink", value)}
          />
        )}
        <LockedNote />
      </Section>

      <Section title={t("studio.editor.options")}>
        <SwitchRow
          testID="editor-comments"
          label={t("studio.editor.comments")}
          hint={t("studio.editor.commentsHint")}
          value={draft.commentsEnabled}
          onChange={(value) => set("commentsEnabled", value)}
        />
        <SwitchRow
          testID="editor-notify"
          label={t("studio.editor.notify")}
          hint={t("studio.editor.notifyHint")}
          value={draft.notifySubscribers}
          onChange={(value) => set("notifySubscribers", value)}
        />
        <SwitchRow
          testID="editor-age"
          label={t("studio.editor.ageRestricted")}
          hint={t("studio.editor.ageRestrictedHint")}
          value={draft.ageRestricted}
          onChange={(value) => set("ageRestricted", value)}
        />
      </Section>
    </View>
  );
}

/** What a locked account's audiences come down to, under an audience choice. */
export function LockedNote() {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  return (
    <View className="flex-row items-start gap-2 px-4 py-3">
      <Lock size={14} color={colors["ink-faint"]} style={{ marginTop: 2 }} />
      <Text className="flex-1 text-xs leading-4 text-ink-faint">{t("visibility.lockedNote")}</Text>
    </View>
  );
}

const circleClient = () => api().service(social.CircleService);

/** One of the caller's own circles, for the CIRCLE audience. */
export function CircleField({ value, onChange }: { value: string; onChange(id: string): void }) {
  const { t } = useTranslation("video");
  const circles = useQuery({
    queryKey: circleKeys.list,
    queryFn: async () => (await circleClient().listCircles({})).circles,
  });
  if (circles.isPending) return <Spinner />;
  const custom = (circles.data ?? []).filter((circle) => !isCloseFriends(circle));
  const known = custom.some((circle) => circle.id === value);
  if (circles.isError || custom.length === 0)
    return (
      <Text testID="editor-circle-none" className="px-4 py-3 text-sm text-ink-soft">
        {circles.isError ? errorMessage(circles.error) : t("visibility.circleNone")}
      </Text>
    );
  return (
    <>
      <SelectField
        testID="editor-circle"
        label={t("visibility.circlePick")}
        value={known ? value : ""}
        onChange={onChange}
        options={custom.map((circle) => ({
          value: circle.id,
          label: `${circle.emoji} ${circle.name}`,
        }))}
      />
      {value && !known && (
        <Text accessibilityRole="alert" className="px-4 pb-3 text-sm text-danger">
          {t("visibility.circleMissing")}
        </Text>
      )}
    </>
  );
}

/** Tags as chips: the keyboard's done key, a comma or a space adds what was typed. */
function TagsField({ tags, onChange }: { tags: string[]; onChange(tags: string[]): void }) {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const [text, setText] = useState("");
  const add = (input: string) => {
    const next = input
      .split(/[,、\s]+/)
      .map(normalizeTag)
      .filter((tag) => tag && !tags.includes(tag));
    setText("");
    if (next.length > 0) onChange([...tags, ...new Set(next)].slice(0, MAX_TAGS));
  };
  return (
    <View className="gap-1.5">
      <Text className="px-1 text-sm font-bold text-ink-soft">{t("studio.editor.tags")}</Text>
      <View className="min-h-12 flex-row flex-wrap items-center gap-1.5 rounded-control border-2 border-line bg-surface px-2 py-1.5">
        {tags.map((tag) => (
          <View
            key={tag}
            testID="editor-tag"
            className="h-8 flex-row items-center gap-0.5 rounded-full bg-surface-2 pr-1 pl-3"
          >
            <Text className="text-sm font-bold text-ink">#{tag}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("studio.editor.removeTag", { tag })}
              hitSlop={6}
              onPress={() => onChange(tags.filter((existing) => existing !== tag))}
              className="size-6 items-center justify-center rounded-full"
            >
              <X size={14} color={colors["ink-soft"]} />
            </Pressable>
          </View>
        ))}
        <TextInput
          testID="editor-tags"
          accessibilityLabel={t("studio.editor.tags")}
          value={text}
          editable={tags.length < MAX_TAGS}
          maxLength={60}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="done"
          submitBehavior="submit"
          placeholder={tags.length === 0 ? t("studio.editor.tagsPlaceholder") : ""}
          placeholderTextColor={colors["ink-faint"]}
          className="h-8 min-w-24 flex-1 px-2 text-[15px] text-ink"
          onChangeText={(next) => (/[,、\s]$/.test(next) ? add(next) : setText(next))}
          onSubmitEditing={() => add(text)}
          onBlur={() => text.trim() && add(text)}
        />
      </View>
      <Text className="px-1 text-xs text-ink-faint">
        {t("studio.editor.tagsHint", { count: tags.length, max: MAX_TAGS })}
      </Text>
    </View>
  );
}

/** The game being played, with titles other creators used offered while typing. */
function GameField({ game, onChange }: { game: string; onChange(game: string): void }) {
  const { t } = useTranslation("video");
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
      <TextField
        testID="editor-game"
        label={t("studio.editor.game")}
        value={game}
        maxLength={100}
        autoCorrect={false}
        placeholder={t("studio.editor.gamePlaceholder")}
        onChangeText={onChange}
        onFocus={() => setFocused(true)}
      />
      {focused && offered.length > 0 && (
        <View className="flex-row flex-wrap gap-1.5">
          {offered.map((title) => (
            <Pressable
              key={title}
              testID="editor-game-suggestion"
              accessibilityRole="button"
              onPress={() => onChange(title)}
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

/** Chapters as rows of a start time and a name; each row says what is wrong with it, if anything. */
function ChaptersField({
  chapters,
  durationSeconds,
  playerTime,
  onChange,
}: {
  chapters: ChapterDraft[];
  durationSeconds: number;
  playerTime?: () => number;
  onChange(chapters: ChapterDraft[]): void;
}) {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const errors = validateChapters(chapters, durationSeconds);
  const patch = (key: string, change: Partial<ChapterDraft>) =>
    onChange(
      chapters.map((chapter) => (chapter.key === key ? { ...chapter, ...change } : chapter)),
    );
  // Without a player the next row starts ten seconds after the last one.
  const addAt = () =>
    onChange(withChapterAt(chapters, playerTime ? playerTime() : chapters.length * 10));
  const here = Boolean(playerTime) && chapters.length > 0;

  return (
    <>
      {chapters.length === 0 && (
        <Text className="text-sm text-ink-faint">{t("studio.chapters.empty")}</Text>
      )}
      {chapters.map((chapter, index) => {
        const error = errors[index];
        const timeWrong = error !== undefined && error !== null && error !== "title";
        return (
          <View key={chapter.key} testID="chapter-row" className="gap-1">
            <View className="flex-row items-center gap-2">
              <TextInput
                testID={`chapter-time-${index}`}
                accessibilityLabel={t("studio.chapters.time", { index: index + 1 })}
                value={chapter.time}
                keyboardType="numbers-and-punctuation"
                placeholder="0:00"
                placeholderTextColor={colors["ink-faint"]}
                className={`h-11 w-20 rounded-control border-2 bg-surface px-2 text-center font-bold text-ink ${
                  timeWrong ? "border-danger" : "border-line"
                }`}
                onChangeText={(time) => patch(chapter.key, { time })}
              />
              <TextInput
                testID={`chapter-name-${index}`}
                accessibilityLabel={t("studio.chapters.name", { index: index + 1 })}
                value={chapter.title}
                maxLength={100}
                placeholder={t("studio.chapters.namePlaceholder")}
                placeholderTextColor={colors["ink-faint"]}
                className={`h-11 min-w-0 flex-1 rounded-control border-2 bg-surface px-3 text-ink ${
                  error === "title" ? "border-danger" : "border-line"
                }`}
                onChangeText={(title) => patch(chapter.key, { title })}
              />
              <Pressable
                testID={`chapter-remove-${index}`}
                accessibilityRole="button"
                accessibilityLabel={t("studio.chapters.remove", { index: index + 1 })}
                hitSlop={6}
                onPress={() =>
                  onChange(chapters.filter((existing) => existing.key !== chapter.key))
                }
                className="size-9 items-center justify-center rounded-full active:bg-surface-2"
              >
                <X size={16} color={colors["ink-soft"]} />
              </Pressable>
            </View>
            {error && (
              <Text accessibilityRole="alert" className="px-1 text-sm text-danger">
                {t(`studio.chapters.errors.${error}`)}
              </Text>
            )}
          </View>
        );
      })}
      {chapters.length < MAX_CHAPTERS && (
        <View className="items-start">
          <Button
            testID="chapter-add"
            variant="secondary"
            size="sm"
            icon={
              here ? <Clock size={16} color={colors.ink} /> : <Plus size={16} color={colors.ink} />
            }
            onPress={addAt}
          >
            {here ? t("studio.chapters.addHere") : t("studio.chapters.add")}
          </Button>
        </View>
      )}
    </>
  );
}
