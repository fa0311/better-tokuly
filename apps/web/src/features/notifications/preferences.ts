import { useMutation, useQueryClient } from "@tanstack/react-query";
import { create, notify } from "@tokuly/api";
import { NOTIFICATIONS_ANSWERS } from "@tokuly/core/notifications/answers";
import { toast } from "sonner";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { notifyKeys, preferencesClient } from "./api";

const MUTATION_KEY = ["notify", "preferences"] as const;
/**
 * Changes are sent one after another, in the order they were made: two saves
 * racing each other could otherwise land in the wrong order and the server
 * would keep the older one.
 */
const IN_ORDER = { id: "notify.preferences" } as const;

export interface QuietHoursValue {
  enabled: boolean;
  startMinute: number;
  endMinute: number;
}

/**
 * Changes to the notification preferences. A switch moves the moment it is
 * tapped; the server's answer (the whole preferences) then replaces the guess.
 */
export function usePreferenceActions() {
  const queryClient = useQueryClient();

  const guess = (edit: (preferences: notify.Preferences) => notify.Preferences) =>
    queryClient.setQueryData<notify.Preferences>(
      notifyKeys.preferences,
      (preferences) => preferences && edit(preferences),
    );
  const settle = (preferences: notify.Preferences | undefined) => {
    // While other changes are still on their way, an answer is already out of date.
    if (preferences && queryClient.isMutating({ mutationKey: MUTATION_KEY }) <= 1)
      queryClient.setQueryData(notifyKeys.preferences, preferences);
  };
  const onError = (error: unknown) => {
    toast.error(errorMessage(error));
    void queryClient.invalidateQueries({ queryKey: notifyKeys.preferences });
  };

  const setCategory = useMutation({
    mutationKey: MUTATION_KEY,
    scope: IN_ORDER,
    mutationFn: (change: { category: string; inbox?: boolean; push?: boolean }) =>
      preferencesClient().updatePreferences({ categories: [change] }),
    onMutate: (change) =>
      guess((preferences) => ({
        ...preferences,
        categories: preferences.categories.map((category) =>
          category.category === change.category
            ? {
                ...category,
                inbox: change.inbox ?? category.inbox,
                push: change.push ?? category.push,
              }
            : category,
        ),
      })),
    onSuccess: (response) => settle(response.preferences),
    onError,
  });

  const setQuietHours = useMutation({
    mutationKey: MUTATION_KEY,
    scope: IN_ORDER,
    mutationFn: (quietHours: QuietHoursValue) =>
      preferencesClient().updatePreferences({ quietHours }),
    onMutate: (quietHours) =>
      guess((preferences) => ({
        ...preferences,
        quietHours: create(notify.QuietHoursSchema, quietHours),
      })),
    onSuccess: (response) => settle(response.preferences),
    onError,
  });

  const setPushPreview = useMutation({
    mutationKey: MUTATION_KEY,
    scope: IN_ORDER,
    mutationFn: (pushPreview: notify.PushPreview) =>
      preferencesClient().updatePreferences({ pushPreview }),
    onMutate: (pushPreview) => guess((preferences) => ({ ...preferences, pushPreview })),
    onSuccess: (response) => settle(response.preferences),
    onError,
  });

  const pause = useMutation({
    mutationKey: MUTATION_KEY,
    scope: IN_ORDER,
    /** 0 = until resumed. */
    mutationFn: (durationSeconds: number) => preferencesClient().pausePush({ durationSeconds }),
    onSuccess: (response) => {
      settle(response.preferences);
      say(NOTIFICATIONS_ANSWERS, "pause.toast.paused");
    },
    onError,
  });

  const resume = useMutation({
    mutationKey: MUTATION_KEY,
    scope: IN_ORDER,
    mutationFn: () => preferencesClient().resumePush({}),
    onSuccess: (response) => {
      settle(response.preferences);
      say(NOTIFICATIONS_ANSWERS, "pause.toast.resumed");
    },
    onError,
  });

  /**
   * The quiet hours as the latest change left them, sent or still on its way:
   * what the next change builds on. A render can be one step behind this, so
   * two quick changes must not be combined from what is on screen.
   */
  const latestQuietHours = (): QuietHoursValue | undefined => {
    const quietHours = queryClient.getQueryData<notify.Preferences>(
      notifyKeys.preferences,
    )?.quietHours;
    return (
      quietHours && {
        enabled: quietHours.enabled,
        startMinute: quietHours.startMinute,
        endMinute: quietHours.endMinute,
      }
    );
  };

  return { setCategory, setQuietHours, setPushPreview, latestQuietHours, pause, resume };
}
