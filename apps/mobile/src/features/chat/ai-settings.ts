import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { chat } from "@tokuly/api";
import { chatKeys } from "@tokuly/core/chat";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";

/**
 * The account's AI assistant settings (provider, own keys, Tokuly Bot, whether others may use
 * its messages). Every change answers with the new settings, which replace the cached ones; the
 * capabilities follow, since `assistEnabled` depends on them.
 */

export const assistClient = () => api().service(chat.AssistService);

/** What an answer with the account's settings means for the cached ones. */
export function useStoreAssistSettings(): (settings: chat.AssistSettings | undefined) => void {
  const queryClient = useQueryClient();
  return (settings) => {
    queryClient.setQueryData(chatKeys.assistSettings, settings);
    void queryClient.invalidateQueries({ queryKey: chatKeys.capabilities });
  };
}

export function useAssistSettings() {
  return useQuery({
    queryKey: chatKeys.assistSettings,
    queryFn: async () => (await assistClient().getAssistSettings({})).settings,
  });
}

/** A change of the account's own settings that keeps what the server answers; `done` is said once it is made. No answer: nothing was changed. */
export function useAssistSettingsChange<T>(
  change: (input: T) => Promise<{ settings?: chat.AssistSettings } | undefined>,
  done?: string,
) {
  const store = useStoreAssistSettings();
  return useMutation({
    mutationFn: (input: T) => asAccount(() => change(input)),
    onSuccess: (answer) => {
      if (!answer) return;
      store(answer.settings);
      if (done) toast.success(done);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "chat" })),
  });
}
