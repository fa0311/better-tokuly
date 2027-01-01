import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { type common, errorReason, geo, maxItems, media } from "@tokuly/api";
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
import { dropPath, mapKeys } from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import { losesOnLeaving, type NotePlace, notesKeys } from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { checkInWhere } from "@tokuly/core/places";
import { PLACES_ANSWERS } from "@tokuly/core/places/answers";
import { formatCoins } from "@tokuly/core/wallet";
import { Check, ImagePlus, Sticker, X } from "lucide-react";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { AudienceField } from "#/components/audience-field";
import { PeopleField, PeoplePicker } from "#/components/people-picker";
import { Heading } from "#/components/ui/block";
import { Button, buttonLook } from "#/components/ui/button";
import { FilterChip } from "#/components/ui/choice-chips";
import { Dialog } from "#/components/ui/dialog";
import { FieldMessage } from "#/components/ui/field";
import { Notice } from "#/components/ui/notice";
import { UnsentChoices } from "#/components/unsent-choices";
import { useNextStep } from "#/features/engagement/next-step";
import { dropClient } from "#/features/map/data";
import { GiftFields, useGiftChoice } from "#/features/map/drops/gift";
import { useMapUi } from "#/features/map/ui-store";
import { useAddMedia, videoLimitOf } from "#/features/media";
import { discardDraft, saveDraft, useNoteDraft } from "#/features/notes/drafts";
import {
  keepWritten,
  NoteExtras,
  NotePlaceField,
  NoteSwitches,
  NoteTools,
  PictureFields,
  postWritten,
  useNamed,
  useNoteOptions,
  WarningField,
} from "#/features/notes/note-options";
import { NoteEmojiButton, NoteWords, type NoteWordsHandle } from "#/features/notes/note-words";
import { RulesAgreement, useNoteRules } from "#/features/notes/rules";
import { UploadTile, useUploads } from "#/features/notes/uploads";
import { placeClient } from "#/features/places/api";
import { StampImage, StampPicker } from "#/features/stamps";
import { useErrorWords } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { HerePlaceField, useHerePlace } from "./place";
import { closeHere, type HereContext } from "./store";

const MAX_WITH = maxItems(geo.CheckInRequestSchema, "withUserIds") ?? Number.POSITIVE_INFINITY;
/** As many pictures as a note takes, the kind that takes most. */
const PICTURES_MAX = 10;
/** The words of this form that were not sent, among the kept ones of the composer. */
const UNSENT = draftKey.here;

/** What was made in this opening, for what is said at the end. */
interface Made {
  visit?: geo.Visit;
  note?: Parameters<typeof noteThings>[0];
  /** What the note became, where that is not a post. */
  noteKept?: "draft" | "scheduled";
  drop?: geo.Drop;
}

const TILE = "size-20 shrink-0 rounded-2xl";
const ADD =
  "pressable grid place-items-center border-2 border-dashed border-line text-ink-soft hover:border-ink-faint hover:text-ink";

/**
 * "I'm here": the place, a text, pictures, a stamp and people once, then what it becomes. The
 * kinds are made one after another by the calls each has always had; one that fails is offered
 * again, and what was made stays.
 */
export function HereForm({ context, user }: { context: HereContext; user: common.UserSummary }) {
  const { t } = useTranslation(["places", "map", "notes"]);
  const errorWords = useErrorWords();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const router = useRouter();
  const textMessage = useId();

  // As it was at the opening: what is typed from then on is kept there too.
  const [draft] = useState(useNoteDraft(user.id, UNSENT));
  const [restored, setRestored] = useState(Boolean(draft));
  const [touched, setTouched] = useState(false);
  const [text, setText] = useState(draft?.text ?? "");
  const words = useRef<NoteWordsHandle>(null);
  const [stamp, setStamp] = useState<common.StampRef>();
  const [people, setPeople] = useState<common.UserSummary[]>([]);
  const place = useHerePlace(context.spot);
  const spot = place.current?.spot;

  const [wanted, setWanted] = useState<HereKind[]>(() => keptKinds(draft?.kinds) ?? [context.kind]);
  const offered = kindsAt(spot);
  const kinds = wanted.filter((kind) => offered.includes(kind));
  const [outcome, setOutcome] = useState<HereOutcome>({});
  const [sending, setSending] = useState(false);
  const made = useRef<Made>({});
  const left = leftToMake(kinds, outcome);
  const chosen = (kind: HereKind) => kinds.includes(kind);

  // What the note has of its own.
  const options = useNoteOptions({
    draft,
    people: people.map(({ id }) => id),
    onTouched: () => setTouched(true),
  });
  const rules = useNoteRules(chosen("note"));
  const mustAgree = left.includes("note") && !rules.data?.agreed;
  const [notePlaceSet, setNotePlace] = useState<{ place: NotePlace | undefined }>();
  const [placeTyped, setPlaceTyped] = useState<string>();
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

  const uploads = useUploads({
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
    maxItems: PICTURES_MAX,
    videoAlone: true,
  });
  const attached = uploads.uploads.length;
  const adding = useAddMedia({
    rules: {
      kinds: attached > 0 ? ["image"] : ["image", "video"],
      max: uploads.canAdd ? PICTURES_MAX - attached : 0,
      maxVideoSeconds: videoLimitOf(media.AssetPurpose.NOTE_VIDEO),
    },
    onAdd: uploads.add,
    testId: "here-files",
  });

  const keep = () => {
    saveDraft(user.id, UNSENT, { text, ...options.kept, kinds: wanted });
  };
  // The words are kept as people type, a moment after they pause.
  useEffect(() => {
    if (!touched) return;
    const timer = setTimeout(keep, 500);
    return () => clearTimeout(timer);
  });
  // Once a kind is made the words are no draft of the next opening.
  const wordsKept = left.length === kinds.length;
  const loses = losesOnLeaving(
    {
      pictures: attached,
      stamp,
      people: people.length + dropPeople.length,
      placeFound: place.found || notePlaceSet?.place !== undefined,
      placeTyped,
      poll: options.poll,
      scheduleAt: options.scheduleAt,
    },
    { text, over: options.contentWarning ? options.warningText : "", kept: wordsKept },
  );
  const close = () => {
    // Asked about and given up (`UnsentChoices`), or made already.
    if (loses || !wordsKept) discardDraft(user.id, UNSENT);
    else if (touched) {
      keep();
      if (text.trim()) say(NOTES_ANSWERS, "compose.draftSaved");
    }
    closeHere();
  };

  const written = {
    text,
    uploads: uploads.uploads,
    stamp,
    place: notePlace,
  };
  const dropDraft: DropDraft = {
    text,
    stampId: stamp?.id,
    pictureAssetIds: uploads.uploads.flatMap(({ assets }) => assets[media.AssetPurpose.DROP] ?? []),
    whom,
    circleId,
    peopleIds: dropPeople.map(({ id }) => id),
    giftCoins,
    giftShares,
  };

  const long = tooLongFor(text, left);
  const something = text.trim() !== "" || attached > 0 || stamp !== undefined;
  const dropHasSomething =
    text.trim() !== "" ||
    stamp !== undefined ||
    uploads.uploads.some(({ kind }, index) => carriedBy(kind, index).includes("drop"));
  /** Whether each has what it needs of its own. */
  const whole: Record<HereKind, boolean> = {
    checkIn: spot !== undefined,
    note: !mustAgree && (something || options.poll !== undefined) && options.ready,
    drop:
      spot !== undefined &&
      dropHasSomething &&
      mayLeave({ ...dropDraft, text: text || (dropHasSomething ? "…" : "") }),
  };
  const ready =
    left.length > 0 && !long && !uploads.busy && !sending && left.every((kind) => whole[kind]);

  const next = {
    checkIn: useNextStep(AFTER.checkedIn),
    note: useNextStep(AFTER.notePosted),
  };
  /** Closes the form with what is said of everything made in it. */
  const finish = () => {
    discardDraft(user.id, UNSENT);
    closeHere();
    const { visit, note, noteKept, drop } = made.current;
    const count = [visit, note ?? noteKept, drop].filter(Boolean).length;
    const at = visit?.place
      ? { place: visit.place }
      : spot?.placeId
        ? { place: { id: spot.placeId } }
        : visit?.center || spot
          ? { point: { lat: (visit?.center ?? spot!).lat, lng: (visit?.center ?? spot!).lng } }
          : {};
    if (count > 1) say(PLACES_ANSWERS, "here.done", {}, { ...next.checkIn(at) });
    else if (visit) say(PLACES_ANSWERS, "checkIn.done", {}, { ...next.checkIn(at) });
    else if (note) say(NOTES_ANSWERS, "toast.posted", {}, { ...next.note(noteThings(note)) });
    else if (noteKept)
      say(
        NOTES_ANSWERS,
        noteKept === "scheduled" ? "toast.scheduled" : "toast.draftSaved",
        {},
        { step: () => void navigate({ to: "/notes/drafts" }) },
      );
    else if (drop) {
      say(MAP_ANSWERS, "drops.form.done");
      // On the map it opens where it lies; from any other page the map is gone to.
      if (router.state.location.pathname === "/map")
        useMapUi.getState().open({ kind: "drop", id: drop.id });
      else void navigate({ href: dropPath(drop.id) });
    }
  };

  const make: Record<HereKind, () => Promise<boolean>> = {
    checkIn: async () => {
      const { visit } = await placeClient().checkIn({
        where: checkInWhere(spot?.placeId, spot && { lat: spot.lat, lng: spot.lng }),
        message: text.trim(),
        withUserIds: people.map(({ id }) => id),
      });
      made.current.visit = visit;
      void queryClient.invalidateQueries({ queryKey: ["geo"] });
      void queryClient.invalidateQueries({ queryKey: mapKeys.happenings });
      void queryClient.invalidateQueries({ queryKey: mapKeys.happeningDays });
      return true;
    },
    note: async () => {
      if (options.scheduleAt) {
        await keepWritten(queryClient, options, written, options.scheduleAt);
        made.current.noteKept = "scheduled";
        return true;
      }
      try {
        made.current.note = await postWritten(queryClient, options, written);
      } catch (error) {
        // The rules changed since they were agreed to: the agreement comes up again.
        if (errorReason(error) === "RULES_NOT_ACCEPTED")
          void queryClient.invalidateQueries({ queryKey: notesKeys.rules });
        throw error;
      }
      return true;
    },
    drop: async () => {
      if (!spot) return false;
      const { lat, lng, placeId } = spot;
      attempt.current = dropAttempt(attempt.current, { lat, lng, placeId }, dropDraft, () =>
        crypto.randomUUID(),
      );
      made.current.drop = await leaveDrop(queryClient, dropClient, attempt.current);
      return true;
    },
  };
  const send = async (making: Record<HereKind, () => Promise<boolean>>, which: HereKind[]) => {
    setSending(true);
    const { outcome: after } = await makeHere(which, outcome, making);
    setSending(false);
    setOutcome(after);
    if (leftToMake(kinds, after).length === 0) finish();
  };
  const submit = () => {
    if (ready) void send(make, left);
  };
  const mayKeepNote =
    left.includes("note") &&
    !mustAgree &&
    !options.scheduleOpen &&
    !sending &&
    !uploads.busy &&
    tooLongFor(text, ["note"]) === undefined &&
    (something || options.poll !== undefined);
  const keepNote = () =>
    void send(
      {
        ...make,
        note: async () => {
          await keepWritten(queryClient, options, written);
          made.current.noteKept = "draft";
          return true;
        },
      },
      ["note"],
    );

  const again = left.find((kind) => outcome[kind]);
  /** What stands under the name of a kind: that it is made, why it is not, or what it still needs. */
  const status = (kind: HereKind, needs: string | undefined): Status => {
    const result = outcome[kind];
    if (result && !result.made)
      return {
        failed: true,
        first: again === kind,
        words: errorWords.message(result.why, {
          namespace: kind === "note" ? "notes" : kind === "drop" ? "map" : "places",
        }),
      };
    return { failed: false, first: false, words: needs };
  };
  const madeWords: Record<HereKind, string> = {
    checkIn: t("places:checkIn.done"),
    note: t(
      made.current.noteKept === "scheduled"
        ? "notes:toast.scheduled"
        : made.current.noteKept
          ? "notes:toast.draftSaved"
          : "notes:toast.posted",
    ),
    drop: t("map:drops.form.done"),
  };

  const one = kinds.length === 1 ? kinds[0] : undefined;
  const submitLabel = again
    ? t("here.again")
    : one === "checkIn"
      ? t("checkIn.submit")
      : one === "note"
        ? t(options.scheduleOpen ? "notes:compose.schedule.submit" : "notes:compose.post")
        : giftCoins > 0 && chosen("drop")
          ? one
            ? t("map:drops.gift.submit", {
                count: giftCoins,
                coins: formatCoins(BigInt(giftCoins)),
              })
            : t("here.submitGift", { count: giftCoins, coins: formatCoins(BigInt(giftCoins)) })
          : one
            ? t("map:drops.form.submit")
            : t("here.submit");
  const textMax = textMaxOf(kinds, outcome, offered);

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && close()}
      dismissible={!sending}
      title={t("here.title")}
      className="sm:w-[min(36rem,calc(100vw-2rem))]"
      footer={
        short ? (
          <Link to="/wallet/buy" className={buttonLook({ variant: "lime" })}>
            {t("map:drops.gift.buy")}
          </Link>
        ) : (
          <Button disabled={!ready} loading={sending} onClick={submit} data-testid="here-submit">
            {submitLabel}
          </Button>
        )
      }
    >
      <div
        data-testid="here-form"
        className="flex flex-col gap-4"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          adding.add(event.dataTransfer.files);
        }}
      >
        <UnsentChoices
          changed={loses}
          keep={
            mayKeepNote && !placeTyped?.trim()
              ? { label: t("here.keepNote"), run: keepNote }
              : undefined
          }
        />
        {restored && (
          <Notice
            tone="good"
            action={
              <button
                type="button"
                className="shrink-0 rounded-full px-2 py-0.5 text-brand hover:underline"
                onClick={() => {
                  setText("");
                  options.forget();
                  setRestored(false);
                  setWanted([context.kind]);
                  discardDraft(user.id, UNSENT);
                }}
              >
                {t("notes:compose.discardDraft")}
              </button>
            }
          >
            {t("notes:compose.draftRestored")}
          </Notice>
        )}

        <HerePlaceField place={place} />

        <div className="flex flex-col gap-1.5">
          <NoteWords
            ref={words}
            corner={<NoteEmojiButton words={words} />}
            text={text}
            label={t("checkIn.message")}
            placeholder={t("checkIn.messagePlaceholder")}
            plain={!chosen("note")}
            invalid={long !== undefined}
            describedBy={textMessage}
            onChange={(value) => {
              setText(value);
              setTouched(true);
            }}
            onFiles={adding.add}
            onSubmit={submit}
            className="rounded-control border-2 border-line bg-surface px-4 focus:border-brand aria-invalid:border-danger"
          />
          <FieldMessage
            id={textMessage}
            hint={textMax ? t("here.textMax", { count: textMax }) : undefined}
            error={long && t(`here.tooLong.${long}`, { count: HERE_TEXT_MAX[long] })}
          />
        </div>

        <div>
          <div className="scrollbar-none flex gap-2 overflow-x-auto pb-1">
            {uploads.uploads.map((upload) => (
              <UploadTile
                key={upload.key}
                upload={upload}
                onRemove={() => uploads.remove(upload.key)}
                onRetry={() => uploads.retry(upload.key)}
                everyone={chosen("note") ? options.everyone : undefined}
                className={TILE}
              />
            ))}
            {uploads.canAdd && (
              <button
                type="button"
                onClick={adding.open}
                aria-label={t("notes:compose.addMedia")}
                className={`${TILE} ${ADD}`}
              >
                <ImagePlus className="size-6" />
              </button>
            )}
            {stamp ? (
              <span className={`${TILE} relative bg-surface-2 p-2`} data-testid="here-stamp">
                <StampImage stamp={stamp} />
                <button
                  type="button"
                  aria-label={t("notes:compose.removeStamp")}
                  onClick={() => setStamp(undefined)}
                  className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-full bg-black/65 text-white hover:bg-black/85"
                >
                  <X className="size-4" />
                </button>
              </span>
            ) : (
              <StampPicker
                onPick={setStamp}
                trigger={
                  <button
                    type="button"
                    aria-label={t("notes:compose.addStamp")}
                    className={`${TILE} ${ADD}`}
                  >
                    <Sticker className="size-6" />
                  </button>
                }
              />
            )}
          </div>
          {adding.node}
          <p className="mt-1 px-1 text-xs text-ink-faint">
            {t("here.picturesHint", { count: DROP_PICTURES_MAX })}
          </p>
        </div>

        <div>
          <PeopleField
            label={t("checkIn.with")}
            title={t("checkIn.with")}
            limit={MAX_WITH}
            picked={people}
            onChange={setPeople}
          />
          <p className="mt-1.5 px-1 text-xs text-ink-faint">{t("here.withHint")}</p>
        </div>

        <fieldset className="min-w-0">
          <legend className="px-1 text-sm font-bold text-ink-soft">{t("here.becomes")}</legend>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {HERE_KINDS.map((kind) => (
              <FilterChip
                key={kind}
                data-testid={`here-kind-${kind}`}
                active={chosen(kind)}
                disabled={!offered.includes(kind) || isMade(outcome, kind)}
                sending={sending}
                onClick={() => {
                  setWanted(withKind(wanted, kind));
                  setTouched(true);
                }}
                className="disabled:cursor-default disabled:opacity-50 aria-disabled:cursor-default aria-disabled:opacity-50"
              >
                <Check
                  className={`size-4 ${chosen(kind) ? "" : "invisible"}`}
                  strokeWidth={3}
                  aria-hidden
                />
                {t(`here.kinds.${kind}`)}
              </FilterChip>
            ))}
          </div>
          <p className="mt-1.5 min-h-4 px-1 text-xs text-ink-faint">
            {offered.length < HERE_KINDS.length && t("here.onlyCheckIn")}
          </p>
        </fieldset>

        {chosen("checkIn") && (
          <Part
            kind="checkIn"
            made={isMade(outcome, "checkIn") ? madeWords.checkIn : undefined}
            {...status("checkIn", undefined)}
          >
            <p className="text-sm text-ink-soft">{t("checkIn.audience")}</p>
          </Part>
        )}

        {chosen("note") && (
          <Part
            kind="note"
            made={isMade(outcome, "note") ? madeWords.note : undefined}
            {...status(
              "note",
              something || options.poll || mustAgree ? undefined : t("here.empty"),
            )}
          >
            {mustAgree ? (
              <RulesAgreement read={rules} onCancel={() => setWanted(withKind(wanted, "note"))} />
            ) : (
              <>
                <NoteTools
                  options={options}
                  placed={Boolean(notePlace) || placeTyped !== undefined}
                  onPlace={() => setPlaceTyped("")}
                />
                <WarningField options={options} />
                {uploads.uploads.map((upload) => (
                  <div key={upload.key} className="mt-3 flex items-center gap-3">
                    {upload.kind === "image" && (
                      <img
                        src={upload.previewUrl}
                        alt=""
                        className="size-14 shrink-0 rounded-xl object-cover"
                      />
                    )}
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <PictureFields options={options} picture={upload.key} />
                    </div>
                  </div>
                ))}
                <NotePlaceField
                  place={notePlace}
                  onChange={(value) => setNotePlace({ place: value })}
                  typing={placeTyped}
                  onTyping={setPlaceTyped}
                />
                <NoteExtras options={options} />
                <NoteSwitches options={options} />
                {!options.scheduleOpen && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-2"
                    disabled={!mayKeepNote}
                    onClick={keepNote}
                  >
                    {t("here.keepNote")}
                  </Button>
                )}
              </>
            )}
          </Part>
        )}

        {chosen("drop") && (
          <Part
            kind="drop"
            made={isMade(outcome, "drop") ? madeWords.drop : undefined}
            {...status("drop", dropHasSomething ? undefined : t("here.empty"))}
          >
            <div className="flex flex-col gap-4">
              <AudienceField
                offer={DROP_FOR}
                value={whom}
                onChange={(value: Whom) => {
                  // The people given for all of it are who a drop for chosen people starts with.
                  if (value === "people" && dropPeople.length === 0) setDropPeople(people);
                  setWhom(value);
                }}
                note={t("map:drops.form.opens")}
                circle={{ id: circleId, onChange: setCircleId }}
                people={
                  <PeoplePicker
                    picked={dropPeople}
                    onChange={setDropPeople}
                    limit={DROP_PEOPLE_MAX}
                    className="max-h-64 overflow-y-auto"
                  />
                }
              />
              <GiftFields
                coins={giftCoins}
                shares={giftShares}
                short={short}
                onCoins={setGiftCoins}
                onShares={setGiftShares}
              />
              <p className="text-xs leading-relaxed text-ink-soft">{t("map:drops.form.told")}</p>
            </div>
          </Part>
        )}
      </div>
    </Dialog>
  );
}

interface Status {
  failed: boolean;
  /** The first of those that failed: brought into view. */
  first: boolean;
  words: string | undefined;
}

/** What one kind has of its own: who sees it and what only it carries; once it is made, that it is. */
function Part({
  kind,
  made,
  failed,
  first,
  words,
  children,
}: Status & { kind: HereKind; made: string | undefined; children: ReactNode }) {
  const { t } = useTranslation("places");
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    if (first) section.current?.scrollIntoView({ block: "nearest" });
  }, [first, words]);
  return (
    <section
      ref={section}
      data-testid={`here-${kind}`}
      data-made={made !== undefined}
      className="min-w-0 rounded-card border-2 border-line p-4"
    >
      <Heading level={3}>{t(`here.kinds.${kind}`)}</Heading>
      {made ? (
        <p role="status" className="flex items-center gap-2 text-sm font-bold text-success">
          <Check className="size-4" strokeWidth={3} />
          {made}
        </p>
      ) : (
        <>
          <p
            role={failed ? "alert" : undefined}
            className={`mb-1 min-h-5 text-xs ${failed ? "font-bold text-danger" : "text-ink-faint"}`}
          >
            {words}
          </p>
          {children}
        </>
      )}
    </section>
  );
}
