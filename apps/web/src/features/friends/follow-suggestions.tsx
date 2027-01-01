import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { social } from "@tokuly/api";
import { isKnownReason } from "@tokuly/core/friends/follow-lists";
import { X } from "lucide-react";
import { toast } from "sonner";
import { UserRow, useNameOf } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { FollowButton } from "./follow-button";
import { followClient, followKeys } from "./follow-data";
import { Tag } from "./parts";

/**
 * おすすめアカウント: people to follow, each with why, follow and "not interested".
 * `link={false}` where their pages cannot be opened (the first run stands in place of the app).
 */
export function FollowSuggestions({ link = true }: { link?: boolean }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("follows");
  const queryClient = useQueryClient();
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
    <section data-testid="follow-suggestions">
      <Heading level={4} className="px-3 pb-1">
        {t("suggestions.title")}
      </Heading>
      {rows.map(
        (suggestion) =>
          suggestion.user && (
            <UserRow
              key={suggestion.user.id}
              data-testid="follow-suggestion"
              user={suggestion.user}
              link={link}
              note={<Reasons suggestion={suggestion} />}
              // Two buttons leave no room for the name on a phone: they go under it, as in the follow lists.
              className="rounded-2xl px-3 py-2.5 max-sm:flex-wrap"
            >
              <span className="flex items-center gap-1 max-sm:w-full max-sm:justify-end">
                <FollowButton user={suggestion.user} relation={suggestion.relation} />
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={t("suggestions.dismiss", { name: nameOf({ user: suggestion.user }) })}
                  onClick={() => dismiss.mutate(suggestion.user!.id)}
                >
                  <X className="size-4" />
                </Button>
              </span>
            </UserRow>
          ),
      )}
    </section>
  );
}

function Reasons({ suggestion }: { suggestion: social.FollowSuggestion }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("follows");
  const reasons = suggestion.reasons.filter(isKnownReason).slice(0, 2);
  const first = suggestion.followedBy[0];
  if (reasons.length === 0 && !first) return null;
  return (
    <span className="flex min-w-0 items-center gap-1.5">
      {reasons.map((reason) => (
        <Tag key={reason}>{t(`suggestions.reasons.${reason}`)}</Tag>
      ))}
      {first && (
        <span className="truncate text-xs">
          {suggestion.followedByCount > 1
            ? t("suggestions.followedByMany", {
                name: nameOf({ user: first }),
                count: suggestion.followedByCount - 1,
              })
            : t("suggestions.followedBy", { name: nameOf({ user: first }) })}
        </span>
      )}
    </span>
  );
}
