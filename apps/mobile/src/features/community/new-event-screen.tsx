import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  communityKeys,
  type EventDraft,
  eventFields,
  newEventDraft,
  THREAD_TITLE_LENGTH,
} from "@tokuly/core/community";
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
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Button } from "#/components/button";
import { showRefusal, useAppForm } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { NotRead, Page, Section } from "#/components/page";
import { FieldRow } from "#/components/text-field";
import { noteMade } from "#/features/engagement/next-step";
import { PickPlaceSheet } from "#/features/places/place-finder";
import { useMe } from "#/features/session/store";
import { asAccount, eventClient, NS, useCommunity } from "./data";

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

/**
 * `/g/<handle>/new-event`: a new event of the community — its name, when
 * (typed on the account's clock), online or where, how many may come, and
 * what it is about. Its page opens once it is made. The draft and the
 * request are `@tokuly/core/community`'s, as on the web; a place that is
 * chosen brings its spot on the map along, a cover picture and a pin of one's
 * own are set on the web.
 */
export function NewEventScreen({ handle }: { handle: string }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const community = useCommunity(handle);
  const c = community.data;
  const zone = useMe()?.timeZone || DEFAULT_TIME_ZONE;
  const [picking, setPicking] = useState(false);
  const save = useMutation({
    mutationFn: (draft: EventDraft) =>
      asAccount(async () => {
        const answer = await eventClient().createEvent({
          communityId: c?.id ?? "",
          ...eventFields(draft, zone),
          online: draft.online,
          coverAssetId: "",
        });
        return answer.event;
      }),
    onSuccess: (event) => {
      if (!event || !c) return;
      queryClient.setQueryData(communityKeys.event(event.id), event);
      void queryClient.invalidateQueries({ queryKey: communityKeys.eventLists(c.id) });
      void queryClient.invalidateQueries({ queryKey: communityKeys.myEvents });
      noteMade(event.id);
      router.replace(`/g/${c.handle}/e/${event.id}`);
    },
  });
  const [startsWith] = useState(() => newEventDraft(Date.now(), zone));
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
  const [online, date] = useStore(form.store, ({ values }) => [values.online, values.date]);
  if (!c) return <NotRead query={community} />;
  return (
    <Page testID="new-event">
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
      <form.AppForm>
        <form.SubmitButton testID="event-save" block size="lg">
          {t("event.create")}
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
        }}
      />
    </Page>
  );
}
