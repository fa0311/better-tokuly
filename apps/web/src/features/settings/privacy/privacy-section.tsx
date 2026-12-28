import { Link } from "@tanstack/react-router";
import { common, identity } from "@tokuly/api";
import { type AudienceOffer, NOTES_START_FOR } from "@tokuly/core/audience";
import { BIRTHDAY_FOR, PROFILE_FOR } from "@tokuly/core/audience/identity";
import type { SettingsChange } from "@tokuly/core/settings";
import { Ban, ChevronRight } from "lucide-react";
import { useState } from "react";
import { AudienceField } from "#/components/audience-field";
import { LoadFailed } from "#/components/ui/load-failed";
import { Skeleton } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { SwitchRow } from "#/components/ui/switch";
import { AiMessageConsentSwitch } from "#/features/chat/ai-consent-switch";
import { LocationAppCard, SharingOffer } from "#/features/map";
import { clientErrorsEnabled, setClientErrorsEnabled } from "#/lib/client-errors";
import { readFailed } from "#/lib/read-failed";
import { useTranslation } from "#/lib/use-translation";
import { useChangeSettings, useSettings } from "../data";
import { Group, SettingsPage } from "../shell/settings-page";

type AudienceName = "EVERYONE" | "FRIENDS_OF_FRIENDS" | "FRIENDS" | "NOBODY";
/** Who may see something: `AudienceField` asks it. The others are who may do something. */
type SeenField = "birthdayVisibleTo" | "friendListVisibleTo" | "footprintsVisibleTo";
type DoneByField =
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
 * Who may do and see what. Every control saves the moment it changes, and
 * only what it changed.
 */
export function PrivacySection() {
  const { t } = useTranslation("settings");
  const settings = useSettings();
  const change = useChangeSettings();
  const privacy = settings.data?.privacy;
  const [errorReports, setErrorReports] = useState(clientErrorsEnabled);

  if (!privacy) {
    return (
      <SettingsPage title={t("sections.privacy.title")}>
        {readFailed(settings) ? (
          <LoadFailed error={settings.error} retry={() => void settings.refetch()} />
        ) : (
          [0, 1, 2].map((i) => <Skeleton key={i} className="mt-7 h-48 first:mt-0" />)
        )}
      </SettingsPage>
    );
  }

  const set = <K extends keyof SettingsChange<"privacy">>(
    field: K,
    value: SettingsChange<"privacy">[K],
  ) => change("privacy", { [field]: value });

  const audience = (field: DoneByField, offered: AudienceName[] = EVERY_AUDIENCE) => {
    const current = identity.Audience[privacy[field]] as AudienceName;
    // A value set elsewhere that is not offered here still has to be shown.
    const names =
      offered.includes(current) || !EVERY_AUDIENCE.includes(current)
        ? offered
        : [...offered, current];
    return (
      <SelectField<AudienceName>
        className="px-3 py-3"
        label={t(`privacy.${field}.label`)}
        hint={t(`privacy.${field}.hint`)}
        value={names.includes(current) ? current : (names[0] ?? "EVERYONE")}
        onChange={(next) => set(field, identity.Audience[next])}
        options={names.map((name) => ({
          value: name,
          label: t(`privacy.audience.${name}`),
          hint: t(`privacy.${field}.options.${name}`),
        }))}
      />
    );
  };
  const seenBy = (field: SeenField, offer: AudienceOffer<identity.Audience>) => (
    <AudienceField
      className="px-3 py-3"
      what={t(`privacy.${field}.what`)}
      offer={offer}
      value={privacy[field]}
      onChange={(next) => set(field, next)}
      note={t(`privacy.${field}.hint`)}
    />
  );
  const toggle = (field: SwitchField) => (
    <SwitchRow
      label={t(`privacy.${field}.label`)}
      hint={t(`privacy.${field}.hint`)}
      checked={privacy[field]}
      onChange={(checked) => set(field, checked)}
    />
  );

  const historyDays = HISTORY_DAYS.includes(privacy.locationHistoryDays)
    ? HISTORY_DAYS
    : [...HISTORY_DAYS, privacy.locationHistoryDays].sort((a, b) => a - b);

  return (
    <SettingsPage title={t("sections.privacy.title")}>
      <Group
        title={t("privacy.groups.connect.title")}
        lead={t("privacy.groups.connect.lead")}
        flush
      >
        {audience("friendRequestsFrom", REQUEST_AUDIENCES)}
        {audience("followsFrom")}
        {audience("discoverableTo", DISCOVERY_AUDIENCES)}
        {toggle("nearbyDiscoverable")}
        {seenBy("friendListVisibleTo", PROFILE_FOR)}
      </Group>

      <Group title={t("privacy.groups.talk.title")} flush>
        {audience("directMessagesFrom")}
        {audience("callsFrom")}
        {audience("groupJoinsFrom", GROUP_AUDIENCES)}
        {audience("disappearingMessagesFrom", ANYONE_OR_NOBODY)}
        <AiMessageConsentSwitch />
      </Group>

      <Group title={t("sharing.title")}>
        <SharingOffer />
        <LocationAppCard className="mt-4" />
      </Group>

      <Group title={t("privacy.groups.map.title")} lead={t("privacy.groups.map.lead")} flush>
        {toggle("shareOnlineStatus")}
        {toggle("shareBattery")}
        {toggle("shareActivity")}
        {toggle("sharePlaceLabels")}
        {toggle("shareNowPlaying")}
        {toggle("sharePostsOnMap")}
      </Group>

      <Group
        title={t("privacy.groups.history.title")}
        lead={t("privacy.groups.history.lead")}
        flush
      >
        {toggle("recordHistory")}
        <SelectField<string>
          className="px-3 py-3"
          label={t("privacy.locationHistoryDays.label")}
          hint={t("privacy.locationHistoryDays.hint")}
          value={String(privacy.locationHistoryDays)}
          onChange={(next) => set("locationHistoryDays", Number(next))}
          options={historyDays.map((days) => ({
            value: String(days),
            label:
              days === 0
                ? t("privacy.locationHistoryDays.forever")
                : t("privacy.locationHistoryDays.days", { count: days }),
          }))}
        />
        {seenBy("footprintsVisibleTo", PROFILE_FOR)}
      </Group>

      <Group
        title={t("privacy.groups.birthday.title")}
        lead={t("privacy.groups.birthday.lead")}
        flush
      >
        {seenBy("birthdayVisibleTo", BIRTHDAY_FOR)}
      </Group>

      <Group title={t("privacy.groups.other.title")} flush>
        {toggle("shareViews")}
        <AudienceField
          className="px-3 py-3"
          what={t("privacy.defaultNoteVisibility.what")}
          offer={NOTES_START_FOR}
          // Unset is the server's default.
          value={privacy.defaultNoteVisibility || common.Visibility.FOLLOWERS}
          onChange={(next) => set("defaultNoteVisibility", next)}
          locks
          note={t("privacy.defaultNoteVisibility.hint")}
        />
        {/* This browser's own choice: off, nothing about its errors is sent. */}
        <SwitchRow
          label={t("privacy.errorReports.label")}
          hint={t("privacy.errorReports.hint")}
          checked={errorReports}
          onChange={(checked) => {
            setClientErrorsEnabled(checked);
            setErrorReports(checked);
          }}
        />
      </Group>

      <Link
        to="/settings/privacy/blocked"
        className="pressable sticker mt-7 flex items-center gap-3 rounded-card bg-surface p-4"
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border-2 border-ink bg-coral text-[#17122b]">
          <Ban className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-black">{t("privacy.blocked.title")}</span>
          <span className="block text-sm text-ink-soft">{t("privacy.blocked.linkHint")}</span>
        </span>
        <ChevronRight className="size-5 shrink-0 text-ink-faint" />
      </Link>
    </SettingsPage>
  );
}
