import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { useQueryClient } from "@tanstack/react-query";
import { Code, ConnectError, type common, media, type notes } from "@tokuly/api";
import { AFTER, noteThings } from "@tokuly/core/actions";
import { withSharedLink } from "@tokuly/core/engagement";
import { sentState } from "@tokuly/core/media";
import {
  charCount,
  losesOnLeaving,
  NOTE_MAX_CHARS,
  type NotePlace,
  postsIntoChannel,
  refreshChannel,
} from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { router, useNavigation } from "expo-router";
import { ImagePlus, Smile, Sticker, X } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ActionSheet } from "#/components/action-sheet";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { useNewest } from "#/components/identity";
import { KeyboardFormWithBar } from "#/components/keyboard";
import { LeaveQuestion, useLeaveGuard } from "#/components/leave-guard";
import { Notice } from "#/components/notice";
import { Gone, NotRead, notRead, Spinner } from "#/components/page";
import { toast } from "#/components/toast";
import {
  saveDraft as keepUnsent,
  loadNoteChoices,
  loadDraft as loadUnsent,
} from "#/features/chat/drafts";
import { EmojiPicker } from "#/features/emoji/picker";
import { useNextStep } from "#/features/engagement/next-step";
import { PhotoStrip } from "#/features/media/photo-strip";
import { type PendingPhoto, usePhotoUploads } from "#/features/media/photos";
import { currentAccount } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { useHanded } from "#/features/share/shared";
import { useStamp } from "#/features/stamps/data";
import { StampPicker } from "#/features/stamps/picker";
import { StampImage } from "#/features/stamps/stamp-image";
import { errorMessage } from "#/lib/errors";
import { pictureUrl } from "#/lib/picture";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { type NoteContent, postNote, saveDraft } from "./actions";
import type { ComposeParams } from "./compose-href";
import { ContextNote } from "./context-note";
import { draftClient, noteClient, useDraft, useNote, useNoteRules } from "./data";
import {
  NoteAudience,
  NoteExtras,
  NoteSwitches,
  NoteTools,
  noteContent,
  PhotoFields,
  RulesButtons,
  RulesText,
  useNoteOptions,
  WarningField,
} from "./note-options";
import { NoteWords, useNoteWords } from "./note-words";
import { useNotePlace } from "./place-field";
import { useSaysKept } from "./says-kept";

/** The most photos a note takes (the server's limit). */
const MAX_PHOTOS = 10;

/** The count shows once a note gets long. */
const COUNT_FROM = NOTE_MAX_CHARS - 200;

/**
 * Writing a note: a new one, a reply or a quote, or going on with a draft.
 * The rules come first if the account has not agreed to them yet. Where they cannot be read (no
 * network, and never told before) the words can be written all the same: the server refuses a note
 * before the agreement, and the rules then come up over what was written.
 */
export function ComposeScreen(params: ComposeParams) {
  // Unread is quiet: without them the words can be written all the same (see above).
  const rules = useNoteRules();
  const draft = useDraft(params.draft);
  // A draft of a reply or a quote brings its note along: the reply rule and the card need it.
  const replyToId = params.replyTo ?? (draft.data?.content?.replyToId || undefined);
  const quoteId = params.quote ?? (draft.data?.content?.quoteOfId || undefined);
  const replyTo = useNote(replyToId);
  const quote = useNote(quoteId);
  const loading =
    rules.isPending ||
    (params.draft && draft.isPending) ||
    (replyToId && replyTo.isPending) ||
    (quoteId && quote.isPending);
  if (loading) return <Spinner />;
  // Nothing is said to be gone because a read failed: it is tried again.
  const failed = [draft, replyTo, quote].find((read) => read.isLoadingError && notRead(read));
  if (failed) return <NotRead testID="note-composer-failed" namespace="notes" query={failed} />;
  // The note to answer or quote, or the draft, is gone or hidden: nothing to write against.
  // (A draft whose note went away still opens: the server says so when it is posted.)
  if (
    (params.replyTo && !replyTo.data) ||
    (params.quote && !quote.data) ||
    (params.draft && !draft.data)
  )
    return <Gone />;
  return (
    <Composer
      rules={rules.data}
      replyTo={replyTo.data ?? undefined}
      quote={quote.data ?? undefined}
      draft={draft.data ?? undefined}
      text={params.text}
      channelId={params.channel}
    />
  );
}

function RulesAgreement({ rules }: { rules: notes.GetNoteRulesResponse }) {
  const { t } = useTranslation("notes");
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="note-rules">
      <ScrollView contentContainerClassName="gap-3 px-4 pt-4 pb-6">
        <Heading>{t("rules.title")}</Heading>
        <RulesText rules={rules} />
      </ScrollView>
      <View className="px-4 pb-3">
        <RulesButtons rules={rules} onLater={() => router.back()} />
      </View>
    </SafeAreaView>
  );
}

const photosOfDraft = (draft: notes.Draft | undefined): PendingPhoto[] =>
  (draft?.attachments ?? []).map((attachment) => ({
    key: attachment.assetId,
    kind: attachment.kind === media.AssetKind.VIDEO ? "video" : "image",
    uri: pictureUrl(attachment.image, 120) ?? attachment.url,
    assetId: attachment.assetId,
    upload: sentState(1),
  }));

/**
 * Where the words of a note not posted wait on the device, as the web's composer keeps them: one
 * for a new note, one per note answered or quoted, one per channel. They sit with the account's
 * chat drafts (`#/features/chat/drafts`), so they are the account's own, kept across a restart and
 * gone when it signs out. A server draft being edited keeps its words on the server instead.
 */
export const unsentKey = (context: {
  draft?: notes.Draft;
  replyTo?: notes.Note;
  quote?: notes.Note;
  channelId?: string;
}): string | undefined => {
  if (context.draft) return undefined;
  if (context.replyTo) return `note:reply:${context.replyTo.id}`;
  if (context.quote) return `note:quote:${context.quote.id}`;
  if (context.channelId) return `note:channel:${context.channelId}`;
  return "note:new";
};

const placeOfDraft = (content: notes.DraftContent | undefined): NotePlace | undefined =>
  content?.place?.location
    ? {
        name: content.place.name,
        lat: content.place.location.lat,
        lng: content.place.location.lng,
        placeId: content.place.placeId || undefined,
      }
    : undefined;

function Composer({
  rules,
  replyTo,
  quote,
  draft,
  text: startText,
  channelId: forChannel,
}: {
  /** Until they are agreed to they stand in place of the composer, which keeps what it has. */
  rules: notes.GetNoteRulesResponse | undefined;
  replyTo?: notes.Note;
  quote?: notes.Note;
  draft?: notes.Draft;
  text?: string;
  /** Posting into a channel: such a note is public, the audience does not apply. */
  channelId?: string;
}) {
  const newest = useNewest();
  const { t } = useTranslation("notes");
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const navigation = useNavigation();
  const content = draft?.content;
  const channelId = forChannel || content?.channelId || "";
  // Such a note is public whatever the account's audience is: none is offered, said or sent.
  const inChannel = postsIntoChannel(channelId, replyTo);
  const unsent = unsentKey({ draft, replyTo, quote, channelId: forChannel });
  // Words left unsent last time come back, unless the composer was opened with words of its own.
  const [restored, setRestored] = useState(
    () => !content && !startText && Boolean(unsent && loadUnsent(unsent)),
  );
  // What was set for those words comes back with them.
  const [setBefore] = useState(() => (restored && unsent ? loadNoteChoices(unsent) : {}));
  const forgetUnsent = () => {
    if (unsent) keepUnsent(unsent, "");
  };
  const [touched, setTouched] = useState(false);
  const words = useNoteWords(
    () => content?.text ?? startText ?? (unsent ? loadUnsent(unsent) : ""),
    () => setTouched(true),
  );
  const { text } = words;
  const options = useNoteOptions({
    content,
    kept: setBefore,
    scheduledAt: draft?.scheduledAt,
    replyTo,
    inChannel,
    onTouched: () => setTouched(true),
  });
  const { everyone, poll, scheduleAt, chosen, warning, warningText, adultsOnly } = options;
  const { place, setPlace } = useNotePlace(() => placeOfDraft(content));
  const [placing, setPlacing] = useState<string>();
  const photos = usePhotoUploads(MAX_PHOTOS, { initial: photosOfDraft(draft), video: true });
  // What the share chooser handed to a new note: its text under what was being written, its
  // pictures or its video going up. (A note takes no other files.)
  // Once, when the composer opens.
  useEffect(() => {
    if (draft || replyTo || quote) return;
    const handed = useHanded.getState().take("note");
    const account = currentAccount();
    if (!handed || !account) return;
    if (handed.text) words.write(withSharedLink(text, handed.text));
    photos.add(
      account,
      handed.files.flatMap((file) =>
        file.kind === "image" || file.kind === "video" ? [{ ...file, kind: file.kind }] : [],
      ),
    );
  }, []);
  // A draft keeps only its stamp's ID: the picture is looked up until another is picked.
  // One that can no longer be used (its pack taken out, the stamp deleted) is left out.
  const [stamp, setStamp] = useState<common.StampRef>();
  const [keptStampId, setKeptStampId] = useState(content?.stampId ?? "");
  // Unread is quiet: the stamp stays on the draft and is looked up again when it is posted.
  const lookup = useStamp(stamp ? "" : keptStampId);
  const keptGone =
    (lookup.isSuccess && !lookup.data.stamp?.usable) ||
    (lookup.error instanceof ConnectError && lookup.error.code === Code.NotFound);
  const kept = keptGone ? undefined : lookup.data?.stamp?.stampRef;
  const shownStamp = stamp ?? kept;
  const stampId = stamp?.id ?? (keptGone ? "" : keptStampId);
  // Posting or saving can race the lookup that checks a draft's saved stamp.
  const stampIdToKeep = async () => {
    if (stamp) return stamp.id;
    if (!keptStampId) return "";
    const current = lookup.isPending || lookup.isFetching ? await lookup.refetch() : lookup;
    if (current.isError) {
      return current.error instanceof ConnectError && current.error.code === Code.NotFound
        ? ""
        : keptStampId;
    }
    const saved = current.data?.stamp;
    return saved?.usable ? (saved.stampRef?.id ?? "") : "";
  };
  const [pickingStamp, setPickingStamp] = useState(false);
  const [pickingEmoji, setPickingEmoji] = useState(false);
  const [busy, setBusy] = useState<"post" | "draft">();
  // The words are kept on the device as they are typed, until they are posted or thrown away.
  useEffect(() => {
    if (touched && unsent) keepUnsent(unsent, text, options.kept);
  }, [touched, unsent, text, chosen, warning, warningText, adultsOnly]);

  const length = charCount(text.trim());
  const over = length > NOTE_MAX_CHARS;
  const hasContent =
    text.trim() !== "" || photos.photos.length > 0 || stampId !== "" || poll !== undefined;
  const mayKeep = hasContent && !over && !photos.busy && !photos.failed && !busy;
  const canPost = hasContent && !over && !photos.busy && !photos.failed && !busy && options.ready;
  // Set once the words are posted, kept or thrown away: the screen goes without asking. Kept out of
  // `unsaved` too, or the guard comes back when `busy` clears while the screen is leaving.
  const done = useRef(false);
  const loses = losesOnLeaving(
    {
      pictures: photos.photos.length,
      stamp: stampId || undefined,
      placeFound: place !== undefined,
      placeTyped: placing,
      poll,
      scheduleAt,
    },
    { text, over: warning ? warningText : "", kept: unsent !== undefined },
  );
  // A draft of the server holds all of it until something is changed.
  const unsaved = loses && (touched || !draft) && !busy && !done.current;
  useSaysKept(
    () => touched && unsent !== undefined && text.trim() !== "" && !busy && !done.current,
  );

  const draftContent = (stampIdOverride = stampId): NoteContent =>
    noteContent(options, {
      text,
      photos: photos.photos,
      stampId: stampIdOverride,
      place,
      replyToId: replyTo?.id ?? content?.replyToId,
      quoteOfId: quote?.id ?? content?.quoteOfId,
      channelId,
    });

  const leave = () => {
    done.current = true;
    router.back();
  };

  const keepAsDraft = async () => {
    setBusy("draft");
    try {
      // With a time set it goes out by itself then; without one it waits to be gone on with.
      const saved = await asAccount(async () => {
        const client = draftClient();
        await saveDraft(
          queryClient,
          client,
          draft?.id ?? "",
          draftContent(await stampIdToKeep()),
          scheduleAt === undefined ? undefined : timestampFromMs(scheduleAt),
        );
        return true;
      });
      if (!saved) return;
      forgetUnsent();
      leave();
      say(
        NOTES_ANSWERS,
        scheduleAt === undefined ? "toast.draftSaved" : "toast.scheduled",
        {},
        { step: () => router.push("/notes/drafts") },
      );
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
    } finally {
      setBusy(undefined);
    }
  };

  const next = useNextStep(AFTER.notePosted);
  const post = async () => {
    setBusy("post");
    try {
      const note = await asAccount(async () => {
        const client = noteClient();
        const drafts = draftClient();
        const posted = await postNote(queryClient, client, {
          ...draftContent(await stampIdToKeep()),
          onMap: options.map.onMap,
          idempotencyKey: options.idempotencyKey,
        });
        if (draft) await drafts.deleteDraft({ draftId: draft.id }).catch(() => {});
        return posted;
      });
      if (!note) return;
      if (channelId) void refreshChannel(queryClient, channelId);
      forgetUnsent();
      leave();
      say(
        NOTES_ANSWERS,
        replyTo ? "toast.replied" : "toast.posted",
        {},
        { ...next(noteThings(note)) },
      );
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
    } finally {
      setBusy(undefined);
    }
  };

  // Leaving with what no draft of the device keeps: keep it on the server, throw it away, or go on writing.
  const [leaving, setLeaving] = useState<{ leave(): void } | null>(null);
  useLeaveGuard(unsaved, (goOn) => {
    if (done.current) goOn();
    else setLeaving({ leave: goOn });
  });

  const mustAgree = rules !== undefined && !rules.agreed;
  const title = mustAgree
    ? t("rules.title")
    : replyTo
      ? t("compose.title.reply")
      : quote
        ? t("compose.title.quote")
        : t("compose.title.new");
  useEffect(() => navigation.setOptions({ title }), [navigation, title]);
  // Over the rules too: what was shared into the note waits behind them.
  const question = (
    <LeaveQuestion asked={leaving !== null}>
      <ActionSheet
        visible={leaving !== null}
        title={tm("notes.leaveTitle")}
        actions={[
          {
            key: "discard",
            label: t("compose.discardDraft"),
            destructive: true,
            onPress: () => {
              done.current = true;
              forgetUnsent();
              leaving?.leave();
            },
          },
          ...(mayKeep && !mustAgree && !placing?.trim()
            ? [
                {
                  key: "draft",
                  label: t(
                    scheduleAt === undefined ? "compose.saveDraft" : "compose.schedule.submit",
                  ),
                  onPress: () => void keepAsDraft(),
                },
              ]
            : []),
          { key: "keep", label: tm("notes.keepWriting"), onPress: () => {} },
        ]}
        onClose={() => setLeaving(null)}
      />
    </LeaveQuestion>
  );
  if (mustAgree)
    return (
      <>
        <RulesAgreement rules={rules} />
        {question}
      </>
    );
  // The toolbar stays on the keyboard; the field being typed in scrolls above both.
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="note-composer">
      <KeyboardFormWithBar
        contentContainerClassName="gap-3 px-4 pt-4 pb-6"
        bar={
          <>
            <View className="border-t border-line bg-surface px-2 pt-2">
              <NoteSwitches options={options} />
            </View>
            {/* The tools, then what is done with the note; on a narrow phone the two wrap. */}
            <View className="flex-row flex-wrap items-center gap-1 bg-surface px-2 py-2">
              <Pressable
                testID="note-add-photo"
                accessibilityRole="button"
                accessibilityLabel={t("compose.addMedia")}
                disabled={photos.full}
                onPress={() => {
                  photos.pick();
                  setTouched(true);
                }}
                className="rounded-full p-2.5"
              >
                <ImagePlus color={colors.brand} size={22} />
              </Pressable>
              {photos.node}
              <Pressable
                testID="note-add-emoji"
                accessibilityRole="button"
                accessibilityLabel={tm("emoji.pick")}
                onPress={() => setPickingEmoji(true)}
                className="rounded-full p-2.5"
              >
                <Smile color={colors.brand} size={22} />
              </Pressable>
              <Pressable
                testID="note-add-stamp"
                accessibilityRole="button"
                accessibilityLabel={tm("stamps.pick")}
                onPress={() => setPickingStamp(true)}
                className="rounded-full p-2.5"
              >
                <Sticker color={colors.brand} size={22} />
              </Pressable>
              <NoteTools
                options={options}
                placed={Boolean(place) || placing !== undefined}
                onPlace={() => setPlacing(placing === undefined ? "" : undefined)}
              />
              <View className="ml-auto flex-row items-center gap-1">
                <Text className={`mr-2 text-sm font-black ${over ? "text-danger" : "text-coral"}`}>
                  {length > COUNT_FROM ? `${length}/${NOTE_MAX_CHARS}` : ""}
                </Text>
                {scheduleAt === undefined && (
                  <Button
                    testID="note-save-draft"
                    variant="ghost"
                    size="sm"
                    disabled={!hasContent || over || photos.busy || Boolean(busy)}
                    loading={busy === "draft"}
                    onPress={() => void keepAsDraft()}
                  >
                    {t("compose.saveDraft")}
                  </Button>
                )}
                <Button
                  testID="note-post"
                  size="sm"
                  disabled={!canPost}
                  loading={busy === "post" || (scheduleAt !== undefined && busy === "draft")}
                  onPress={() => void (scheduleAt === undefined ? post() : keepAsDraft())}
                >
                  {scheduleAt !== undefined
                    ? t("compose.schedule.submit")
                    : replyTo
                      ? t("compose.reply")
                      : t("compose.post")}
                </Button>
              </View>
            </View>
          </>
        }
      >
        {replyTo && (
          <ContextNote
            note={replyTo}
            label={t("compose.replyingTo", {
              handle: newest({ user: replyTo.author }).user?.handle ?? "",
            })}
          />
        )}
        {restored && (
          <Notice
            testID="note-restored"
            tone="good"
            action={
              <Pressable
                testID="note-restored-discard"
                accessibilityRole="button"
                onPress={() => {
                  words.clear();
                  options.forget();
                  setRestored(false);
                  forgetUnsent();
                }}
                className="min-h-11 justify-center self-start"
              >
                <Text className="text-sm font-bold text-brand">{t("compose.discardDraft")}</Text>
              </Pressable>
            }
          >
            {t("compose.draftRestored")}
          </Notice>
        )}
        <NoteAudience options={options} />
        <NoteWords
          words={words}
          testID="note-text"
          autoFocus
          placeholder={replyTo ? t("compose.replyPlaceholder") : t("compose.placeholder")}
          className="min-h-[120px]"
        />
        <WarningField options={options} />
        <PhotoStrip
          photos={photos.photos}
          onRemove={photos.remove}
          everyone={everyone}
          below={(photo, index) => (
            <PhotoFields options={options} photo={photo.key} index={index} />
          )}
        />
        {shownStamp && (
          <View className="self-start">
            <StampImage stamp={shownStamp} size={112} />
            <Pressable
              testID="note-remove-stamp"
              accessibilityRole="button"
              accessibilityLabel={tm("stamps.remove")}
              onPress={() => {
                setStamp(undefined);
                setKeptStampId("");
                setTouched(true);
              }}
              className="absolute -top-1 -right-2 rounded-full bg-ink p-1"
            >
              <X color={colors.surface} size={14} />
            </Pressable>
          </View>
        )}
        <NoteExtras
          options={options}
          place={place}
          onPlace={(next) => {
            setPlace(next);
            setTouched(true);
          }}
          placing={placing}
          onPlacing={setPlacing}
        />
        {quote && <ContextNote note={quote} />}
      </KeyboardFormWithBar>
      <EmojiPicker
        visible={pickingEmoji}
        onPick={words.insertEmoji}
        onClose={() => setPickingEmoji(false)}
      />
      <StampPicker
        visible={pickingStamp}
        onPick={(picked) => {
          setStamp(picked);
          setKeptStampId("");
          setTouched(true);
        }}
        onClose={() => setPickingStamp(false)}
      />
      {question}
    </SafeAreaView>
  );
}
