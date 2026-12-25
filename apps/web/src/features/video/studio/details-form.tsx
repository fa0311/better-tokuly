import { useStore } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { common } from "@tokuly/api";
import {
  chapterAtMoment,
  DESCRIPTION_MAX,
  type DetailsDraft,
  MAX_CHAPTERS,
  MAX_TAGS,
  normalizeTag,
  TITLE_MAX,
  validateChapters,
} from "@tokuly/core/video";
import { GAME_MAX, gameRule, videoDescriptionRule, videoTitleRule } from "@tokuly/core/video/rules";
import { Clock, Plus, X } from "lucide-react";
import { type KeyboardEvent, useEffect, useId, useState } from "react";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { Button } from "#/components/ui/button";
import { Choice, ChoiceGroup } from "#/components/ui/choice-chips";
import { FieldRow } from "#/components/ui/field";
import { type FormTextField, reasonOf, withForm } from "#/components/ui/form";
import { SelectField } from "#/components/ui/select";
import { SwitchRow } from "#/components/ui/switch";
import { cn } from "#/lib/cn";
import { isInputMethodKey } from "#/lib/input-method";
import { useTranslation } from "#/lib/use-translation";
import { videoClient, videoKeys } from "../api";
import { CircleField, LockedNote } from "../audience";
import { CATEGORIES, VIDEO_VISIBILITIES } from "../labels";
import { FormSection } from "./shared";

const NO_CATEGORY = "0";

/**
 * The details of a video: title and description, tags, genre and game,
 * chapters, who may see it, and the switches (age restriction, comments,
 * telling subscribers).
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
      <div className="flex flex-col gap-5">
        <FormSection title={t("studio.editor.basics")}>
          <form.AppField
            name="title"
            validators={{
              onChange: ({ value }) =>
                value.trim() ? reasonOf(videoTitleRule, value) : t("studio.editor.titleRequired"),
            }}
          >
            {(field) => (
              <field.TextField
                namespace="video"
                label={t("studio.editor.title")}
                maxLength={TITLE_MAX}
                placeholder={t("studio.editor.titlePlaceholder")}
              />
            )}
          </form.AppField>
          <form.AppField name="description" validators={{ onChange: videoDescriptionRule }}>
            {(field) => (
              <field.TextArea
                namespace="video"
                label={t("studio.editor.description")}
                maxLength={DESCRIPTION_MAX}
                placeholder={t("studio.editor.descriptionPlaceholder")}
                hint={t("studio.editor.descriptionHint")}
              />
            )}
          </form.AppField>

          <TagsField tags={draft.tags} onChange={(tags) => form.setFieldValue("tags", tags)} />
          <FieldRow className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label={t("studio.editor.category")}
              value={String(draft.category)}
              onChange={(value) => form.setFieldValue("category", Number(value))}
              options={[
                { value: NO_CATEGORY, label: t("studio.editor.noCategory") },
                ...CATEGORIES.map((entry) => ({
                  value: String(entry.value),
                  label: `${entry.emoji} ${t(`category.${entry.key}`)}`,
                })),
              ]}
            />
            <form.AppField name="game" validators={{ onChange: gameRule }}>
              {(field) => <GameField game={field.state.value} field={field} />}
            </form.AppField>
          </FieldRow>
        </FormSection>

        <FormSection title={t("studio.chapters.title")} lead={t("studio.chapters.lead")}>
          <form.AppField name="chapters" mode="array">
            {(list) => (
              <>
                {chapters.length === 0 && (
                  <p className="text-sm text-ink-faint">{t("studio.chapters.empty")}</p>
                )}
                <ol className="flex flex-col gap-2">
                  {chapters.map((_, index) => (
                    <li key={index} data-testid="chapter-row">
                      <FieldRow className="flex items-center gap-2">
                        <form.AppField
                          name={`chapters[${index}].time`}
                          validators={{ onChangeListenTo: times, onChange: wrongIn("time", index) }}
                        >
                          {(field) => (
                            <field.TextField
                              className="w-20 shrink-0"
                              aria-label={t("studio.chapters.time", { index: index + 1 })}
                              inputMode="numeric"
                              placeholder="0:00"
                            />
                          )}
                        </form.AppField>
                        <form.AppField
                          name={`chapters[${index}].title`}
                          validators={{
                            onChangeListenTo: times,
                            onChange: wrongIn("title", index),
                          }}
                        >
                          {(field) => (
                            <field.TextField
                              className="min-w-0 flex-1"
                              aria-label={t("studio.chapters.name", { index: index + 1 })}
                              maxLength={100}
                              placeholder={t("studio.chapters.namePlaceholder")}
                            />
                          )}
                        </form.AppField>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={t("studio.chapters.remove", { index: index + 1 })}
                          onClick={() => list.removeValue(index)}
                        >
                          <X className="size-4" />
                        </Button>
                      </FieldRow>
                    </li>
                  ))}
                </ol>
                {chapters.length < MAX_CHAPTERS && (
                  <Button
                    variant="secondary"
                    className="self-start"
                    icon={here ? <Clock className="size-4" /> : <Plus className="size-4" />}
                    onClick={() => {
                      // Without a player the next row starts ten seconds after the last one.
                      const at = playerTime ? playerTime() : chapters.length * 10;
                      const { index, row } = chapterAtMoment(chapters, at);
                      list.insertValue(index, row);
                    }}
                  >
                    {here ? t("studio.chapters.addHere") : t("studio.chapters.add")}
                  </Button>
                )}
              </>
            )}
          </form.AppField>
        </FormSection>

        <FormSection title={t("studio.editor.audience")} lead={t("studio.editor.audienceLead")}>
          <ChoiceGroup
            label={t("studio.editor.audience")}
            value={draft.visibility}
            onChange={(visibility) => form.setFieldValue("visibility", visibility)}
            className="flex flex-col gap-2"
          >
            {VIDEO_VISIBILITIES.map((option) => {
              const Icon = option.icon;
              const selected = draft.visibility === option.value;
              return (
                <Choice
                  key={option.value}
                  value={option.value}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition-colors",
                    selected
                      ? "border-ink bg-brand-soft"
                      : "border-line bg-surface hover:border-ink-faint",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-10 shrink-0 place-items-center rounded-xl border-2 border-ink",
                      selected ? "bg-brand text-on-brand" : "bg-surface-2",
                    )}
                  >
                    <Icon className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-black">{t(`visibility.${option.key}`)}</span>
                    <span className="block text-sm text-ink-soft">
                      {t(`visibility.${option.key}Hint`)}
                    </span>
                  </span>
                </Choice>
              );
            })}
          </ChoiceGroup>
          {draft.visibility === common.Visibility.CIRCLE && (
            <CircleField
              label={t("visibility.circlePick")}
              emptyText={t("visibility.circleNone")}
              missingText={t("visibility.circleMissing")}
              value={draft.circleId}
              onChange={(circleId) => form.setFieldValue("circleId", circleId)}
            />
          )}
          {draft.visibility === common.Visibility.FRIENDS && (
            <SwitchRow
              label={t("studio.editor.allowLink")}
              hint={t("studio.editor.allowLinkHint")}
              checked={draft.allowLink}
              onChange={(value) => form.setFieldValue("allowLink", value)}
            />
          )}
          <LockedNote text={t("visibility.lockedNote")} />
        </FormSection>

        <FormSection title={t("studio.editor.options")}>
          <div className="-mx-2 -my-2">
            <SwitchRow
              label={t("studio.editor.comments")}
              hint={t("studio.editor.commentsHint")}
              checked={draft.commentsEnabled}
              onChange={(value) => form.setFieldValue("commentsEnabled", value)}
            />
            <SwitchRow
              label={t("studio.editor.notify")}
              hint={t("studio.editor.notifyHint")}
              checked={draft.notifySubscribers}
              onChange={(value) => form.setFieldValue("notifySubscribers", value)}
            />
            <AdultsOnlySwitch
              checked={draft.adultsOnly}
              onChange={(value) => form.setFieldValue("adultsOnly", value)}
            />
          </div>
        </FormSection>
      </div>
    );
  },
});

/** Tags as chips: Enter, a comma or a space adds what was typed; Backspace on an empty field takes the last one off. */
function TagsField({ tags, onChange }: { tags: string[]; onChange(tags: string[]): void }) {
  const { t } = useTranslation("video");
  const id = useId();
  const [text, setText] = useState("");
  const add = (input: string) => {
    const next = input
      .split(/[,、\s]+/)
      .map(normalizeTag)
      .filter((tag) => tag && !tags.includes(tag));
    setText("");
    if (next.length > 0) onChange([...tags, ...new Set(next)].slice(0, MAX_TAGS));
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // While an input method is composing (Japanese), Enter confirms the conversion, not the tag.
    if (isInputMethodKey(event)) return;
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      add(text);
    } else if (event.key === "Backspace" && !text && tags.length > 0) {
      onChange(tags.slice(0, -1));
    }
  };
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="px-1 text-sm font-bold text-ink-soft">
        {t("studio.editor.tags")}
      </label>
      <div className="flex min-h-12 flex-wrap items-center gap-1.5 rounded-control border-2 border-line bg-surface px-2 py-1.5 focus-within:border-brand">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex h-8 items-center gap-0.5 rounded-full bg-surface-2 pr-1 pl-3 text-sm font-bold"
          >
            #{tag}
            <button
              type="button"
              aria-label={t("studio.editor.removeTag", { tag })}
              className="grid size-6 place-items-center rounded-full hover:bg-surface-3"
              onClick={() => onChange(tags.filter((existing) => existing !== tag))}
            >
              <X className="size-3.5" />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={text}
          disabled={tags.length >= MAX_TAGS}
          maxLength={60}
          placeholder={tags.length === 0 ? t("studio.editor.tagsPlaceholder") : ""}
          className="h-8 min-w-24 flex-1 bg-transparent px-2 text-[15px] outline-none placeholder:text-ink-faint"
          onChange={(event) => setText(event.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => text.trim() && add(text)}
        />
      </div>
      <p className="px-1 text-xs text-ink-faint">
        {t("studio.editor.tagsHint", { count: tags.length, max: MAX_TAGS })}
      </p>
    </div>
  );
}

/** The game being played, with titles other creators used offered while typing. */
function GameField({ game, field }: { game: string; field: { TextField: typeof FormTextField } }) {
  const { t } = useTranslation("video");
  const listId = useId();
  const [query, setQuery] = useState(game);
  useEffect(() => {
    const timer = setTimeout(() => setQuery(game.trim()), 250);
    return () => clearTimeout(timer);
  }, [game]);
  const suggestions = useQuery({
    queryKey: videoKeys.games(query),
    queryFn: () => videoClient().suggestGames({ query, limit: 8 }),
    staleTime: 60_000,
  });
  return (
    <>
      <field.TextField
        namespace="video"
        label={t("studio.editor.game")}
        maxLength={GAME_MAX}
        list={listId}
        autoComplete="off"
        placeholder={t("studio.editor.gamePlaceholder")}
      />
      <datalist id={listId}>
        {suggestions.data?.games.map((title) => (
          <option key={title} value={title} />
        ))}
      </datalist>
    </>
  );
}
