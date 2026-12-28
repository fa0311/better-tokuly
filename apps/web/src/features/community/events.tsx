import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { community, media } from "@tokuly/api";
import {
  communityKeys,
  type EventDraft,
  eventFields,
  imageUrl,
  placesLeft,
  THREAD_TITLE_LENGTH,
} from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import {
  communityTitleRule,
  EVENT_ADDRESS_MAX,
  EVENT_CAPACITY_MAX,
  EVENT_DESCRIPTION_MAX,
  EVENT_FIELD_OF_REASON,
  EVENT_PLACE_MAX,
  eventAddressRule,
  eventCapacityRule,
  eventDescriptionRule,
  eventPlaceRule,
  eventTimesProblem,
  eventUrlRule,
} from "@tokuly/core/community/rules";
import { minuteClock } from "@tokuly/core/format";
import { formatterLocale } from "@tokuly/i18n/language";
import { MapPin, Video } from "lucide-react";
import { Suspense, useState } from "react";
import { onDemand } from "#/components/on-demand";
import { usePictureUpload } from "#/components/picture-upload";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { LoadMore } from "#/components/ui/load-more";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { SwitchRow } from "#/components/ui/switch";
import { Nothing } from "#/features/create/nothing";
import { EmojiText } from "#/features/emoji";
import { noteMade } from "#/features/engagement/next-step";
import { type MediaRules, useAddMedia } from "#/features/media";
import { PickPlaceDialog } from "#/features/places/find-place";
import { useAccountTimeZone, zonedTime } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { eventClient, NS, useEvents } from "./api";
import { useMakeHere } from "./community-actions";
import { EventActionRow } from "./event-actions";
import { useWhen } from "./parts";
import type { LatLng } from "./place-picker";

/** An event's cover, shown 3:1 above it. */
const COVER: MediaRules = { kinds: ["image"], max: 1, aspect: 3 };

const PlacePicker = onDemand(
  () => import("./place-picker").then((module) => module.default),
  "notice",
);
const A = community.AttendanceStatus;

/** How many places an event with a limit has left; nothing for one that takes everybody. */
export function PlacesChip({ event }: { event: community.CalendarEvent }) {
  const { t } = useTranslation(NS);
  const left = placesLeft(event);
  if (left === undefined) return null;
  return left > 0 ? (
    <Chip>{t("event.placesLeft", { count: left })}</Chip>
  ) : (
    <Chip className="bg-sun text-[#17122b]">{t("event.full")}</Chip>
  );
}

/** "行く" / "キャンセル待ち 2番目" … the viewer's own answer as a chip; nothing when they have not answered. */
export function MyAnswerChip({ event }: { event: community.CalendarEvent }) {
  const { t } = useTranslation(NS);
  const viewer = event.viewer;
  switch (viewer?.status) {
    case A.GOING:
      return <Chip className="bg-lime text-[#17122b]">{t("event.status.going")}</Chip>;
    case A.WAITLISTED:
      return (
        <Chip className="bg-sun text-[#17122b]">
          {t("event.status.waitlisted", { position: viewer.waitlistPosition })}
        </Chip>
      );
    case A.INTERESTED:
      return <Chip className="bg-sky text-[#17122b]">{t("event.status.interested")}</Chip>;
    default:
      return null;
  }
}

/** An event in a list: the date as a tear-off calendar leaf, then what, where and how full, and what can be done with it. */
export function EventCard({
  event,
  handle,
  community: c,
  named,
}: {
  event: community.CalendarEvent;
  handle: string;
  /** The event's community, which decides what the viewer can do; a list may not hold it yet. */
  community?: community.Community;
  /** Says which community it is, in lists that mix them. */
  named?: boolean;
}) {
  const { t, i18n } = useTranslation(NS);
  const when = useWhen();
  const zone = useAccountTimeZone();
  const startMs = Number(event.startsAt?.seconds ?? 0n) * 1000;
  const start = new Date(startMs);
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(formatterLocale(i18n.language, Intl.DateTimeFormat), {
      timeZone: zone,
      ...options,
    }).format(start);
  return (
    <div className="rounded-card bg-surface">
      <Link
        to="/g/$handle/events/$eventId"
        params={{ handle, eventId: event.id }}
        className={cn(
          "flex gap-3 rounded-card p-4 transition-colors hover:bg-surface-2",
          event.cancelled && "opacity-70",
        )}
      >
        <div className="sticker-sm grid h-16 w-14 shrink-0 place-items-center rounded-2xl bg-surface text-center leading-none">
          <div>
            <div className="text-[11px] font-black text-pink">{part({ month: "short" })}</div>
            <div className="text-2xl font-black">
              {part({ day: "numeric" }).replace(/\D+$/, "")}
            </div>
            <div className="text-[11px] font-bold text-ink-soft">{part({ weekday: "short" })}</div>
          </div>
        </div>
        <div className="min-w-0 flex-1">
          {named && c && (
            <p className="truncate text-xs font-black text-brand">
              <EmojiText text={c.name} />
            </p>
          )}
          <p
            className={cn("break-words font-black leading-snug", event.cancelled && "line-through")}
          >
            <EmojiText text={event.title} />
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-ink-soft">
            <span>{when(startMs, { date: false })}</span>
            <span className="inline-flex min-w-0 items-center gap-1">
              {event.online ? <Video className="size-3.5" /> : <MapPin className="size-3.5" />}
              <span className="truncate">
                {event.online ? t("event.online") : event.place?.name}
              </span>
            </span>
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {event.cancelled ? (
              <Chip className="bg-coral text-white">{t("event.cancelled")}</Chip>
            ) : (
              <>
                <MyAnswerChip event={event} />
                <Chip>{t("event.going", { count: event.goingCount })}</Chip>
                <PlacesChip event={event} />
              </>
            )}
          </div>
        </div>
      </Link>
      {c && <EventActionRow event={event} community={c} className="px-4 pb-4" />}
    </div>
  );
}

/** The community's calendar: what is coming and what is over. */
export function EventsTab({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  const [past, setPast] = useState(false);
  const events = useEvents(c.id, past);
  const make = useMakeHere(c, "event");
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <ChoiceChips
          label={t("common:choose.show")}
          options={[
            { value: "upcoming", label: t("event.upcoming") },
            { value: "past", label: t("event.past") },
          ]}
          value={past ? "past" : "upcoming"}
          onChange={(next) => setPast(next === "past")}
        />
      </div>
      <div className="mt-3 flex flex-col gap-2">
        {events.isPending ? (
          <Skeleton className="h-24" />
        ) : events.items?.length === 0 ? (
          past ? (
            <EmptyState emoji="🗓️" title={t("event.emptyPast")} />
          ) : make ? (
            <Nothing of="communityEvents" {...make} />
          ) : (
            <EmptyState emoji="🗓️" title={t("event.empty")} body={t("event.emptyBody")} />
          )
        ) : (
          <>
            {events.items?.map((event) => (
              <EventCard key={event.id} event={event} handle={c.handle} community={c} />
            ))}
            <LoadMore query={events} />
          </>
        )}
      </div>
    </div>
  );
}

const clock = (minute: number) => minuteClock(minute);

interface EventForm extends EventDraft {
  /** Where its pin is, while it has one (`pinning`). */
  pin?: LatLng;
  pinning: boolean;
  /** `null`: taken off; not there: as it was. */
  cover?: { assetId: string; preview: string } | null;
}

const pinOf = (place: community.EventPlace | undefined): LatLng | undefined =>
  place?.location && { lat: place.location.lat, lng: place.location.lng };

/** Creating or editing an event. Dates and times are on the account's clock. */
export function EventFormDialog({
  community: c,
  event,
  onClose,
}: {
  community: community.Community;
  /** The event to edit; a new one without it. */
  event?: community.CalendarEvent;
  onClose(): void;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const zone = useAccountTimeZone();
  const initialStart = event?.startsAt
    ? zonedTime(Number(event.startsAt.seconds) * 1000, zone)
    : // Tomorrow evening: a sensible place to start from.
      { ...zonedTime(Date.now() + 24 * 3_600_000, zone), minute: 18 * 60 };
  const initialEnd = event?.endsAt
    ? zonedTime(Number(event.endsAt.seconds) * 1000, zone)
    : undefined;

  const form = useAppForm({
    defaultValues: {
      title: event?.title ?? "",
      description: event?.description ?? "",
      date: initialStart.date,
      time: clock(initialStart.minute),
      endDate: initialEnd?.date ?? "",
      endTime: initialEnd ? clock(initialEnd.minute) : "",
      online: event?.online ?? false,
      onlineUrl: event?.onlineUrl ?? "",
      placeName: event?.place?.name ?? "",
      address: event?.place?.address ?? "",
      picked: event?.place && {
        name: event.place.name,
        placeId: event.place.placeId,
        location: pinOf(event.place),
      },
      pin: pinOf(event?.place),
      pinning: Boolean(event?.place?.location),
      capacity: event?.capacity ? String(event.capacity) : "",
    } as EventForm,
    onSubmit: async ({ value, formApi }) => {
      const { pin, pinning, cover, picked, ...typed } = value;
      const fields = eventFields(
        // The place is where its pin is: moved, or taken off, it is a spot of its own.
        { ...typed, picked: picked && pinning && same(pin, picked.location) ? picked : undefined },
        zone,
      );
      const shared = {
        ...fields,
        place: fields.place && { ...fields.place, location: pinning ? pin : undefined },
      };
      try {
        const { event: saved } = event
          ? await eventClient().updateEvent({
              eventId: event.id,
              ...shared,
              online: value.online ? true : undefined,
              coverAssetId: cover === undefined ? undefined : (cover?.assetId ?? ""),
            })
          : await eventClient().createEvent({
              communityId: c.id,
              ...shared,
              online: value.online,
              coverAssetId: cover?.assetId ?? "",
            });
        if (saved) queryClient.setQueryData(communityKeys.event(saved.id), saved);
        void queryClient.invalidateQueries({ queryKey: communityKeys.eventLists(c.id) });
        void queryClient.invalidateQueries({ queryKey: communityKeys.myEvents });
        onClose();
        if (event) return void say(COMMUNITY_ANSWERS, "saved");
        if (!saved) return;
        noteMade(saved.id);
        void navigate({
          to: "/g/$handle/events/$eventId",
          params: { handle: c.handle, eventId: saved.id },
        });
      } catch (error) {
        showRefusal(formApi, error, EVENT_FIELD_OF_REASON, NS);
      }
    },
  });
  const [picking, setPicking] = useState(false);
  const cover = useStore(form.store, (state) => state.values.cover);
  const picture = usePictureUpload({
    purpose: media.AssetPurpose.COMMUNITY_BANNER,
    namespace: NS,
  });
  const file = useAddMedia({ rules: COVER, onAdd: ([picked]) => void pickCover(picked) });
  const pickCover = async (picked: File) => {
    const sent = await picture.send(picked);
    if (sent) form.setFieldValue("cover", { assetId: sent.asset.id, preview: sent.url });
  };

  const coverUrl =
    picture.sending ??
    (cover === null ? undefined : (cover?.preview ?? imageUrl(event?.cover, 320)));
  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={(next) => !next && onClose()}
        title={event ? t("event.form.editTitle") : t("event.form.title")}
        submitLabel={event ? t("save") : t("event.create")}
        submitProps={{ disabled: picture.busy }}
        cancelLabel={false}
      >
        <form.AppField name="title" validators={{ onChange: communityTitleRule }}>
          {(field) => (
            <field.TextField
              namespace="community"
              label={t("event.form.name")}
              maxLength={THREAD_TITLE_LENGTH}
              placeholder={t("event.form.namePlaceholder")}
            />
          )}
        </form.AppField>

        <div className="grid grid-cols-2 gap-x-3 gap-y-1">
          <form.AppField
            name="date"
            validators={{
              onChangeListenTo: ["time"],
              onChange: ({ fieldApi }) =>
                eventTimesProblem(fieldApi.form.state.values, zone) === "start"
                  ? "TIME_INVALID"
                  : undefined,
            }}
          >
            {(field) => <field.TextField namespace={NS} label={t("event.form.date")} type="date" />}
          </form.AppField>
          <form.AppField name="time">
            {(field) => <field.TextField namespace={NS} label={t("event.form.time")} type="time" />}
          </form.AppField>

          <form.Subscribe selector={(state) => state.values.date}>
            {(date) => (
              <form.AppField
                name="endDate"
                validators={{
                  onChangeListenTo: ["date", "time", "endTime"],
                  onChange: ({ fieldApi }) =>
                    eventTimesProblem(fieldApi.form.state.values, zone) === "end"
                      ? "TIME_INVALID"
                      : undefined,
                }}
              >
                {(field) => (
                  <field.TextField
                    namespace={NS}
                    label={t("event.form.endDate")}
                    type="date"
                    min={date}
                  />
                )}
              </form.AppField>
            )}
          </form.Subscribe>
          <form.AppField name="endTime">
            {(field) => (
              <field.TextField namespace={NS} label={t("event.form.endTime")} type="time" />
            )}
          </form.AppField>
        </div>
        <p className="-mt-2 px-1 text-xs text-ink-faint">{t("event.form.endHint")}</p>
        <form.AppField name="online">
          {(field) => (
            <field.Control>
              {(value: boolean, change) => (
                <SwitchRow
                  label={t("event.form.online")}
                  hint={t("event.form.onlineHint")}
                  checked={value}
                  onChange={change}
                />
              )}
            </field.Control>
          )}
        </form.AppField>

        <form.Subscribe selector={(state) => [state.values.online, state.values.pinning]}>
          {([online, pinning]) =>
            online ? (
              <form.AppField name="onlineUrl" validators={{ onChange: eventUrlRule }}>
                {(field) => (
                  <field.TextField
                    namespace="community"
                    label={t("event.form.url")}
                    type="url"
                    inputMode="url"
                    placeholder="https://"
                  />
                )}
              </form.AppField>
            ) : (
              <>
                <form.AppField name="placeName" validators={{ onChange: eventPlaceRule }}>
                  {(field) => (
                    <field.TextField
                      namespace="community"
                      label={t("event.form.place")}
                      maxLength={EVENT_PLACE_MAX}
                      placeholder={t("event.form.placePlaceholder")}
                    />
                  )}
                </form.AppField>

                <Button
                  variant="secondary"
                  size="sm"
                  className="-mt-2 self-start"
                  icon={<MapPin className="size-4" />}
                  onClick={() => setPicking(true)}
                >
                  {t("event.form.pickPlace")}
                </Button>
                <form.AppField name="address" validators={{ onChange: eventAddressRule }}>
                  {(field) => (
                    <field.TextField
                      namespace="community"
                      label={t("event.form.address")}
                      maxLength={EVENT_ADDRESS_MAX}
                    />
                  )}
                </form.AppField>
                <form.AppField name="pinning">
                  {(field) => (
                    <field.Control>
                      {(value: boolean, change) => (
                        <SwitchRow label={t("event.form.pin")} checked={value} onChange={change} />
                      )}
                    </field.Control>
                  )}
                </form.AppField>

                {pinning && (
                  <Suspense fallback={<Skeleton className="h-56" />}>
                    <form.AppField name="pin">
                      {(field) => (
                        <field.Control>
                          {(value: LatLng | undefined, change) => (
                            <PlacePicker value={value} onChange={change} />
                          )}
                        </field.Control>
                      )}
                    </form.AppField>
                  </Suspense>
                )}
              </>
            )
          }
        </form.Subscribe>
        <form.AppField name="capacity" validators={{ onChange: eventCapacityRule }}>
          {(field) => (
            <field.TextField
              namespace="community"
              label={t("event.form.capacity")}
              hint={t("event.form.capacityHint")}
              type="number"
              inputMode="numeric"
              min={0}
              max={EVENT_CAPACITY_MAX}
            />
          )}
        </form.AppField>
        <form.AppField name="description" validators={{ onChange: eventDescriptionRule }}>
          {(field) => (
            <field.TextArea
              namespace="community"
              label={t("event.form.description")}
              maxLength={EVENT_DESCRIPTION_MAX}
            />
          )}
        </form.AppField>
        <div>
          <p className="px-1 pb-1.5 text-sm font-bold text-ink-soft">{t("event.form.cover")}</p>
          {/* The box is there from the start: nothing moves when a cover is picked. */}
          <div className="relative mb-2 grid aspect-[3/1] w-full place-items-center overflow-hidden rounded-2xl border-2 border-line bg-surface-2 text-xs text-ink-faint">
            {coverUrl ? (
              <img src={coverUrl} alt="" className="size-full object-cover" />
            ) : (
              t("art.none")
            )}
            {picture.veil}
          </div>
          {file.node}
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" loading={picture.busy} onClick={file.open}>
              {coverUrl ? t("art.change") : t("art.choose")}
            </Button>
            {coverUrl && !picture.busy && (
              <Button variant="ghost" size="sm" onClick={() => form.setFieldValue("cover", null)}>
                {t("art.remove")}
              </Button>
            )}
          </div>
        </div>
      </FormDialog>
      {picking && (
        <Suspense fallback={null}>
          <PickPlaceDialog
            forOthers
            onClose={() => setPicking(false)}
            onPick={(place) => {
              form.setFieldValue("placeName", place.name);
              form.setFieldValue("address", place.address);
              form.setFieldValue("picked", place);
              form.setFieldValue("pin", place.location);
              form.setFieldValue("pinning", true);
            }}
          />
        </Suspense>
      )}
    </form.AppForm>
  );
}

const same = (a: LatLng | undefined, b: LatLng | undefined) =>
  a?.lat === b?.lat && a?.lng === b?.lng;
