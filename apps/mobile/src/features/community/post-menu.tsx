import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { common, community } from "@tokuly/api";
import {
  dropReply,
  dropThread,
  REPLY_BODY_LENGTH,
  type ReplyAction,
  replyActions,
  storeThread,
  THREAD_BODY_LENGTH,
  THREAD_TITLE_LENGTH,
  type ThreadAction,
  threadActions,
  threadChanges,
  threadEditOf,
  upsertReply,
} from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import {
  communityTitleRule,
  REPLY_FIELD_OF_REASON,
  replyBodyRule,
  THREAD_FIELD_OF_REASON,
  threadBodyRule,
  threadTagsRule,
} from "@tokuly/core/community/rules";
import { router } from "expo-router";
import { NavigationContext } from "expo-router/react-navigation";
import {
  Eye,
  Flag,
  History,
  Lock,
  Megaphone,
  MoreHorizontal,
  Pencil,
  Pin,
  PinOff,
  Share2,
  Trash2,
  Unlock,
} from "lucide-react-native";
import { type ReactNode, useContext, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { refuseFields, useAppForm } from "#/components/form";
import { IconButton } from "#/components/icon-button";
import { MessageComposer, useComposerField, usePeopleSuggestions } from "#/components/message";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { Field, FormError } from "#/components/text-field";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { useShareSheet } from "#/features/engagement/share-sheet";
import type { Account } from "#/features/session/account";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { NS } from "./data";
import { HistorySheet, ReasonDialog, RevealSheet } from "./manage/sheets";
import { useStaffWrite } from "./manage/write";

const boards = (account: Account) => account.api.service(community.CommunityBoardService);

/** What of a post's menu is open: the menu itself, or what one of its entries opened. */
type Open = "menu" | "edit" | "delete" | "history" | "reveal" | "report";

/** What is said once the staff has marked a thread. */
const MARKED = {
  pin: "thread.pinDone",
  unpin: "thread.unpinDone",
  lock: "thread.lockDone",
  unlock: "thread.unlockDone",
  announce: "thread.announceDone",
  unannounce: "thread.unannounceDone",
} as const;

/** The round button that opens a post's menu. */
export function MoreButton({
  label,
  onPress,
  testID,
}: {
  label: string;
  onPress(): void;
  testID: string;
}) {
  const { colors } = useTheme();
  return (
    <IconButton
      testID={testID}
      look="bar"
      icon={<MoreHorizontal size={20} color={colors["ink-soft"]} />}
      label={label}
      onPress={onPress}
    />
  );
}

/** A thread's menu, as on the web: the author's and the staff's actions, sharing and reporting. */
export function ThreadMenu({
  community: c,
  thread,
}: {
  community: community.Community;
  thread: community.Thread;
}) {
  const { t } = useTranslation(NS);
  const { t: shared } = useTranslation("engagement");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const navigation = useContext(NavigationContext);
  const [open, setOpen] = useState<Open>();
  const close = () => setOpen(undefined);
  const subject = { type: common.SubjectType.COMMUNITY_THREAD, id: thread.id };
  const share = useShareSheet(subject, { title: thread.title });
  const scope = `thread-${thread.id}`;

  type Mark = keyof typeof MARKED;
  const mark = useStaffWrite(
    scope,
    (account, kind: Mark): Promise<{ thread?: community.Thread }> => {
      const threadId = thread.id;
      if (kind === "pin" || kind === "unpin")
        return boards(account).pinThread({ threadId, pinned: kind === "pin" });
      if (kind === "lock" || kind === "unlock")
        return boards(account).lockThread({ threadId, locked: kind === "lock" });
      return boards(account).setAnnouncement({ threadId, announcement: kind === "announce" });
    },
    ({ thread: next }, kind) => {
      if (next) storeThread(queryClient, next);
      say(COMMUNITY_ANSWERS, MARKED[kind]);
    },
    { once: true },
  );
  const mine = thread.viewer?.mine ?? false;
  const remove = useStaffWrite(
    scope,
    (account, reason: string) => boards(account).deleteThread({ threadId: thread.id, reason }),
    () => {
      close();
      dropThread(queryClient, thread);
      say(COMMUNITY_ANSWERS, "thread.deleted");
      // Their own goes while they may already be on another page: that one stays.
      if (navigation?.isFocused() ?? true) router.dismissTo(`/g/${c.handle}`);
    },
    { once: true },
  );

  const icon = (Icon: typeof Pin, danger = false) => (
    <Icon size={20} color={danger ? colors.danger : colors.ink} />
  );
  const marks = (kind: Mark, Icon: typeof Pin): SheetAction => ({
    key: kind,
    label: t(`thread.${kind}`),
    icon: icon(Icon),
    // One at a time: a second one would be dropped unsaid.
    disabled: mark.isPending,
    onPress: () => mark.write(kind),
  });
  const entries: Record<ThreadAction, SheetAction> = {
    edit: { key: "edit", label: t("edit"), icon: icon(Pencil), onPress: () => setOpen("edit") },
    pin: marks("pin", Pin),
    unpin: marks("unpin", PinOff),
    lock: marks("lock", Lock),
    unlock: marks("unlock", Unlock),
    announce: marks("announce", Megaphone),
    unannounce: marks("unannounce", Megaphone),
    history: {
      key: "history",
      label: t("history.action"),
      icon: icon(History),
      onPress: () => setOpen("history"),
    },
    reveal: {
      key: "reveal",
      label: t("reveal.action"),
      icon: icon(Eye),
      onPress: () => setOpen("reveal"),
    },
    delete: {
      key: "delete",
      label: t("delete"),
      icon: icon(Trash2, true),
      destructive: true,
      onPress: () => {
        remove.reset();
        if (mine)
          remove.ask(
            {
              title: t("thread.deleteTitle"),
              description: t("thread.deleteBody"),
              confirmLabel: t("delete"),
              danger: true,
            },
            "",
          );
        else setOpen("delete");
      },
    },
  };
  const offered = threadActions(c, thread);
  const actions = [
    ...offered.filter((action) => action !== "delete").map((action) => entries[action]),
    // A hidden community's address is no use to anyone outside it.
    ...(c.visibility === community.CommunityVisibility.HIDDEN
      ? []
      : [
          {
            key: "share",
            label: shared("share.label"),
            icon: icon(Share2),
            onPress: share.open,
          },
        ]),
    ...(mine
      ? []
      : [
          {
            key: "report",
            label: shared("report.action"),
            icon: icon(Flag),
            onPress: () => setOpen("report"),
          },
        ]),
    ...offered.filter((action) => action === "delete").map((action) => entries[action]),
  ];
  return (
    <>
      {actions.length > 0 && (
        <MoreButton testID="thread-more" label={t("thread.more")} onPress={() => setOpen("menu")} />
      )}
      <ActionSheet
        visible={open === "menu"}
        title={thread.title}
        actions={actions}
        onClose={close}
      />
      {share.sheet}
      <ReportSheet subject={open === "report" ? subject : null} onClose={close} />
      {open === "edit" && <EditThreadSheet thread={thread} onClose={close} />}
      {open === "delete" && offered.includes("delete") && (
        <ReasonDialog
          testID="thread-delete"
          title={t("thread.deleteTitle")}
          description={t("thread.deleteOtherBody")}
          confirmLabel={t("delete")}
          required
          onConfirm={remove.send}
          onClose={close}
        />
      )}
      <PostReads
        open={open}
        offered={offered}
        post={{ case: "threadId", value: thread.id }}
        onClose={close}
      />
    </>
  );
}

/** What only the staff reads of a post, while they may. */
function PostReads({
  open,
  offered,
  post,
  onClose,
}: {
  open: Open | undefined;
  offered: readonly ThreadAction[];
  post: community.PostRef["post"];
  onClose(): void;
}) {
  if (open === "reveal" && offered.includes("reveal"))
    return <RevealSheet post={post} onClose={onClose} />;
  if (open === "history" && offered.includes("history"))
    return <HistorySheet content={post} onClose={onClose} />;
  return null;
}

/** A reply's menu. Mounted open, once for each time it is asked for. */
export function ReplyMenu({
  community: c,
  reply,
}: {
  community: community.Community;
  reply: community.Reply;
}) {
  const { t } = useTranslation(NS);
  const { t: shared } = useTranslation("engagement");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState<Open | undefined>("menu");
  const close = () => setOpen(undefined);
  const mine = reply.viewer?.mine ?? false;
  const remove = useStaffWrite(
    `reply-${reply.id}`,
    (account, reason: string) => boards(account).deleteReply({ replyId: reply.id, reason }),
    () => {
      close();
      dropReply(queryClient, reply);
      say(COMMUNITY_ANSWERS, "reply.deleted");
    },
    { once: true },
  );
  const icon = (Icon: typeof Pin, danger = false) => (
    <Icon size={20} color={danger ? colors.danger : colors.ink} />
  );
  const entries: Record<ReplyAction, SheetAction> = {
    edit: { key: "edit", label: t("edit"), icon: icon(Pencil), onPress: () => setOpen("edit") },
    history: {
      key: "history",
      label: t("history.action"),
      icon: icon(History),
      onPress: () => setOpen("history"),
    },
    reveal: {
      key: "reveal",
      label: t("reveal.action"),
      icon: icon(Eye),
      onPress: () => setOpen("reveal"),
    },
    delete: {
      key: "delete",
      label: t("delete"),
      icon: icon(Trash2, true),
      destructive: true,
      onPress: () => {
        remove.reset();
        if (mine)
          remove.ask(
            { title: t("reply.deleteTitle"), confirmLabel: t("delete"), danger: true },
            "",
          );
        else setOpen("delete");
      },
    },
  };
  const offered = replyActions(c, reply);
  return (
    <>
      <ActionSheet
        visible={open === "menu"}
        title={`#${reply.number}`}
        onClose={close}
        actions={[
          ...offered.filter((action) => action !== "delete").map((action) => entries[action]),
          ...(mine
            ? []
            : [
                {
                  key: "report",
                  label: shared("report.action"),
                  icon: icon(Flag),
                  onPress: () => setOpen("report"),
                },
              ]),
          ...offered.filter((action) => action === "delete").map((action) => entries[action]),
        ]}
      />
      <ReportSheet
        subject={
          open === "report" ? { type: common.SubjectType.COMMUNITY_REPLY, id: reply.id } : null
        }
        onClose={close}
      />
      {open === "edit" && <EditReplySheet reply={reply} onClose={close} />}
      {open === "delete" && offered.includes("delete") && (
        <ReasonDialog
          testID="reply-delete"
          title={t("reply.deleteTitle")}
          description={t("thread.deleteOtherBody")}
          confirmLabel={t("delete")}
          required
          onConfirm={remove.send}
          onClose={close}
        />
      )}
      <PostReads
        open={open}
        offered={offered}
        post={{ case: "replyId", value: reply.id }}
        onClose={close}
      />
    </>
  );
}

/** The frame of an edit: its fields, a refusal over the button, and saving. */
function EditSheet({
  title,
  hint,
  saving,
  onClose,
  children,
  testID,
}: {
  title: string;
  hint?: string;
  saving: boolean;
  onClose(): void;
  children: ReactNode;
  testID: string;
}) {
  return (
    <Sheet visible onClose={onClose} dismissible={!saving} testID={testID}>
      <FormScrollView contentContainerClassName="gap-4 px-2 pt-1 pb-2">
        <Text accessibilityRole="header" className="text-center text-base font-black text-ink">
          {title}
        </Text>
        {hint && <Text className="text-center text-sm leading-5 text-ink-soft">{hint}</Text>}
        {children}
      </FormScrollView>
    </Sheet>
  );
}

function EditThreadSheet({ thread, onClose }: { thread: community.Thread; onClose(): void }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const [before] = useState(() => threadEditOf(thread));
  const [error, setError] = useState<string>();
  const save = useStaffWrite(
    `thread-${thread.id}`,
    (account, changes: NonNullable<ReturnType<typeof threadChanges>>) =>
      boards(account).updateThread({ threadId: thread.id, ...changes }),
    ({ thread: next }) => {
      if (next) storeThread(queryClient, next);
      say(COMMUNITY_ANSWERS, "saved");
      onClose();
    },
  );
  const form = useAppForm({
    defaultValues: before,
    onSubmit: async ({ value, formApi }) => {
      const changes = threadChanges(before, value);
      if (!changes) return onClose();
      setError(undefined);
      try {
        await save.send(changes);
      } catch (e) {
        setError(refuseFields(formApi, e, THREAD_FIELD_OF_REASON, NS));
      }
    },
  });
  const body = useComposerField({
    initial: before.body,
    completes: { mentions: "handles" },
    onChange: (text) => form.setFieldValue("body", text),
  });
  const people = usePeopleSuggestions(body);
  return (
    <EditSheet
      testID="thread-edit"
      title={t("thread.editTitle")}
      hint={t("thread.editHint")}
      saving={save.isPending}
      onClose={onClose}
    >
      <form.AppField name="title" validators={{ onChange: communityTitleRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="thread-edit-title"
            label={t("compose.title")}
            maxLength={THREAD_TITLE_LENGTH}
          />
        )}
      </form.AppField>
      <form.AppField name="body" validators={{ onChange: threadBodyRule }}>
        {(field) => (
          <Field label={t("compose.body")}>
            <MessageComposer
              look="box"
              rows={5}
              field={body}
              label={t("compose.body")}
              max={THREAD_BODY_LENGTH}
              inputMax={THREAD_BODY_LENGTH}
              suggestions={people}
            />
            <field.Errors namespace={NS} />
          </Field>
        )}
      </form.AppField>
      <form.AppField name="tags" validators={{ onChange: threadTagsRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="thread-edit-tags"
            label={t("compose.tags")}
            hint={t("compose.tagsHint")}
            autoCapitalize="none"
          />
        )}
      </form.AppField>
      <FormError testID="thread-edit-error">{error}</FormError>
      <form.AppForm>
        <form.SubmitButton testID="thread-edit-save" block>
          {t("save")}
        </form.SubmitButton>
      </form.AppForm>
    </EditSheet>
  );
}

function EditReplySheet({ reply, onClose }: { reply: community.Reply; onClose(): void }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const [before] = useState(() => ({ body: reply.body }));
  const [error, setError] = useState<string>();
  const save = useStaffWrite(
    `reply-${reply.id}`,
    (account, text: string) => boards(account).updateReply({ replyId: reply.id, body: text }),
    ({ reply: next }) => {
      if (next) upsertReply(queryClient, next);
      say(COMMUNITY_ANSWERS, "saved");
      onClose();
    },
  );
  const form = useAppForm({
    defaultValues: before,
    onSubmit: async ({ value, formApi }) => {
      const body = value.body.trim();
      if (body === before.body.trim()) return onClose();
      setError(undefined);
      try {
        await save.send(body);
      } catch (e) {
        setError(refuseFields(formApi, e, REPLY_FIELD_OF_REASON, NS));
      }
    },
  });
  const sendable = useStore(form.store, ({ canSubmit }) => canSubmit);
  const body = useComposerField({
    initial: before.body,
    completes: { mentions: "handles" },
    onChange: (text) => form.setFieldValue("body", text),
  });
  const people = usePeopleSuggestions(body);
  return (
    <EditSheet
      testID="reply-edit"
      title={t("reply.editLabel")}
      saving={save.isPending}
      onClose={onClose}
    >
      <form.AppField name="body" validators={{ onChange: replyBodyRule }}>
        {(field) => (
          <View>
            <MessageComposer
              look="box"
              rows={3}
              field={body}
              label={t("reply.editLabel")}
              sendLabel={t("save")}
              max={REPLY_BODY_LENGTH}
              inputMax={REPLY_BODY_LENGTH}
              suggestions={people}
              canSend={sendable}
              sending={save.isPending}
              onSend={() => void form.handleSubmit()}
            />
            <field.Errors namespace={NS} />
          </View>
        )}
      </form.AppField>
      <FormError testID="reply-edit-error">{error}</FormError>
    </EditSheet>
  );
}
