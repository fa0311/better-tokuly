import { useMutation } from "@tanstack/react-query";
import { identity } from "@tokuly/api";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { adoptMe } from "../data";

/** Language and time zone are stored with the profile on the account. */
export function useSaveRegion() {
  return useMutation({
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
}
