import { useQueryClient } from "@tanstack/react-query";
import { Code, ConnectError, type common, type notes } from "@tokuly/api";
import {
  type Audience,
  applyCompletion,
  audienceFields,
  audienceOption,
  charCount,
  completionAt,
  NOTE_MAX_CHARS,
  newPoll,
  noteAudience,
  type PollDraft,
  pollInput,
  pollReady,
  refreshChannel,
  replyAudience,
} from "@tokuly/core/notes";
import { randomUUID } from "expo-crypto";
import { router, useNavigation, usePreventRemove } from "expo-router";
import { BarChart3, ImagePlus, Smile, Sticker, TriangleAlert, X } from "lucide-react-native";
import { type ComponentRef, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { KeyboardAvoidingView, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ActionSheet } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { UserName } from "#/components/identity";
import { EmptyState, Spinner } from "#/components/page";
import { toast } from "#/components/toast";
import { saveDraft as keepUnsent, loadDraft as loadUnsent } from "#/features/chat/drafts";
import { EmojiPicker } from "#/features/emoji/picker";
import { PhotoStrip } from "#/features/media/photo-strip";
import { type PendingPhoto, usePhotoUploads } from "#/features/media/photos";
import { currentAccount } from "#/features/session/account";
import { useHanded } from "#/features/share/shared";
import { useStamp } from "#/features/stamps/data";
import { StampPicker } from "#/features/stamps/picker";
import { StampImage } from "#/features/stamps/stamp-image";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { agreeToRules, type NoteContent, postNote, saveDraft } from "./actions";
import { AudienceSheet } from "./audience-sheet";
import type { ComposeParams } from "./compose-href";
import {
  draftClient,
  noteClient,
  useDefaultAudience,
  useDraft,
  useHashtagSearch,
  useNote,
  useNoteRules,
} from "./data";
import { imageSource } from "./media";
import { PollEditor } from "./poll-editor";
import { NoteRichText } from "./rich-text";

/** The most photos a note takes (the server's limit). */
const MAX_PHOTOS = 10;

/** The count shows once a note gets long. */
const COUNT_FROM = NOTE_MAX_CHARS - 500;

/**
 * Writing a note: a new one, a reply or a quote, or going on with a draft.
 * The rules come first if the account has not agreed to them yet.
 */
export function ComposeScreen(params: ComposeParams) {
  const { t } = useTranslation("notes");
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
  // The note to answer or quote, or the draft, is gone or hidden: nothing to write against.
  // (A draft whose note went away still opens: the server says so when it is posted.)
  if (
    (params.replyTo && !replyTo.data) ||
    (params.quote && !quote.data) ||
    (params.draft && !draft.data)
  )
    return <EmptyState emoji="🫥" title={t("thread.notFound")} body={t("thread.notFoundBody")} />;
  if (rules.data && !rules.data.agreed) return <RulesAgreement rules={rules.data} />;
  return (
    <Composer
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
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="note-rules">
      <ScrollView contentContainerClassName="gap-3 px-4 pt-4 pb-6">
        <Text className="text-lg font-black text-ink">{t("rules.title")}</Text>
        <Text className="text-ink-soft">
          {rules.agreedVersion > 0 ? t("rules.updated") : t("rules.lead")}
        </Text>
        {rules.rules.map((rule, index) => (
          <View key={index} className="gap-1 rounded-card bg-surface p-4">
            <Text className="font-black text-ink">{rule.title}</Text>
            <Text className="text-sm text-ink-soft">{rule.body}</Text>
          </View>
        ))}
      </ScrollView>
      <View className="flex-row gap-3 px-4 pb-3">
        <Button variant="ghost" onPress={() => router.back()}>
          {t("rules.later")}
        </Button>
        <View className="flex-1">
          <Button
            testID="note-rules-agree"
            block
            loading={busy}
            onPress={async () => {
              setBusy(true);
              try {
                await agreeToRules(queryClient, rules.version);
              } catch (error) {
                toast.error(errorMessage(error, { namespace: "notes" }));
              } finally {
                setBusy(false);
              }
            }}
          >
            {t("rules.agree")}
          </Button>
        </View>
      </View>
    </SafeAreaView>
  );
}

const photosOfDraft = (draft: notes.Draft | undefined): PendingPhoto[] =>
  (draft?.attachments ?? []).map((attachment) => ({
    key: attachment.assetId,
    uri: imageSource(attachment.image, 120) ?? attachment.url,
    assetId: attachment.assetId,
    progress: 1,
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

/** What is said about each photo: its alt text and whether it is shown blurred. */
type PhotoDetails = Record<string, { alt: string; sensitive: boolean }>;

/** A draft's photos are keyed by their asset (see `photosOfDraft`). */
const detailsOfDraft = (content: notes.DraftContent | undefined): PhotoDetails =>
  Object.fromEntries(
    (content?.attachmentDetails ?? []).map((about) => [
      about.assetId,
      { alt: about.altText, sensitive: about.sensitive },
    ]),
  );

const audienceOfDraft = (content: notes.DraftContent | undefined): Audience | undefined =>
  content && content.visibility !== 0
    ? {
        visibility: content.visibility,
        circleId: content.circleId || undefined,
        directUserIds: content.directUserIds.length > 0 ? content.directUserIds : undefined,
      }
    : undefined;

function Composer({
  replyTo,
  quote,
  draft,
  text: startText,
  channelId: forChannel,
}: {
  replyTo?: notes.Note;
  quote?: notes.Note;
  draft?: notes.Draft;
  text?: string;
  /** Posting into a channel: such a note is public, the audience does not apply. */
  channelId?: string;
}) {
  const { t } = useTranslation("notes");
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const navigation = useNavigation();
  const content = draft?.content;
  const channelId = forChannel || content?.channelId || "";
  const unsent = unsentKey({ draft, replyTo, quote, channelId: forChannel });
  // Words left unsent last time come back, unless the composer was opened with words of its own.
  const [restored, setRestored] = useState(
    () => !content && !startText && Boolean(unsent && loadUnsent(unsent)),
  );
  const [text, setText] = useState(
    () => content?.text ?? startText ?? (unsent ? loadUnsent(unsent) : ""),
  );
  const forgetUnsent = () => {
    if (unsent) keepUnsent(unsent, "");
  };
  const [caret, setCaret] = useState(text.length);
  const [chosen, setChosen] = useState<Audience | undefined>(audienceOfDraft(content));
  const [picking, setPicking] = useState(false);
  const [warning, setWarning] = useState(content?.contentWarning ?? false);
  const [warningText, setWarningText] = useState(content?.contentWarningText ?? "");
  const [poll, setPoll] = useState<PollDraft | undefined>(() =>
    content?.poll
      ? {
          choices: content.poll.choices,
          multiple: content.poll.multiple,
          durationSeconds: Number(content.poll.durationSeconds),
          results: content.poll.resultsVisibility,
        }
      : undefined,
  );
  const photos = usePhotoUploads(MAX_PHOTOS, photosOfDraft(draft));
  const [details, setDetails] = useState<PhotoDetails>(() => detailsOfDraft(content));
  // Sent for the photos that are up and have something said about them, as the web's composer does.
  const attachmentDetails = photos.photos.flatMap((photo) => {
    const about = details[photo.key];
    return photo.assetId && about && (about.alt.trim() || about.sensitive)
      ? [{ assetId: photo.assetId, altText: about.alt.trim(), sensitive: about.sensitive }]
      : [];
  });
  // What the share chooser handed to a new note: its text to go on from, its pictures going up.
  // (A note takes pictures only: a video or a file shared is left out here.)
  // biome-ignore lint/correctness/useExhaustiveDependencies: once, when the composer opens.
  useEffect(() => {
    if (draft || replyTo || quote) return;
    const handed = useHanded.getState().take("note");
    const account = currentAccount();
    if (!handed || !account) return;
    if (handed.text) {
      setRestored(false);
      setText(handed.text);
      setCaret(handed.text.length);
    }
    photos.add(
      account,
      handed.files.filter((file) => file.kind === "image"),
    );
  }, []);
  // A draft keeps only its stamp's ID: the picture is looked up until another is picked.
  // One that can no longer be used (its pack taken out, the stamp deleted) is left out.
  const [stamp, setStamp] = useState<common.StampRef>();
  const [keptStampId, setKeptStampId] = useState(content?.stampId ?? "");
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
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState<"post" | "draft">();
  const [idempotencyKey] = useState(() => randomUUID());
  // The words are kept on the device as they are typed, until they are posted or thrown away.
  useEffect(() => {
    if (touched && unsent) keepUnsent(unsent, text);
  }, [touched, unsent, text]);

  const completion = completionAt(text, caret);
  const hashtag =
    completion?.kind === "hashtag" && completion.query.length > 0 ? completion : undefined;
  const suggestions = useHashtagSearch(hashtag?.query ?? "", Boolean(hashtag));

  // What the note is shown as: the choice (or the account's default), never wider than the note answered.
  const answered = replyTo ? noteAudience(replyTo) : undefined;
  const ceiling = answered ? audienceOption(answered) : undefined;
  // Nothing chosen: the account's usual audience, which the server applies (and narrows for a
  // reply) by itself; it is read here only so the button says who that is.
  const usual = useDefaultAudience().data;
  const wanted = chosen ?? usual;
  const shownAudience = wanted ? replyAudience(wanted, answered) : undefined;

  const length = charCount(text.trim());
  const over = length > NOTE_MAX_CHARS;
  const hasContent =
    text.trim() !== "" || photos.photos.length > 0 || stampId !== "" || poll !== undefined;
  const canPost =
    hasContent && !over && !photos.busy && !photos.failed && !busy && (!poll || pollReady(poll));
  // Set once the words are posted or kept: the screen goes without asking. Kept out of
  // `unsaved` too, or the guard comes back when `busy` clears while the screen is leaving.
  const done = useRef(false);
  const unsaved = touched && hasContent && !busy && !done.current;

  const draftContent = (stampIdOverride = stampId): NoteContent => ({
    text: text.trim(),
    assetIds: photos.assetIds,
    attachmentDetails,
    stampId: stampIdOverride,
    ...(channelId ? audienceFields(undefined) : audienceFields(chosen)),
    replyToId: replyTo?.id ?? content?.replyToId ?? "",
    quoteOfId: quote?.id ?? content?.quoteOfId ?? "",
    contentWarning: warning,
    contentWarningText: warning ? warningText : "",
    poll: poll ? pollInput(poll) : undefined,
    channelId,
  });

  const leave = () => {
    done.current = true;
    router.back();
  };

  const keepAsDraft = async () => {
    const client = draftClient();
    setBusy("draft");
    try {
      // A draft waiting for its time keeps it: only the words change here.
      await saveDraft(
        queryClient,
        client,
        draft?.id ?? "",
        draftContent(await stampIdToKeep()),
        draft?.scheduledAt,
      );
      forgetUnsent();
      toast.success(t("toast.draftSaved"));
      leave();
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
    } finally {
      setBusy(undefined);
    }
  };

  const post = async () => {
    const client = noteClient();
    const drafts = draftClient();
    setBusy("post");
    try {
      await postNote(queryClient, client, {
        ...draftContent(await stampIdToKeep()),
        idempotencyKey,
      });
      if (draft) await drafts.deleteDraft({ draftId: draft.id }).catch(() => {});
      if (channelId) void refreshChannel(queryClient, channelId);
      forgetUnsent();
      leave();
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
    } finally {
      setBusy(undefined);
    }
  };

  // Leaving with words not posted: keep them as a draft, throw them away, or go on writing.
  const [leaving, setLeaving] = useState<{
    action: Parameters<typeof navigation.dispatch>[0];
  } | null>(null);
  usePreventRemove(unsaved, ({ data }) => {
    if (done.current) return navigation.dispatch(data.action);
    setLeaving({ action: data.action });
  });

  const edit = (next: string) => {
    setText(next);
    setTouched(true);
  };
  // An emoji goes in where the caret is (a custom one as its `:name:`, between spaces).
  const insertEmoji = (code: string) => {
    const at = Math.min(caret, text.length);
    const before = text.slice(0, at);
    const spaced = code.startsWith(":")
      ? `${before && !/\s$/.test(before) ? " " : ""}${code} `
      : code;
    edit(before + spaced + text.slice(at));
    setCaret(at + spaced.length);
  };
  const title = replyTo
    ? t("compose.title.reply")
    : quote
      ? t("compose.title.quote")
      : t("compose.title.new");
  useEffect(() => navigation.setOptions({ title }), [navigation, title]);
  // Android draws edge to edge: the window is not resized for the keyboard, so the toolbar is
  // lifted above it. The view starts below the header, which the keyboard's position counts.
  const screen = useRef<ComponentRef<typeof View>>(null);
  const [top, setTop] = useState(0);
  return (
    <SafeAreaView
      ref={screen}
      edges={["bottom"]}
      className="flex-1 bg-bg"
      testID="note-composer"
      onLayout={() => screen.current?.measureInWindow((_x, y) => setTop(y))}
    >
      <KeyboardAvoidingView className="flex-1" behavior="padding" keyboardVerticalOffset={top}>
        <ScrollView
          contentContainerClassName="gap-3 px-4 pt-4 pb-6"
          keyboardShouldPersistTaps="handled"
        >
          {replyTo && (
            <View className="gap-1 rounded-2xl bg-surface p-3">
              <Text className="text-xs font-bold text-ink-soft">
                {t("compose.replyingTo", { handle: replyTo.author?.handle ?? "" })}
              </Text>
              <NoteRichText note={replyTo} numberOfLines={3} />
            </View>
          )}
          {restored && (
            <View
              testID="note-restored"
              className="flex-row items-center gap-2 rounded-2xl bg-brand-soft px-3 py-2"
            >
              <Text className="min-w-0 flex-1 text-sm font-bold text-ink">
                {t("compose.draftRestored")}
              </Text>
              <Pressable
                testID="note-restored-discard"
                accessibilityRole="button"
                onPress={() => {
                  setText("");
                  setCaret(0);
                  setRestored(false);
                  forgetUnsent();
                }}
                className="min-h-11 justify-center px-2"
              >
                <Text className="text-sm font-bold text-brand">{t("compose.discardDraft")}</Text>
              </Pressable>
            </View>
          )}
          {!channelId && (
            <Pressable
              testID="note-audience"
              accessibilityRole="button"
              onPress={() => setPicking(true)}
              className="self-start rounded-full bg-surface px-3 py-1.5"
            >
              <Text className="text-sm font-black text-brand">
                {shownAudience
                  ? t(`visibility.${shownAudience.key}.label`)
                  : tm("notes.defaultAudience")}{" "}
                ▾
              </Text>
            </Pressable>
          )}
          <TextInput
            testID="note-text"
            value={text}
            autoFocus
            multiline
            onChangeText={edit}
            onSelectionChange={(event) => setCaret(event.nativeEvent.selection.end)}
            placeholder={replyTo ? t("compose.replyPlaceholder") : t("compose.placeholder")}
            placeholderTextColor={colors["ink-faint"]}
            className="min-h-[120px] text-lg text-ink"
            textAlignVertical="top"
          />
          {hashtag && (suggestions.data?.length ?? 0) > 0 && (
            <View
              className="flex-row flex-wrap gap-2"
              accessibilityLabel={t("compose.suggestions")}
            >
              {suggestions.data!.map((suggestion) => (
                <Pressable
                  key={suggestion.tag}
                  accessibilityRole="button"
                  onPress={() => {
                    const done = applyCompletion(text, hashtag, `#${suggestion.tag}`);
                    edit(done.text);
                    setCaret(done.caret);
                  }}
                  className="rounded-full bg-brand-soft px-3 py-1.5"
                >
                  <Text className="font-bold text-brand-strong">#{suggestion.tag}</Text>
                </Pressable>
              ))}
            </View>
          )}
          {warning && (
            <TextInput
              testID="note-warning-text"
              value={warningText}
              onChangeText={(next) => {
                setWarningText(next);
                setTouched(true);
              }}
              maxLength={100}
              placeholder={t("compose.warningPlaceholder")}
              placeholderTextColor={colors["ink-faint"]}
              className="h-11 py-0 rounded-control bg-surface px-4 text-base text-ink"
            />
          )}
          <PhotoStrip
            photos={photos.photos}
            onRemove={photos.remove}
            below={(photo, index) => {
              const about = details[photo.key] ?? { alt: "", sensitive: false };
              const set = (next: Partial<typeof about>) => {
                setDetails({ ...details, [photo.key]: { ...about, ...next } });
                setTouched(true);
              };
              return (
                <>
                  <TextInput
                    testID={`note-photo-alt-${index}`}
                    value={about.alt}
                    onChangeText={(alt) => set({ alt })}
                    maxLength={1500}
                    accessibilityLabel={t("compose.altText")}
                    placeholder={t("compose.altText")}
                    placeholderTextColor={colors["ink-faint"]}
                    className="h-11 py-0 rounded-control bg-surface px-2 text-xs text-ink"
                  />
                  <Pressable
                    testID={`note-photo-sensitive-${index}`}
                    accessibilityRole="switch"
                    accessibilityState={{ checked: about.sensitive }}
                    onPress={() => set({ sensitive: !about.sensitive })}
                    className={`h-11 flex-row items-center justify-center gap-1 rounded-control ${about.sensitive ? "bg-brand-soft" : "bg-surface"}`}
                  >
                    <TriangleAlert
                      color={about.sensitive ? colors.coral : colors["ink-soft"]}
                      size={14}
                    />
                    <Text
                      className={`text-xs font-bold ${about.sensitive ? "text-ink" : "text-ink-soft"}`}
                    >
                      {t("compose.sensitiveMedia")}
                    </Text>
                  </Pressable>
                </>
              );
            }}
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
          {poll && (
            <PollEditor
              poll={poll}
              onChange={(next) => {
                setPoll(next);
                setTouched(true);
              }}
              onRemove={() => setPoll(undefined)}
            />
          )}
          {quote && (
            <View className="gap-1 rounded-2xl border border-line p-3">
              <UserName
                link={false}
                user={quote.author}
                size="xs"
                className="font-bold text-ink-soft"
              />
              <NoteRichText note={quote} numberOfLines={3} />
            </View>
          )}
        </ScrollView>
        {/* The tools, then what is done with the note; on a narrow phone the two wrap. */}
        <View className="flex-row flex-wrap items-center gap-1 border-t border-line bg-surface px-2 py-2">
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
          <Pressable
            testID="note-add-poll"
            accessibilityRole="button"
            accessibilityLabel={t("compose.poll.title")}
            accessibilityState={{ selected: Boolean(poll) }}
            onPress={() => setPoll(poll ? undefined : newPoll())}
            className={`rounded-full p-2.5 ${poll ? "bg-brand-soft" : ""}`}
          >
            <BarChart3 color={colors.brand} size={22} />
          </Pressable>
          <Pressable
            testID="note-warning"
            accessibilityRole="switch"
            accessibilityLabel={t("compose.sensitive")}
            accessibilityState={{ checked: warning }}
            onPress={() => setWarning(!warning)}
            className={`rounded-full p-2.5 ${warning ? "bg-brand-soft" : ""}`}
          >
            <TriangleAlert color={warning ? colors.coral : colors.brand} size={22} />
          </Pressable>
          <View className="ml-auto flex-row items-center gap-1">
            <Text className={`mr-2 text-sm font-black ${over ? "text-danger" : "text-coral"}`}>
              {length > COUNT_FROM ? `${length}/${NOTE_MAX_CHARS}` : ""}
            </Text>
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
            <Button
              testID="note-post"
              size="sm"
              disabled={!canPost}
              loading={busy === "post"}
              onPress={() => void post()}
            >
              {replyTo ? t("compose.reply") : t("compose.post")}
            </Button>
          </View>
        </View>
      </KeyboardAvoidingView>
      <EmojiPicker
        visible={pickingEmoji}
        onPick={insertEmoji}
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
      <ActionSheet
        visible={leaving !== null}
        title={tm("notes.leaveTitle")}
        actions={[
          {
            key: "discard",
            label: t("compose.discardDraft"),
            destructive: true,
            onPress: () => {
              forgetUnsent();
              if (leaving) navigation.dispatch(leaving.action);
            },
          },
          { key: "draft", label: t("compose.saveDraft"), onPress: () => void keepAsDraft() },
          { key: "keep", label: tm("notes.keepWriting"), onPress: () => {} },
        ]}
        onClose={() => setLeaving(null)}
      />
      {picking && (
        <AudienceSheet
          value={wanted}
          minRank={ceiling && ceiling.rank < 3 ? ceiling.rank : 0}
          onChange={(next) => {
            setChosen(next);
            setTouched(true);
          }}
          onClose={() => setPicking(false)}
        />
      )}
    </SafeAreaView>
  );
}
