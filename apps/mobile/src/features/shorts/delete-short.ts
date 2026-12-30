import { useQueryClient } from "@tanstack/react-query";
import { shorts } from "@tokuly/api";
import { REFUSED } from "@tokuly/core/actions";
import { removeShortEverywhere } from "@tokuly/core/shorts";
import { SHORTS_ANSWERS } from "@tokuly/core/shorts/answers";
import { useTranslation } from "react-i18next";
import { confirm } from "#/components/confirm";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";

/** Deletes one's short after asking; `onDeleted` runs once it is gone. */
export function useDeleteShort() {
  const { t } = useTranslation("shorts");
  const queryClient = useQueryClient();
  return (short: shorts.Short, onDeleted?: () => void) =>
    void confirm({
      title: t("studio.deleteTitle"),
      description: t("studio.deleteBody"),
      confirmLabel: t("studio.delete"),
      danger: true,
      send: async () => {
        try {
          const answer = await asAccount(({ api }) =>
            api.service(shorts.ShortService).deleteShort({ shortId: short.id }),
          );
          if (!answer) return;
          removeShortEverywhere(queryClient, short.id);
          onDeleted?.();
          say(SHORTS_ANSWERS, "studio.deleted");
        } catch (error) {
          toast.error(errorMessage(error, { namespace: "shorts" }));
          return REFUSED;
        }
      },
    });
}
