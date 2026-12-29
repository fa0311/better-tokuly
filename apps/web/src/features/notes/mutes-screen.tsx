import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { notes } from "@tokuly/api";
import { notesKeys } from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import {
  MUTED_WORD_FIELD_OF_REASON,
  MUTED_WORD_MAX,
  mutedWordRule,
} from "@tokuly/core/notes/rules";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import { UserRow } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { FieldRow } from "#/components/ui/field";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { SwitchRow } from "#/components/ui/switch";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { muteClient } from "./api";

/** `/settings/notes`: muted words (plain or patterns) and people whose renotes are hidden. */
export function MutesScreen() {
  const { t } = useTranslation("notes");
  const queryClient = useQueryClient();
  const settings = useQuery({
    queryKey: notesKeys.mutes,
    queryFn: () => muteClient().getMuteSettings({}),
  });
  const words = settings.data?.words ?? [];
  const hidden = settings.data?.renotesHiddenFrom ?? [];
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: notesKeys.mutes });
    void queryClient.invalidateQueries({ queryKey: notesKeys.timelines });
  };
  const saveWords = useMutation({
    mutationFn: (next: Pick<notes.MutedWord, "text" | "regex">[]) =>
      muteClient().updateMutedWords({ words: next }),
    onSuccess: () => {
      refresh();
      say(NOTES_ANSWERS, "mutes.saved");
    },
  });
  const failed = (error: unknown) => toast.error(errorMessage(error, { namespace: "notes" }));
  const show = useMutation({
    mutationFn: (userId: string) => muteClient().showRenotesFrom({ userId }),
    onSuccess: refresh,
    onError: failed,
  });
  const plain = words.map(({ text, regex }) => ({ text, regex }));
  const form = useAppForm({
    defaultValues: { word: "", regex: false },
    onSubmit: async ({ value, formApi }) => {
      try {
        await saveWords.mutateAsync([...plain, { text: value.word.trim(), regex: value.regex }]);
        formApi.reset({ ...value, word: "" }, { keepDefaultValues: true });
      } catch (error) {
        showRefusal(formApi, error, MUTED_WORD_FIELD_OF_REASON, "notes");
      }
    },
  });
  const typed = useStore(form.store, (state) => state.values.word.trim() !== "");

  // Saving sends the whole list, so nothing is added before it has been read.
  if (notRead(settings))
    return (
      <Page title={t("mutes.title")} back="/settings">
        <NotRead query={settings} loading={<Skeleton className="h-48" />} />
      </Page>
    );
  return (
    <Page title={t("mutes.title")} back="/settings">
      <section className="rounded-card bg-surface p-4">
        <Heading level={3}>{t("mutes.words")}</Heading>
        <p className="text-sm text-ink-soft">{t("mutes.wordsHint")}</p>
        <form.AppForm>
          <form.Form className="mt-3 flex flex-col">
            <FieldRow className="flex items-center gap-2">
              <form.AppField name="word" validators={{ onChange: mutedWordRule }}>
                {(field) => (
                  <field.TextField
                    className="min-w-0 flex-1"
                    namespace="notes"
                    maxLength={MUTED_WORD_MAX}
                    aria-label={t("mutes.newWord")}
                    placeholder={t("mutes.newWord")}
                  />
                )}
              </form.AppField>
              <form.SubmitButton disabled={!typed}>
                <Plus className="size-4" />
                {t("mutes.add")}
              </form.SubmitButton>
            </FieldRow>
            <form.AppField name="regex">
              {(field) => (
                <field.Control>
                  {(regex: boolean, change) => (
                    <SwitchRow label={t("mutes.regex")} checked={regex} onChange={change} />
                  )}
                </field.Control>
              )}
            </form.AppField>
          </form.Form>
        </form.AppForm>
        <ul className="mt-3 flex flex-wrap gap-1.5" data-testid="muted-words">
          {words.map((muted, index) => (
            <li
              key={`${muted.regex}:${muted.text}`}
              className="flex items-center gap-1 rounded-full bg-surface-2 py-1 pr-1 pl-3 text-sm font-bold"
            >
              {muted.regex ? <code>/{muted.text}/</code> : muted.text}
              <button
                type="button"
                aria-label={t("mutes.remove", { word: muted.text })}
                onClick={() =>
                  saveWords.mutate(
                    plain.filter((_, i) => i !== index),
                    { onError: failed },
                  )
                }
                // A 44 px target around the small mark.
                className="relative grid size-6 place-items-center rounded-full after:absolute after:-inset-2.5 hover:bg-surface-3"
              >
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      </section>
      {hidden.length > 0 && (
        <section className="mt-4 rounded-card bg-surface p-4">
          <Heading level={3}>{t("mutes.renotes")}</Heading>
          <p className="text-sm text-ink-soft">{t("mutes.renotesHint")}</p>
          <ul className="mt-3 flex flex-col gap-2">
            {hidden.map((user) => (
              <li key={user.id}>
                <UserRow user={user} size="sm" nameClassName="font-bold">
                  <Button variant="ghost" size="sm" onClick={() => show.mutate(user.id)}>
                    {t("mutes.showRenotes")}
                  </Button>
                </UserRow>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Page>
  );
}
