import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { chat, toMillis } from "@tokuly/api";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { BOT_MEMORY_FIELD_OF_REASON, BOT_MEMORY_MAX, botMemoryRule } from "@tokuly/core/chat/rules";
import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import * as v from "valibot";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { LoadFailed } from "#/components/ui/load-failed";
import { NewButton } from "#/components/ui/new-button";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useAssistSettings } from "./ai-settings";
import { assistClient, chatKeys } from "./api";
import { errorMessage } from "./errors";
import { useChatTimes } from "./text";

/**
 * `/settings/chat-ai/memory`: what Tokuly Bot remembers about the person, each note with where it is from,
 * to change or delete, and to write one of their own while they let it remember (`BotTool.MEMORY`).
 */
export function BotMemoryScreen() {
  const { t } = useTranslation("chat");
  const settings = useAssistSettings();
  const query = useQuery({
    queryKey: chatKeys.botMemories,
    queryFn: () => assistClient().listBotMemories({}),
  });
  // `null`: a new one. Kept while the dialog closes.
  const [editing, setEditing] = useState<{ note: chat.BotMemory | null; open: boolean }>({
    note: null,
    open: false,
  });
  // `null`: all of them.
  const [deleting, setDeleting] = useState<{ note: chat.BotMemory | null; open: boolean }>({
    note: null,
    open: false,
  });
  const queryClient = useQueryClient();
  const read = () => queryClient.invalidateQueries({ queryKey: chatKeys.botMemories });
  const remove = useMutation({
    mutationFn: async (note: chat.BotMemory | null) => {
      if (note) await assistClient().deleteBotMemory({ memoryId: note.id });
      else await assistClient().deleteAllBotMemories({});
      await read();
    },
    onSuccess: () => {
      say(CHAT_ANSWERS, "bot.memory.deleted");
      setDeleting((current) => ({ ...current, open: false }));
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const data = query.data;
  const on = settings.data?.botToolsAllowed.includes(chat.BotTool.MEMORY);
  return (
    <Page
      title={t("bot.memory.title")}
      back="/settings/chat-ai"
      actions={
        <NewButton disabled={!on} onClick={() => setEditing({ note: null, open: true })}>
          {t("bot.memory.add")}
        </NewButton>
      }
    >
      {query.isLoadingError || settings.isLoadingError ? (
        <LoadFailed
          error={query.error ?? settings.error}
          namespace="chat"
          retry={() => {
            void query.refetch();
            void settings.refetch();
          }}
        />
      ) : !data || !settings.data ? (
        <Skeleton className="h-64" />
      ) : (
        <div className="flex flex-col gap-4" data-testid="bot-memories">
          <p className="px-1 text-sm leading-relaxed text-ink-soft">
            {t("bot.memory.lead", { most: data.maxNotes })}
          </p>
          {!on && (
            <p className="rounded-2xl bg-surface-2 px-4 py-3 text-sm font-bold">
              {t("bot.memory.off")}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="ghost"
              icon={<Trash2 className="size-4" />}
              disabled={data.memories.length === 0}
              onClick={() => setDeleting({ note: null, open: true })}
            >
              {t("bot.memory.deleteAll")}
            </Button>
          </div>
          {data.memories.length === 0 ? (
            <EmptyState
              emoji="📝"
              title={t("bot.memory.empty")}
              body={on ? t("bot.memory.emptyBody") : undefined}
            />
          ) : (
            <ul className="sticker rounded-card bg-surface p-2">
              {data.memories.map((note) => (
                <NoteRow
                  key={note.id}
                  note={note}
                  onEdit={() => setEditing({ note, open: true })}
                  onDelete={() => setDeleting({ note, open: true })}
                />
              ))}
            </ul>
          )}
          {data.dropped > 0 && (
            <p className="px-1 text-sm text-ink-soft" data-testid="bot-memories-dropped">
              {t("bot.memory.dropped", { count: data.dropped })}
            </p>
          )}
        </div>
      )}
      <NoteDialog
        key={editing.note?.id ?? "new"}
        note={editing.note}
        open={editing.open}
        onClose={() => setEditing((current) => ({ ...current, open: false }))}
        onSaved={read}
      />
      <ConfirmDialog
        open={deleting.open}
        onOpenChange={(open) => !open && setDeleting((current) => ({ ...current, open: false }))}
        title={t(deleting.note ? "bot.memory.deleteTitle" : "bot.memory.deleteAllTitle")}
        description={t(deleting.note ? "bot.memory.deleteBody" : "bot.memory.deleteAllBody")}
        confirmLabel={t(deleting.note ? "common:actions.delete" : "bot.memory.deleteAll")}
        danger
        loading={remove.isPending}
        onConfirm={() => remove.mutate(deleting.note)}
      >
        {deleting.note && <p className="font-bold break-words">{deleting.note.text}</p>}
      </ConfirmDialog>
    </Page>
  );
}

function NoteRow({
  note,
  onEdit,
  onDelete,
}: {
  note: chat.BotMemory;
  onEdit(): void;
  onDelete(): void;
}) {
  const { t } = useTranslation("chat");
  const { dateTime } = useChatTimes();
  return (
    <li>
      <Row
        data-testid="bot-memory"
        title={note.text}
        whole
        below={
          <span className="flex flex-wrap gap-x-2 text-xs text-ink-soft">
            <time>{dateTime(toMillis(note.createdAt))}</time>
            {note.messageId && (
              <Link
                to="/chat/$conversationId"
                params={{ conversationId: note.conversationId }}
                search={{ message: note.messageId }}
                className="font-bold text-brand underline-offset-2 hover:underline"
              >
                {t("bot.memory.source")}
              </Link>
            )}
          </span>
        }
      >
        <Button
          size="sm"
          variant="ghost"
          aria-label={t("bot.memory.editOne", { text: note.text })}
          onClick={onEdit}
        >
          <Pencil className="size-4" />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          aria-label={t("bot.memory.deleteOne", { text: note.text })}
          onClick={onDelete}
        >
          <Trash2 className="size-4" />
        </Button>
      </Row>
    </li>
  );
}

function NoteDialog({
  note,
  open,
  onClose,
  onSaved,
}: {
  /** The note to change; `null`: a new one. */
  note: chat.BotMemory | null;
  open: boolean;
  onClose(): void;
  onSaved(): Promise<unknown>;
}) {
  const { t } = useTranslation("chat");
  const form = useAppForm({
    defaultValues: { text: note?.text ?? "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const text = v.parse(botMemoryRule, value.text);
        if (note) await assistClient().editBotMemory({ memoryId: note.id, text });
        else await assistClient().addBotMemory({ text });
        await onSaved();
        say(CHAT_ANSWERS, "bot.memory.saved");
        onClose();
      } catch (refusal) {
        showRefusal(formApi, refusal, BOT_MEMORY_FIELD_OF_REASON, "chat");
      }
    },
  });
  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={(next) => !next && onClose()}
        title={t(note ? "bot.memory.editTitle" : "bot.memory.add")}
        submitLabel={t("actions.save")}
      >
        <form.AppField name="text" validators={{ onChange: botMemoryRule }}>
          {(field) => (
            <field.TextArea
              live
              namespace="chat"
              label={t("bot.memory.label")}
              hint={t("bot.memory.limits")}
              placeholder={t("bot.memory.placeholder")}
              maxLength={BOT_MEMORY_MAX}
              rows={3}
            />
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}
