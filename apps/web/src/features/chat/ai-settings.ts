import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { chat } from "@tokuly/api";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import type { TFunction } from "i18next";
import { toast } from "sonner";
import { api } from "#/lib/api";
import { say } from "#/lib/say";
import { assistClient, chatKeys } from "./api";
import { errorMessage } from "./errors";

/**
 * The AI assistant's settings: the caller's (provider, own keys, consent)
 * and the operator's (staff console). Every change answers with the new
 * settings, which replace the cached ones; the capabilities follow, since
 * `assistEnabled` depends on them.
 */

export const assistAdminClient = () => api().service(chat.AssistAdminService);

export const aiKeys = {
  settings: chatKeys.assistSettings,
  instance: ["chat", "assist-instance"] as const,
};

/** The providers in the order the server lists them. */
export const AI_PROVIDERS = [
  chat.AiProvider.ANTHROPIC,
  chat.AiProvider.OPENAI,
  chat.AiProvider.OPENAI_COMPATIBLE,
] as const;

/** "Anthropic (Claude)", "OpenAI"…, by the `t` of what shows it (`lib/use-translation.ts` says why). */
export function providerName(provider: chat.AiProvider, t: TFunction<"chat">): string {
  return t(`aiAdmin.providers.${chat.AiProvider[provider]}`);
}

export function useAssistSettings() {
  return useQuery({
    queryKey: aiKeys.settings,
    queryFn: async () => (await assistClient().getAssistSettings({})).settings,
  });
}

/** Stores the settings a change was answered with. */
export function useStoreAssistSettings() {
  const queryClient = useQueryClient();
  return (settings: chat.AssistSettings | undefined) => {
    queryClient.setQueryData(aiKeys.settings, settings);
    void queryClient.invalidateQueries({ queryKey: chatKeys.capabilities });
  };
}

/** A mutation of the caller's settings that stores what the server answers; no answer: nothing was changed. */
export function useAssistSettingsChange<T>(
  change: (input: T) => Promise<{ settings?: chat.AssistSettings } | undefined>,
  said?: () => void,
) {
  const store = useStoreAssistSettings();
  return useMutation({
    mutationFn: change,
    onSuccess: (response) => {
      if (!response) return;
      store(response.settings);
      said?.();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
}

export function useAssistInstance(enabled: boolean) {
  return useQuery({
    queryKey: aiKeys.instance,
    queryFn: async () => (await assistAdminClient().getAssistInstance({})).instance,
    enabled,
  });
}

/** A mutation of the operator settings that stores what the server answers. */
export function useAssistInstanceChange<T>(
  change: (input: T) => Promise<{ instance?: chat.AssistInstance }>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: change,
    onSuccess: (response) => {
      queryClient.setQueryData(aiKeys.instance, response.instance);
      void queryClient.invalidateQueries({ queryKey: aiKeys.settings });
      void queryClient.invalidateQueries({ queryKey: chatKeys.capabilities });
      say(CHAT_ANSWERS, "aiAdmin.saved");
    },
  });
}
