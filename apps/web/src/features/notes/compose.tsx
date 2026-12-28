import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { common, errorReason, media, type notes, social } from "@tokuly/api";
import { AFTER, noteThings } from "@tokuly/core/actions";
import { withSharedLink } from "@tokuly/core/engagement";
import {
  type Audience,
  applyCompletion,
  audienceOption,
  type Completion,
  charCount,
  completionAt,
  isOpenAudience,
  NOTE_MAX_CHARS,
  type NotePlace,
  noteAudience,
  notesKeys,
  placeTag,
  pollInput,
  postsIntoChannel,
  replyAudience,
  startedAt,
} from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { checkPoll, NOTE_POLL, newPoll, type PollDraft } from "@tokuly/core/polls";
import {
  BarChart3,
  CalendarClock,
  ChevronDown,
  EyeOff,
  ImagePlus,
  MapPin,
  MapPinned,
  Smile,
  X,
} from "lucide-react";
import {
  type ClipboardEvent,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import { useDebounce } from "use-debounce";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { AUDIENCE_ICONS } from "#/components/audience-icons";
import { UserHandle, UserName, useHandleOf, useNameOf, useNewest } from "#/components/identity";
import { askPermission } from "#/components/permission";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { BotMentionHint } from "#/features/chat/bot";
import { EmojiSuggestBar } from "#/features/emoji/suggest-bar";
import { useNextStep } from "#/features/engagement/next-step";
import { useAddMedia, videoLimitOf } from "#/features/media";
import { placeClient, placeKeys } from "#/features/places/api";
import { PickPlaceDialog } from "#/features/places/find-place";
import { PollEditor } from "#/features/polls/poll-editor";
import { useSettings } from "#/features/settings";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { StampImage, StampPicker } from "#/features/stamps";
import { api, profileClient } from "#/lib/api";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { focusOnOpen } from "#/lib/focus";
import { isInputMethodKey } from "#/lib/input-method";
import { currentPosition } from "#/lib/permissions";
import { say } from "#/lib/say";
import { takeShared } from "#/lib/shared-in";
import { useTranslation } from "#/lib/use-translation";
import { useLocations } from "#/stores/locations";
import { postNote } from "./actions";
import { draftClient, useHashtagSearch, useTrendingHashtags } from "./api";
import { ResultsElsewhere, ScheduleField } from "./compose-extras";
import { type ComposeContext, closeCompose } from "./compose-store";
import { discardDraft, draftKey, loadDraft, saveDraft } from "./drafts";
import { NoteBody } from "./note-card";
import { RulesAgreement, useNoteRules } from "./rules";
import { UploadTile, useUploads } from "./uploads";
import { VisibilityChoices } from "./visibility-choices";

const friendClient = () => api().service(social.FriendService);

/** A note's place tag name may be this long. */
const PLACE_NAME_MAX = 100;
const MAX_IMAGES = 10;
/** The count of characters shows only near the end: a quick note stays quick. */
const COUNT_FROM = NOTE_MAX_CHARS - 200;

/** What the composer offers while a `#tag` or `@handle` is being typed. */
interface Suggestion {
  key: string;
  /** What replaces the token being typed. */
  insert: string;
  label: string;
  detail?: string;
  user?: common.UserSummary;
}

/** Hashtags or people matching what is being typed at the caret. */
function useSuggestions(completion: Completion | undefined): Suggestion[] {
  const handleOf = useHandleOf();
  const nameOf = useNameOf();
  const { t } = useTranslation("notes");
  const kind = completion?.kind;
  const [query] = useDebounce(completion?.query ?? "", 180);
  const hashtags = useHashtagSearch(query, kind === "hashtag" && query !== "");
  const trending = useTrendingHashtags();
  const people = useQuery({
    queryKey: ["notes", "mention-search", query] as const,
    queryFn: async () => {
      // Before anything is typed, friends are who people most likely mean.
      if (!query)
        return (await friendClient().listFriends({ page: { limit: 6 } })).friends.flatMap(
          (friend) => (friend.user ? [friend.user] : []),
        );
      return (await profileClient().searchUsers({ query, page: { limit: 6 } })).results.flatMap(
        (result) => (result.user ? [result.user] : []),
      );
    },
    enabled: kind === "mention",
    staleTime: 30_000,
  });

  if (kind === "hashtag") {
    const found = query
      ? (hashtags.data ?? [])
      : (trending.data?.map((entry) => entry.hashtag) ?? []);
    return found.slice(0, 6).map((hashtag) => ({
      key: hashtag.tag,
      insert: `#${hashtag.tag}`,
      label: `#${hashtag.tag}`,
      detail: t("compose.tagCount", { count: Number(hashtag.noteCount) }),
    }));
  }
  if (kind === "mention") {
    return (people.data ?? []).slice(0, 6).map((user) => ({
      key: user.id,
      insert: handleOf({ user }),
      label: nameOf({ user }),
      detail: handleOf({ user }),
      user,
    }));
  }
  return [];
}

/**
 * The place the note is tagged with. A spot without a name (the middle of the map) is named after
 * the part of the town it is in, or just 「この場所」, so that posting never waits for the name.
 */
function usePlace(from: ComposeContext["place"]) {
  const { t, i18n } = useTranslation("map");
  const [place, setPlace] = useState<NotePlace | undefined>(() => startedAt(from));
  const unnamed = place && !place.name ? { lat: place.lat, lng: place.lng } : undefined;
  const area = useQuery({
    queryKey: placeKeys.reverse(unnamed ?? { lat: 0, lng: 0 }, i18n.language),
    queryFn: () => placeClient().reverseGeocode({ position: unnamed, language: i18n.language }),
    enabled: unnamed !== undefined,
    staleTime: 10 * 60_000,
    retry: false,
  });
  return {
    place: place && {
      ...place,
      name: place.name || area.data?.result?.name || t("safety.thisSpot"),
    },
    setPlace: (next: NotePlace | undefined) => setPlace(next && { filledIn: false, ...next }),
  };
}

export function Composer({ context, user }: { context: ComposeContext; user: common.UserSummary }) {
  const newest = useNewest();
  const { t } = useTranslation("notes");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const rules = useNoteRules();
  const settings = useSettings();
  const key = draftKey(context);
  const [draft] = useState(() => loadDraft(user.id, key));

  const [text, setText] = useState(
    withSharedLink(draft?.text ?? context.text ?? "", context.share ?? ""),
  );
  const [caret, setCaret] = useState(text.length);
  const [chosenAudience, setChosenAudience] = useState<Audience | undefined>(
    draft?.audience ?? (draft?.visibility ? { visibility: draft.visibility } : undefined),
  );
  const [audienceOpen, setAudienceOpen] = useState(false);
  const [contentWarning, setContentWarning] = useState(draft?.contentWarning ?? false);
  const [warningText, setWarningText] = useState("");
  const [adultsOnly, setAdultsOnly] = useState(draft?.adultsOnly ?? false);
  const [details, setDetails] = useState<Record<string, { alt: string; sensitive: boolean }>>({});
  const [poll, setPoll] = useState<PollDraft>();
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [scheduleAt, setScheduleAt] = useState<number>();
  const [stamp, setStamp] = useState<common.StampRef>();
  const { place, setPlace } = usePlace(context.place);
  const [placeOpen, setPlaceOpen] = useState(false);
  const [restored, setRestored] = useState(Boolean(draft));
  // Only what the person wrote is worth keeping as a draft, not the text the composer opened with.
  const [touched, setTouched] = useState(false);
  const [dismissedAt, setDismissedAt] = useState<number>();
  const [active, setActive] = useState(0);
  const map = useOnTheMap();
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const field = useRef<HTMLTextAreaElement>(null);
  const uploads = useUploads({
    purpose: (kind) =>
      kind === "video" ? media.AssetPurpose.NOTE_VIDEO : media.AssetPurpose.NOTE_IMAGE,
    maxItems: MAX_IMAGES,
    videoAlone: true,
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
  // The pictures or the video another app shared, for a note written from the share page
  // (its text came as the composer's starting text).
  useEffect(() => {
    const shared = takeShared("note");
    if (shared) adding.add(shared.files);
    // Once, when the composer opens.
  }, []);

  const completion = completionAt(text, caret);
  // Unread is quiet: a name can be typed without the list that offers it.
  const suggestions = useSuggestions(completion);
  const suggesting =
    Boolean(completion) && suggestions.length > 0 && dismissedAt !== completion?.start;
  const activeIndex = Math.min(active, suggestions.length - 1);

  // The audience: what was chosen here, else the account's default; a reply is never wider than
  // the note it answers (and a reply to close friends, a circle or named people goes back directly).
  const fallback: Audience = {
    visibility: settings.data?.privacy?.defaultNoteVisibility || common.Visibility.FOLLOWERS,
  };
  const wanted = chosenAudience ?? fallback;
  const answered = context.replyTo ? noteAudience(context.replyTo) : undefined;
  const ceiling = answered ? audienceOption(answered) : undefined;
  const audience = replyAudience(wanted, answered);
  const AudienceIcon = AUDIENCE_ICONS[audience.key];
  // Such a note is public whatever the account's audience is: none is offered, said or sent.
  const inChannel = postsIntoChannel(context.channelId, context.replyTo);
  const everyone = inChannel ? "fixed" : isOpenAudience(audience) ? "chosen" : undefined;
  const placeSent = placeTag(place, inChannel || isOpenAudience(audience));

  const length = charCount(text.trim());
  const over = length > NOTE_MAX_CHARS;
  const hasContent =
    text.trim() !== "" || uploads.uploads.length > 0 || stamp !== undefined || poll !== undefined;
  const mustAgree = rules.data ? !rules.data.agreed : true;

  // The field grows with the text.
  useLayoutEffect(() => {
    const element = field.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  }, [text, mustAgree]);

  // Drafts are kept as people type, a moment after they pause.
  useEffect(() => {
    if (!touched) return;
    const timer = setTimeout(
      () => saveDraft(user.id, key, { text, audience: chosenAudience, contentWarning, adultsOnly }),
      500,
    );
    return () => clearTimeout(timer);
  }, [touched, user.id, key, text, chosenAudience, contentWarning, adultsOnly]);

  const close = () => {
    if (touched) {
      saveDraft(user.id, key, { text, audience: chosenAudience, contentWarning, adultsOnly });
      if (text.trim()) say(NOTES_ANSWERS, "compose.draftSaved");
    }
    closeCompose();
  };

  const attachmentDetails = uploads.uploads.flatMap((upload) => {
    const about = details[upload.key];
    return upload.assetId && about
      ? [{ assetId: upload.assetId, altText: about.alt, sensitive: about.sensitive }]
      : [];
  });
  /** What a server draft or a scheduled note holds. */
  const draftContent = () => ({
    text: text.trim(),
    assetIds: uploads.assetIds,
    stampId: stamp?.id ?? "",
    place: placeSent,
    // A channel note is public: the chosen audience does not apply there.
    visibility: inChannel
      ? common.Visibility.UNSPECIFIED
      : (chosenAudience?.visibility ?? common.Visibility.UNSPECIFIED),
    circleId: inChannel ? "" : (chosenAudience?.circleId ?? ""),
    directUserIds: inChannel ? [] : (chosenAudience?.directUserIds ?? []),
    channelId: context.channelId ?? "",
    replyToId: context.replyTo?.id ?? "",
    quoteOfId: context.quote?.id ?? "",
    contentWarning,
    contentWarningText: contentWarning ? warningText : "",
    adultsOnly,
    attachmentDetails,
    poll: poll ? pollInput(poll) : undefined,
  });
  const saveToServer = useMutation({
    mutationFn: (scheduled?: number) =>
      draftClient().saveDraft({
        content: draftContent(),
        scheduledAt: scheduled ? timestampFromMs(scheduled) : undefined,
      }),
    onSuccess: (_, scheduled) => {
      discardDraft(user.id, key);
      closeCompose();
      void queryClient.invalidateQueries({ queryKey: notesKeys.drafts });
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
    mutationFn: () =>
      postNote(queryClient, {
        text: text.trim(),
        assetIds: uploads.assetIds,
        stampId: stamp?.id ?? "",
        place: placeSent,
        // A channel note is public: the chosen audience does not apply there.
        visibility: inChannel
          ? common.Visibility.UNSPECIFIED
          : (chosenAudience?.visibility ?? common.Visibility.UNSPECIFIED),
        circleId: inChannel ? "" : (chosenAudience?.circleId ?? ""),
        directUserIds: inChannel ? [] : (chosenAudience?.directUserIds ?? []),
        channelId: context.channelId ?? "",
        replyToId: context.replyTo?.id ?? "",
        quoteOfId: context.quote?.id ?? "",
        contentWarning,
        contentWarningText: contentWarning ? warningText : "",
        adultsOnly,
        attachmentDetails,
        poll: poll ? pollInput(poll) : undefined,
        onMap: map.onMap,
        idempotencyKey,
      }),
    onSuccess: (note) => {
      discardDraft(user.id, key);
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
    (!poll || checkPoll(poll, NOTE_POLL).ready) &&
    (!scheduleOpen || scheduleAt !== undefined);
  const submit = () =>
    scheduleOpen && scheduleAt ? saveToServer.mutate(scheduleAt) : post.mutate();

  const accept = (suggestion: Suggestion) => {
    if (!completion) return;
    const next = applyCompletion(text, completion, suggestion.insert);
    setText(next.text);
    setTouched(true);
    setCaret(next.caret);
    setActive(0);
    requestAnimationFrame(() => {
      field.current?.focus({ preventScroll: true });
      field.current?.setSelectionRange(next.caret, next.caret);
    });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // Keys pressed while a Japanese conversion is under way belong to the input method.
    if (isInputMethodKey(event)) return;
    if (suggesting) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        setActive(
          (activeIndex + (event.key === "ArrowDown" ? 1 : suggestions.length - 1)) %
            suggestions.length,
        );
        return;
      }
      if ((event.key === "Enter" && !event.metaKey && !event.ctrlKey) || event.key === "Tab") {
        event.preventDefault();
        accept(suggestions[activeIndex]!);
        return;
      }
      if (event.key === "Escape") {
        // Closes the suggestions, not the composer.
        event.stopPropagation();
        setDismissedAt(completion?.start);
        return;
      }
    }
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && canPost) {
      event.preventDefault();
      submit();
    }
  };

  const onPaste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    const files = [...event.clipboardData.files];
    if (files.length === 0) return;
    event.preventDefault();
    adding.add(files);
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
      className="sm:w-[min(36rem,calc(100vw-2rem))]"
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
              disabled={!hasContent || over || uploads.busy || saveToServer.isPending}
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
      {mustAgree ? (
        <RulesAgreement
          rules={rules.data}
          error={rules.error}
          onRetry={() => void rules.refetch()}
          onCancel={closeCompose}
        />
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
            <p className="mb-3 flex items-center gap-2 rounded-xl bg-brand-soft px-3 py-2 text-sm font-bold">
              <span className="min-w-0 flex-1">{t("compose.draftRestored")}</span>
              <button
                type="button"
                className="shrink-0 rounded-full px-2 py-0.5 text-brand hover:underline"
                onClick={() => {
                  setText(context.text ?? "");
                  setRestored(false);
                  discardDraft(user.id, key);
                }}
              >
                {t("compose.discardDraft")}
              </button>
            </p>
          )}

          <div className="flex gap-3">
            <Avatar user={user} />
            <textarea
              ref={(node) => {
                field.current = node;
                focusOnOpen(node);
              }}
              value={text}
              rows={3}
              aria-label={t("compose.placeholder")}
              placeholder={
                context.replyTo ? t("compose.replyPlaceholder") : t("compose.placeholder")
              }
              onChange={(event) => {
                setText(event.target.value);
                setTouched(true);
                setCaret(event.target.selectionStart);
                setDismissedAt(undefined);
                setActive(0);
              }}
              onSelect={(event) => setCaret(event.currentTarget.selectionStart)}
              onKeyDown={onKeyDown}
              onPaste={onPaste}
              className="min-h-24 min-w-0 flex-1 resize-none bg-transparent py-2 text-[17px] leading-relaxed outline-none placeholder:text-ink-faint"
            />
          </div>

          {/* `:` autocomplete: custom and Unicode emoji by name. */}
          <EmojiSuggestBar
            text={text}
            caret={caret}
            className="mt-1"
            onComplete={(next) => {
              setText(next.text);
              setTouched(true);
              setCaret(next.caret);
              requestAnimationFrame(() => {
                field.current?.focus({ preventScroll: true });
                field.current?.setSelectionRange(next.caret, next.caret);
              });
            }}
          />

          {text.includes("@") && <BotMentionHint text={text} className="mt-2 rounded-xl" />}

          {suggesting && (
            <div
              role="listbox"
              aria-label={t("compose.suggestions")}
              className="sticker-sm mt-1 overflow-hidden rounded-2xl bg-surface"
            >
              {suggestions.map((suggestion, index) => (
                <button
                  key={suggestion.key}
                  type="button"
                  role="option"
                  aria-selected={index === activeIndex}
                  // Keep the caret in the text field while a suggestion is picked.
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => accept(suggestion)}
                  className={cn(
                    "flex w-full items-center gap-2.5 px-3 py-2 text-left",
                    index === activeIndex ? "bg-brand-soft" : "hover:bg-surface-2",
                  )}
                >
                  {suggestion.user && <Avatar user={suggestion.user} size="sm" />}
                  <span className="min-w-0 flex-1 truncate font-black">{suggestion.label}</span>
                  <span className="shrink-0 text-sm text-ink-faint">{suggestion.detail}</span>
                </button>
              ))}
            </div>
          )}

          {contentWarning && (
            <label className="mt-3 flex items-center gap-2 rounded-xl border-2 border-dashed border-line px-3 py-2 text-sm font-bold text-ink-soft">
              <EyeOff className="size-4 shrink-0" />
              <input
                value={warningText}
                maxLength={100}
                aria-label={t("compose.warningText")}
                placeholder={t("compose.warningPlaceholder")}
                onChange={(event) => setWarningText(event.target.value)}
                className="min-w-0 flex-1 bg-transparent outline-none"
              />
            </label>
          )}

          {uploads.uploads.length > 0 && (
            <div
              className={cn(
                "mt-3 grid gap-2",
                uploads.uploads.length === 1 ? "grid-cols-1" : "grid-cols-2",
              )}
            >
              {uploads.uploads.map((upload) => {
                const about = details[upload.key] ?? { alt: "", sensitive: false };
                const set = (next: Partial<typeof about>) =>
                  setDetails({ ...details, [upload.key]: { ...about, ...next } });
                return (
                  <div key={upload.key} className="flex flex-col gap-1">
                    <UploadTile
                      upload={upload}
                      onRemove={() => uploads.remove(upload.key)}
                      everyone={everyone}
                      className={uploads.uploads.length === 1 ? "aspect-video" : "aspect-square"}
                    />
                    <input
                      value={about.alt}
                      maxLength={1500}
                      aria-label={t("compose.altText")}
                      placeholder={t("compose.altText")}
                      onChange={(event) => set({ alt: event.target.value })}
                      className="h-8 rounded-lg border-2 border-line bg-surface px-2 text-xs font-bold outline-none focus:border-ink"
                    />
                    <label className="flex items-center gap-1.5 text-xs font-bold text-ink-soft">
                      <input
                        type="checkbox"
                        checked={about.sensitive}
                        onChange={(event) => set({ sensitive: event.target.checked })}
                      />
                      {t("compose.sensitiveMedia")}
                    </label>
                  </div>
                );
              })}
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

          {place && !placeOpen && (
            <p className="mt-3 flex w-fit max-w-full items-center gap-1 rounded-full bg-surface-2 py-1 pr-1 pl-2.5 text-sm font-black">
              <MapPin className="size-4 shrink-0 text-coral" />
              <span className="truncate">{place.name}</span>
              <button
                type="button"
                aria-label={t("compose.removePlace")}
                onClick={() => setPlace(undefined)}
                className="grid size-6 shrink-0 place-items-center rounded-full hover:bg-surface-3"
              >
                <X className="size-3.5" />
              </button>
            </p>
          )}
          {placeOpen && (
            <PlaceForm
              onCancel={() => setPlaceOpen(false)}
              onSave={(next) => {
                setPlace(next);
                setPlaceOpen(false);
              }}
            />
          )}

          {poll && (
            <div className="mt-3">
              <PollEditor
                place={NOTE_POLL}
                poll={poll}
                onChange={setPoll}
                onRemove={() => setPoll(undefined)}
                note={
                  // Everyone may see the note, so it goes to other servers if the account federates.
                  (inChannel || audience.key === "public") &&
                  !adultsOnly &&
                  poll.results === "afterVoting" && <ResultsElsewhere />
                }
              />
            </div>
          )}
          {scheduleOpen && (
            <ScheduleField
              value={scheduleAt}
              onChange={(value) => {
                setScheduleAt(value);
                if (value === undefined) setScheduleOpen(false);
              }}
            />
          )}

          <div className="mt-3 flex flex-wrap items-center gap-1 border-t-2 border-line pt-3">
            {adding.node}
            <ToolButton
              label={t("compose.addMedia")}
              disabled={!uploads.canAdd}
              onClick={adding.open}
            >
              <ImagePlus className="size-5" />
            </ToolButton>
            <StampPicker
              onPick={setStamp}
              trigger={
                <button
                  type="button"
                  aria-label={t("compose.addStamp")}
                  className="grid size-10 place-items-center rounded-full text-brand hover:bg-brand-soft"
                >
                  <Smile className="size-5" />
                </button>
              }
            />
            <ToolButton
              label={t("compose.addPlace")}
              pressed={Boolean(place) || placeOpen}
              onClick={() => setPlaceOpen(!placeOpen)}
            >
              <MapPin className="size-5" />
            </ToolButton>
            <ToolButton
              label={t("compose.sensitive")}
              pressed={contentWarning}
              onClick={() => setContentWarning(!contentWarning)}
            >
              <EyeOff className="size-5" />
            </ToolButton>
            <ToolButton
              label={t("polls:title")}
              pressed={poll !== undefined}
              onClick={() => setPoll(poll ? undefined : newPoll(NOTE_POLL))}
            >
              <BarChart3 className="size-5" />
            </ToolButton>
            {!context.replyTo && (
              <ToolButton
                label={t("compose.schedule.label")}
                pressed={scheduleOpen}
                onClick={() => {
                  setScheduleOpen(!scheduleOpen);
                  if (scheduleOpen) setScheduleAt(undefined);
                }}
              >
                <CalendarClock className="size-5" />
              </ToolButton>
            )}
            <span className="flex-1" />
            {!inChannel && (
              <button
                type="button"
                aria-label={t("audience:title")}
                onClick={() => setAudienceOpen(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border-2 border-line px-3 text-sm font-black hover:border-ink-faint"
              >
                <AudienceIcon className="size-4" />
                {t(`audience:who.${audience.key}.label`)}
                <ChevronDown className="size-4 text-ink-faint" />
              </button>
            )}
            {audienceOpen && (
              <Dialog
                open
                onOpenChange={(open) => !open && setAudienceOpen(false)}
                title={t("audience:title")}
                description={context.replyTo ? t("visibility.replyHint") : undefined}
                footer={
                  <Button onClick={() => setAudienceOpen(false)}>{t("visibility.done")}</Button>
                }
              >
                <VisibilityChoices
                  value={wanted}
                  onChange={setChosenAudience}
                  minRank={ceiling && ceiling.rank < 3 ? ceiling.rank : 0}
                />
              </Dialog>
            )}
          </div>
          <AdultsOnlySwitch
            checked={adultsOnly}
            onChange={(next) => {
              setAdultsOnly(next);
              setTouched(true);
            }}
            className="mt-3"
          />
          <OnTheMapSwitch place={map} idle={scheduleOpen} className="mt-3" />
        </div>
      )}
    </Dialog>
  );
}

function ToolButton({
  label,
  pressed,
  disabled,
  onClick,
  children,
}: {
  label: string;
  pressed?: boolean;
  disabled?: boolean;
  onClick(): void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "grid size-10 place-items-center rounded-full text-brand transition-colors hover:bg-brand-soft disabled:opacity-40",
        pressed && "bg-brand text-on-brand hover:bg-brand",
      )}
    >
      {children}
    </button>
  );
}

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

/** Names the place a note is tagged with; its coordinates are where the device is right now. */
function PlaceForm({ onSave, onCancel }: { onSave(place: NotePlace): void; onCancel(): void }) {
  const { t } = useTranslation("notes");
  const [name, setName] = useState("");
  const [locating, setLocating] = useState(false);
  const [picking, setPicking] = useState(false);
  // Cancelled while the device was looking: what it finds tags nothing.
  const open = useRef(true);
  useEffect(() => {
    open.current = true;
    return () => {
      open.current = false;
    };
  }, []);

  const save = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const known = useLocations.getState().own;
    if (known) {
      onSave({ name: trimmed, lat: known.lat, lng: known.lng });
      return;
    }
    void (async () => {
      setLocating(true);
      if (!(await askPermission("location", { reason: t("compose.placeWhy") }))) {
        setLocating(false);
        return;
      }
      try {
        const position = await currentPosition({ maximumAge: 60_000, timeout: 10_000 });
        if (open.current)
          onSave({ name: trimmed, lat: position.coords.latitude, lng: position.coords.longitude });
      } catch {
        if (!open.current) return;
        setLocating(false);
        say(NOTES_ANSWERS, "compose.placeNoLocation");
      }
    })();
  };

  return (
    <div className="mt-3 rounded-2xl bg-surface-2 p-3">
      <label className="flex h-11 items-center gap-2 rounded-control border-2 border-line bg-surface px-3 focus-within:border-brand">
        <MapPin className="size-5 shrink-0 text-coral" />
        <input
          value={name}
          maxLength={PLACE_NAME_MAX}
          // The form opens to be typed into.
          ref={focusOnOpen}
          placeholder={t("compose.placePlaceholder")}
          aria-label={t("compose.placePlaceholder")}
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !isInputMethodKey(event)) {
              event.preventDefault();
              save();
            }
          }}
          className="min-w-0 flex-1 bg-transparent font-bold outline-none placeholder:font-normal placeholder:text-ink-faint"
        />
      </label>
      <p className="mt-1.5 px-1 text-xs text-ink-faint">{t("compose.placeHint")}</p>
      <div className="mt-2 flex flex-wrap justify-end gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="mr-auto"
          icon={<MapPinned className="size-4" />}
          onClick={() => setPicking(true)}
        >
          {t("compose.pickPlace")}
        </Button>
        <Button variant="ghost" size="sm" onClick={onCancel}>
          {t("compose.cancel")}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={!name.trim()}
          loading={locating}
          onClick={save}
        >
          {t("compose.placeSave")}
        </Button>
      </div>
      {picking && (
        <PickPlaceDialog
          forOthers
          onClose={() => setPicking(false)}
          onPick={({ placeId, name: picked, location }) =>
            onSave({ placeId, name: picked, lat: location.lat, lng: location.lng })
          }
        />
      )}
    </div>
  );
}
