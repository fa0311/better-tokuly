import { common, identity } from "@tokuly/api";
import type { SettingsChange } from "@tokuly/core/settings";
import { router } from "expo-router";
import { Ban } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { NotRead, Page, Row, Section } from "#/components/page";
import { AiMessageConsentSwitch } from "#/features/chat/ai-consent-switch";
import { agreeToContacts, useContactsAgreed, withdrawContacts } from "#/features/friends/contacts";
import { SharingCard } from "#/features/map/sharing-card";
import { useMe } from "#/features/session/store";
import { setClientErrorsEnabled, useClientErrorsEnabled } from "#/lib/client-errors";
import { useTheme } from "#/lib/theme";
import { useChangeSettings, useSettings } from "./data";

type AudienceName = "EVERYONE" | "FRIENDS_OF_FRIENDS" | "FRIENDS" | "NOBODY";
type AudienceField =
  | "friendRequestsFrom"
  | "followsFrom"
  | "discoverableTo"
  | "friendListVisibleTo"
  | "footprintsVisibleTo"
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
/** Who may see the birthday: friends of friends is not offered for it. */
const BIRTHDAY_AUDIENCES: AudienceName[] = ["EVERYONE", "FRIENDS", "NOBODY"];

type VisibilityName = "PUBLIC" | "FOLLOWERS" | "FRIENDS" | "PRIVATE";
const NOTE_VISIBILITIES: VisibilityName[] = ["PUBLIC", "FOLLOWERS", "FRIENDS", "PRIVATE"];

/** How long raw location history is kept, in days; 0 keeps it forever. */
const HISTORY_DAYS = [0, 7, 30, 90, 365];

/**
 * Who may do and see what, as on the web (`settings/privacy`). Every control
 * saves the moment it changes. The blocked list opens on the web.
 */
export function PrivacyScreen() {
  const { t } = useTranslation("settings");
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  const settings = useSettings();
  const { data } = settings;
  const changeSettings = useChangeSettings();
  const change = (fields: SettingsChange<"privacy">) => changeSettings("privacy", fields);
  const me = useMe();
  const minor = me?.minor ?? false;
  const userId = me?.user?.id;
  const contacts = useContactsAgreed();
  const errorReports = useClientErrorsEnabled();
  const privacy = data?.privacy;
  if (!privacy) return <NotRead query={settings} />;

  const audience = (field: AudienceField, offered = EVERY_AUDIENCE) => {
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
  const noteVisibility = common.Visibility[privacy.defaultNoteVisibility] as VisibilityName;
  const storedBirthday = identity.Audience[privacy.birthdayVisibleTo] as AudienceName;
  const birthdayAudience = BIRTHDAY_AUDIENCES.includes(storedBirthday) ? storedBirthday : "NOBODY";

  return (
    <Page testID="privacy-screen">
      <Section
        title={t("privacy.groups.connect.title")}
        lead={minor ? t("privacy.minorLimit") : t("privacy.groups.connect.lead")}
      >
        {audience("friendRequestsFrom", REQUEST_AUDIENCES)}
        {audience("followsFrom")}
        {audience("discoverableTo", DISCOVERY_AUDIENCES)}
        {toggle("nearbyDiscoverable")}
        {audience("friendListVisibleTo")}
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
        {/* This phone's own choice: off, nothing about the app's errors is sent. */}
        <SwitchRow
          testID="privacy-error-reports"
          label={t("privacy.errorReports.label")}
          hint={t("privacy.errorReports.hint")}
          value={errorReports}
          onChange={setClientErrorsEnabled}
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
        {audience("footprintsVisibleTo")}
      </Section>

      <Section title={t("privacy.groups.birthday.title")} lead={t("privacy.groups.birthday.lead")}>
        <SelectField<AudienceName>
          testID="privacy-birthdayVisibleTo"
          label={t("privacy.birthdayVisibleTo.label")}
          hint={t("privacy.birthdayVisibleTo.hint")}
          value={birthdayAudience}
          onChange={(next) => change({ birthdayVisibleTo: identity.Audience[next] })}
          options={BIRTHDAY_AUDIENCES.map((name) => ({
            value: name,
            label: t(`privacy.audience.${name}`),
            hint: t(`privacy.birthdayVisibleTo.options.${name}`),
          }))}
        />
        <SwitchRow
          testID="privacy-birthdayShowYear"
          label={t("privacy.birthdayShowYear.label")}
          hint={t("privacy.birthdayShowYear.hint")}
          value={privacy.birthdayShowYear}
          disabled={birthdayAudience === "NOBODY"}
          onChange={(value) => change({ birthdayShowYear: value })}
        />
      </Section>

      <Section title={t("privacy.groups.other.title")}>
        {toggle("shareViews")}
        <SelectField<VisibilityName>
          testID="privacy-defaultNoteVisibility"
          label={t("privacy.defaultNoteVisibility.label")}
          hint={t("privacy.defaultNoteVisibility.hint")}
          value={
            NOTE_VISIBILITIES.includes(noteVisibility)
              ? noteVisibility
              : // Unset is the server's default (public); an audience this app does not know reads as private.
                privacy.defaultNoteVisibility === common.Visibility.UNSPECIFIED
                ? "PUBLIC"
                : "PRIVATE"
          }
          onChange={(next) => change({ defaultNoteVisibility: common.Visibility[next] })}
          options={NOTE_VISIBILITIES.map((name) => ({
            value: name,
            label: t(`privacy.visibility.${name}.label`),
            hint: t(`privacy.visibility.${name}.hint`),
          }))}
        />
      </Section>

      <Section>
        <Row
          testID="privacy-blocked"
          icon={<Ban size={20} color={colors.ink} />}
          label={t("privacy.blocked.title")}
          hint={t("privacy.blocked.linkHint")}
          onPress={() => router.push("/settings/blocked")}
        />
      </Section>
    </Page>
  );
}
