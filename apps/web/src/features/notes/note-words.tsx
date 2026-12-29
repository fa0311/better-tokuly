import { useQuery } from "@tanstack/react-query";
import { type common, social } from "@tokuly/api";
import { applyCompletion, type Completion, completionAt } from "@tokuly/core/notes";
import {
  type ClipboardEvent,
  type KeyboardEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useDebounce } from "use-debounce";
import { useHandleOf, useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { BotMentionHint } from "#/features/chat/bot";
import { EmojiSuggestBar } from "#/features/emoji/suggest-bar";
import { api, profileClient } from "#/lib/api";
import { cn } from "#/lib/cn";
import { focusOnOpen } from "#/lib/focus";
import { isInputMethodKey } from "#/lib/input-method";
import { useTranslation } from "#/lib/use-translation";
import { useHashtagSearch, useTrendingHashtags } from "./api";

const friendClient = () => api().service(social.FriendService);

/** What the composer offers while a `#tag` or `@handle` is being typed. */
interface Suggestion {
  key: string;
  /** What replaces the token being typed. */
  insert: string;
  label: string;
  detail?: string;
  user?: common.UserSummary;
}

/** Hashtags or people matching what is being typed at the caret. */
function useSuggestions(completion: Completion | undefined): Suggestion[] {
  const handleOf = useHandleOf();
  const nameOf = useNameOf();
  const { t } = useTranslation("notes");
  const kind = completion?.kind;
  const [query] = useDebounce(completion?.query ?? "", 180);
  const hashtags = useHashtagSearch(query, kind === "hashtag" && query !== "");
  const trending = useTrendingHashtags();
  const people = useQuery({
    queryKey: ["notes", "mention-search", query] as const,
    queryFn: async () => {
      // Before anything is typed, friends are who people most likely mean.
      if (!query)
        return (await friendClient().listFriends({ page: { limit: 6 } })).friends.flatMap(
          (friend) => (friend.user ? [friend.user] : []),
        );
      return (await profileClient().searchUsers({ query, page: { limit: 6 } })).results.flatMap(
        (result) => (result.user ? [result.user] : []),
      );
    },
    enabled: kind === "mention",
    staleTime: 30_000,
  });

  if (kind === "hashtag") {
    const found = query
      ? (hashtags.data ?? [])
      : (trending.data?.map((entry) => entry.hashtag) ?? []);
    return found.slice(0, 6).map((hashtag) => ({
      key: hashtag.tag,
      insert: `#${hashtag.tag}`,
      label: `#${hashtag.tag}`,
      detail: t("compose.tagCount", { count: Number(hashtag.noteCount) }),
    }));
  }
  if (kind === "mention") {
    return (people.data ?? []).slice(0, 6).map((user) => ({
      key: user.id,
      insert: handleOf({ user }),
      label: nameOf({ user }),
      detail: handleOf({ user }),
      user,
    }));
  }
  return [];
}

/**
 * The words of a note: a field that grows with them and, under it, the emoji, hashtags and people
 * that complete what is being typed at the caret. `plain`: the words are for no note, so only the
 * emoji are offered.
 */
export function NoteWords({
  text,
  onChange,
  placeholder,
  label = placeholder,
  avatar,
  plain = false,
  autoFocus = false,
  invalid,
  describedBy,
  onFiles,
  onSubmit,
  className,
}: {
  text: string;
  onChange(text: string): void;
  placeholder: string;
  /** What the field is called, where its placeholder does not say it. */
  label?: string;
  /** Whose words, beside the field. */
  avatar?: common.UserSummary;
  plain?: boolean;
  /** Written in as soon as it is there: the composer is about nothing else. */
  autoFocus?: boolean;
  invalid?: boolean;
  describedBy?: string;
  /** Pictures pasted into the text. */
  onFiles(files: File[]): void;
  /** Ctrl or ⌘ with Enter. */
  onSubmit(): void;
  className?: string;
}) {
  const { t } = useTranslation("notes");
  const field = useRef<HTMLTextAreaElement>(null);
  const [caret, setCaret] = useState(text.length);
  const [dismissedAt, setDismissedAt] = useState<number>();
  const [active, setActive] = useState(0);
  const completion = plain ? undefined : completionAt(text, caret);
  // Unread is quiet: a name can be typed without the list that offers it.
  const suggestions = useSuggestions(completion);
  const suggesting =
    Boolean(completion) && suggestions.length > 0 && dismissedAt !== completion?.start;
  const activeIndex = Math.min(active, suggestions.length - 1);

  useEffect(() => {
    if (autoFocus) focusOnOpen(field.current);
    // Once, as it appears.
  }, []);

  // The field grows with the text.
  useLayoutEffect(() => {
    const element = field.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  }, [text]);

  const complete = (next: { text: string; caret: number }) => {
    onChange(next.text);
    setCaret(next.caret);
    requestAnimationFrame(() => {
      field.current?.focus({ preventScroll: true });
      field.current?.setSelectionRange(next.caret, next.caret);
    });
  };
  const accept = (suggestion: Suggestion) => {
    if (!completion) return;
    complete(applyCompletion(text, completion, suggestion.insert));
    setActive(0);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // Keys pressed while a Japanese conversion is under way belong to the input method.
    if (isInputMethodKey(event)) return;
    if (suggesting) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        setActive(
          (activeIndex + (event.key === "ArrowDown" ? 1 : suggestions.length - 1)) %
            suggestions.length,
        );
        return;
      }
      if ((event.key === "Enter" && !event.metaKey && !event.ctrlKey) || event.key === "Tab") {
        event.preventDefault();
        accept(suggestions[activeIndex]!);
        return;
      }
      if (event.key === "Escape") {
        // Closes the suggestions, not the composer.
        event.stopPropagation();
        setDismissedAt(completion?.start);
        return;
      }
    }
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      onSubmit();
    }
  };

  const onPaste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    const files = [...event.clipboardData.files];
    if (files.length === 0) return;
    event.preventDefault();
    onFiles(files);
  };

  return (
    <div>
      <div className="flex gap-3">
        {avatar && <Avatar user={avatar} />}
        <textarea
          // Both composers keep the words as a draft when they close.
          data-kept=""
          ref={field}
          value={text}
          rows={3}
          aria-label={label}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          placeholder={placeholder}
          onChange={(event) => {
            onChange(event.target.value);
            setCaret(event.target.selectionStart);
            setDismissedAt(undefined);
            setActive(0);
          }}
          onSelect={(event) => setCaret(event.currentTarget.selectionStart)}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          className={cn(
            "min-h-24 min-w-0 flex-1 resize-none bg-transparent py-2 text-[17px] leading-relaxed outline-none placeholder:text-ink-faint",
            className,
          )}
        />
      </div>

      {/* `:` autocomplete: custom and Unicode emoji by name. */}
      <EmojiSuggestBar text={text} caret={caret} className="mt-1" onComplete={complete} />

      {!plain && text.includes("@") && <BotMentionHint text={text} className="mt-2 rounded-xl" />}

      {suggesting && (
        <div
          role="listbox"
          aria-label={t("compose.suggestions")}
          className="sticker-sm mt-1 overflow-hidden rounded-2xl bg-surface"
        >
          {suggestions.map((suggestion, index) => (
            <button
              key={suggestion.key}
              type="button"
              role="option"
              aria-selected={index === activeIndex}
              // Keep the caret in the text field while a suggestion is picked.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => accept(suggestion)}
              className={cn(
                "flex w-full items-center gap-2.5 px-3 py-2 text-left",
                index === activeIndex ? "bg-brand-soft" : "hover:bg-surface-2",
              )}
            >
              {suggestion.user && <Avatar user={suggestion.user} size="sm" />}
              <span className="min-w-0 flex-1 truncate font-black">{suggestion.label}</span>
              <span className="shrink-0 text-sm text-ink-faint">{suggestion.detail}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
