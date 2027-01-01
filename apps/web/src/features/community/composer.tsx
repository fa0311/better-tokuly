import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "@tanstack/react-router";
import type { common, community } from "@tokuly/api";
import {
  afterPost,
  communityKeys,
  parseTags,
  pollInput,
  postedAnswer,
  postReply,
  pseudonymName,
  REPLY_BODY_LENGTH,
  THREAD_BODY_LENGTH,
  THREAD_TAGS_MAX,
  THREAD_TITLE_LENGTH,
} from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import {
  communityTitleRule,
  NEW_THREAD_FIELD_OF_REASON,
  threadBodyRule,
  threadPollRule,
  threadTagsRule,
} from "@tokuly/core/community/rules";
import { draftKey } from "@tokuly/core/drafts";
import { type OfferedCommand, typedCommand } from "@tokuly/core/miniapps";
import { newPoll, type PollDraft, THREAD_POLL } from "@tokuly/core/polls";
import { BarChart3, ImagePlus, VenetianMask } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { useLeaveGuard } from "#/components/leave-guard";
import {
  Attached,
  MessageComposer,
  useComposerField,
  usePeopleSuggestions,
} from "#/components/message";
import { PictureVeil } from "#/components/picture-upload";
import { Button } from "#/components/ui/button";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { Notice } from "#/components/ui/notice";
import { SelectField } from "#/components/ui/select";
import { UnsentChoices } from "#/components/unsent-choices";
import { recordEmojiUse, shortcodesIn } from "#/features/emoji";
import { useAddMedia } from "#/features/media";
import { commandSuggestions, openCommand, useCommands } from "#/features/miniapps/commands";
import { PollEditor } from "#/features/polls/poll-editor";
import { StampImage } from "#/features/stamps";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { boardClient, NS } from "./api";
import { useDurationLabel, useImageAttachments } from "./parts";
import { useSlowMode, useSlowWait } from "./slow-mode";

/** The pictures and the stamp of the post being written, each with the cross that takes it off. */
function PickedMedia({
  images,
  stamp,
  onRemoveStamp,
}: {
  images: ReturnType<typeof useImageAttachments>;
  stamp?: common.StampRef;
  onRemoveStamp?(): void;
}) {
  const { t } = useTranslation(NS);
  return (
    <div className="flex flex-wrap items-end gap-3 px-3 py-2">
      {images.images.map((image) => (
        <Attached
          key={image.key}
          label={t("compose.removeImage")}
          onRemove={() => images.remove(image.key)}
        >
          <img
            src={image.url}
            alt=""
            className="size-20 rounded-2xl border-2 border-line object-cover"
          />
          <PictureVeil picture={image} className="rounded-2xl" />
        </Attached>
      ))}
      {stamp && (
        <Attached label={t("compose.removeStamp")} onRemove={() => onRemoveStamp?.()}>
          <StampImage stamp={stamp} size={88} />
        </Attached>
      )}
    </div>
  );
}

/** What an anonymous channel means, said where someone is about to post in one. */
export function AnonymousNotice({ className }: { className?: string }) {
  const { t } = useTranslation(NS);
  return (
    <Notice icon={<VenetianMask />} className={className}>
      <p className="font-bold text-ink">{t("anonymous.title")}</p>
      <p>{t("anonymous.body")}</p>
    </Notice>
  );
}

/** Slow mode and the wait it leaves, for a composer. */
function SlowModeLine({ channel, wait }: { channel: community.Channel; wait: number }) {
  const { t } = useTranslation(NS);
  const durationLabel = useDurationLabel();
  if (channel.slowModeSeconds <= 0) return null;
  return (
    <p role="status" className="text-xs font-bold text-ink-faint">
      🐢{" "}
      {wait > 0
        ? t("slow.wait", { count: wait })
        : t("slow.on", { interval: durationLabel(channel.slowModeSeconds) })}
    </p>
  );
}

/** Starting a thread: where, a title, and at least one of text, pictures, a stamp or a poll. */
export function ThreadComposer({
  community: c,
  channels,
  channelId,
  open,
  onOpenChange,
  onCreated,
  share,
}: {
  /** A link being shared into the thread: its text starts with it. */
  share?: string;
  community: community.Community;
  channels: community.Channel[];
  /** The channel the board is showing; empty = the first the person may post in. */
  channelId: string;
  open: boolean;
  onOpenChange(open: boolean): void;
  onCreated(thread: community.Thread): void;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const postable = channels.filter((channel) => channel.canPost);
  const attachments = useImageAttachments(4);
  const pictures = useAddMedia({
    rules: { kinds: ["image"], max: attachments.room },
    onAdd: attachments.add,
  });
  const form = useAppForm({
    defaultValues: {
      channelId: "",
      title: "",
      body: share ?? "",
      tags: "",
      stamp: undefined as common.StampRef | undefined,
      poll: undefined as PollDraft | undefined,
    },
    onSubmit: async ({ value, formApi }) => {
      if (!channel) return;
      try {
        const { thread } = await boardClient().createThread({
          channelId: channel.id,
          title: value.title.trim(),
          body: value.body.trim(),
          assetIds: attachments.assetIds,
          stampId: value.stamp?.id ?? "",
          tags: parseTags(value.tags, THREAD_TAGS_MAX),
          poll: value.poll && pollInput(value.poll),
        });
        if (!thread) return;
        recordEmojiUse(shortcodesIn(`${value.title} ${value.body}`));
        useSlowMode.setState(afterPost(c, channel, Date.now()));
        void queryClient.invalidateQueries({ queryKey: communityKeys.threadLists(c.id) });
        void queryClient.invalidateQueries({ queryKey: communityKeys.channels(c.id) });
        void queryClient.invalidateQueries({ queryKey: communityKeys.followed });
        queryClient.setQueryData(communityKeys.thread(thread.shortId), thread);
        say(COMMUNITY_ANSWERS, postedAnswer(thread, "thread"));
        close();
        onCreated(thread);
      } catch (error) {
        useSlowMode.setState(afterPost(c, channel, Date.now(), error));
        showRefusal(formApi, error, NEW_THREAD_FIELD_OF_REASON, NS);
      }
    },
  });
  const body = useComposerField({
    initial: share,
    completes: { mentions: "handles" },
    onChange: (text) => form.setFieldValue("body", text),
  });
  /** Sent, or given up after a question: the next one starts from the beginning. */
  const close = () => {
    form.reset();
    body.put(share ?? "");
    attachments.reset();
    onOpenChange(false);
  };
  const people = usePeopleSuggestions(body);
  const [chosen, stamp, polled, written] = useStore(form.store, ({ values }) => [
    values.channelId,
    values.stamp,
    Boolean(values.poll),
    Boolean(values.body.trim() || values.stamp || values.poll),
  ]);
  const channel =
    postable.find((each) => each.id === (chosen || channelId)) ?? postable[0] ?? undefined;
  const wait = useSlowWait(channel?.id);
  const hasContent = written || attachments.assetIds.length > 0;

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={(next) => (next ? onOpenChange(next) : close())}
        title={t("compose.threadTitle")}
        submitLabel={wait > 0 ? t("slow.button", { count: wait }) : t("compose.post")}
        submitProps={{
          disabled: !channel || !hasContent || attachments.uploading || wait > 0,
          labels: [t("slow.button", { count: 88 }), t("compose.post")],
        }}
        cancelLabel={false}
      >
        {!channel ? (
          <Notice>{t("compose.noChannel")}</Notice>
        ) : (
          <>
            {postable.length > 1 && (
              <form.AppField name="channelId">
                {(field) => (
                  <field.Control>
                    {(_value: string, change) => (
                      <SelectField
                        label={t("compose.channel")}
                        value={channel.id}
                        onChange={change}
                        options={postable.map((each) => ({
                          value: each.id,
                          label: `${each.emoji ? `${each.emoji} ` : ""}${each.name}`,
                          hint: each.anonymous ? t("anonymous.chip") : undefined,
                        }))}
                      />
                    )}
                  </field.Control>
                )}
              </form.AppField>
            )}
            {channel.anonymous && <AnonymousNotice />}
            <form.AppField name="title" validators={{ onChange: communityTitleRule }}>
              {(field) => (
                <field.TextField
                  namespace="community"
                  label={t("compose.title")}
                  maxLength={THREAD_TITLE_LENGTH}
                  placeholder={t("compose.titlePlaceholder")}
                />
              )}
            </form.AppField>

            <form.AppField name="body" validators={{ onChange: threadBodyRule }}>
              {(field) => (
                <div>
                  <MessageComposer
                    look="box"
                    rows={5}
                    field={body}
                    label={t("compose.body")}
                    placeholder={t("compose.bodyPlaceholder")}
                    max={THREAD_BODY_LENGTH}
                    inputMax={THREAD_BODY_LENGTH}
                    suggestions={people}
                    adds={[
                      {
                        key: "photo",
                        label: t("compose.addImage"),
                        icon: <ImagePlus />,
                        disabled: attachments.full,
                        onSelect: pictures.open,
                      },
                      {
                        key: "poll",
                        label: t("polls:title"),
                        icon: <BarChart3 />,
                        disabled: polled,
                        onSelect: () => form.setFieldValue("poll", newPoll(THREAD_POLL)),
                      },
                    ]}
                    stamp={{ onPick: (stamp) => form.setFieldValue("stamp", stamp) }}
                    attached={
                      (stamp || attachments.images.length > 0) && (
                        <PickedMedia
                          images={attachments}
                          stamp={stamp}
                          onRemoveStamp={() => form.setFieldValue("stamp", undefined)}
                        />
                      )
                    }
                  />
                  <field.Errors namespace={NS} />
                </div>
              )}
            </form.AppField>
            {pictures.node}
            <UnsentChoices changed={attachments.images.length > 0} />
            <form.AppField name="poll" validators={{ onChange: threadPollRule }}>
              {(field) =>
                field.state.value && (
                  <PollEditor
                    place={THREAD_POLL}
                    poll={field.state.value}
                    onChange={field.handleChange}
                    onRemove={() => field.handleChange(undefined)}
                    note={<field.Errors namespace={NS} />}
                  />
                )
              }
            </form.AppField>
            <form.AppField name="tags" validators={{ onChange: threadTagsRule }}>
              {(field) => (
                <field.TextField
                  namespace="community"
                  label={t("compose.tags")}
                  hint={t("compose.tagsHint")}
                  placeholder={t("examples.threadTags")}
                />
              )}
            </form.AppField>

            <SlowModeLine channel={channel} wait={wait} />
          </>
        )}
      </FormDialog>
    </form.AppForm>
  );
}

/** The reply box under a thread: text, pictures or a stamp, optionally answering one reply. */
export function ReplyComposer({
  community: c,
  thread,
  channel,
  replyTo,
  onClearReplyTo,
}: {
  community: community.Community;
  thread: community.Thread;
  channel: community.Channel | undefined;
  replyTo: community.Reply | undefined;
  onClearReplyTo(): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation(NS);
  const queryClient = useQueryClient();
  const here = useLocation({ select: (location) => location.pathname });
  const field = useComposerField({
    draft: draftKey.thread(thread.id),
    completes: { mentions: "handles", commands: true },
  });
  const body = field.text;
  const people = usePeopleSuggestions(field);
  const attachments = useImageAttachments(4);
  const pictures = useAddMedia({
    rules: { kinds: ["image"], max: attachments.room },
    onAdd: attachments.add,
  });
  // Someone pressed "reply": the field is ready to write in.
  useEffect(() => {
    if (replyTo) field.focus();
  }, [replyTo]);
  const wait = useSlowWait(thread.channelId);
  // The words are kept, the pictures are not.
  const guard = useLeaveGuard(attachments.images.length > 0);

  const send = useMutation({
    mutationFn: async (stamp?: common.StampRef) => {
      const reply = await postReply(
        queryClient,
        { thread, community: c, channel },
        () =>
          boardClient().createReply({
            threadId: thread.id,
            body: stamp ? "" : body.trim(),
            assetIds: stamp ? [] : attachments.assetIds,
            stampId: stamp?.id ?? "",
            replyToId: replyTo?.id ?? "",
          }),
        useSlowMode.setState,
      );
      if (reply && !stamp) {
        recordEmojiUse(shortcodesIn(body));
        field.sent();
      }
      return reply;
    },
    onSuccess: (reply, stamp) => {
      if (!reply) return;
      if (!stamp) attachments.reset();
      onClearReplyTo();
      say(COMMUNITY_ANSWERS, postedAnswer(reply, "reply"));
    },
    onError: (error) => void toast.error(errorMessage(error, { namespace: NS })),
  });

  // `/name …` opens a mini app and posts nothing, as in a chat: slow mode does not hold it up, and with a picture it is its words.
  const mayBeCommand = attachments.images.length === 0 && typedCommand(body) !== undefined;
  const commands = useCommands(mayBeCommand);
  const command = mayBeCommand ? commands.known(body) : undefined;
  /** Whether it is a command is being read: it is not sent yet. */
  const [reading, setReading] = useState(false);
  const open = (offered: OfferedCommand) => {
    field.sent();
    openCommand(offered, body, { place: { kind: "thread", id: thread.id }, from: here });
  };
  const submit = async () => {
    if (mayBeCommand) {
      setReading(true);
      const offered = await commands.find(body).finally(() => setReading(false));
      if (offered) return open(offered);
    }
    send.mutate(undefined);
  };

  const ready =
    (Boolean(body.trim()) || attachments.assetIds.length > 0) && !attachments.uploading && !reading;
  const quoted =
    replyTo &&
    (replyTo.pseudonym
      ? pseudonymName(replyTo.pseudonym, i18n.language)
      : nameOf({ user: replyTo.author }) || "");

  return (
    <section aria-label={t("compose.replyTitle")} className="mt-4">
      <MessageComposer
        look="box"
        field={field}
        label={t("compose.reply")}
        placeholder={t("compose.replyPlaceholder")}
        sendLabel={t("compose.send")}
        max={REPLY_BODY_LENGTH}
        inputMax={REPLY_BODY_LENGTH}
        suggestions={
          mayBeCommand ? [...people, ...commandSuggestions(field, commands.miniApps, open)] : people
        }
        adds={[
          {
            key: "photo",
            label: t("compose.addImage"),
            icon: <ImagePlus />,
            disabled: attachments.full,
            onSelect: pictures.open,
          },
        ]}
        stamp={{
          onPick: (stamp) => send.mutate(stamp),
          disabled: wait > 0,
          sending: send.isPending,
        }}
        about={
          replyTo && {
            kind: "reply",
            title: t("compose.replyingTo", { number: replyTo.number, name: quoted ?? "" }),
            body: replyTo.body,
            onCancel: onClearReplyTo,
          }
        }
        above={
          (thread.pseudonym || (channel && channel.slowModeSeconds > 0)) && (
            <div className="flex flex-col gap-1 px-4 pt-2">
              {thread.pseudonym && (
                <p className="flex items-center gap-1.5 text-xs font-bold text-ink-soft">
                  <VenetianMask className="size-4" />
                  {t("anonymous.replyHint")}
                </p>
              )}
              {channel && <SlowModeLine channel={channel} wait={wait} />}
            </div>
          )
        }
        attached={attachments.images.length > 0 && <PickedMedia images={attachments} />}
        wait={
          wait > 0 && !command ? (
            <Button size="sm" disabled>
              {t("slow.button", { count: wait })}
            </Button>
          ) : undefined
        }
        canSend={ready}
        sending={send.isPending}
        onSend={() => void submit()}
      />
      {pictures.node}
      {guard.question}
    </section>
  );
}
