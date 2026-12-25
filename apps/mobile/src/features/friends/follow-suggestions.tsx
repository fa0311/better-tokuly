import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { social } from "@tokuly/api";
import { followKeys } from "@tokuly/core/friends";
import { X } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Chip } from "#/components/card";
import { IconButton } from "#/components/icon-button";
import { UserRow, useNameOf } from "#/components/identity";
import { Section } from "#/components/page";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { followClient } from "./data";
import { FollowButton } from "./relation";

/** The reasons there are words for; anything else (a future signal) is not shown. */
const REASONS = [
  "FOLLOWS_YOU",
  "FRIEND_OF_FRIEND",
  "FOLLOWED_BY_FOLLOWING",
  "POPULAR_AT_SCHOOL",
  "POPULAR_IN_COMMUNITY",
] as const;

const known = (reason: string): reason is (typeof REASONS)[number] =>
  (REASONS as readonly string[]).includes(reason);

/** おすすめアカウント, as on the web: people to follow, each with why, follow and "not interested". */
export function FollowSuggestions() {
  const nameOf = useNameOf();
  const { t } = useTranslation("follows");
  const queryClient = useQueryClient();
  const { colors } = useTheme();
  const suggestions = useQuery({
    queryKey: followKeys.suggestions,
    queryFn: () => followClient().listFollowSuggestions({ limit: 20 }),
  });
  const dismiss = useMutation({
    mutationFn: (userId: string) => followClient().dismissFollowSuggestion({ userId }),
    onMutate: (userId) =>
      queryClient.setQueryData<social.ListFollowSuggestionsResponse>(
        followKeys.suggestions,
        (data) =>
          data && {
            ...data,
            suggestions: data.suggestions.filter((suggestion) => suggestion.user?.id !== userId),
          },
      ),
    onError: (error) => {
      toast.error(errorMessage(error, { namespace: "follows" }));
      return queryClient.invalidateQueries({ queryKey: followKeys.suggestions });
    },
  });

  const rows = suggestions.data?.suggestions ?? [];
  if (rows.length === 0) return null;
  return (
    <Section title={t("suggestions.title")}>
      <View testID="follow-suggestions" className="rounded-card bg-surface py-1">
        {rows.map(
          (suggestion) =>
            suggestion.user && (
              <UserRow
                key={suggestion.user.id}
                testID={`follow-suggestion-${suggestion.user.handle}`}
                user={suggestion.user}
                note={<Reasons suggestion={suggestion} />}
              >
                <View className="flex-row items-center gap-1">
                  <FollowButton user={suggestion.user} relation={suggestion.relation} size="sm" />
                  <IconButton
                    icon={<X size={16} color={colors["ink-soft"]} />}
                    label={t("suggestions.dismiss", { name: nameOf({ user: suggestion.user }) })}
                    onPress={() => suggestion.user && dismiss.mutate(suggestion.user.id)}
                  />
                </View>
              </UserRow>
            ),
        )}
      </View>
    </Section>
  );
}

function Reasons({ suggestion }: { suggestion: social.FollowSuggestion }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("follows");
  const reasons = suggestion.reasons.filter(known).slice(0, 2);
  const first = suggestion.followedBy[0];
  if (reasons.length === 0 && !first) return null;
  return (
    <View className="mt-1 flex-row flex-wrap items-center gap-1.5">
      {reasons.map((reason) => (
        <Chip key={reason}>{t(`suggestions.reasons.${reason}`)}</Chip>
      ))}
      {first && (
        <Text numberOfLines={1} className="text-xs text-ink-soft">
          {suggestion.followedByCount > 1
            ? t("suggestions.followedByMany", {
                name: nameOf({ user: first }),
                count: suggestion.followedByCount - 1,
              })
            : t("suggestions.followedBy", { name: nameOf({ user: first }) })}
        </Text>
      )}
    </View>
  );
}
