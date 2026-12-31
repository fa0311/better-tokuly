import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { geo } from "@tokuly/api";
import { labelMeta, placeKeys, placeSuggested } from "@tokuly/core/places";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { DecisionPlace, useDecided } from "#/components/decided";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { asAccount, NS, placeClient } from "./data";

/**
 * Places the server suggests, from frequent stays or from an import, as the web's: added as a private
 * place or put away, one by one, each staying where it is once decided (`useDecided`).
 */
export function useSuggestedPlaces({
  suggestions,
  keyOf,
  addedWords,
  onAdded,
}: {
  suggestions: readonly geo.PlaceSuggestion[];
  keyOf(suggestion: geo.PlaceSuggestion): string;
  /** What stands where the buttons were once it is a place, of this name. */
  addedWords(name: string): string;
  onAdded(name: string): void;
}) {
  const queryClient = useQueryClient();
  const { t } = useTranslation(NS);
  const waiting = useDecided(suggestions, keyOf);
  const add = useMutation({
    mutationFn: (suggestion: geo.PlaceSuggestion) =>
      asAccount(() =>
        waiting.hold(placeClient().createPlace(placeSuggested(t, suggestion)), suggestion),
      ),
    onSuccess: (answer, suggestion) => {
      if (!answer) return;
      const name = answer.place?.name ?? "";
      waiting.decide(suggestion, addedWords(name));
      onAdded(name);
      void queryClient.invalidateQueries({ queryKey: placeKeys.all });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  return { ...waiting, add };
}

/** One suggested place with its two answers; `said` is what was decided, in their place. */
export function SuggestedPlace({
  testID,
  suggestion,
  title,
  detail,
  said,
  add,
  away,
  offer = false,
}: {
  /** Of the row; its buttons are `<testID>-accept` and `<testID>-dismiss`. */
  testID: string;
  suggestion: geo.PlaceSuggestion;
  title: string;
  detail?: string;
  said: string | undefined;
  add: { label: string; pending: boolean; onPress(): void };
  away: { label: string; pending?: boolean; onPress(): void };
  /** An offer nobody asked for, on a paper of its own; else one of a list in a card. */
  offer?: boolean;
}) {
  const { colors } = useTheme();
  const ink = offer ? INK_ON_BRIGHT : colors.ink;
  return (
    <View
      testID={testID}
      className={`gap-3 p-4 ${offer ? "rounded-card bg-sun" : "rounded-2xl bg-surface-2"}`}
      style={offer && sticker(colors)}
    >
      <View className="flex-row items-center gap-3">
        <Text className="w-9 text-center text-3xl">
          {labelMeta(suggestion.suggestedLabel).emoji}
        </Text>
        <View className="min-w-0 flex-1">
          <Text className="font-black" style={{ color: ink }}>
            {title}
          </Text>
          {detail ? (
            <Text className="text-sm font-bold opacity-75" style={{ color: ink }}>
              {detail}
            </Text>
          ) : null}
        </View>
      </View>
      <DecisionPlace said={said} color={ink}>
        <View className="flex-row justify-end gap-2">
          <Button
            testID={`${testID}-dismiss`}
            variant="ghost"
            tint={offer ? "on-bright" : undefined}
            size="sm"
            disabled={away.pending}
            onPress={away.onPress}
          >
            {away.label}
          </Button>
          <Button
            testID={`${testID}-accept`}
            variant="secondary"
            size="sm"
            loading={add.pending}
            onPress={add.onPress}
          >
            {add.label}
          </Button>
        </View>
      </DecisionPlace>
    </View>
  );
}
