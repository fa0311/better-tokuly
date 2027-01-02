import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { type QueryClient, useQuery } from "@tanstack/react-query";
import { common, type notes, toMillis } from "@tokuly/api";
import {
  type Audience,
  audienceFields,
  audienceOfDraft,
  audienceOption,
  isOpenAudience,
  type NotePlace,
  namesItsCircle,
  noteAudience,
  notesKeys,
  picturesOfDraft,
  placeTag,
  pollDraftOf,
  pollInput,
  replyAudience,
} from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { placeQueries } from "@tokuly/core/places";
import { checkPoll, NOTE_POLL, newPoll, type PollDraft } from "@tokuly/core/polls";
import { BarChart3, CalendarClock, ChevronDown, EyeOff, MapPin, MapPinned, X } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { AUDIENCE_ICONS } from "#/components/audience-icons";
import { askPermission } from "#/components/permission";
import { Button } from "#/components/ui/button";
import { StackedAnswers } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { UnsentChoices } from "#/components/unsent-choices";
import { placeClient } from "#/features/places/api";
import { PickPlaceDialog } from "#/features/places/find-place";
import { PollEditor } from "#/features/polls/poll-editor";
import { useSettings } from "#/features/settings";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { cn } from "#/lib/cn";
import { focusOnOpen } from "#/lib/focus";
import { isInputMethodKey } from "#/lib/input-method";
import { currentPosition } from "#/lib/permissions";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useLocations } from "#/stores/locations";
import { type NewNote, postNote } from "./actions";
import { draftClient } from "./api";
import { ResultsElsewhere, ScheduleField } from "./compose-extras";
import type { Draft } from "./drafts";
import type { Upload } from "./uploads";
import { VisibilityChoices } from "./visibility-choices";

/**
 * What a note carries besides its words, its pictures and its stamp: held by `useNoteOptions` and
 * drawn by the parts below. The composer and the form for "I'm here" (`#/features/here`) are both
 * made of them, so whatever a note can carry it can carry from either.
 */

/** A note's place tag name may be this long. */
const PLACE_NAME_MAX = 100;

/**
 * The place of a note under the name it is posted with. A spot without a name (the middle of the
 * map) is named after the part of the town it is in, or just 「この場所」, so that posting never
 * waits for the name.
 */
export function useNamed(place: NotePlace | undefined): NotePlace | undefined {
  const { t, i18n } = useTranslation("map");
  const unnamed = place && !place.name ? { lat: place.lat, lng: place.lng } : undefined;
  const area = useQuery(placeQueries.spotName(placeClient, unnamed, i18n.language));
  const name = place?.name || area.data?.result?.name || t("safety.thisSpot");
  return place && { ...place, name };
}

/** The place a note is tagged with, none until it is given one. */
export function useNotePlace(initial?: () => NotePlace | undefined) {
  const [place, setPlace] = useState<NotePlace | undefined>(initial);
  return { place: useNamed(place), setPlace };
}

/** What was set for a note, from what this browser kept of it or from a draft of the server. */
export function useNoteOptions({
  draft,
  saved,
  replyTo,
  inChannel = false,
  people = [],
  onTouched,
}: {
  draft?: Pick<
    Draft,
    "visibility" | "audience" | "contentWarning" | "contentWarningText" | "adultsOnly"
  >;
  saved?: notes.Draft;
  replyTo?: notes.Note;
  /** It goes into a channel, where every note is public. */
  inChannel?: boolean;
  /** Who a note for chosen people starts with (the people already given to the form). */
  people?: readonly string[];
  onTouched?(): void;
}) {
  const settings = useSettings();
  const map = useOnTheMap();
  const content = saved?.content;
  const [chosen, setChosen] = useState<Audience | undefined>(
    audienceOfDraft(content) ??
      draft?.audience ??
      (draft?.visibility ? { visibility: draft.visibility } : undefined),
  );
  const [contentWarning, setContentWarning] = useState(
    content?.contentWarning ?? draft?.contentWarning ?? false,
  );
  const [warningText, setWarningText] = useState(
    content?.contentWarningText ?? draft?.contentWarningText ?? "",
  );
  const [adultsOnly, setAdultsOnly] = useState(content?.adultsOnly ?? draft?.adultsOnly ?? false);
  const [details, setDetails] = useState<Record<string, PictureDetails>>(() =>
    picturesOfDraft(content),
  );
  const [poll, setPoll] = useState<PollDraft | undefined>(
    () => content?.poll && pollDraftOf(content.poll),
  );
  const [scheduleOpen, setScheduleOpen] = useState(Boolean(saved?.scheduledAt));
  const [scheduleAt, setScheduleAt] = useState<number | undefined>(() =>
    saved?.scheduledAt ? toMillis(saved.scheduledAt) : undefined,
  );
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  // The audience: what was chosen here, else the account's default; a reply is never wider than
  // the note it answers (and a reply to close friends, a circle or named people goes back directly).
  const wanted = chosen ?? {
    visibility: settings.data?.privacy?.defaultNoteVisibility || common.Visibility.FOLLOWERS,
  };
  const audience = replyAudience(wanted, replyTo && noteAudience(replyTo));
  const everyone = inChannel
    ? ("fixed" as const)
    : isOpenAudience(audience)
      ? ("chosen" as const)
      : undefined;
  return {
    chosen,
    wanted,
    audience,
    /** Set while people its author did not choose will see it, and whether that can be changed. */
    everyone,
    inChannel,
    replyTo,
    choose: (next: Audience) => {
      const begins = next.direct && !wanted.direct && !next.directUserIds?.length;
      setChosen(begins ? { ...next, directUserIds: [...people] } : next);
      onTouched?.();
    },
    contentWarning,
    setContentWarning: (next: boolean) => {
      setContentWarning(next);
      onTouched?.();
    },
    warningText,
    setWarningText: (next: string) => {
      setWarningText(next);
      onTouched?.();
    },
    adultsOnly,
    setAdultsOnly: (next: boolean) => {
      setAdultsOnly(next);
      onTouched?.();
    },
    details,
    setDetails,
    poll,
    setPoll,
    scheduleOpen,
    scheduleAt,
    openSchedule: (open: boolean) => {
      setScheduleOpen(open);
      if (!open) setScheduleAt(undefined);
    },
    setScheduleAt: (at: number | undefined) => {
      setScheduleAt(at);
      if (at === undefined) setScheduleOpen(false);
    },
    map,
    idempotencyKey,
    /** What was set is whole: a circle is named, a poll has its choices, a time was chosen. */
    ready:
      (inChannel || namesItsCircle(chosen)) &&
      (!poll || checkPoll(poll, NOTE_POLL).ready) &&
      (!scheduleOpen || scheduleAt !== undefined),
    /** Kept in this browser with the words of a note not sent. */
    kept: {
      audience: chosen,
      contentWarning,
      contentWarningText: warningText,
      adultsOnly,
    } satisfies Partial<Draft>,
    /** The words kept were thrown away, and what was set for them with them. */
    forget: () => {
      setChosen(undefined);
      setContentWarning(false);
      setWarningText("");
      setAdultsOnly(false);
    },
  };
}

export type NoteOptions = ReturnType<typeof useNoteOptions>;

/** What is said about one picture: its alt text and whether it is shown blurred. */
interface PictureDetails {
  alt: string;
  sensitive: boolean;
}

/** A note's words and what goes with them, as a post, a draft and a scheduled note take it. */
export interface NoteWritten {
  text: string;
  uploads: readonly Upload[];
  stamp: common.StampRef | undefined;
  place: NotePlace | undefined;
  replyToId?: string;
  quoteOfId?: string;
  channelId?: string;
}

export function noteContent(options: NoteOptions, written: NoteWritten) {
  const { details, poll, contentWarning, warningText, adultsOnly, inChannel, everyone } = options;
  const { text, uploads, stamp, place, replyToId, quoteOfId, channelId } = written;
  return {
    text: text.trim(),
    assetIds: uploads.flatMap(({ assetId }) => assetId ?? []),
    stampId: stamp?.id ?? "",
    place: placeTag(place, everyone !== undefined),
    // A channel note is public: the chosen audience does not apply there.
    ...audienceFields(inChannel ? undefined : options.chosen),
    channelId: channelId ?? "",
    replyToId: replyToId ?? "",
    quoteOfId: quoteOfId ?? "",
    contentWarning,
    contentWarningText: contentWarning ? warningText : "",
    adultsOnly,
    attachmentDetails: uploads.flatMap(({ key, assetId }) => {
      const about = details[key];
      return assetId && about ? [{ assetId, altText: about.alt, sensitive: about.sensitive }] : [];
    }),
    poll: poll ? pollInput(poll) : undefined,
  } satisfies NewNote;
}

/** Posts it now. */
export const postWritten = (
  queryClient: QueryClient,
  options: NoteOptions,
  written: NoteWritten,
): Promise<notes.Note> =>
  postNote(queryClient, {
    ...noteContent(options, written),
    onMap: options.map.onMap,
    idempotencyKey: options.idempotencyKey,
  });

/** Keeps it on the server, as a draft or to be posted at `at`: a new one, or in place of `draftId`. */
export async function keepWritten(
  queryClient: QueryClient,
  options: NoteOptions,
  written: NoteWritten,
  at?: number,
  draftId = "",
): Promise<void> {
  await draftClient().saveDraft({
    draftId,
    content: noteContent(options, written),
    scheduledAt: at ? timestampFromMs(at) : undefined,
  });
  void queryClient.invalidateQueries({ queryKey: notesKeys.drafts });
}

/** The words that stand over a note whose content is hidden. */
export function WarningField({ options }: { options: NoteOptions }) {
  const { t } = useTranslation("notes");
  if (!options.contentWarning) return null;
  return (
    <label className="mt-3 flex items-center gap-2 rounded-xl border-2 border-dashed border-line px-3 py-2 text-sm font-bold text-ink-soft">
      <EyeOff className="size-4 shrink-0" />
      <input
        data-kept=""
        value={options.warningText}
        maxLength={100}
        aria-label={t("compose.warningText")}
        placeholder={t("compose.warningPlaceholder")}
        onChange={(event) => options.setWarningText(event.target.value)}
        className="min-w-0 flex-1 bg-transparent outline-none"
      />
    </label>
  );
}

/** Under or beside one picture of a note: its alt text, and whether it is shown blurred. */
export function PictureFields({ options, picture }: { options: NoteOptions; picture: string }) {
  const { t } = useTranslation("notes");
  const about = options.details[picture] ?? { alt: "", sensitive: false };
  const set = (next: Partial<PictureDetails>) =>
    options.setDetails({ ...options.details, [picture]: { ...about, ...next } });
  return (
    <>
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
    </>
  );
}

/** The place a note is tagged with, and the dialog that gives it one. */
export function NotePlaceField({
  place,
  onChange,
  typing,
  onTyping,
}: {
  place: NotePlace | undefined;
  onChange(place: NotePlace | undefined): void;
  /** The name as it is typed while the dialog is open; the form of the note holds it, since leaving loses it. */
  typing: string | undefined;
  onTyping(name: string | undefined): void;
}) {
  const { t } = useTranslation("notes");
  return (
    <>
      {place && (
        <p className="mt-3 flex w-fit max-w-full items-center gap-1 rounded-full bg-surface-2 py-1 pr-1 pl-2.5 text-sm font-black">
          <MapPin className="size-4 shrink-0 text-coral" />
          <span className="truncate">{place.name}</span>
          <button
            type="button"
            aria-label={t("compose.removePlace")}
            onClick={() => onChange(undefined)}
            className="grid size-6 shrink-0 place-items-center rounded-full hover:bg-surface-3"
          >
            <X className="size-3.5" />
          </button>
        </p>
      )}
      {typing !== undefined && (
        <PlaceDialog
          name={typing}
          onName={onTyping}
          onClose={() => onTyping(undefined)}
          onSave={(next) => {
            onChange(next);
            onTyping(undefined);
          }}
        />
      )}
    </>
  );
}

/** The poll and the time it goes out, while there are any. */
export function NoteExtras({
  options,
  onSubmit,
}: {
  options: NoteOptions;
  /** Ctrl+Enter in a choice of the poll, as in the words. */
  onSubmit?(): void;
}) {
  const { poll, scheduleOpen, scheduleAt, everyone, audience, adultsOnly } = options;
  // Opened by its tool, not with the draft it came with: where it is typed comes into view.
  const editor = useRef<HTMLDivElement>(null);
  const open = poll !== undefined;
  const was = useRef(open);
  useEffect(() => {
    if (open && !was.current)
      editor.current
        ?.querySelector("input")
        ?.scrollIntoView({ block: "nearest", behavior: "instant" });
    was.current = open;
  }, [open]);
  return (
    <>
      {poll && (
        <div
          ref={editor}
          className="mt-3"
          onKeyDown={(event) => {
            if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey)) return;
            if (isInputMethodKey(event) || !(event.target instanceof HTMLInputElement)) return;
            event.preventDefault();
            onSubmit?.();
          }}
        >
          <PollEditor
            place={NOTE_POLL}
            poll={poll}
            onChange={options.setPoll}
            onRemove={() => options.setPoll(undefined)}
            note={
              // Everyone may see the note, so it goes to other servers if the account federates.
              (everyone === "fixed" || audience.key === "public") &&
              !adultsOnly &&
              poll.results === "afterVoting" && <ResultsElsewhere />
            }
          />
        </div>
      )}
      {scheduleOpen && <ScheduleField value={scheduleAt} onChange={options.setScheduleAt} />}
    </>
  );
}

/**
 * The row of tools under a note, with who sees it at its end. `first`: what the place it stands in
 * adds before them (pictures, a stamp).
 */
export function NoteTools({
  options,
  first,
  placed,
  onPlace,
  className,
}: {
  options: NoteOptions;
  first?: ReactNode;
  /** It has a place, or is being given one. */
  placed: boolean;
  onPlace(): void;
  className?: string;
}) {
  const { t } = useTranslation("notes");
  const [audienceOpen, setAudienceOpen] = useState(false);
  const { audience, inChannel, replyTo, contentWarning, poll, scheduleOpen } = options;
  const AudienceIcon = AUDIENCE_ICONS[audience.key];
  const ceiling = replyTo && audienceOption(noteAudience(replyTo));
  return (
    <div className={cn("flex flex-wrap items-center gap-1", className)}>
      {first}
      <ToolButton label={t("compose.addPlace")} pressed={placed} onClick={onPlace}>
        <MapPin className="size-5" />
      </ToolButton>
      <ToolButton
        label={t("compose.sensitive")}
        pressed={contentWarning}
        onClick={() => options.setContentWarning(!contentWarning)}
      >
        <EyeOff className="size-5" />
      </ToolButton>
      <ToolButton
        label={t("polls:title")}
        pressed={poll !== undefined}
        onClick={() => options.setPoll(poll ? undefined : newPoll(NOTE_POLL))}
      >
        <BarChart3 className="size-5" />
      </ToolButton>
      {!replyTo && (
        <ToolButton
          label={t("compose.schedule.label")}
          pressed={scheduleOpen}
          onClick={() => options.openSchedule(!scheduleOpen)}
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
          description={replyTo ? t("visibility.replyHint") : undefined}
          footer={
            <Button
              disabled={!namesItsCircle(options.wanted)}
              onClick={() => setAudienceOpen(false)}
            >
              {t("visibility.done")}
            </Button>
          }
        >
          <VisibilityChoices
            value={options.wanted}
            onChange={options.choose}
            minRank={ceiling && ceiling.rank < 3 ? ceiling.rank : 0}
          />
        </Dialog>
      )}
    </div>
  );
}

/** The last lines over the button that posts: for grown-ups only, and on the map. */
export function NoteSwitches({ options }: { options: NoteOptions }) {
  return (
    <>
      <AdultsOnlySwitch
        checked={options.adultsOnly}
        onChange={options.setAdultsOnly}
        className="mt-3"
      />
      <OnTheMapSwitch place={options.map} idle={options.scheduleOpen} className="mt-3" />
    </>
  );
}

export function ToolButton({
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

/**
 * Names the place a note is tagged with; its coordinates are where the device is right now. A dialog of its
 * own, as the app's sheet: its buttons are in view over a phone's keyboard.
 */
function PlaceDialog({
  name,
  onName,
  onSave,
  onClose,
}: {
  name: string;
  onName(name: string): void;
  onSave(place: NotePlace): void;
  onClose(): void;
}) {
  const { t } = useTranslation("notes");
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
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("compose.addPlace")}
      footer={
        <StackedAnswers>
          <Button block disabled={!name.trim()} loading={locating} onClick={save}>
            {t("compose.placeSave")}
          </Button>
          <Button
            variant="ghost"
            block
            icon={<MapPinned className="size-4" />}
            onClick={() => setPicking(true)}
          >
            {t("compose.pickPlace")}
          </Button>
          <Button variant="ghost" block onClick={onClose}>
            {t("compose.cancel")}
          </Button>
        </StackedAnswers>
      }
    >
      <UnsentChoices changed={name.trim() !== ""} />
      <label className="flex h-11 items-center gap-2 rounded-control border-2 border-line bg-surface px-3 focus-within:border-brand">
        <MapPin className="size-5 shrink-0 text-coral" />
        <input
          value={name}
          maxLength={PLACE_NAME_MAX}
          // The form opens to be typed into.
          ref={focusOnOpen}
          placeholder={t("compose.placePlaceholder")}
          aria-label={t("compose.placePlaceholder")}
          onChange={(event) => onName(event.target.value)}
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
      {picking && (
        <PickPlaceDialog
          forOthers
          onClose={() => setPicking(false)}
          onPick={({ placeId, name: picked, location }) =>
            onSave({ placeId, name: picked, lat: location.lat, lng: location.lng })
          }
        />
      )}
    </Dialog>
  );
}
