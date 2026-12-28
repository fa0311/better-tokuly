import type { common } from "@tokuly/api";
import { applyCompletion, completionAt } from "@tokuly/core/notes";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useDebounce } from "use-debounce";
import { UserFace, useHandleOf, useNameOf } from "#/components/identity";
import { useHashtagSearch, useMentionSearch, useTrendingHashtags } from "./data";

/** As many as fit above the keyboard. */
const SHOWN = 6;

interface Suggestion {
  key: string;
  /** What replaces the token being typed. */
  insert: string;
  label: string;
  detail: string;
  user?: common.UserSummary;
}

/**
 * What the note composer offers while a `#tag` or an `@handle` is being typed at the caret, as on
 * the web: the tags in use now or those starting so, friends or the people found. A tap writes it
 * in. Nothing otherwise.
 */
export function ComposeSuggestions({
  text,
  caret,
  onComplete,
}: {
  text: string;
  caret: number;
  onComplete(next: { text: string; caret: number }): void;
}) {
  const handleOf = useHandleOf();
  const nameOf = useNameOf();
  const { t } = useTranslation("notes");
  const completion = completionAt(text, caret);
  const [query] = useDebounce(completion?.query ?? "", 180);
  const tagging = completion?.kind === "hashtag";
  // Unread is quiet: a help while writing, which goes on without it.
  const found = useHashtagSearch(query, tagging && query !== "");
  // Unread is quiet: a help while writing, which goes on without it.
  const trending = useTrendingHashtags(tagging && query === "");
  // Unread is quiet: a help while writing, which goes on without it.
  const people = useMentionSearch(query, completion?.kind === "mention");
  if (!completion) return null;

  const suggestions: Suggestion[] = tagging
    ? ((query ? found.data : trending.data?.map((entry) => entry.hashtag)) ?? []).map(
        (hashtag) => ({
          key: hashtag.tag,
          insert: `#${hashtag.tag}`,
          label: `#${hashtag.tag}`,
          detail: t("compose.tagCount", { count: Number(hashtag.noteCount) }),
        }),
      )
    : (people.data ?? []).map((user) => ({
        key: user.id,
        insert: handleOf({ user }),
        label: nameOf({ user }),
        detail: handleOf({ user }),
        user,
      }));
  if (suggestions.length === 0) return null;
  return (
    <View
      testID="note-suggestions"
      accessibilityLabel={t("compose.suggestions")}
      className="overflow-hidden rounded-2xl border-2 border-line bg-surface"
    >
      {suggestions.slice(0, SHOWN).map((suggestion) => (
        <Pressable
          key={suggestion.key}
          testID={`note-suggestion-${suggestion.key}`}
          accessibilityRole="button"
          onPress={() => onComplete(applyCompletion(text, completion, suggestion.insert))}
          className="min-h-11 flex-row items-center gap-2.5 px-3 py-1.5 active:bg-surface-2"
        >
          {suggestion.user && <UserFace user={suggestion.user} size="sm" link={false} />}
          <Text numberOfLines={1} className="min-w-0 flex-1 font-black text-ink">
            {suggestion.label}
          </Text>
          <Text numberOfLines={1} className="max-w-[45%] text-sm text-ink-faint">
            {suggestion.detail}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
