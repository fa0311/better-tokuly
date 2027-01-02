import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { common, community } from "@tokuly/api";
import {
  dropReply,
  dropThread,
  pseudonymName,
  REPLY_BODY_LENGTH,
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
import { draftKey } from "@tokuly/core/drafts";
import { MoreHorizontal } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { refuseFields, submitForm, useAppForm } from "#/components/form";
import { IconButton } from "#/components/icon-button";
import { useNameOf } from "#/components/identity";
import {
  copyLine,
  type LineAction,
  LineMenuButton,
  type LineMenuContent,
  MessageComposer,
  useComposerField,
  useLineMenu,
  usePeopleSuggestions,
} from "#/components/message";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { Field, FormError } from "#/components/text-field";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { useShareSheet } from "#/features/engagement/share-sheet";
import type { Account } from "#/features/session/account";
import { dropDraftsOf, saveDraft, useDraft } from "#/features/session/drafts";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { NS } from "./data";
import { HistorySheet, ReasonDialog, RevealSheet } from "./manage/sheets";
import { useStaffWrite } from "./manage/write";

const boards = (account: Account) => account.api.service(community.CommunityBoardService);

/** What an entry of a post's menu opened. */
type Open = "edit" | "delete" | "history" | "reveal" | "report";

/** What is said once the staff has marked a thread. */
const MARKED = {
  pin: "thread.pinDone",
  unpin: "thread.unpinDone",
  lock: "thread.lockDone",
  unlock: "thread.unlockDone",
  announce: "thread.announceDone",
  unannounce: "thread.unannounceDone",
} as const;

/** The round button that opens an event's menu. */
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
  onDeleted,
}: {
  community: community.Community;
  thread: community.Thread;
  onDeleted(): void;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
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
      dropDraftsOf("thread", thread.id);
      say(COMMUNITY_ANSWERS, "thread.deleted");
      onDeleted();
    },
    { once: true },
  );

  const marks = (kind: Mark): LineAction => ({
    key: kind,
    // One at a time: a second one would be dropped unsaid.
    disabled: mark.isPending,
    onPress: () => mark.write(kind),
  });
  const entries: Record<ThreadAction, LineAction> = {
    edit: { key: "edit", onPress: () => setOpen("edit") },
    pin: marks("pin"),
    unpin: marks("unpin"),
    lock: marks("lock"),
    unlock: marks("unlock"),
    announce: marks("announce"),
    unannounce: marks("unannounce"),
    history: { key: "history", onPress: () => setOpen("history") },
    reveal: { key: "reveal", onPress: () => setOpen("reveal") },
    delete: {
      key: "delete",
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
  const actions: LineAction[] = [
    ...copyLine(thread.body),
    ...offered.map((action) => entries[action]),
    // A hidden community's address is no use to anyone outside it.
    ...(c.visibility === community.CommunityVisibility.HIDDEN
      ? []
      : [{ key: "share" as const, onPress: share.open }]),
    ...(mine ? [] : [{ key: "report" as const, onPress: () => setOpen("report") }]),
  ];
  const openMenu = useLineMenu(() => ({ id: thread.id, title: thread.title, actions }));
  return (
    <>
      {actions.length > 0 && (
        <LineMenuButton testID="thread-more" label={t("thread.more")} onPress={openMenu} />
      )}
      {share.sheet}
      <ReportSheet
        subject={open === "report" ? subject : null}
        label={thread.title}
        onClose={close}
      />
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

/** The menu of a thread's replies, and what its entries open: the screen's, as a list draws other replies in the same row. */
export function useReplyMenu(
  c: community.Community | undefined,
  /** Unset where the viewer may not reply. */
  onReply?: (reply: community.Reply) => void,
): { of(reply: community.Reply): LineMenuContent; sheets: ReactNode } {
  const { t, i18n } = useTranslation(NS);
  const nameOf = useNameOf();
  const queryClient = useQueryClient();
  const [asked, setAsked] = useState<{ reply: community.Reply; open: Open }>();
  const close = () => setAsked(undefined);
  const remove = useStaffWrite(
    "replies",
    (account, { reply, reason }: { reply: community.Reply; reason: string }) =>
      boards(account).deleteReply({ replyId: reply.id, reason }),
    (_answer, { reply }) => {
      close();
      dropReply(queryClient, reply);
      dropDraftsOf("reply", reply.id);
      say(COMMUNITY_ANSWERS, "reply.deleted");
    },
    { once: true },
  );
  const entry = (key: "edit" | "history" | "reveal", reply: community.Reply): LineAction => ({
    key,
    onPress: () => setAsked({ reply, open: key }),
  });
  const reply = asked?.reply;
  const open = asked?.open;
  const offered = c && reply ? replyActions(c, reply) : [];
  return {
    of: (reply) => {
      const mine = reply.viewer?.mine ?? false;
      return {
        id: reply.id,
        title: reply.pseudonym
          ? pseudonymName(reply.pseudonym, i18n.language)
          : nameOf({ user: reply.author }),
        description: reply.body.slice(0, 80),
        actions: [
          ...(onReply ? [{ key: "reply" as const, onPress: () => onReply(reply) }] : []),
          ...copyLine(reply.body),
          ...(c ? replyActions(c, reply) : []).map((action): LineAction => {
            if (action !== "delete") return entry(action, reply);
            return {
              key: action,
              // One at a time: a second one would be dropped unsaid.
              disabled: remove.isPending,
              onPress: () => {
                remove.reset();
                if (mine)
                  remove.ask(
                    { title: t("reply.deleteTitle"), confirmLabel: t("delete"), danger: true },
                    { reply, reason: "" },
                  );
                else setAsked({ reply, open: action });
              },
            };
          }),
          ...(mine
            ? []
            : [{ key: "report" as const, onPress: () => setAsked({ reply, open: "report" }) }]),
        ],
      };
    },
    sheets: (
      <>
        <ReportSheet
          subject={
            reply && open === "report"
              ? { type: common.SubjectType.COMMUNITY_REPLY, id: reply.id }
              : null
          }
          label={reply?.body.slice(0, 60)}
          onClose={close}
        />
        {reply && open === "edit" && (
          <EditReplySheet key={reply.id} reply={reply} onClose={close} />
        )}
        {reply && open === "delete" && offered.includes("delete") && (
          <ReasonDialog
            testID="reply-delete"
            title={t("reply.deleteTitle")}
            description={t("thread.deleteOtherBody")}
            confirmLabel={t("delete")}
            required
            onConfirm={(reason) => remove.send({ reply, reason })}
            onClose={close}
          />
        )}
        {reply && (
          <PostReads
            open={open}
            offered={offered}
            post={{ case: "replyId", value: reply.id }}
            onClose={close}
          />
        )}
      </>
    ),
  };
}

/** The frame of an edit: its fields, a refusal over the button, and saving. */
function EditSheet({
  title,
  hint,
  saving,
  onClose,
  children,
  footer,
  testID,
}: {
  title: string;
  hint?: string;
  saving: boolean;
  onClose(): void;
  children: ReactNode;
  /** What saves it, where the field itself does not. */
  footer?: ReactNode;
  testID: string;
}) {
  return (
    <Sheet visible onClose={onClose} dismissible={!saving} testID={testID}>
      <FormScrollView contentContainerClassName="gap-4 px-2 pt-1 pb-2" footer={footer}>
        <Heading level={3} centered>
          {title}
        </Heading>
        {hint && <Text className="text-center text-sm leading-5 text-ink-soft">{hint}</Text>}
        {children}
      </FormScrollView>
    </Sheet>
  );
}

function EditThreadSheet({ thread, onClose }: { thread: community.Thread; onClose(): void }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  // What it says: each save is measured against it.
  const [before, setBefore] = useState(() => threadEditOf(thread));
  const [error, setError] = useState<string>();
  const save = useStaffWrite(
    `thread-${thread.id}`,
    (account, changes: NonNullable<ReturnType<typeof threadChanges>>) =>
      boards(account).updateThread({ threadId: thread.id, ...changes }),
    ({ thread: next }) => {
      if (next) storeThread(queryClient, next);
      say(COMMUNITY_ANSWERS, "saved");
    },
  );
  const form = useAppForm({
    defaultValues: before,
    onSubmit: async ({ value, formApi }) => {
      const changes = threadChanges(before, value);
      if (!changes) return onClose();
      setError(undefined);
      try {
        if (!(await save.send(changes))) return;
        setBefore(value);
        // What was changed while it was being saved stays, for another save.
        if (!threadChanges(value, formApi.state.values)) onClose();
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
      footer={
        <form.AppForm>
          <form.SubmitButton testID="thread-edit-save" block>
            {t("save")}
          </form.SubmitButton>
        </form.AppForm>
      }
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
            kind="verbatim"
            namespace={NS}
            testID="thread-edit-tags"
            label={t("compose.tags")}
            hint={t("compose.tagsHint")}
          />
        )}
      </form.AppField>
      <FormError testID="thread-edit-error">{error}</FormError>
    </EditSheet>
  );
}

function EditReplySheet({ reply, onClose }: { reply: community.Reply; onClose(): void }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const key = draftKey.change("reply", reply.id);
  const [before, setBefore] = useState(reply.body);
  const draft = useDraft(key);
  const [defaultValues] = useState({ body: draft.text || before });
  const [error, setError] = useState<string>();
  const save = useStaffWrite(
    `reply-${reply.id}`,
    (account, text: string) => boards(account).updateReply({ replyId: reply.id, body: text }),
    ({ reply: next }) => {
      if (next) upsertReply(queryClient, next);
      say(COMMUNITY_ANSWERS, "saved");
    },
  );
  const form = useAppForm({
    defaultValues,
    onSubmit: async ({ value, formApi }) => {
      const text = value.body.trim();
      if (text === before.trim()) {
        saveDraft(key, "");
        return onClose();
      }
      setError(undefined);
      try {
        if (!(await save.send(text))) return;
        setBefore(value.body);
        if (body.saved()) onClose();
      } catch (e) {
        setError(refuseFields(formApi, e, REPLY_FIELD_OF_REASON, NS));
      }
    },
  });
  const sendable = useStore(form.store, ({ canSubmit }) => canSubmit);
  const body = useComposerField({
    draft: key,
    initial: before,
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
              autoFocus
              field={body}
              label={t("reply.editLabel")}
              sendLabel={t("save")}
              max={REPLY_BODY_LENGTH}
              inputMax={REPLY_BODY_LENGTH}
              suggestions={people}
              canSend={sendable}
              sending={save.isPending}
              onSend={() => void submitForm(form)}
            />
            <field.Errors namespace={NS} />
          </View>
        )}
      </form.AppField>
      <FormError testID="reply-edit-error">{error}</FormError>
    </EditSheet>
  );
}
