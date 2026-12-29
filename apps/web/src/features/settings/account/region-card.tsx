import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { identity } from "@tokuly/api";
import { deviceTimeZone } from "@tokuly/core/format";
import { searchTimeZones, zoneLabel } from "@tokuly/core/format/time-zone";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { LOCALE_METADATA, matchLanguage, SUPPORTED_LANGUAGES } from "@tokuly/i18n/language";
import { Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { Row } from "#/components/ui/row";
import { SearchField } from "#/components/ui/search-field";
import { SelectField } from "#/components/ui/select";
import { accountClient } from "#/lib/api";
import { readCookie } from "#/lib/cookies";
import { errorMessage } from "#/lib/errors";
import { deviceLanguage, LANGUAGE_COOKIE, type Language, setLanguage } from "#/lib/i18n";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { adoptMe } from "../data";
import { Group } from "../shell/settings-page";
import { allTimeZones, zoneOffset } from "./time-zone";

/** The choice of no language: the one of the device. */
const DEVICE = "device";

/** Languages are named in themselves, so the list reads the same in every language. */
const LANGUAGES = SUPPORTED_LANGUAGES.map((value) => ({
  value,
  label: LOCALE_METADATA[value].label,
}));

/** Most zones listed at once; typing narrows the rest down. */
const MAX_ZONES_SHOWN = 60;

/** Language of the app (and of mails from Tokuly) and the account's time zone. */
export function RegionCard({ me }: { me: identity.Me }) {
  const { t } = useTranslation("settings");
  const [pickingZone, setPickingZone] = useState(false);
  // The language chosen on this browser; none while it follows the device's.
  const [chosen, setChosen] = useState(() => matchLanguage(readCookie(LANGUAGE_COOKIE)) ?? null);
  const deviceZone = deviceTimeZone();
  const queryClient = useQueryClient();

  // Language and time zone are stored with the profile on the account.
  const save = useMutation({
    mutationFn: (patch: { locale?: string; timeZone?: string }) =>
      accountClient().updateProfile(patch),
    onSuccess: (response, patch) => {
      adoptMe(response.me);
      if (patch.timeZone) say(SETTINGS_ANSWERS, "account.region.timeZoneSaved");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "settings" })),
  });

  const changeLanguage = (next: Language | typeof DEVICE) => {
    const choice = next === DEVICE ? null : next;
    setChosen(choice);
    // The app switches at once; the account remembers it for mails.
    const language = setLanguage(choice);
    // Words the server wrote (a recap's, the log's) were in the language before: read again.
    void queryClient.invalidateQueries();
    save.mutate({ locale: language });
  };

  return (
    <Group title={t("account.region.title")}>
      <SelectField<Language | typeof DEVICE>
        label={t("account.region.language")}
        hint={t("account.region.languageHint")}
        value={chosen ?? DEVICE}
        onChange={changeLanguage}
        options={[
          {
            value: DEVICE,
            label: t("account.region.deviceLanguage", {
              language: LOCALE_METADATA[deviceLanguage()].label,
            }),
          },
          ...LANGUAGES,
        ]}
      />

      <div className="mt-5">
        <p className="px-1 text-sm font-bold">{t("account.region.timeZone")}</p>
        <Row
          className="mt-1.5 border-2 border-line"
          title={<span data-testid="account-time-zone">{zoneLabel(me.timeZone)}</span>}
          note={zoneOffset(me.timeZone)}
        >
          <Button
            size="sm"
            variant="secondary"
            className="shrink-0"
            onClick={() => setPickingZone(true)}
          >
            {t("account.region.changeTimeZone")}
          </Button>
        </Row>
        <p className="mt-1.5 px-1 text-sm text-ink-soft">{t("account.region.timeZoneHint")}</p>
        {deviceZone !== me.timeZone && (
          <Button
            size="sm"
            variant="lime"
            className="mt-3"
            loading={save.isPending && save.variables?.timeZone === deviceZone}
            onClick={() => save.mutate({ timeZone: deviceZone })}
          >
            {t("account.region.useDeviceZone", { zone: zoneLabel(deviceZone) })}
          </Button>
        )}
      </div>

      {pickingZone && (
        <TimeZoneDialog
          current={me.timeZone}
          onClose={() => setPickingZone(false)}
          onPick={(timeZone) => {
            setPickingZone(false);
            if (timeZone !== me.timeZone) save.mutate({ timeZone });
          }}
        />
      )}
    </Group>
  );
}

function TimeZoneDialog({
  current,
  onPick,
  onClose,
}: {
  current: string;
  onPick(zone: string): void;
  onClose(): void;
}) {
  const { t } = useTranslation("settings");
  const [query, setQuery] = useState("");
  // Before anything is typed, the zones most likely wanted lead the list: the current one and this device's.
  const likely = query.trim() ? [] : [...new Set([current, deviceTimeZone()])];
  const matches = [
    ...likely,
    ...searchTimeZones(allTimeZones(), query).filter((zone) => !likely.includes(zone)),
  ];
  const shown = matches.slice(0, MAX_ZONES_SHOWN);

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("account.region.pickTimeZone")}
    >
      <SearchField
        value={query}
        onChange={setQuery}
        placeholder={t("account.region.searchTimeZone")}
        autoFocus
      />
      <ul className="mt-3 flex min-h-64 flex-col gap-0.5">
        {shown.map((zone) => (
          <li key={zone}>
            <button
              type="button"
              onClick={() => onPick(zone)}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-surface-2"
            >
              <span className="min-w-0 flex-1 truncate font-bold">{zoneLabel(zone)}</span>
              <span className="shrink-0 text-sm tabular-nums text-ink-soft">
                {zoneOffset(zone)}
              </span>
              {zone === current && (
                <Check
                  className="size-5 shrink-0 text-brand"
                  aria-label={t("account.region.currentTimeZone")}
                />
              )}
            </button>
          </li>
        ))}
        {matches.length === 0 && (
          <li className="px-3 py-8 text-center text-sm font-bold text-ink-faint">
            {t("account.region.noTimeZone")}
          </li>
        )}
        {matches.length > shown.length && (
          <li className="px-3 py-3 text-center text-sm text-ink-faint">
            {t("account.region.moreTimeZones", { count: matches.length - shown.length })}
          </li>
        )}
      </ul>
    </Dialog>
  );
}
