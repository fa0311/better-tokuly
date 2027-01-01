import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { useQueryClient } from "@tanstack/react-query";
import { type common, geo, maxItems, media } from "@tokuly/api";
import { AFTER, noteThings } from "@tokuly/core/actions";
import { DROP_FOR } from "@tokuly/core/audience";
import { draftKey } from "@tokuly/core/drafts";
import {
  DROP_PEOPLE_MAX,
  DROP_PICTURES_MAX,
  type DropAttempt,
  type DropDraft,
  dropAttempt,
  leaveDrop,
  mayLeave,
  type Whom,
} from "@tokuly/core/drops";
import {
  carriedBy,
  HERE_KINDS,
  HERE_TEXT_MAX,
  type HereKind,
  type HereOutcome,
  isMade,
  keptKinds,
  kindsAt,
  leftToMake,
  makeHere,
  notePlaceAt,
  textMaxOf,
  tooLongFor,
  withKind,
} from "@tokuly/core/here";
import { historyKeys } from "@tokuly/core/history";
import { dropPath, mapKeys } from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import { losesOnLeaving, type NotePlace } from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { checkInWhere, placeKeys } from "@tokuly/core/places";
import { PLACES_ANSWERS } from "@tokuly/core/places/answers";
import { formatCoins } from "@tokuly/core/wallet";
import { randomUUID } from "expo-crypto";
import { Image } from "expo-image";
import { type Href, router } from "expo-router";
import { Check, Smile } from "lucide-react-native";
import { type ReactNode, useContext, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { AudienceField } from "#/components/audience-field";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { FilterChip } from "#/components/choice-chips";
import { discardsUnsent } from "#/components/confirm";
import { KeyboardFormWithBar } from "#/components/keyboard";
import { LeaveQuestion, useLeaveGuard } from "#/components/leave-guard";
import { Notice } from "#/components/notice";
import { Section, Spinner } from "#/components/page";
import { PeopleField } from "#/components/people-picker";
import { type Part, Reveal } from "#/components/reveal";
import { SafeAreaView } from "#/components/safe-area";
import { Field, FieldMessage } from "#/components/text-field";
import { EmojiPicker } from "#/features/emoji/picker";
import { useNextStep } from "#/features/engagement/next-step";
import { GiftFields, useGiftChoice } from "#/features/map/drops/gift";
import { Attached } from "#/features/media/attached";
import { usePhotoUploads } from "#/features/media/photos";
import { VideoStill } from "#/features/media/video-still";
import { postNote, saveDraft } from "#/features/notes/actions";
import { draftClient, noteClient, useNoteRules } from "#/features/notes/data";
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
} from "#/features/notes/note-options";
import { NoteWords, useNoteWords } from "#/features/notes/note-words";
import { useNamed } from "#/features/notes/place-field";
import { useSaysKept } from "#/features/notes/says-kept";
import { placeClient } from "#/features/places/data";
import { asAccount } from "#/features/session/as-account";
import { saveDraft as keepUnsent, useNoteDraft } from "#/features/session/drafts";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import type { HereContext } from "./here-href";
import { HerePlaceField, useHerePlace } from "./place";

const MAX_WITH = maxItems(geo.CheckInRequestSchema, "withUserIds") ?? 20;
/** As many pictures as a note takes, the kind that takes most. */
const PICTURES_MAX = 10;
/** Where the words of this form that were not sent wait on the device, beside the composer's. */
const UNSENT = draftKey.here;
/** The namespace each kind's refusals are worded in. */
const REFUSED_IN = { checkIn: "places", note: "notes", drop: "map" } as const;

/** What was made in this opening, for what is said at the end. */
interface Made {
  visit?: geo.Visit;
  note?: Parameters<typeof noteThings>[0];
  /** What the note became, where that is not a post. */
  noteKept?: "draft" | "scheduled";
  drop?: geo.Drop;
}

type Makers = Record<HereKind, () => Promise<boolean>>;

/**
 * "I'm here", as the web's: the place, a text, pictures, a stamp and people once, then what it
 * becomes. The kinds are made one after another by the calls each has always had; one that fails is
 * offered again, and what was made stays.
 */
export function HereScreen({ context }: { context: HereContext }) {
  const { t } = useTranslation(["places", "map", "notes"]);
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  const queryClient = useQueryClient();

  const [touched, setTouched] = useState(false);
  const kept = useNoteDraft(UNSENT);
  const words = useNoteWords(
    () => kept.text,
    () => setTouched(true),
  );
  const { text } = words;
  const [restored, setRestored] = useState(() => text !== "");
  const [setBefore] = useState(restored ? kept.choices : {});
  const [stamp, setStamp] = useState<common.StampRef>();
  const [people, setPeople] = useState<common.UserSummary[]>([]);
  const [pickingEmoji, setPickingEmoji] = useState(false);
  const place = useHerePlace(context.spot);
  const spot = place.current?.spot;

  const [wanted, setWanted] = useState<HereKind[]>(
    () => keptKinds(setBefore.kinds) ?? [context.kind],
  );
  const offered = kindsAt(spot);
  const kinds = wanted.filter((kind) => offered.includes(kind));
  const [outcome, setOutcome] = useState<HereOutcome>({});
  const [sending, setSending] = useState(false);
  const made = useRef<Made>({});
  const left = leftToMake(kinds, outcome);
  const chosen = (kind: HereKind) => kinds.includes(kind);
  const [rechosen, setRechosen] = useState(false);

  // What the note has of its own.
  const options = useNoteOptions({
    kept: setBefore,
    people: people.map(({ id }) => id),
    onTouched: () => setTouched(true),
  });
  // Unread is quiet: the words can be written all the same, as in the composer; the server refuses
  // the note and the rules then come up.
  const rules = useNoteRules();
  const mustAgree = rules.data !== undefined && !rules.data.agreed;
  const [notePlaceSet, setNotePlace] = useState<{ place: NotePlace | undefined }>();
  const [placing, setPlacing] = useState<string>();
  const notePlace = useNamed(notePlaceSet ? notePlaceSet.place : notePlaceAt(spot));

  // What the drop has of its own.
  const [whom, setWhom] = useState<Whom>("friends");
  const [circleId, setCircleId] = useState("");
  const [dropPeople, setDropPeople] = useState<common.UserSummary[]>([]);
  const [giftCoins, setGiftCoins] = useState(0);
  const [giftShares, setGiftShares] = useState(1);
  // Not while it is sent: the coins that leave for this drop are not missing for it.
  const short = useGiftChoice(giftCoins).short && !sending && left.includes("drop");
  // What the server has not answered with: sent again, it is the same drop and is paid once.
  const attempt = useRef<DropAttempt>(undefined);

  const photos = usePhotoUploads(PICTURES_MAX, {
    video: true,
    purposes: (kind, index) =>
      carriedBy(kind, index)
        .filter((each) => left.includes(each))
        .map((each) =>
          each === "drop"
            ? media.AssetPurpose.DROP
            : kind === "video"
              ? media.AssetPurpose.NOTE_VIDEO
              : media.AssetPurpose.NOTE_IMAGE,
        ),
  });

  // The words are kept on the device as they are typed, until something is made of them.
  const { chosen: audience, warning, warningText, adultsOnly } = options;
  useEffect(() => {
    if (touched || rechosen) keepUnsent(UNSENT, text, { ...options.kept, kinds: wanted });
  }, [touched, rechosen, text, audience, warning, warningText, adultsOnly, wanted]);

  const written = {
    text,
    photos: photos.photos,
    stampId: stamp?.id ?? "",
    place: notePlace,
  };
  const dropDraft: DropDraft = {
    text,
    stampId: stamp?.id,
    pictureAssetIds: photos.photos.flatMap(({ assets }) => assets?.[media.AssetPurpose.DROP] ?? []),
    whom,
    circleId,
    peopleIds: dropPeople.map(({ id }) => id),
    giftCoins,
    giftShares,
  };

  const long = tooLongFor(text, left);
  const something = text.trim() !== "" || photos.photos.length > 0 || stamp !== undefined;
  const dropHasSomething =
    text.trim() !== "" ||
    stamp !== undefined ||
    photos.photos.some(({ kind }, index) => carriedBy(kind, index).includes("drop"));
  const noteHasSomething = something || options.poll !== undefined;
  /** Whether each has what it needs of its own. */
  const whole: Record<HereKind, boolean> = {
    checkIn: spot !== undefined,
    note: !rules.isPending && !mustAgree && noteHasSomething && options.ready,
    drop: spot !== undefined && dropHasSomething && mayLeave(dropDraft),
  };
  const uploaded = !photos.busy && !photos.failed;
  const ready =
    left.length > 0 && !long && uploaded && !sending && left.every((kind) => whole[kind]);

  // Closed by the person before the answer: another screen may be in front by then.
  const open = useRef(true);
  useEffect(() => {
    open.current = true;
    return () => {
      open.current = false;
    };
  }, []);
  // Set once everything is made: the screen goes without asking.
  const done = useRef(false);

  const nextOf = {
    checkIn: useNextStep(AFTER.checkedIn),
    note: useNextStep(AFTER.notePosted),
  };
  /** Closes the form with what is said of everything made in it. */
  const finish = () => {
    const { visit, note, noteKept, drop } = made.current;
    const first = !done.current && open.current;
    done.current = true;
    if (first) router.back();
    const centre = visit?.center ?? spot;
    const at = visit?.place
      ? { place: visit.place }
      : spot?.placeId
        ? { place: { id: spot.placeId } }
        : centre
          ? { point: { lat: centre.lat, lng: centre.lng } }
          : {};
    const count = [visit, note ?? noteKept, drop].filter(Boolean).length;
    if (count > 1) say(PLACES_ANSWERS, "here.done", {}, { ...nextOf.checkIn(at) });
    else if (note) say(NOTES_ANSWERS, "toast.posted", {}, { ...nextOf.note(noteThings(note)) });
    else if (noteKept)
      say(
        NOTES_ANSWERS,
        noteKept === "scheduled" ? "toast.scheduled" : "toast.draftSaved",
        {},
        { step: () => router.push("/notes/drafts") },
      );
    else if (drop) {
      say(MAP_ANSWERS, "drops.form.done");
      if (first) router.push(dropPath(drop.id) as Href);
    } else say(PLACES_ANSWERS, "checkIn.done", {}, { ...nextOf.checkIn(at) });
  };

  const keepNoteAs = async (as: NonNullable<Made["noteKept"]>, at?: number) => {
    const kept = await asAccount(async () => {
      await saveDraft(
        queryClient,
        draftClient(),
        "",
        noteContent(options, written),
        at === undefined ? undefined : timestampFromMs(at),
      );
      return true;
    });
    if (kept) made.current.noteKept = as;
    return kept === true;
  };
  const make: Makers = {
    checkIn: async () => {
      const answer = await asAccount(() =>
        placeClient().checkIn({
          where: checkInWhere(spot?.placeId, spot && { lat: spot.lat, lng: spot.lng }),
          message: text.trim(),
          withUserIds: people.map(({ id }) => id),
        }),
      );
      if (!answer) return false;
      made.current.visit = answer.visit;
      for (const queryKey of [
        placeKeys.all,
        historyKeys.all,
        mapKeys.happenings,
        mapKeys.happeningDays,
      ])
        void queryClient.invalidateQueries({ queryKey });
      return true;
    },
    note: async () => {
      if (options.scheduleAt !== undefined) return keepNoteAs("scheduled", options.scheduleAt);
      const note = await asAccount(() =>
        postNote(queryClient, noteClient(), {
          ...noteContent(options, written),
          onMap: options.map.onMap,
          idempotencyKey: options.idempotencyKey,
        }),
      );
      if (note) made.current.note = note;
      return note !== undefined;
    },
    drop: async () => {
      if (!spot) return false;
      const { lat, lng, placeId } = spot;
      const trying = dropAttempt(attempt.current, { lat, lng, placeId }, dropDraft, randomUUID);
      attempt.current = trying;
      const drop = await asAccount((account) =>
        leaveDrop(queryClient, () => account.api.service(geo.DropService), trying),
      );
      if (drop) made.current.drop = drop;
      return drop !== undefined;
    },
  };
  const send = async (making: Makers, which: HereKind[]) => {
    setSending(true);
    const { outcome: after, stopped } = await makeHere(which, outcome, making);
    // Another account took over: nothing of this is told or kept under it.
    if (stopped) return;
    setSending(false);
    setOutcome(after);
    if (which.some((kind) => isMade(after, kind))) keepUnsent(UNSENT, "");
    if (leftToMake(kinds, after).length === 0) finish();
  };
  const keepNote = () => void send({ ...make, note: () => keepNoteAs("draft") }, ["note"]);
  const mayKeepNote =
    noteHasSomething &&
    !mustAgree &&
    !tooLongFor(text, ["note"]) &&
    uploaded &&
    !sending &&
    left.includes("note");

  const [leaving, setLeaving] = useState<{ leave(): void }>();
  // Whatever is not kept is asked about, whatever it was to become. The words wait here.
  const wordsKept = left.length === kinds.length;
  const loses = losesOnLeaving(
    {
      pictures: photos.photos.length,
      stamp,
      people: people.length + dropPeople.length,
      placeFound: place.found || notePlaceSet?.place !== undefined,
      placeTyped: placing,
      poll: options.poll,
      scheduleAt: options.scheduleAt,
    },
    { text, over: warning ? warningText : "", kept: wordsKept },
  );
  useSaysKept(
    () => (touched || rechosen) && wordsKept && text.trim() !== "" && !sending && !done.current,
  );
  useLeaveGuard(loses && !sending && !done.current, (goOn) => {
    if (done.current) goOn();
    // As a note it can also be kept, as from the composer.
    else if (mayKeepNote && options.scheduleAt === undefined && !placing?.trim())
      setLeaving({ leave: goOn });
    else
      void discardsUnsent().then((yes) => {
        if (!yes) return;
        done.current = true;
        keepUnsent(UNSENT, "");
        goOn();
      });
  });

  const refused = left.find((kind) => outcome[kind]);
  /** What stands under the name of a kind: why it is not made, or what it still needs. */
  const status = (kind: HereKind, needs?: string) => {
    const result = outcome[kind];
    return {
      refused: result?.made === false,
      first: refused === kind,
      words:
        result?.made === false ? errorMessage(result.why, { namespace: REFUSED_IN[kind] }) : needs,
    };
  };
  const { noteKept } = made.current;

  const one = kinds.length === 1 ? kinds[0] : undefined;
  const coins = formatCoins(BigInt(giftCoins));
  const gift = giftCoins > 0 && left.includes("drop");
  const submitLabel = refused
    ? t("here.again")
    : one === "checkIn"
      ? t("checkIn.submit")
      : one === "note"
        ? t(
            options.scheduleAt === undefined
              ? "notes:compose.post"
              : "notes:compose.schedule.submit",
          )
        : gift
          ? t(one ? "map:drops.gift.submit" : "here.submitGift", { count: giftCoins, coins })
          : t(one ? "map:drops.form.submit" : "here.submit");
  const textMax = textMaxOf(kinds, outcome, offered);

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="here-form">
      <KeyboardFormWithBar
        contentContainerClassName="gap-5 px-4 pt-4 pb-6"
        bar={
          <View className="border-t border-line bg-surface px-4 py-3">
            {short ? (
              <Button
                testID="drop-gift-buy"
                size="lg"
                variant="lime"
                block
                onPress={() => router.push("/wallet/buy")}
              >
                {t("map:drops.gift.buy")}
              </Button>
            ) : (
              <Button
                testID="here-submit"
                size="lg"
                block
                disabled={!ready}
                loading={sending}
                onPress={() => void send(make, left)}
              >
                {submitLabel}
              </Button>
            )}
          </View>
        }
      >
        {restored && (
          <Notice
            testID="here-restored"
            tone="good"
            action={
              <Pressable
                testID="here-restored-discard"
                accessibilityRole="button"
                onPress={() => {
                  words.clear();
                  options.forget();
                  setRestored(false);
                  setWanted([context.kind]);
                  keepUnsent(UNSENT, "");
                }}
                className="min-h-11 justify-center self-start"
              >
                <Text className="text-sm font-bold text-brand">
                  {t("notes:compose.discardDraft")}
                </Text>
              </Pressable>
            }
          >
            {t("notes:compose.draftRestored")}
          </Notice>
        )}

        <HerePlaceField place={place} />

        <Field
          label={t("checkIn.message")}
          hint={textMax ? t("here.textMax", { count: textMax }) : undefined}
          error={long && t(`here.tooLong.${long}`, { count: HERE_TEXT_MAX[long] })}
        >
          <View
            className={`rounded-control border-2 bg-surface px-4 py-1 ${long ? "border-danger" : "border-line"}`}
          >
            <NoteWords
              words={words}
              plain={!chosen("note")}
              testID="here-text"
              accessibilityLabel={t("checkIn.message")}
              placeholder={t("checkIn.messagePlaceholder")}
              className="min-h-[72px]"
            />
            <Pressable
              testID="here-add-emoji"
              accessibilityRole="button"
              accessibilityLabel={tm("emoji.pick")}
              onPress={() => setPickingEmoji(true)}
              className="-mr-2 size-11 items-center justify-center self-end"
            >
              <Smile color={colors["word-brand"]} size={22} />
            </Pressable>
          </View>
        </Field>

        <View className="gap-1.5">
          <Attached
            testID="here"
            photos={photos}
            addPhoto={t("notes:compose.addMedia")}
            everyone={chosen("note") ? options.everyone : undefined}
            stamp={{
              value: stamp,
              onChange: setStamp,
              add: t("notes:compose.addStamp"),
              remove: t("notes:compose.removeStamp"),
            }}
          />
          <Text className="px-1 text-xs text-ink-faint">
            {t("here.picturesHint", { count: DROP_PICTURES_MAX })}
          </Text>
        </View>

        <View className="gap-1.5">
          <PeopleField
            testID="here-with"
            label={t("checkIn.with")}
            title={t("checkIn.with")}
            limit={MAX_WITH}
            picked={people}
            onChange={setPeople}
          />
          <Text className="px-1 text-xs text-ink-faint">{t("here.withHint")}</Text>
        </View>

        <Field
          label={t("here.becomes")}
          hint={offered.length < HERE_KINDS.length ? t("here.onlyCheckIn") : undefined}
          error={undefined}
        >
          <View className="flex-row flex-wrap gap-2">
            {HERE_KINDS.map((kind) => (
              <FilterChip
                key={kind}
                testID={`here-kind-${kind}`}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: chosen(kind) }}
                active={chosen(kind)}
                disabled={sending || !offered.includes(kind) || isMade(outcome, kind)}
                leading={
                  <View style={{ opacity: chosen(kind) ? 1 : 0 }}>
                    <Check color={colors["on-brand"]} size={16} strokeWidth={3} />
                  </View>
                }
                label={t(`here.kinds.${kind}`)}
                onPress={() => {
                  setWanted(withKind(wanted, kind));
                  setRechosen(true);
                }}
              />
            ))}
          </View>
        </Field>

        {chosen("checkIn") && (
          <Kind
            kind="checkIn"
            made={isMade(outcome, "checkIn") ? t("checkIn.done") : undefined}
            {...status("checkIn")}
          >
            <Text className="text-sm text-ink-soft">{t("checkIn.audience")}</Text>
          </Kind>
        )}

        {chosen("note") && (
          <Kind
            kind="note"
            made={
              isMade(outcome, "note")
                ? t(
                    noteKept
                      ? noteKept === "scheduled"
                        ? "notes:toast.scheduled"
                        : "notes:toast.draftSaved"
                      : "notes:toast.posted",
                  )
                : undefined
            }
            {...status("note", noteHasSomething || mustAgree ? undefined : t("here.empty"))}
          >
            {rules.isPending ? (
              <Spinner />
            ) : mustAgree && rules.data ? (
              <View testID="note-rules" className="gap-3">
                <RulesText rules={rules.data} />
                <RulesButtons
                  rules={rules.data}
                  onLater={() => setWanted(withKind(wanted, "note"))}
                />
              </View>
            ) : (
              <>
                <NoteAudience options={options} />
                <View className="flex-row flex-wrap items-center gap-1">
                  <NoteTools
                    options={options}
                    placed={Boolean(notePlace) || placing !== undefined}
                    onPlace={() => setPlacing("")}
                  />
                </View>
                <WarningField options={options} />
                {photos.photos.map(({ key, kind, uri }, index) => (
                  <View key={key} className="flex-row items-center gap-3">
                    <View className="size-20 overflow-hidden rounded-2xl bg-surface-3">
                      {kind === "video" ? (
                        <VideoStill uri={uri} />
                      ) : (
                        <Image source={uri} contentFit="cover" style={{ flex: 1 }} />
                      )}
                    </View>
                    <View className="min-w-0 flex-1 gap-1">
                      <PhotoFields options={options} photo={key} index={index} />
                    </View>
                  </View>
                ))}
                <NoteExtras
                  options={options}
                  place={notePlace}
                  onPlace={(next) => setNotePlace({ place: next })}
                  placing={placing}
                  onPlacing={setPlacing}
                />
                <NoteSwitches options={options} />
                {options.scheduleAt === undefined && (
                  <View className="items-start">
                    <Button
                      testID="here-keep-note"
                      variant="ghost"
                      size="sm"
                      disabled={!mayKeepNote}
                      onPress={keepNote}
                    >
                      {t("here.keepNote")}
                    </Button>
                  </View>
                )}
              </>
            )}
          </Kind>
        )}

        {chosen("drop") && (
          <Kind
            kind="drop"
            made={isMade(outcome, "drop") ? t("map:drops.form.done") : undefined}
            {...status("drop", dropHasSomething ? undefined : t("here.empty"))}
          >
            <Section onSheet>
              <AudienceField<Whom>
                testID="here-whom"
                offer={DROP_FOR}
                value={whom}
                onChange={(value) => {
                  // The people given for all of it are who a drop for chosen people starts with.
                  if (value === "people" && dropPeople.length === 0) setDropPeople(people);
                  setWhom(value);
                }}
                note={t("map:drops.form.opens")}
                circle={{ id: circleId, onChange: setCircleId }}
                people={
                  <PeopleField
                    testID="here-whom-friend"
                    addLabel={t("map:drops.form.choose")}
                    title={t("map:drops.form.chooseTitle")}
                    limit={DROP_PEOPLE_MAX}
                    picked={dropPeople}
                    onChange={setDropPeople}
                  />
                }
              />
            </Section>
            <GiftFields
              coins={giftCoins}
              shares={giftShares}
              short={short}
              onCoins={setGiftCoins}
              onShares={setGiftShares}
            />
            <Text className="text-xs leading-5 text-ink-soft">{t("map:drops.form.told")}</Text>
          </Kind>
        )}
      </KeyboardFormWithBar>
      <EmojiPicker
        visible={pickingEmoji}
        onPick={words.insertEmoji}
        onClose={() => setPickingEmoji(false)}
      />
      <LeaveQuestion asked={leaving !== undefined}>
        <ActionSheet
          visible={leaving !== undefined}
          title={tm("notes.leaveTitle")}
          actions={[
            {
              key: "discard",
              label: t("notes:compose.discardDraft"),
              destructive: true,
              onPress: () => {
                done.current = true;
                keepUnsent(UNSENT, "");
                leaving?.leave();
              },
            },
            { key: "draft", label: t("here.keepNote"), onPress: keepNote },
            { key: "keep", label: tm("notes.keepWriting"), onPress: () => {} },
          ]}
          onClose={() => setLeaving(undefined)}
        />
      </LeaveQuestion>
    </SafeAreaView>
  );
}

/** What one kind has of its own: who sees it and what only it carries; once it is made, that it is. */
function Kind({
  kind,
  made,
  refused,
  first,
  words,
  children,
}: {
  kind: HereKind;
  made: string | undefined;
  refused: boolean;
  /** The first of those refused: brought into view. */
  first: boolean;
  words: string | undefined;
  children: ReactNode;
}) {
  const { t } = useTranslation("places");
  const { colors } = useTheme();
  const frame = useRef<Part>(null);
  const reveal = useContext(Reveal);
  useEffect(() => {
    if (first && frame.current) reveal(frame.current);
  }, [first, words]);
  return (
    <View
      ref={frame}
      collapsable={false}
      testID={`here-${kind}`}
      className="gap-3 rounded-card border-2 border-line p-4"
    >
      <View className="gap-1">
        <Heading level={3}>{t(`here.kinds.${kind}`)}</Heading>
        {made ? (
          <View testID={`here-${kind}-made`} className="flex-row items-center gap-2">
            <Check color={colors["word-success"]} size={16} strokeWidth={3} />
            <Text
              accessibilityLiveRegion="polite"
              className="shrink text-sm font-bold text-success"
            >
              {made}
            </Text>
          </View>
        ) : (
          <FieldMessage hint={refused ? undefined : words} error={refused ? words : undefined} />
        )}
      </View>
      {!made && children}
    </View>
  );
}
