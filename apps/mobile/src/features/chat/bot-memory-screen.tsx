import { useQuery, useQueryClient } from "@tanstack/react-query";
import { chat, toMillis } from "@tokuly/api";
import { chatKeys } from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { BOT_MEMORY_FIELD_OF_REASON, botMemoryRule } from "@tokuly/core/chat/rules";
import { Pencil, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import * as v from "valibot";
import { Button } from "#/components/button";
import { ConfirmDialog } from "#/components/confirm";
import { SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { NewButton } from "#/components/new-button";
import { EmptyState, NotRead, notRead, Page, Skeleton } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { assistClient, useAssistSettings } from "./ai-settings";
import { useOpenAtMessage } from "./jump";
import { dateTime } from "./text";

/**
 * `/settings/chat-ai/memory`, as on the web: what Tokuly Bot remembers about the person, each note with
 * where it is from, to change or delete, and to write one of their own while they let it remember.
 */
export function BotMemoryScreen() {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const settings = useAssistSettings();
  const query = useQuery({
    queryKey: chatKeys.botMemories,
    queryFn: () => assistClient().listBotMemories({}),
  });
  const queryClient = useQueryClient();
  const read = () => queryClient.invalidateQueries({ queryKey: chatKeys.botMemories });
  const openAtMessage = useOpenAtMessage();
  // `null`: a new one. Kept while the sheet closes.
  const [editing, setEditing] = useState<{ note: chat.BotMemory | null; open: boolean }>({
    note: null,
    open: false,
  });
  // `null`: all of them.
  const [deleting, setDeleting] = useState<{ note: chat.BotMemory | null; open: boolean }>({
    note: null,
    open: false,
  });
  const [removing, setRemoving] = useState(false);

  const unread = notRead(query) ? query : notRead(settings) ? settings : undefined;
  if (unread || !query.data)
    return (
      <Page>
        <NotRead
          query={unread ?? query}
          namespace="chat"
          loading={<Skeleton className="h-64 w-full" />}
        />
      </Page>
    );
  const { memories, maxNotes, dropped } = query.data;
  const on = settings.data?.botToolsAllowed.includes(chat.BotTool.MEMORY) ?? false;

  const remove = async () => {
    setRemoving(true);
    const { note } = deleting;
    try {
      const answer = await asAccount(async () =>
        note
          ? assistClient().deleteBotMemory({ memoryId: note.id })
          : assistClient().deleteAllBotMemories({}),
      );
      if (!answer) return;
      await read();
      say(CHAT_ANSWERS, "bot.memory.deleted");
      setDeleting((current) => ({ ...current, open: false }));
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "chat" }));
    } finally {
      setRemoving(false);
    }
  };

  return (
    <Page testID="bot-memories" refresh={query.refetch}>
      <NewButton
        testID="bot-memory-add"
        disabled={!on}
        onPress={() => setEditing({ note: null, open: true })}
      >
        {t("bot.memory.add")}
      </NewButton>
      <Text className="px-1 text-sm leading-5 text-ink-soft">
        {t("bot.memory.lead", { most: maxNotes })}
      </Text>
      {!on && (
        <Text className="rounded-2xl bg-surface-2 px-4 py-3 text-sm font-bold text-ink">
          {t("bot.memory.off")}
        </Text>
      )}
      <View className="flex-row flex-wrap gap-2">
        <Button
          testID="bot-memory-delete-all"
          size="sm"
          variant="ghost"
          icon={<Trash2 size={16} color={colors.ink} />}
          disabled={memories.length === 0}
          onPress={() => setDeleting({ note: null, open: true })}
        >
          {t("bot.memory.deleteAll")}
        </Button>
      </View>
      {memories.length === 0 ? (
        <EmptyState
          emoji="📝"
          title={t("bot.memory.empty")}
          body={on ? t("bot.memory.emptyBody") : undefined}
        />
      ) : (
        <View className="overflow-hidden rounded-card bg-surface">
          {memories.map((note) => (
            <NoteRow
              key={note.id}
              note={note}
              onOpen={() => void openAtMessage(note.conversationId, note.messageId)}
              onEdit={() => setEditing({ note, open: true })}
              onDelete={() => setDeleting({ note, open: true })}
            />
          ))}
        </View>
      )}
      {dropped > 0 && (
        <Text testID="bot-memories-dropped" className="px-1 text-sm text-ink-soft">
          {t("bot.memory.dropped", { count: dropped })}
        </Text>
      )}
      <Sheet
        visible={editing.open}
        onClose={() => setEditing((current) => ({ ...current, open: false }))}
        testID="bot-memory-edit"
      >
        {editing.open && (
          <NoteForm
            note={editing.note}
            onSaved={read}
            onDone={() => setEditing((current) => ({ ...current, open: false }))}
          />
        )}
      </Sheet>
      <ConfirmDialog
        open={deleting.open}
        onOpenChange={(open) => !open && setDeleting((current) => ({ ...current, open: false }))}
        title={t(deleting.note ? "bot.memory.deleteTitle" : "bot.memory.deleteAllTitle")}
        description={t(deleting.note ? "bot.memory.deleteBody" : "bot.memory.deleteAllBody")}
        confirmLabel={t(deleting.note ? "common:actions.delete" : "bot.memory.deleteAll")}
        danger
        loading={removing}
        onConfirm={() => void remove()}
      >
        {deleting.note && (
          <Text className="text-center font-bold text-ink">{deleting.note.text}</Text>
        )}
      </ConfirmDialog>
    </Page>
  );
}

function NoteRow({
  note,
  onOpen,
  onEdit,
  onDelete,
}: {
  note: chat.BotMemory;
  onOpen(): void;
  onEdit(): void;
  onDelete(): void;
}) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  return (
    <View
      testID="bot-memory"
      className="flex-row items-center gap-1 border-b border-line py-2 pr-2 pl-4"
    >
      <View className="min-w-0 flex-1 gap-0.5">
        <Text className="text-base font-bold text-ink">{note.text}</Text>
        <Text className="text-xs text-ink-soft">{dateTime(toMillis(note.createdAt))}</Text>
        {note.messageId !== "" && (
          <Pressable
            testID="bot-memory-source"
            accessibilityRole="link"
            hitSlop={8}
            onPress={onOpen}
            className="self-start active:opacity-60"
          >
            <Text className="text-xs font-bold text-brand">{t("bot.memory.source")}</Text>
          </Pressable>
        )}
      </View>
      <Pressable
        testID="bot-memory-change"
        accessibilityRole="button"
        accessibilityLabel={t("bot.memory.editOne", { text: note.text })}
        onPress={onEdit}
        className="size-11 items-center justify-center rounded-full active:bg-surface-2"
      >
        <Pencil size={18} color={colors["ink-soft"]} />
      </Pressable>
      <Pressable
        testID="bot-memory-delete"
        accessibilityRole="button"
        accessibilityLabel={t("bot.memory.deleteOne", { text: note.text })}
        onPress={onDelete}
        className="size-11 items-center justify-center rounded-full active:bg-surface-2"
      >
        <Trash2 size={18} color={colors["ink-soft"]} />
      </Pressable>
    </View>
  );
}

function NoteForm({
  note,
  onSaved,
  onDone,
}: {
  /** The note to change; `null`: a new one. */
  note: chat.BotMemory | null;
  onSaved(): Promise<unknown>;
  onDone(): void;
}) {
  const { t } = useTranslation("chat");
  const form = useAppForm({
    defaultValues: { text: note?.text ?? "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const text = v.parse(botMemoryRule, value.text);
        const answer = await asAccount(async () =>
          note
            ? assistClient().editBotMemory({ memoryId: note.id, text })
            : assistClient().addBotMemory({ text }),
        );
        if (!answer) return;
        await onSaved();
        say(CHAT_ANSWERS, "bot.memory.saved");
        onDone();
      } catch (refusal) {
        showRefusal(formApi, refusal, BOT_MEMORY_FIELD_OF_REASON, "chat");
      }
    },
  });
  const { submitting } = useSubmitting(form);
  return (
    <FormScrollView contentContainerClassName="gap-3 px-3 pt-2 pb-1">
      <Text accessibilityRole="header" className="text-center text-lg font-black text-ink">
        {t(note ? "bot.memory.editTitle" : "bot.memory.add")}
      </Text>
      <SentFields sending={submitting}>
        <form.AppField name="text" validators={{ onChange: botMemoryRule }}>
          {(field) => (
            <field.TextField
              live
              namespace="chat"
              testID="bot-memory-text"
              label={t("bot.memory.label")}
              hint={t("bot.memory.limits")}
              placeholder={t("bot.memory.placeholder")}
              multiline
            />
          )}
        </form.AppField>
      </SentFields>
      <form.AppForm>
        <form.SubmitButton testID="bot-memory-save" block>
          {t("common:actions.save")}
        </form.SubmitButton>
      </form.AppForm>
    </FormScrollView>
  );
}
