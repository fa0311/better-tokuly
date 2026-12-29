import { FlashList } from "@shopify/flash-list";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { identity } from "@tokuly/api";
import { formatUtcOffset, searchTimeZones, zoneLabel } from "@tokuly/core/format/time-zone";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { type Language, LOCALE_METADATA, SUPPORTED_LANGUAGES } from "@tokuly/i18n";
import { Check } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { SelectField } from "#/components/form-rows";
import { Section } from "#/components/page";
import { SearchField } from "#/components/search-field";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { deviceLanguage } from "#/lib/i18n";
import { chosenLanguage, setAppLanguage } from "#/lib/language";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { deviceZone } from "#/platform/device";
import { adoptMe } from "../data";
import { offsetOf, zoneNames } from "./time-zones";

/** The choice of no language: the one of the device. */
const DEVICE = "device";

/** Most zones listed at once; typing narrows the rest down. */
const MAX_ZONES_SHOWN = 60;

const offsetText = (zone: string) => {
  const minutes = offsetOf(zone);
  return minutes === undefined ? "" : formatUtcOffset(minutes);
};

/** Language of the app (and of mails from Tokuly) and the account's time zone. */
export function RegionSection({ me }: { me: identity.Me }) {
  const { t } = useTranslation("settings");
  const [picking, setPicking] = useState(false);
  const [chosen, setChosen] = useState(chosenLanguage);
  const device = deviceZone();
  const queryClient = useQueryClient();
  // Language and time zone are stored with the profile on the account.
  const save = useMutation({
    mutationFn: (patch: { locale?: string; timeZone?: string }) =>
      asAccount(async (account) => {
        const response = await account.api.service(identity.AccountService).updateProfile(patch);
        return adoptMe(account, response.me);
      }),
    onSuccess: (done, patch) => {
      if (done && patch.timeZone) say(SETTINGS_ANSWERS, "account.region.timeZoneSaved");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "settings" })),
  });
  const changeLanguage = async (next: Language | typeof DEVICE) => {
    const choice = next === DEVICE ? null : next;
    setChosen(choice);
    // The app switches at once; the account remembers it for mails.
    const language = await setAppLanguage(choice);
    // Words the server wrote (a recap's, the log's) were in the language before: read again.
    void queryClient.invalidateQueries();
    save.mutate({ locale: language });
  };
  return (
    <Section title={t("account.region.title")}>
      <SelectField<Language | typeof DEVICE>
        testID="account-language"
        label={t("account.region.language")}
        hint={t("account.region.languageHint")}
        value={chosen ?? DEVICE}
        options={[
          {
            value: DEVICE,
            label: t("account.region.deviceLanguage", {
              language: LOCALE_METADATA[deviceLanguage()].label,
            }),
          },
          ...SUPPORTED_LANGUAGES.map((value) => ({ value, label: LOCALE_METADATA[value].label })),
        ]}
        onChange={(next) => void changeLanguage(next)}
      />
      <View className="gap-3 p-4">
        <Text className="text-base font-bold text-ink">{t("account.region.timeZone")}</Text>
        <View className="flex-row items-center gap-3">
          <View className="flex-1">
            <Text testID="account-time-zone" className="font-bold text-ink">
              {zoneLabel(me.timeZone)}
            </Text>
            <Text className="text-sm text-ink-soft">{offsetText(me.timeZone)}</Text>
          </View>
          <Button
            testID="account-time-zone-change"
            size="sm"
            variant="secondary"
            onPress={() => setPicking(true)}
          >
            {t("account.region.changeTimeZone")}
          </Button>
        </View>
        <Text className="text-xs text-ink-soft">{t("account.region.timeZoneHint")}</Text>
        {device !== me.timeZone && (
          <Button
            testID="account-time-zone-device"
            size="sm"
            variant="lime"
            loading={save.isPending && save.variables?.timeZone === device}
            onPress={() => save.mutate({ timeZone: device })}
          >
            {t("account.region.useDeviceZone", { zone: zoneLabel(device) })}
          </Button>
        )}
      </View>
      <TimeZoneSheet
        visible={picking}
        current={me.timeZone}
        onClose={() => setPicking(false)}
        onPick={(timeZone) => {
          setPicking(false);
          if (timeZone !== me.timeZone) save.mutate({ timeZone });
        }}
      />
    </Section>
  );
}

function TimeZoneSheet({
  visible,
  current,
  onPick,
  onClose,
}: {
  visible: boolean;
  current: string;
  onPick(zone: string): void;
  onClose(): void;
}) {
  const { t } = useTranslation("settings");
  const [query, setQuery] = useState("");
  return (
    <Sheet visible={visible} onClose={onClose} testID="account-time-zone-sheet">
      <View className="gap-3 px-2 pt-2">
        <View className="px-2">
          <Heading>{t("account.region.pickTimeZone")}</Heading>
        </View>
        <SearchField
          testID="account-time-zone-search"
          value={query}
          onChange={setQuery}
          placeholder={t("account.region.searchTimeZone")}
        />
        <ZoneList query={query} current={current} onPick={onPick} />
      </View>
    </Sheet>
  );
}

/**
 * The zones `query` finds. A part of its own, so that they are looked up when the sheet opens and not with the
 * page, and a list that draws the rows in view: each row's offset costs Hermes a formatter.
 */
function ZoneList({
  query,
  current,
  onPick,
}: {
  query: string;
  current: string;
  onPick(zone: string): void;
}) {
  const { t } = useTranslation("settings");
  const { colors } = useTheme();
  // Before anything is typed, the zones most likely wanted lead the list: the current one and this device's.
  const likely = query.trim() ? [] : [...new Set([current, deviceZone()])];
  const matches = [
    ...likely,
    ...searchTimeZones(zoneNames(), query).filter((name) => !likely.includes(name)),
  ];
  const shown = matches.slice(0, MAX_ZONES_SHOWN);
  return (
    <View className="h-80">
      <FlashList
        data={shown}
        keyExtractor={(zone) => zone}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item: zone }) => (
          <Pressable
            testID={`account-zone-${zone}`}
            accessibilityRole="button"
            onPress={() => onPick(zone)}
            className="min-h-12 flex-row items-center gap-3 rounded-control px-3 active:bg-surface-2"
          >
            <Text className="flex-1 font-bold text-ink">{zoneLabel(zone)}</Text>
            <Text className="text-sm text-ink-soft">{offsetText(zone)}</Text>
            {zone === current && (
              <Check
                size={18}
                color={colors.brand}
                accessibilityLabel={t("account.region.currentTimeZone")}
              />
            )}
          </Pressable>
        )}
        ListEmptyComponent={
          <Text className="px-3 py-8 text-center text-sm font-bold text-ink-faint">
            {t("account.region.noTimeZone")}
          </Text>
        }
        ListFooterComponent={
          matches.length > shown.length ? (
            <Text className="px-3 py-3 text-center text-sm text-ink-faint">
              {t("account.region.moreTimeZones", { count: matches.length - shown.length })}
            </Text>
          ) : null
        }
      />
    </View>
  );
}
