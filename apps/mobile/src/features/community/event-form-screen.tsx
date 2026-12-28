import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type community, media } from "@tokuly/api";
import {
  communityKeys,
  type EventDraft,
  eventDraftOf,
  eventFields,
  newEventDraft,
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
import { DEFAULT_TIME_ZONE } from "@tokuly/core/format";
import type { MapPoint } from "@tokuly/core/map";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Button } from "#/components/button";
import { showRefusal, useAppForm } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { Gone, NotRead, notRead, Page, Section } from "#/components/page";
import { FieldRow } from "#/components/text-field";
import { noteMade } from "#/features/engagement/next-step";
import { type ArtDraft, ArtField } from "#/features/media/art-field";
import { PickPlaceSheet } from "#/features/places/place-finder";
import { useMe } from "#/features/session/store";
import { BANNER_FRAME } from "#/features/settings/profile-image";
import { pictureUrl } from "#/lib/picture";
import { say } from "#/lib/say";
import { asAccount, eventClient, NS, useCommunity, useEvent } from "./data";
import { EventPin } from "./event-pin";

const DATE = {
  placeholder: "2026-12-01",
  keyboardType: "numbers-and-punctuation",
  maxLength: 10,
} as const;
const TIME = {
  placeholder: "18:00",
  keyboardType: "numbers-and-punctuation",
  maxLength: 5,
} as const;

/** `/g/<handle>/new-event`: a new event of the community. Its page opens once it is made. */
export function NewEventScreen({ handle }: { handle: string }) {
  const query = useCommunity(handle);
  if (!query.data) return <NotRead query={query} />;
  return <EventForm c={query.data} />;
}

/** `/g/<handle>/edit-event/<id>`: an event made before, changed by its organiser or the staff. */
export function EditEventScreen({ handle, eventId }: { handle: string; eventId: string }) {
  const query = useCommunity(handle);
  const event = useEvent(eventId);
  if (!query.data) return <NotRead query={query} />;
  if (notRead(event)) return <NotRead query={event} />;
  if (!event.data) return <Gone />;
  return <EventForm c={query.data} event={event.data} />;
}

/**
 * An event's fields — its name, when (typed on the account's clock), online or where, with its pin
 * on the map, how many may come, what it is about, and its cover. The draft and the request are
 * `@tokuly/core/community`'s, as on the web.
 */
function EventForm({
  c,
  event,
}: {
  c: community.Community;
  /** The event to change; a new one without it. */
  event?: community.CalendarEvent;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const zone = useMe()?.timeZone || DEFAULT_TIME_ZONE;
  const [picking, setPicking] = useState(false);
  const [cover, setCover] = useState<ArtDraft>(() => ({ uri: pictureUrl(event?.cover, 400) }));
  const save = useMutation({
    mutationFn: (draft: EventDraft) =>
      asAccount(async () => {
        const fields = eventFields(draft, zone);
        const answer = event
          ? await eventClient().updateEvent({
              eventId: event.id,
              ...fields,
              online: draft.online ? true : undefined,
              coverAssetId: cover.assetId,
            })
          : await eventClient().createEvent({
              communityId: c.id,
              ...fields,
              online: draft.online,
              coverAssetId: cover.assetId ?? "",
            });
        return answer.event;
      }),
    onSuccess: (saved) => {
      if (!saved) return;
      queryClient.setQueryData(communityKeys.event(saved.id), saved);
      void queryClient.invalidateQueries({ queryKey: communityKeys.eventLists(c.id) });
      void queryClient.invalidateQueries({ queryKey: communityKeys.myEvents });
      if (event) {
        say(COMMUNITY_ANSWERS, "saved");
        router.back();
        return;
      }
      noteMade(saved.id);
      router.replace(`/g/${c.handle}/e/${saved.id}`);
    },
  });
  const [startsWith] = useState(() =>
    event ? eventDraftOf(event, zone) : newEventDraft(Date.now(), zone),
  );
  const form = useAppForm({
    defaultValues: startsWith,
    onSubmit: async ({ value, formApi }) => {
      try {
        await save.mutateAsync(value);
      } catch (error) {
        showRefusal(formApi, error, EVENT_FIELD_OF_REASON, NS);
      }
    },
  });
  const online = useStore(form.store, ({ values }) => values.online);
  const date = useStore(form.store, ({ values }) => values.date);
  const pinning = useStore(form.store, ({ values }) => values.pinning);
  return (
    <Page testID={event ? "edit-event" : "new-event"}>
      <form.AppField name="title" validators={{ onChange: communityTitleRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="event-title"
            label={t("event.form.name")}
            placeholder={t("event.form.namePlaceholder")}
            maxLength={THREAD_TITLE_LENGTH}
          />
        )}
      </form.AppField>
      <FieldRow className="flex-row gap-3">
        <View className="flex-1">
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
            {(field) => (
              <field.TextField
                namespace={NS}
                testID="event-date"
                label={t("event.form.date")}
                {...DATE}
              />
            )}
          </form.AppField>
        </View>
        <View className="flex-1">
          <form.AppField name="time">
            {(field) => (
              <field.TextField testID="event-time" label={t("event.form.time")} {...TIME} />
            )}
          </form.AppField>
        </View>
      </FieldRow>
      <FieldRow className="flex-row gap-3" hint={t("event.form.endHint")}>
        <View className="flex-1">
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
                testID="event-end-date"
                label={t("event.form.endDate")}
                {...DATE}
                placeholder={date}
              />
            )}
          </form.AppField>
        </View>
        <View className="flex-1">
          <form.AppField name="endTime">
            {(field) => (
              <field.TextField
                testID="event-end-time"
                label={t("event.form.endTime")}
                {...TIME}
                placeholder="20:00"
              />
            )}
          </form.AppField>
        </View>
      </FieldRow>
      <Section>
        <SwitchRow
          testID="event-online"
          label={t("event.form.online")}
          hint={t("event.form.onlineHint")}
          value={online}
          onChange={(next) => form.setFieldValue("online", next)}
        />
      </Section>
      {online ? (
        <form.AppField name="onlineUrl" validators={{ onChange: eventUrlRule }}>
          {(field) => (
            <field.TextField
              namespace={NS}
              testID="event-online-url"
              label={t("event.form.url")}
              placeholder="https://"
              autoCapitalize="none"
              keyboardType="url"
            />
          )}
        </form.AppField>
      ) : (
        <>
          <form.AppField name="placeName" validators={{ onChange: eventPlaceRule }}>
            {(field) => (
              <field.TextField
                namespace={NS}
                testID="event-place"
                label={t("event.form.place")}
                placeholder={t("event.form.placePlaceholder")}
                maxLength={EVENT_PLACE_MAX}
              />
            )}
          </form.AppField>
          <Button
            testID="event-pick-place"
            variant="secondary"
            size="sm"
            onPress={() => setPicking(true)}
          >
            {t("event.form.pickPlace")}
          </Button>
          <form.AppField name="address" validators={{ onChange: eventAddressRule }}>
            {(field) => (
              <field.TextField
                namespace={NS}
                testID="event-address"
                label={t("event.form.address")}
                maxLength={EVENT_ADDRESS_MAX}
              />
            )}
          </form.AppField>
          <Section>
            <SwitchRow
              testID="event-pinning"
              label={t("event.form.pin")}
              value={pinning}
              onChange={(next) => form.setFieldValue("pinning", next)}
            />
          </Section>
          {pinning && (
            <form.AppField name="pin">
              {(field) => (
                <field.Control>
                  {(value: MapPoint | undefined, change) => (
                    <EventPin value={value} onChange={change} />
                  )}
                </field.Control>
              )}
            </form.AppField>
          )}
        </>
      )}
      <form.AppField name="capacity" validators={{ onChange: eventCapacityRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="event-capacity"
            label={t("event.form.capacity")}
            hint={t("event.form.capacityHint")}
            keyboardType="number-pad"
            maxLength={String(EVENT_CAPACITY_MAX).length}
            input={(text) => text.replace(/\D/g, "")}
          />
        )}
      </form.AppField>
      <form.AppField name="description" validators={{ onChange: eventDescriptionRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="event-description"
            label={t("event.form.description")}
            maxLength={EVENT_DESCRIPTION_MAX}
            multiline
          />
        )}
      </form.AppField>
      <ArtField
        slot="banner"
        testID="event-cover"
        purpose={media.AssetPurpose.COMMUNITY_BANNER}
        frame={BANNER_FRAME}
        namespace={NS}
        words={{
          label: t("event.form.cover"),
          choose: t("art.choose"),
          change: t("art.change"),
          remove: t("art.remove"),
        }}
        draft={cover}
        onChange={setCover}
      />
      <form.AppForm>
        <form.SubmitButton testID="event-save" block size="lg" disabled={cover.uploading}>
          {event ? t("save") : t("event.create")}
        </form.SubmitButton>
      </form.AppForm>
      <PickPlaceSheet
        forOthers
        visible={picking}
        onClose={() => setPicking(false)}
        onPick={(place) => {
          form.setFieldValue("placeName", place.name);
          form.setFieldValue("address", place.address);
          form.setFieldValue("picked", place);
          form.setFieldValue("pin", place.location);
          form.setFieldValue("pinning", true);
        }}
      />
    </Page>
  );
}
