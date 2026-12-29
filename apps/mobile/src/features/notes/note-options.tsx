import { useQueryClient } from "@tanstack/react-query";
import { type notes, toMillis } from "@tokuly/api";
import {
  type Audience,
  audienceFields,
  audienceOption,
  isOpenAudience,
  type NotePlace,
  noteAudience,
  notesKeys,
  placeTag,
  pollDraftOf,
  pollInput,
  replyAudience,
} from "@tokuly/core/notes";
import { checkPoll, NOTE_POLL, newPoll, type PollDraft } from "@tokuly/core/polls";
import { randomUUID } from "expo-crypto";
import { BarChart3, CalendarClock, MapPin, TriangleAlert } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, TextInput, View } from "react-native";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { Button } from "#/components/button";
import { toast } from "#/components/toast";
import type { PendingPhoto } from "#/features/media/photos";
import { PollEditor } from "#/features/polls";
import { asAccount } from "#/features/session/as-account";
import type { NoteChoices } from "#/features/session/drafts";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { agreeToRules, type NoteContent } from "./actions";
import { AudienceSheet } from "./audience-sheet";
import { useDefaultAudience } from "./data";
import { PlaceChip, PlaceForm } from "./place-field";
import { ResultsElsewhere } from "./results-elsewhere";
import { canSchedule, proposedTime, ScheduleField } from "./schedule-field";

/**
 * What a note carries besides its words, its pictures and its stamp, as on the web: held by
 * `useNoteOptions` and drawn by the parts below. The composer and the form for "I'm here"
 * (`#/features/here`) are both made of them, so whatever a note can carry it can carry from either.
 */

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

/** What was set for a note, from a draft's content or what the device kept for words not sent. */
export function useNoteOptions({
  content,
  kept = {},
  scheduledAt,
  replyTo,
  inChannel = false,
  people = [],
  onTouched,
}: {
  content?: notes.DraftContent;
  kept?: NoteChoices;
  scheduledAt?: notes.Draft["scheduledAt"];
  replyTo?: notes.Note;
  /** It goes into a channel, where every note is public. */
  inChannel?: boolean;
  /** Who a note for chosen people starts with (the people already given to the form). */
  people?: readonly string[];
  onTouched?(): void;
}) {
  const map = useOnTheMap();
  const [chosen, setChosen] = useState<Audience | undefined>(
    audienceOfDraft(content) ?? kept.audience,
  );
  const [warning, setWarning] = useState(content?.contentWarning ?? kept.contentWarning ?? false);
  const [warningText, setWarningText] = useState(
    content?.contentWarningText ?? kept.contentWarningText ?? "",
  );
  const [adultsOnly, setAdultsOnly] = useState(content?.adultsOnly ?? kept.adultsOnly ?? false);
  const [poll, setPoll] = useState<PollDraft | undefined>(
    () => content?.poll && pollDraftOf(content.poll),
  );
  const [scheduleAt, setScheduleAt] = useState<number | undefined>(() =>
    scheduledAt ? toMillis(scheduledAt) : undefined,
  );
  const [details, setDetails] = useState<PhotoDetails>(() => detailsOfDraft(content));
  const [idempotencyKey] = useState(() => randomUUID());

  // What the note is shown as: the choice (or the account's default), never wider than the note
  // answered. Nothing chosen: the account's usual audience, which the server applies (and narrows
  // for a reply) by itself; it is read here only so the button says who that is.
  const answered = replyTo && noteAudience(replyTo);
  const usual = useDefaultAudience().data;
  const wanted: Audience | undefined = chosen ?? usual;
  const audience = wanted && replyAudience(wanted, answered);
  // An audience not known yet counts as everyone.
  const everyone = inChannel
    ? ("fixed" as const)
    : !audience || isOpenAudience(audience)
      ? ("chosen" as const)
      : undefined;
  const touching =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      onTouched?.();
    };
  return {
    chosen,
    wanted,
    audience,
    /** Set while people its author did not choose will see it, and whether that can be changed. */
    everyone,
    inChannel,
    replyTo,
    choose: touching((next: Audience) => {
      const begins = next.direct && !wanted?.direct && !next.directUserIds?.length;
      setChosen(begins ? { ...next, directUserIds: [...people] } : next);
    }),
    warning,
    setWarning: touching(setWarning),
    warningText,
    setWarningText: touching(setWarningText),
    adultsOnly,
    setAdultsOnly: touching(setAdultsOnly),
    details,
    setDetails: touching(setDetails),
    poll,
    setPoll: touching(setPoll),
    scheduleAt,
    setScheduleAt: touching(setScheduleAt),
    map,
    idempotencyKey,
    /** What was set is whole: a poll has its choices, the time is one the server takes. */
    ready:
      (!poll || checkPoll(poll, NOTE_POLL).ready) &&
      (scheduleAt === undefined || canSchedule(scheduleAt)),
    /** Kept on the device with the words of a note not sent. */
    kept: {
      audience: chosen,
      contentWarning: warning,
      contentWarningText: warningText,
      adultsOnly,
    } satisfies NoteChoices,
    /** The words kept were thrown away, and what was set for them with them. */
    forget: () => {
      setChosen(undefined);
      setWarning(false);
      setWarningText("");
      setAdultsOnly(false);
    },
  };
}

export type NoteOptions = ReturnType<typeof useNoteOptions>;

/** A note's words and what goes with them, as a post, a draft and a scheduled note take it. */
export interface NoteWritten {
  text: string;
  photos: readonly PendingPhoto[];
  stampId: string;
  place: NotePlace | undefined;
  replyToId?: string;
  quoteOfId?: string;
  channelId?: string;
}

export const noteContent = (
  { details, chosen, warning, warningText, adultsOnly, poll, everyone, inChannel }: NoteOptions,
  { text, photos, stampId, place, replyToId, quoteOfId, channelId }: NoteWritten,
): NoteContent => ({
  text: text.trim(),
  assetIds: photos.flatMap(({ assetId }) => assetId ?? []),
  // Sent for the photos that are up and have something said about them, as the web's composer does.
  attachmentDetails: photos.flatMap(({ key, assetId }) => {
    const about = details[key];
    return assetId && about && (about.alt.trim() || about.sensitive)
      ? [{ assetId, altText: about.alt.trim(), sensitive: about.sensitive }]
      : [];
  }),
  stampId,
  ...audienceFields(inChannel ? undefined : chosen),
  replyToId: replyToId ?? "",
  quoteOfId: quoteOfId ?? "",
  contentWarning: warning,
  contentWarningText: warning ? warningText : "",
  adultsOnly,
  poll: poll ? pollInput(poll) : undefined,
  place: placeTag(place, everyone !== undefined),
  channelId: channelId ?? "",
});

/** The rules of posting, as the server words them. */
export function RulesText({ rules }: { rules: notes.GetNoteRulesResponse }) {
  const { t } = useTranslation("notes");
  return (
    <>
      <Text className="text-ink-soft">
        {rules.agreedVersion > 0 ? t("rules.updated") : t("rules.lead")}
      </Text>
      {rules.rules.map((rule, index) => (
        <View key={index} className="gap-1 rounded-card bg-surface p-4">
          <Text className="font-black text-ink">{rule.title}</Text>
          <Text className="text-sm text-ink-soft">{rule.body}</Text>
        </View>
      ))}
    </>
  );
}

/** Agreeing to the rules; `onLater` leaves them for another time. */
export function RulesButtons({
  rules,
  onLater,
}: {
  rules: notes.GetNoteRulesResponse;
  onLater(): void;
}) {
  const { t } = useTranslation("notes");
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const agree = async () => {
    setBusy(true);
    try {
      await asAccount(() => agreeToRules(queryClient, rules.version));
    } catch (error) {
      // The rules changed while they were being read: the new ones come up.
      void queryClient.invalidateQueries({ queryKey: notesKeys.rules });
      toast.error(errorMessage(error, { namespace: "notes" }));
    } finally {
      setBusy(false);
    }
  };
  return (
    <View className="flex-row gap-3">
      <Button variant="ghost" onPress={onLater}>
        {t("rules.later")}
      </Button>
      <View className="flex-1">
        <Button testID="note-rules-agree" block loading={busy} onPress={() => void agree()}>
          {t("rules.agree")}
        </Button>
      </View>
    </View>
  );
}

/** Who sees the note: the choice as a button, and the sheet that changes it. */
export function NoteAudience({ options }: { options: NoteOptions }) {
  const { t } = useTranslation("notes");
  const [picking, setPicking] = useState(false);
  const { audience, inChannel, replyTo } = options;
  const ceiling = replyTo && audienceOption(noteAudience(replyTo));
  if (inChannel) return null;
  return (
    <>
      <Pressable
        testID="note-audience"
        accessibilityRole="button"
        onPress={() => setPicking(true)}
        className="self-start rounded-full bg-surface px-3 py-1.5"
      >
        <Text className="text-sm font-black text-brand">
          {audience ? t(`audience:who.${audience.key}.label`) : t("mobile:notes.defaultAudience")} ▾
        </Text>
      </Pressable>
      {picking && (
        <AudienceSheet
          value={options.wanted}
          minRank={ceiling && ceiling.rank < 3 ? ceiling.rank : 0}
          onChange={options.choose}
          onClose={() => setPicking(false)}
        />
      )}
    </>
  );
}

/** The words that stand over a note whose content is hidden. */
export function WarningField({ options }: { options: NoteOptions }) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  if (!options.warning) return null;
  return (
    <TextInput
      testID="note-warning-text"
      value={options.warningText}
      onChangeText={options.setWarningText}
      maxLength={100}
      placeholder={t("compose.warningPlaceholder")}
      placeholderTextColor={colors["ink-faint"]}
      className="h-11 py-0 rounded-control bg-surface px-4 text-base text-ink"
    />
  );
}

/** Under or beside one photo of a note: its alt text, and whether it is shown blurred. */
export function PhotoFields({
  options,
  photo,
  index,
}: {
  options: NoteOptions;
  /** The photo's key. */
  photo: string;
  index: number;
}) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const about = options.details[photo] ?? { alt: "", sensitive: false };
  const set = (next: Partial<typeof about>) =>
    options.setDetails({ ...options.details, [photo]: { ...about, ...next } });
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
        <TriangleAlert color={about.sensitive ? colors.coral : colors["ink-soft"]} size={14} />
        <Text className={`text-xs font-bold ${about.sensitive ? "text-ink" : "text-ink-soft"}`}>
          {t("compose.sensitiveMedia")}
        </Text>
      </Pressable>
    </>
  );
}

/** The poll, the place and the time it goes out, while there are any. */
export function NoteExtras({
  options,
  place,
  onPlace,
  placing,
  onPlacing,
}: {
  options: NoteOptions;
  place: NotePlace | undefined;
  onPlace(place: NotePlace | undefined): void;
  /** The name of a place as it is typed, while its form is open. */
  placing: string | undefined;
  onPlacing(name: string | undefined): void;
}) {
  const { poll, scheduleAt, everyone, audience, adultsOnly } = options;
  return (
    <>
      {poll && (
        <PollEditor
          place={NOTE_POLL}
          poll={poll}
          onChange={options.setPoll}
          onRemove={() => options.setPoll(undefined)}
          note={
            // Everyone may see the note, so it goes to other servers if the account federates.
            (everyone === "fixed" || audience?.key === "public") &&
            !adultsOnly &&
            poll.results === "afterVoting" && <ResultsElsewhere />
          }
        />
      )}
      {place && placing === undefined && (
        <PlaceChip name={place.name} onRemove={() => onPlace(undefined)} />
      )}
      {placing !== undefined && (
        <PlaceForm
          name={placing}
          onName={onPlacing}
          onCancel={() => onPlacing(undefined)}
          onSave={(next) => {
            onPlace(next);
            onPlacing(undefined);
          }}
        />
      )}
      {scheduleAt !== undefined && (
        <ScheduleField
          value={scheduleAt}
          onChange={options.setScheduleAt}
          onRemove={() => options.setScheduleAt(undefined)}
        />
      )}
    </>
  );
}

/** The tools of a note that open what it carries: a poll, a warning, a place, a time. */
export function NoteTools({
  options,
  placed,
  onPlace,
}: {
  options: NoteOptions;
  /** It has a place, or is being given one. */
  placed: boolean;
  onPlace(): void;
}) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const { poll, warning, scheduleAt, replyTo } = options;
  return (
    <>
      <Pressable
        testID="note-add-poll"
        accessibilityRole="button"
        accessibilityLabel={t("polls:title")}
        accessibilityState={{ selected: Boolean(poll) }}
        onPress={() => options.setPoll(poll ? undefined : newPoll(NOTE_POLL))}
        className={`rounded-full p-2.5 ${poll ? "bg-brand-soft" : ""}`}
      >
        <BarChart3 color={colors.brand} size={22} />
      </Pressable>
      <Pressable
        testID="note-warning"
        accessibilityRole="switch"
        accessibilityLabel={t("compose.sensitive")}
        accessibilityState={{ checked: warning }}
        onPress={() => options.setWarning(!warning)}
        className={`rounded-full p-2.5 ${warning ? "bg-brand-soft" : ""}`}
      >
        <TriangleAlert color={warning ? colors.coral : colors.brand} size={22} />
      </Pressable>
      <Pressable
        testID="note-add-place"
        accessibilityRole="button"
        accessibilityLabel={t("compose.addPlace")}
        accessibilityState={{ selected: placed }}
        onPress={onPlace}
        className={`rounded-full p-2.5 ${placed ? "bg-brand-soft" : ""}`}
      >
        <MapPin color={colors.brand} size={22} />
      </Pressable>
      {!replyTo && (
        <Pressable
          testID="note-add-schedule"
          accessibilityRole="button"
          accessibilityLabel={t("compose.schedule.label")}
          accessibilityState={{ selected: scheduleAt !== undefined }}
          onPress={() =>
            options.setScheduleAt(scheduleAt === undefined ? proposedTime() : undefined)
          }
          className={`rounded-full p-2.5 ${scheduleAt === undefined ? "" : "bg-brand-soft"}`}
        >
          <CalendarClock color={colors.brand} size={22} />
        </Pressable>
      )}
    </>
  );
}

/** The last lines over the button that posts: for grown-ups only, and on the map. */
export function NoteSwitches({ options }: { options: NoteOptions }) {
  return (
    <>
      <AdultsOnlySwitch value={options.adultsOnly} onChange={options.setAdultsOnly} />
      <OnTheMapSwitch place={options.map} idle={options.scheduleAt !== undefined} />
    </>
  );
}
