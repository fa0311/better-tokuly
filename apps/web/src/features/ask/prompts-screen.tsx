import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { askKeys, PROMPT_DURATIONS, PROMPT_MAX, type PromptDuration } from "@tokuly/core/ask";
import { ASK_ANSWERS } from "@tokuly/core/ask/answers";
import { PROMPT_FIELD_OF_REASON, promptRule } from "@tokuly/core/ask/rules";
import { SmilePlus } from "lucide-react";
import { useState } from "react";
import { Heading } from "#/components/ui/block";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { NewButton } from "#/components/ui/new-button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { Nothing } from "#/features/create/nothing";
import { EmojiPicker } from "#/features/engagement";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { promptClient, useFriendPrompts, usePromptsOf } from "./api";
import { Counter } from "./parts";
import { PromptCard } from "./prompt-card";

/** Prompts (お題): the ones friends are collecting responses for, and the viewer's own. */
export function PromptsScreen() {
  const { t } = useTranslation("ask");
  const friends = useFriendPrompts();
  const mine = usePromptsOf("");
  const [creating, setCreating] = useState(false);
  const friendPrompts = friends.data?.pages.flatMap((page) => page.prompts) ?? [];
  const myPrompts = mine.data?.pages.flatMap((page) => page.prompts) ?? [];

  return (
    <Page
      title={t("prompts.title")}
      back="/ask"
      wide
      actions={<NewButton onClick={() => setCreating(true)}>{t("prompts.create")}</NewButton>}
    >
      <p className="px-1 text-sm leading-relaxed text-ink-soft">{t("prompts.lead")}</p>
      <div className="grid grid-cols-1 items-start gap-x-8 lg:grid-cols-2">
        <section>
          <Heading oneLine className="mt-7 mb-3 px-1">
            {t("prompts.friends")}
          </Heading>
          {notRead(friends) ? (
            <NotRead
              query={friends}
              compact
              loading={
                <Held>
                  <Skeleton className="h-20" />
                </Held>
              }
            />
          ) : friendPrompts.length === 0 ? (
            <p className="rounded-card bg-surface px-4 py-6 text-center text-sm font-bold text-ink-soft">
              🍃 {t("prompts.friendsEmpty")}
            </p>
          ) : (
            <div className="flex flex-col gap-3" data-testid="friend-prompts">
              {friendPrompts.map((prompt) => (
                <PromptCard key={prompt.id} prompt={prompt} />
              ))}
              <LoadMore query={friends} />
            </div>
          )}
        </section>
        <section className="beside-lg">
          <Heading oneLine className="mt-7 mb-3 px-1">
            {t("prompts.mine")}
          </Heading>
          {notRead(mine) ? (
            <NotRead query={mine} compact loading={<Skeleton className="h-20" />} />
          ) : myPrompts.length === 0 ? (
            <Nothing of="prompts" runs={{ prompt: () => setCreating(true) }} />
          ) : (
            <div className="flex flex-col gap-3" data-testid="my-prompts">
              {myPrompts.map((prompt) => (
                <PromptCard key={prompt.id} prompt={prompt} mine />
              ))}
              <LoadMore query={mine} />
            </div>
          )}
        </section>
      </div>
      {creating && <CreatePromptDialog onClose={() => setCreating(false)} />}
    </Page>
  );
}

function CreatePromptDialog({ onClose }: { onClose(): void }) {
  const { t } = useTranslation("ask");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const ideas = t("prompts.form.ideas", { returnObjects: true }) as string[];
  const form = useAppForm({
    defaultValues: { text: "", emoji: "💭", duration: "h24" as PromptDuration },
    onSubmit: async ({ value, formApi }) => {
      try {
        const { prompt } = await promptClient().createPrompt({
          text: value.text.trim(),
          emoji: value.emoji,
          durationSeconds: PROMPT_DURATIONS[value.duration],
        });
        void queryClient.invalidateQueries({ queryKey: askKeys.promptsAll });
        say(ASK_ANSWERS, "prompts.form.created");
        onClose();
        void navigate({ to: "/ask/prompts/$promptId", params: { promptId: prompt!.id } });
      } catch (error) {
        showRefusal(formApi, error, PROMPT_FIELD_OF_REASON, "ask");
      }
    },
  });
  const { text, emoji, duration } = useStore(form.store, (state) => state.values);

  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={(open) => !open && onClose()}
        title={t("prompts.form.title")}
        cancelLabel={false}
        submitLabel={t("prompts.form.submit")}
        submitProps={{ block: true, size: "lg" }}
      >
        <div className="flex items-start gap-3">
          <EmojiPicker
            side="bottom"
            onPick={(picked) => form.setFieldValue("emoji", picked)}
            trigger={
              <button
                type="button"
                aria-label={t("prompts.form.emoji")}
                className="pressable sticker grid size-14 shrink-0 place-items-center rounded-2xl bg-sun text-3xl"
              >
                {emoji || <SmilePlus className="size-6 text-[#17122b]" />}
              </button>
            }
          />
          <form.AppField name="text" validators={{ onChange: promptRule }}>
            {(field) => (
              <field.TextArea
                className="min-w-0 flex-1"
                namespace="ask"
                aria-label={t("prompts.form.text")}
                placeholder={t("prompts.form.textPlaceholder")}
                rows={2}
                hint={<Counter text={text.trim()} max={PROMPT_MAX} />}
              />
            )}
          </form.AppField>
        </div>
        <div className="flex flex-wrap gap-2">
          {ideas.map((idea) => (
            <button
              key={idea}
              type="button"
              onClick={() => form.setFieldValue("text", idea)}
              className="rounded-full bg-surface-2 px-3 py-1.5 text-sm font-bold text-ink-soft hover:bg-surface-3 hover:text-ink"
            >
              {idea}
            </button>
          ))}
        </div>
        <SelectField<PromptDuration>
          label={t("prompts.form.duration")}
          value={duration}
          onChange={(next) => form.setFieldValue("duration", next)}
          options={(Object.keys(PROMPT_DURATIONS) as PromptDuration[]).map((value) => ({
            value,
            label: t(`prompts.form.durations.${value}`),
          }))}
        />
      </FormDialog>
    </form.AppForm>
  );
}
