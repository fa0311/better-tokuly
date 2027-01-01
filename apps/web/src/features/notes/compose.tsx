import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { type common, errorReason, media, type notes, social } from "@tokuly/api";
import { AFTER, noteThings } from "@tokuly/core/actions";
import { draftKey } from "@tokuly/core/drafts";
import { withSharedLink } from "@tokuly/core/engagement";
import {
  charCount,
  losesOnLeaving,
  NOTE_MAX_CHARS,
  notesKeys,
  placeOfDraft,
  postsIntoChannel,
} from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { ImagePlus, Sticker, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { UserHandle, UserName, useNewest } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { Notice } from "#/components/ui/notice";
import { UnsentChoices } from "#/components/unsent-choices";
import { useNextStep } from "#/features/engagement/next-step";
import { useAddMedia, videoLimitOf } from "#/features/media";
import { StampImage, StampPicker } from "#/features/stamps";
import { api } from "#/lib/api";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { pictureUrl } from "#/lib/picture";
import { say } from "#/lib/say";
import { takeShared } from "#/lib/shared-in";
import { askUnsent } from "#/lib/unsent";
import { useTranslation } from "#/lib/use-translation";
import { type ComposeContext, closeCompose } from "./compose-store";
import { discardDraft, saveDraft, useNoteDraft } from "./drafts";
import { NoteBody } from "./note-card";
import {
  keepWritten,
  NoteExtras,
  NotePlaceField,
  NoteSwitches,
  NoteTools,
  noteContent,
  PictureFields,
  postWritten,
  ToolButton,
  useNoteOptions,
  useNotePlace,
  WarningField,
} from "./note-options";
import { NoteEmojiButton, NoteWords, type NoteWordsHandle } from "./note-words";
import { RulesAgreement, useNoteRules } from "./rules";
import { dropPosted } from "./saved-drafts";
import { UploadTile, useUploads } from "./uploads";

const _friendClient = () => api().service(social.FriendService);

/** A note's place tag name may be this long. */
const _PLACE_NAME_MAX = 100;
const MAX_IMAGES = 10;
/** The count of characters shows only near the end: a quick note stays quick. */
const COUNT_FROM = NOTE_MAX_CHARS - 200;

export function Composer({ context, user }: { context: ComposeContext; user: common.UserSummary }) {
  const newest = useNewest();
  const { t } = useTranslation("notes");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const rules = useNoteRules();
  const saved = context.draft;
  const key = draftKey.note(context);
  // As it was at the opening: what is typed from then on is kept there too. A draft of the server
  // that is gone on with keeps its words there instead.
  const kept = useNoteDraft(user.id, key);
  const [draft] = useState(saved ? undefined : kept);

  const [text, setText] = useState(
    withSharedLink(saved?.content?.text ?? draft?.text ?? context.text ?? "", context.share ?? ""),
  );
  const words = useRef<NoteWordsHandle>(null);
  const [stamp, setStamp] = useState(context.stamp);
  const { place, setPlace } = useNotePlace(() => placeOfDraft(saved?.content));
  const [placeTyped, setPlaceTyped] = useState<string>();
  const [restored, setRestored] = useState(Boolean(draft));
  // Only what the person wrote is worth keeping as a draft, not the text the composer opened with.
  const [touched, setTouched] = useState(false);
  // Such a note is public whatever the account's audience is: none is offered, said or sent.
  const inChannel = postsIntoChannel(context.channelId, context.replyTo);
  const options = useNoteOptions({
    draft,
    saved,
    replyTo: context.replyTo,
    inChannel,
    onTouched: () => setTouched(true),
  });
  const { chosen, contentWarning, warningText, adultsOnly, everyone, scheduleOpen, scheduleAt } =
    options;
  const uploads = useUploads({
    purposes: (kind) => [
      kind === "video" ? media.AssetPurpose.NOTE_VIDEO : media.AssetPurpose.NOTE_IMAGE,
    ],
    maxItems: MAX_IMAGES,
    videoAlone: true,
    attached: () => attachedTo(saved),
  });
  // A video comes alone: next to pictures only more pictures fit.
  const attached = uploads.uploads.length;
  const adding = useAddMedia({
    rules: {
      kinds: attached > 0 ? ["image"] : ["image", "video"],
      max: uploads.canAdd ? MAX_IMAGES - attached : 0,
      maxVideoSeconds: videoLimitOf(media.AssetPurpose.NOTE_VIDEO),
    },
    onAdd: uploads.add,
    testId: "note-files",
  });
  // What another app shared, for a note written from the share page: its text under what was
  // being written, its pictures or its video.
  useEffect(() => {
    if (saved) return;
    const shared = takeShared("note");
    if (!shared) return;
    if (shared.text) {
      setText(withSharedLink(text, shared.text));
      setTouched(true);
    }
    adding.add(shared.files);
    // Once, when the composer opens.
  }, []);

  const length = charCount(text.trim());
  const over = length > NOTE_MAX_CHARS;
  const hasContent =
    text.trim() !== "" ||
    uploads.uploads.length > 0 ||
    stamp !== undefined ||
    options.poll !== undefined;
  const mustAgree = rules.data ? !rules.data.agreed : true;

  // Drafts are kept as people type, a moment after they pause.
  useEffect(() => {
    if (!touched || saved) return;
    const timer = setTimeout(() => saveDraft(user.id, key, { text, ...options.kept }), 500);
    return () => clearTimeout(timer);
  }, [touched, saved, user.id, key, text, chosen, contentWarning, warningText, adultsOnly]);

  const written = {
    text,
    uploads: uploads.uploads,
    stamp,
    place,
    channelId: context.channelId,
    replyToId: saved?.content?.replyToId || context.replyTo?.id,
    quoteOfId: saved?.content?.quoteOfId || context.quote?.id,
  };
  // A draft of the server holds all of it until something is changed.
  const asItIs = JSON.stringify(
    [noteContent(options, written), attached, scheduleAt],
    (_, value) => (typeof value === "bigint" ? String(value) : value),
  );
  const [asSaved] = useState(asItIs);
  const changed = !saved || asItIs !== asSaved || Boolean(placeTyped?.trim());
  const besides = losesOnLeaving(
    {
      // While the rules of notes are shown, what was shared waits for the editor.
      pictures: attached + adding.waiting,
      stamp,
      placeFound: place !== undefined,
      placeTyped,
      poll: options.poll,
      scheduleAt,
    },
    { text, over: contentWarning ? warningText : "", kept: !saved },
  );
  const loses = changed && besides;
  const close = () => {
    // Asked about and given up (`UnsentChoices`).
    if (saved) return closeCompose();
    if (loses) discardDraft(user.id, key);
    else if (touched) {
      saveDraft(user.id, key, { text, ...options.kept });
      if (text.trim()) say(NOTES_ANSWERS, "compose.draftSaved");
    }
    closeCompose();
  };

  const saveToServer = useMutation({
    mutationFn: (at?: number) => keepWritten(queryClient, options, written, at, saved?.id),
    onSuccess: (_, scheduled) => {
      if (!saved) discardDraft(user.id, key);
      closeCompose();
      say(
        NOTES_ANSWERS,
        scheduled ? "toast.scheduled" : "toast.draftSaved",
        {},
        { step: () => void navigate({ to: "/notes/drafts" }) },
      );
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "notes" })),
  });

  const next = useNextStep(AFTER.notePosted);
  const post = useMutation({
    mutationFn: () => postWritten(queryClient, options, written),
    onSuccess: (note) => {
      if (saved) void dropPosted(queryClient, saved);
      else discardDraft(user.id, key);
      closeCompose();
      say(
        NOTES_ANSWERS,
        context.replyTo ? "toast.replied" : "toast.posted",
        {},
        { ...next(noteThings(note)) },
      );
    },
    onError: (error) => {
      // The rules changed since they were agreed to: the agreement comes up again.
      if (errorReason(error) === "RULES_NOT_ACCEPTED")
        void queryClient.invalidateQueries({ queryKey: notesKeys.rules });
      toast.error(errorMessage(error, { namespace: "notes" }));
    },
  });
  const canPost =
    hasContent &&
    !over &&
    !uploads.busy &&
    !post.isPending &&
    !saveToServer.isPending &&
    options.ready;
  const submit = () =>
    scheduleOpen && scheduleAt ? saveToServer.mutate(scheduleAt) : post.mutate();

  const mayKeep =
    hasContent && !over && !uploads.busy && !post.isPending && !saveToServer.isPending;
  const keep = {
    label: t(scheduleAt ? "compose.schedule.submit" : "compose.saveDraft"),
    run: () => saveToServer.mutate(scheduleAt),
  };

  const title = mustAgree
    ? t("rules.title")
    : context.replyTo
      ? t("compose.title.reply")
      : context.quote
        ? t("compose.title.quote")
        : t("compose.title.new");
  return (
    <Dialog
      open
      onOpenChange={(open) => !open && close()}
      title={title}
      // Of one height whatever is opened in it: the tools stay under the finger.
      className="h-[85dvh] sm:h-[min(44rem,calc(100dvh-4rem))] sm:w-[min(36rem,calc(100vw-2rem))]"
      footer={
        mustAgree ? undefined : (
          <>
            <span
              className={cn(
                "mr-auto self-center text-sm font-black tabular-nums",
                over ? "text-danger" : "text-coral",
              )}
              aria-live="polite"
            >
              {length > COUNT_FROM && `${length}/${NOTE_MAX_CHARS}`}
            </span>
            <Button
              variant="ghost"
              disabled={!mayKeep}
              onClick={() => saveToServer.mutate(undefined)}
            >
              {t("compose.saveDraft")}
            </Button>
            <Button
              disabled={!canPost}
              loading={post.isPending || saveToServer.isPending}
              onClick={submit}
            >
              {scheduleOpen && scheduleAt
                ? t("compose.schedule.submit")
                : context.replyTo
                  ? t("compose.reply")
                  : t("compose.post")}
            </Button>
          </>
        )
      }
    >
      <UnsentChoices
        changed={loses}
        keep={mayKeep && !mustAgree && !placeTyped?.trim() ? keep : undefined}
      />
      {mustAgree ? (
        <RulesAgreement read={rules} onCancel={() => (loses ? askUnsent(close) : close())} />
      ) : (
        <div
          data-testid="composer"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            adding.add(event.dataTransfer.files);
          }}
        >
          {context.replyTo && (
            <ContextNote
              note={context.replyTo}
              label={t("compose.replyingTo", {
                handle: newest({ user: context.replyTo.author }).user?.handle ?? "",
              })}
            />
          )}
          {restored && (
            <Notice
              tone="good"
              className="mb-3"
              action={
                <button
                  type="button"
                  className="shrink-0 rounded-full px-2 py-0.5 text-brand hover:underline"
                  onClick={() => {
                    setText(context.text ?? "");
                    options.forget();
                    setRestored(false);
                    discardDraft(user.id, key);
                  }}
                >
                  {t("compose.discardDraft")}
                </button>
              }
            >
              {t("compose.draftRestored")}
            </Notice>
          )}

          <NoteWords
            ref={words}
            autoFocus
            text={text}
            avatar={user}
            placeholder={context.replyTo ? t("compose.replyPlaceholder") : t("compose.placeholder")}
            onChange={(next) => {
              setText(next);
              setTouched(true);
            }}
            onFiles={adding.add}
            onSubmit={() => canPost && submit()}
          />
          <WarningField options={options} />

          {uploads.uploads.length > 0 && (
            <div
              className={cn(
                "mt-3 grid gap-2",
                uploads.uploads.length === 1 ? "grid-cols-1" : "grid-cols-2",
              )}
            >
              {uploads.uploads.map((upload) => (
                <div key={upload.key} className="flex flex-col gap-1">
                  <UploadTile
                    upload={upload}
                    onRemove={() => uploads.remove(upload.key)}
                    onRetry={() => uploads.retry(upload.key)}
                    everyone={everyone}
                    className={uploads.uploads.length === 1 ? "aspect-video" : "aspect-square"}
                  />
                  <PictureFields options={options} picture={upload.key} />
                </div>
              ))}
            </div>
          )}

          {stamp && (
            <div className="relative mt-3 w-fit">
              <StampImage stamp={stamp} size={112} />
              <button
                type="button"
                aria-label={t("compose.removeStamp")}
                onClick={() => setStamp(undefined)}
                className="absolute -top-1 -right-2 grid size-7 place-items-center rounded-full bg-ink text-surface"
              >
                <X className="size-4" />
              </button>
            </div>
          )}

          {context.quote && <ContextNote note={context.quote} className="mt-3" />}

          <NoteTools
            options={options}
            placed={Boolean(place) || placeTyped !== undefined}
            onPlace={() => setPlaceTyped("")}
            className="mt-3 border-t-2 border-line pt-3"
            first={
              <>
                {adding.node}
                <ToolButton
                  label={t("compose.addMedia")}
                  disabled={!uploads.canAdd}
                  onClick={adding.open}
                >
                  <ImagePlus className="size-5" />
                </ToolButton>
                <NoteEmojiButton words={words} />
                <StampPicker
                  onPick={setStamp}
                  trigger={
                    <button
                      type="button"
                      aria-label={t("compose.addStamp")}
                      className="grid size-10 place-items-center rounded-full text-brand hover:bg-brand-soft"
                    >
                      <Sticker className="size-5" />
                    </button>
                  }
                />
              </>
            }
          />
          <NotePlaceField
            place={place}
            onChange={setPlace}
            typing={placeTyped}
            onTyping={setPlaceTyped}
          />
          <NoteExtras options={options} onSubmit={() => canPost && submit()} />
          <NoteSwitches options={options} />
        </div>
      )}
    </Dialog>
  );
}

/** The pictures or the video of a draft of the server, which are there already. */
const attachedTo = (draft: notes.Draft | undefined) =>
  (draft?.attachments ?? []).map(({ assetId, kind, image, url }) =>
    kind === media.AssetKind.VIDEO
      ? {
          kind: "video" as const,
          previewUrl: url,
          assetId,
          purpose: media.AssetPurpose.NOTE_VIDEO,
        }
      : {
          kind: "image" as const,
          previewUrl: pictureUrl(image, 640) ?? url,
          assetId,
          purpose: media.AssetPurpose.NOTE_IMAGE,
        },
  );

/** The note being answered or quoted, small, above or below the text field. */
function ContextNote({
  note,
  label,
  className,
}: {
  note: notes.Note;
  label?: string;
  className?: string;
}) {
  return (
    <div className={cn("mb-3 rounded-2xl border-2 border-line bg-surface-2/60 p-3", className)}>
      {label && <p className="mb-1.5 text-xs font-black text-brand">{label}</p>}
      <div className="mb-1 flex items-center gap-1.5">
        <Avatar user={note.author} size="xs" />
        <UserName user={note.author} link={false} className="text-sm font-black" />
        <UserHandle user={note.author} className="text-xs text-ink-faint" />
      </div>
      <NoteBody note={note} embedded />
    </div>
  );
}
