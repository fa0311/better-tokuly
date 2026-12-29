import { useMutation } from "@tanstack/react-query";
import { identity } from "@tokuly/api";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { toast } from "#/components/toast";
import { type Account, currentAccount } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { say } from "#/lib/say";
import { readSecure, writeSecure } from "#/platform/secure-storage";
import { adoptMe } from "../data";

/** The language of this app that the account has been told last. */
export const toldLanguageKey = (userId: string) => `tokuly.language.told.${userId}`;

/** What stands there while a language is on its way: an app closed before the answer tells it again. */
const UNSURE = "";

/** Language and time zone are stored with the profile on the account. */
const saveRegion = (patch: { locale?: string; timeZone?: string }, owner?: Account) =>
  asAccount(async (account) => {
    const { locale } = patch;
    const told = (value: string) => writeSecure(toldLanguageKey(account.userId), value);
    const [response] = await Promise.all([
      account.api.service(identity.AccountService).updateProfile(patch),
      locale && told(UNSURE),
    ]);
    if (locale) await told(locale);
    return adoptMe(account, response.me);
  }, owner);

export function useSaveRegion() {
  return useMutation({
    mutationFn: (patch: Parameters<typeof saveRegion>[0]) => saveRegion(patch),
    onSuccess: (done, patch) => {
      if (done && patch.timeZone) say(SETTINGS_ANSWERS, "account.region.timeZoneSaved");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "settings" })),
  });
}

/**
 * At a start: a language that changed while the app was closed, in the phone's settings, is the account's
 * too. Only a change is told: an account may have another language elsewhere, on purpose. What does not reach
 * the server is told at the next start. Says whether something was told.
 */
export async function tellChangedLanguage(): Promise<boolean> {
  const account = currentAccount();
  if (!account) return false;
  const key = toldLanguageKey(account.userId);
  const told = await readSecure(key);
  const locale = i18n.language;
  if (told === locale) return false;
  if (told === null) {
    await writeSecure(key, locale);
    return false;
  }
  return Boolean(await saveRegion({ locale }, account));
}
