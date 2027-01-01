import { common, identity } from "@tokuly/api";
import { NOTES_START_FOR } from "@tokuly/core/audience";
import { BIRTHDAY_FOR, PROFILE_FOR } from "@tokuly/core/audience/identity";
import type { SettingsChange } from "@tokuly/core/settings";
import { router } from "expo-router";
import { Ban } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { AudienceField } from "#/components/audience-field";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { NotRead, Page, Row, Section, Skeleton } from "#/components/page";
import { AiMessageConsentSwitch } from "#/features/chat/ai-consent-switch";
import { agreeToContacts, useContactsAgreed, withdrawContacts } from "#/features/friends/contacts";
import { SharingCard } from "#/features/map/sharing-card";
import { useMe } from "#/features/session/store";
import { setClientErrorsEnabled, useClientErrorsEnabled } from "#/lib/client-errors";
import { useChangeSettings, useSettings } from "./data";
import { IconTile } from "./setting-icon";

type AudienceName = "EVERYONE" | "FRIENDS_OF_FRIENDS" | "FRIENDS" | "NOBODY";
type AudienceSetting =
  | "friendRequestsFrom"
  | "followsFrom"
  | "discoverableTo"
  | "directMessagesFrom"
  | "callsFrom"
  | "groupJoinsFrom"
  | "disappearingMessagesFrom";
type SwitchField =
  | "nearbyDiscoverable"
  | "shareBattery"
  | "shareActivity"
  | "shareOnlineStatus"
  | "sharePlaceLabels"
  | "shareNowPlaying"
  | "sharePostsOnMap"
  | "recordHistory"
  | "shareViews";

const EVERY_AUDIENCE: AudienceName[] = ["EVERYONE", "FRIENDS_OF_FRIENDS", "FRIENDS", "NOBODY"];
/** A friend request from someone who already is a friend makes no sense, so "friends" is not offered there. */
const REQUEST_AUDIENCES: AudienceName[] = ["EVERYONE", "FRIENDS_OF_FRIENDS", "NOBODY"];
/** Being found has no "friends only": friends have found you already. */
const DISCOVERY_AUDIENCES = REQUEST_AUDIENCES;
/** A group whose link lets no friend in would have no use for one. */
const GROUP_AUDIENCES: AudienceName[] = ["EVERYONE", "FRIENDS_OF_FRIENDS"];
/** Whoever is in a chat already is in it: either they may, or only the person themselves. */
const ANYONE_OR_NOBODY: AudienceName[] = ["EVERYONE", "NOBODY"];

/** How long raw location history is kept, in days; 0 keeps it forever. */
const HISTORY_DAYS = [0, 7, 30, 90, 365];

/**
 * Who may do and see what, as on the web (`settings/privacy`). Every control
 * saves the moment it changes.
 */
export function PrivacyScreen() {
  const { t } = useTranslation("settings");
  const { t: tm } = useTranslation("mobile");
  const settings = useSettings();
  const { data } = settings;
  const changeSettings = useChangeSettings();
  const change = (fields: SettingsChange<"privacy">) => changeSettings("privacy", fields);
  const me = useMe();
  const userId = me?.user?.id;
  const contacts = useContactsAgreed();
  const errorReports = useClientErrorsEnabled();
  const privacy = data?.privacy;
  if (!privacy)
    return (
      <Page testID="privacy-screen">
        <NotRead
          query={settings}
          loading={[0, 1, 2].map((block) => (
            <Skeleton key={block} className="h-48 w-full rounded-card" />
          ))}
        />
      </Page>
    );

  const audience = (field: AudienceSetting, offered = EVERY_AUDIENCE) => {
    const current = identity.Audience[privacy[field]] as AudienceName;
    // A value set elsewhere that is not offered here still has to be shown.
    const names =
      offered.includes(current) || !EVERY_AUDIENCE.includes(current)
        ? offered
        : [...offered, current];
    return (
      <SelectField<AudienceName>
        testID={`privacy-${field}`}
        label={t(`privacy.${field}.label`)}
        hint={t(`privacy.${field}.hint`)}
        value={names.includes(current) ? current : (names[0] ?? "EVERYONE")}
        onChange={(next) => change({ [field]: identity.Audience[next] })}
        options={names.map((name) => ({
          value: name,
          label: t(`privacy.audience.${name}`),
          hint: t(`privacy.${field}.options.${name}`),
        }))}
      />
    );
  };
  const toggle = (field: SwitchField) => (
    <SwitchRow
      testID={`privacy-${field}`}
      label={t(`privacy.${field}.label`)}
      hint={t(`privacy.${field}.hint`)}
      value={privacy[field]}
      onChange={(value) => change({ [field]: value })}
    />
  );

  const historyDays = HISTORY_DAYS.includes(privacy.locationHistoryDays)
    ? HISTORY_DAYS
    : [...HISTORY_DAYS, privacy.locationHistoryDays].sort((a, b) => a - b);
  const seenBy = (field: "friendListVisibleTo" | "footprintsVisibleTo", note?: string) => (
    <AudienceField
      testID={`privacy-${field}`}
      what={t(`privacy.${field}.what`)}
      note={note}
      offer={PROFILE_FOR}
      value={privacy[field]}
      onChange={(next) => change({ [field]: next })}
    />
  );

  return (
    <Page testID="privacy-screen">
      <Section title={t("privacy.groups.connect.title")} lead={t("privacy.groups.connect.lead")}>
        {audience("friendRequestsFrom", REQUEST_AUDIENCES)}
        {audience("followsFrom")}
        {audience("discoverableTo", DISCOVERY_AUDIENCES)}
        {toggle("nearbyDiscoverable")}
        {seenBy("friendListVisibleTo")}
        {/* The account's own choice on this device: off, its contacts are not sent again and
            the server forgets the people it found. */}
        <SwitchRow
          testID="privacy-contacts"
          label={tm("friends.contacts.setting")}
          hint={tm("friends.contacts.settingHint")}
          value={contacts}
          onChange={(value) => {
            if (!userId) return;
            if (value) void agreeToContacts(userId);
            else void withdrawContacts(userId);
          }}
        />
      </Section>

      <Section title={t("privacy.groups.talk.title")}>
        {audience("directMessagesFrom")}
        {audience("callsFrom")}
        {audience("groupJoinsFrom", GROUP_AUDIENCES)}
        {audience("disappearingMessagesFrom", ANYONE_OR_NOBODY)}
        <AiMessageConsentSwitch />
      </Section>

      <Section title={t("sharing.title")}>
        <View className="p-4">
          <SharingCard />
        </View>
      </Section>

      <Section title={t("privacy.groups.map.title")} lead={t("privacy.groups.map.lead")}>
        {toggle("shareOnlineStatus")}
        {toggle("shareBattery")}
        {toggle("shareActivity")}
        {toggle("sharePlaceLabels")}
        {toggle("shareNowPlaying")}
        {toggle("sharePostsOnMap")}
      </Section>

      <Section title={t("privacy.groups.history.title")} lead={t("privacy.groups.history.lead")}>
        {toggle("recordHistory")}
        <SelectField<string>
          testID="privacy-locationHistoryDays"
          label={t("privacy.locationHistoryDays.label")}
          hint={t("privacy.locationHistoryDays.hint")}
          value={String(privacy.locationHistoryDays)}
          onChange={(next) => change({ locationHistoryDays: Number(next) })}
          options={historyDays.map((days) => ({
            value: String(days),
            label:
              days === 0
                ? t("privacy.locationHistoryDays.forever")
                : t("privacy.locationHistoryDays.days", { count: days }),
          }))}
        />
        {seenBy("footprintsVisibleTo", t("privacy.footprintsVisibleTo.hint"))}
      </Section>

      <Section title={t("privacy.groups.birthday.title")} lead={t("privacy.groups.birthday.lead")}>
        <AudienceField
          testID="privacy-birthdayVisibleTo"
          what={t("privacy.birthdayVisibleTo.what")}
          note={t("privacy.birthdayVisibleTo.hint")}
          offer={BIRTHDAY_FOR}
          value={privacy.birthdayVisibleTo}
          onChange={(birthdayVisibleTo) => change({ birthdayVisibleTo })}
        />
      </Section>

      <Section title={t("privacy.groups.other.title")}>
        {toggle("shareViews")}
        <AudienceField
          testID="privacy-defaultNoteVisibility"
          what={t("privacy.defaultNoteVisibility.what")}
          note={t("privacy.defaultNoteVisibility.hint")}
          offer={NOTES_START_FOR}
          // Unset is the server's default (followers).
          value={privacy.defaultNoteVisibility || common.Visibility.FOLLOWERS}
          onChange={(defaultNoteVisibility) => change({ defaultNoteVisibility })}
          locks
        />
        {/* This phone's own choice: off, nothing about the app's errors is sent. */}
        <SwitchRow
          testID="privacy-error-reports"
          label={t("privacy.errorReports.label")}
          hint={t("privacy.errorReports.hint")}
          value={errorReports}
          onChange={setClientErrorsEnabled}
        />
      </Section>

      <Section>
        <Row
          testID="privacy-blocked"
          leading={<IconTile icon={Ban} tint="coral" />}
          title={t("privacy.blocked.title")}
          note={t("privacy.blocked.linkHint")}
          onPress={() => router.push("/settings/blocked")}
        />
      </Section>
    </Page>
  );
}
