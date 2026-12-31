import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ask, type MessageInitShape, toMillis } from "@tokuly/api";
import { askKeys } from "@tokuly/core/ask";
import { ASK_ANSWERS } from "@tokuly/core/ask/answers";
import {
  BOX_PROMPT_FIELD_OF_REASON,
  boxPromptRule,
  MUTED_WORDS_FIELD_OF_REASON,
  mutedWordsFit,
  mutedWordsRule,
} from "@tokuly/core/ask/rules";
import { Plus, X } from "lucide-react";
import { useLeaveGuard } from "#/components/leave-guard";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { FieldRow } from "#/components/ui/field";
import { reasonOf, showRefusal, useAppForm } from "#/components/ui/form";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { SelectField } from "#/components/ui/select";
import { SwitchRow } from "#/components/ui/switch";
import { compactAge } from "#/lib/format";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { boxClient, useSenderBlocks, useSettings } from "./api";
import { BOX_PROMPT_MAX, MUTED_WORD_MAX, MUTED_WORDS_MAX, parseMutedWords } from "./model";
import { Counter, toastError } from "./parts";

type SettingsChange = MessageInitShape<typeof ask.UpdateSettingsRequestSchema>;

/** Settings of the question box, the word filter, compliment polls, and the list of blocked senders. */
export function SettingsScreen() {
  const { t } = useTranslation("ask");
  const queryClient = useQueryClient();
  const settingsQuery = useSettings();
  const settings = settingsQuery.data;

  // Switches flip at once; the server's answer (or a failure) settles what is shown.
  const update = useMutation({
    mutationFn: async (change: SettingsChange) =>
      (await boxClient().updateSettings(change)).settings!,
    onSuccess: (saved) => {
      queryClient.setQueryData(askKeys.settings, saved);
      void queryClient.invalidateQueries({ queryKey: ["ask", "box"] });
    },
    onError: () => void queryClient.invalidateQueries({ queryKey: askKeys.settings }),
  });
  /** A change of a switch or a choice, whose refusal is a toast; a form says its own (`mutateAsync`). */
  const change = (settings: SettingsChange) => update.mutate(settings, { onError: toastError });
  const flip =
    (field: "boxOpen" | "allowSigned" | "allowImages" | "inPolls" | "allowHints") =>
    (value: boolean) => {
      queryClient.setQueryData<ask.Settings>(askKeys.settings, (known) =>
        known ? { ...known, [field]: value } : known,
      );
      change({ [field]: value });
    };

  if (!settings) {
    return (
      <Page title={t("settings.title")} back="/ask">
        <NotRead query={settingsQuery} namespace="ask" loading={<Skeleton className="h-64" />} />
      </Page>
    );
  }

  return (
    <Page title={t("settings.title")} back="/ask">
      <Heading oneLine className="mb-3 px-1">
        {t("settings.box")}
      </Heading>
      <Card className="flex flex-col gap-3 p-3">
        <SwitchRow
          label={t("hub.openSwitch")}
          hint={t("hub.openHint")}
          checked={settings.boxOpen}
          onChange={flip("boxOpen")}
        />
        <PromptField
          key={settings.boxPrompt}
          saved={settings.boxPrompt}
          onSave={(boxPrompt) => update.mutateAsync({ boxPrompt })}
        />
        <SelectField
          className="px-3"
          label={t("settings.audience")}
          value={settings.audience === ask.AskerAudience.SIGNED_IN ? "signedIn" : "friends"}
          onChange={(value) => {
            const audience =
              value === "signedIn" ? ask.AskerAudience.SIGNED_IN : ask.AskerAudience.FRIENDS;
            queryClient.setQueryData<ask.Settings>(askKeys.settings, (known) =>
              known ? { ...known, audience } : known,
            );
            change({ audience });
          }}
          options={[
            {
              value: "friends",
              label: t("settings.audienceFriends"),
              hint: t("settings.audienceFriendsHint"),
            },
            {
              value: "signedIn",
              label: t("settings.audienceSignedIn"),
              hint: t("settings.audienceSignedInHint"),
            },
          ]}
        />
        <p className="px-3 pb-2 text-xs text-ink-soft">{t("settings.fewFriends")}</p>
        <SwitchRow
          label={t("settings.allowSigned")}
          hint={t("settings.allowSignedHint")}
          checked={settings.allowSigned}
          onChange={flip("allowSigned")}
        />
        <SwitchRow
          label={t("settings.allowImages")}
          hint={t("settings.allowImagesHint")}
          checked={settings.allowImages}
          onChange={flip("allowImages")}
        />
      </Card>

      <Heading oneLine className="mt-7 mb-3 px-1">
        {t("settings.filter")}
      </Heading>
      <Card>
        <MutedWords
          words={settings.mutedWords}
          onChange={(words) => update.mutateAsync({ mutedWords: { words } })}
        />
      </Card>

      <Heading oneLine className="mt-7 mb-3 px-1">
        {t("settings.polls")}
      </Heading>
      <Card className="p-3">
        <SwitchRow
          label={t("settings.inPolls")}
          hint={t("settings.inPollsHint")}
          checked={settings.inPolls}
          onChange={flip("inPolls")}
        />
        <SwitchRow
          label={t("settings.allowHints")}
          hint={t("settings.allowHintsHint")}
          checked={settings.allowHints}
          onChange={flip("allowHints")}
        />
      </Card>

      <Heading oneLine className="mt-7 mb-3 px-1">
        {t("settings.blocks")}
      </Heading>
      <SenderBlocks />
    </Page>
  );
}

/** The line above the box. Saved with its button (or Enter), not on every key. */
function PromptField({
  saved,
  onSave,
}: {
  saved: string;
  onSave(prompt: string): Promise<unknown>;
}) {
  const { t } = useTranslation("ask");
  const form = useAppForm({
    defaultValues: { prompt: saved },
    onSubmit: async ({ value, formApi }) => {
      try {
        await onSave(value.prompt.trim());
        say(ASK_ANSWERS, "settings.promptSaved");
      } catch (error) {
        showRefusal(formApi, error, BOX_PROMPT_FIELD_OF_REASON, "ask");
      }
    },
  });
  const typed = useStore(form.store, (state) => state.values.prompt.trim());
  const guard = useLeaveGuard(typed !== saved);
  return (
    <form.AppForm>
      <form.Form className="flex flex-col items-end gap-2 px-3 sm:flex-row sm:items-start">
        <form.AppField name="prompt" validators={{ onChange: boxPromptRule }}>
          {(field) => (
            <field.TextField
              className="w-full min-w-0 sm:flex-1"
              namespace="ask"
              live
              label={t("settings.promptLabel")}
              placeholder={t("settings.promptPlaceholder")}
              hint={
                <span className="flex justify-between gap-2">
                  <span>{t("settings.promptHint")}</span>
                  <Counter text={typed} max={BOX_PROMPT_MAX} />
                </span>
              }
            />
          )}
        </form.AppField>
        <form.SubmitButton
          className="sm:mt-[1.85rem]"
          variant="secondary"
          disabled={typed === saved}
        >
          {t("actions.save", { ns: "common" })}
        </form.SubmitButton>
      </form.Form>
      {guard.question}
    </form.AppForm>
  );
}

/** The owner's word filter: chips that can be taken out, and a field to add more (several at once, separated by commas). */
function MutedWords({
  words,
  onChange,
}: {
  words: string[];
  onChange(words: string[]): Promise<unknown>;
}) {
  const { t } = useTranslation("ask");
  const form = useAppForm({
    defaultValues: { words: "" },
    onSubmit: async ({ value, formApi }) => {
      const added = parseMutedWords(value.words).filter((word) => !words.includes(word));
      try {
        if (added.length > 0) await onChange([...words, ...added]);
        formApi.reset();
      } catch (error) {
        showRefusal(formApi, error, MUTED_WORDS_FIELD_OF_REASON, "ask");
      }
    },
  });
  const typed = useStore(form.store, (state) => state.values.words.trim() !== "");
  const problem = (text: string) => {
    if (reasonOf(mutedWordsRule, text)) return t("settings.filterTooLong", { max: MUTED_WORD_MAX });
    return mutedWordsFit(words, text)
      ? undefined
      : t("settings.filterTooMany", { max: MUTED_WORDS_MAX });
  };

  return (
    <div>
      <p className="text-sm leading-relaxed text-ink-soft">{t("settings.filterLead")}</p>
      <form.AppForm>
        <form.Form className="mt-3">
          <FieldRow className="flex gap-2">
            <form.AppField name="words" validators={{ onChange: ({ value }) => problem(value) }}>
              {(field) => (
                <field.TextField
                  className="min-w-0 flex-1"
                  namespace="ask"
                  aria-label={t("settings.filter")}
                  placeholder={t("settings.filterPlaceholder")}
                />
              )}
            </form.AppField>
            <form.SubmitButton
              variant="secondary"
              className="mt-0.5"
              icon={<Plus className="size-4" />}
              disabled={!typed}
            >
              {t("settings.filterAdd")}
            </form.SubmitButton>
          </FieldRow>
        </form.Form>
      </form.AppForm>
      {words.length === 0 ? (
        // As tall as a row of words: the first one moves nothing below it.
        <p className="mt-3 flex min-h-8 items-center text-sm font-bold text-ink-faint">
          {t("settings.filterEmpty")}
        </p>
      ) : (
        <ul className="mt-3 flex flex-wrap gap-2" data-testid="muted-words">
          {words.map((word) => (
            <li
              key={word}
              className="inline-flex items-center gap-1 rounded-full bg-surface-2 py-1 pr-1 pl-3 text-sm font-bold"
            >
              {word}
              <button
                type="button"
                aria-label={t("settings.filterRemove", { word })}
                onClick={() => onChange(words.filter((known) => known !== word)).catch(toastError)}
                className="grid size-6 place-items-center rounded-full hover:bg-surface-3"
              >
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Blocks of unnamed senders: what each was made from, never who. */
function SenderBlocks() {
  const { t, i18n } = useTranslation("ask");
  const queryClient = useQueryClient();
  const query = useSenderBlocks();
  const blocks = query.data?.pages.flatMap((page) => page.blocks) ?? [];
  const unblock = useMutation({
    mutationFn: (blockId: string) => boxClient().unblockSender({ blockId }),
    onSuccess: () => say(ASK_ANSWERS, "settings.unblocked"),
    onError: toastError,
    onSettled: () => queryClient.invalidateQueries({ queryKey: askKeys.blocks }),
  });
  const SOURCES: Record<number, string> = {
    [ask.BlockSource.QUESTION]: t("settings.source.question"),
    [ask.BlockSource.PROMPT_RESPONSE]: t("settings.source.response"),
    [ask.BlockSource.FLAME]: t("settings.source.flame"),
  };

  return (
    <div>
      <p className="mb-3 px-1 text-sm leading-relaxed text-ink-soft">{t("settings.blocksLead")}</p>
      {notRead(query) ? (
        <NotRead query={query} compact loading={<Skeleton className="h-16" />} />
      ) : blocks.length === 0 ? (
        <EmptyState compact emoji="🕊️" title={t("settings.blocksEmpty")} />
      ) : (
        <ul className="flex flex-col gap-1 rounded-card bg-surface p-2" data-testid="sender-blocks">
          {blocks.map((block) => (
            <li key={block.id}>
              <Row
                title={block.preview}
                note={`${SOURCES[block.source] ?? ""} · ${compactAge(i18n, toMillis(block.createdAt))}`}
              >
                <Button
                  size="sm"
                  variant="secondary"
                  loading={unblock.isPending && unblock.variables === block.id}
                  onClick={() => unblock.mutate(block.id)}
                >
                  {t("settings.unblock")}
                </Button>
              </Row>
            </li>
          ))}
          <LoadMore query={query} />
        </ul>
      )}
    </div>
  );
}
