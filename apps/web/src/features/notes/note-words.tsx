import { useQuery } from "@tanstack/react-query";
import { type common, social } from "@tokuly/api";
import { shortcodePrefixAt } from "@tokuly/core/emoji";
import { inserted } from "@tokuly/core/message";
import { applyCompletion, type Completion, completionAt } from "@tokuly/core/notes";
import { Smile } from "lucide-react";
import {
  type ClipboardEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type RefObject,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useDebounce } from "use-debounce";
import { useHandleOf, useNameOf } from "#/components/identity";
import { type Suggestion, SuggestionList, useListPlace } from "#/components/message";
import { Avatar } from "#/components/ui/avatar";
import { BotMentionHint } from "#/features/chat/bot";
import { EmojiPicker } from "#/features/emoji";
import { EmojiSuggestBar } from "#/features/emoji/suggest-bar";
import { api, profileClient } from "#/lib/api";
import { cn } from "#/lib/cn";
import { focusOnOpen } from "#/lib/focus";
import { useGrowing } from "#/lib/grow";
import { isInputMethodKey } from "#/lib/input-method";
import { caretLine } from "#/lib/typed-line";
import { useTranslation } from "#/lib/use-translation";
import { useHashtagSearch, useTrendingHashtags } from "./api";

const friendClient = () => api().service(social.FriendService);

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

/** What a tool outside the field puts into it. */
export interface NoteWordsHandle {
  /** Puts an emoji where the selection is. */
  insert(emoji: string): void;
}

/** The button that picks an emoji, a custom one too, into the words of `words`. */
export function NoteEmojiButton({
  words,
  className,
}: {
  words: RefObject<NoteWordsHandle | null>;
  className?: string;
}) {
  const { t } = useTranslation("common");
  return (
    <EmojiPicker
      keepOpen
      onPick={(emoji) => words.current?.insert(emoji)}
      trigger={
        <button
          type="button"
          aria-label={t("composer.emoji")}
          className={cn(
            "grid size-10 place-items-center rounded-full text-brand hover:bg-brand-soft",
            className,
          )}
        >
          <Smile className="size-5" />
        </button>
      }
    />
  );
}

/**
 * The words of a note: a field that grows with them and, at the line being typed, the emoji, hashtags
 * and people that complete it: however long the note is, they are beside the caret and in view. `plain`: the words are for no note, so only the
 * emoji are offered.
 */
export function NoteWords({
  ref,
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
  corner,
  className,
}: {
  ref?: Ref<NoteWordsHandle>;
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
  /** A tool inside the field, at its lower right; the words keep clear of it. */
  corner?: ReactNode;
  className?: string;
}) {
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

  // Before the offers are placed: they stand beside a line of it.
  useGrowing(field, text);

  // The offers stand beside the line of the word they are for.
  const typedFrom = completion?.start ?? shortcodePrefixAt(text, caret)?.start;
  const place = useListPlace(field, typedFrom, caretLine, "below");
  const beside = { [place.at === "below" ? "top" : "bottom"]: place.from + 4 };

  useEffect(() => {
    if (autoFocus) focusOnOpen(field.current);
    // Once, as it appears.
  }, []);

  /** Where the caret belongs once words that were put in are in the field. */
  const caretAfter = useRef<number | null>(null);
  // Before the next key: any later, and it would land in the wrong place.
  useLayoutEffect(() => {
    const at = caretAfter.current;
    if (at === null) return;
    caretAfter.current = null;
    field.current?.focus({ preventScroll: true });
    field.current?.setSelectionRange(at, at);
  }, [text, caret]);

  const complete = (next: { text: string; caret: number }) => {
    onChange(next.text);
    setCaret(next.caret);
    caretAfter.current = next.caret;
  };
  useImperativeHandle(ref, () => ({
    insert: (emoji) => {
      const { selectionStart = text.length, selectionEnd = text.length } = field.current ?? {};
      complete(inserted(text, selectionStart, selectionEnd, emoji));
    },
  }));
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
      <div className="relative flex gap-3">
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
            corner && "pb-12",
          )}
        />
        {corner && <span className="absolute right-1.5 bottom-1.5">{corner}</span>}
        {/* `:` autocomplete: custom and Unicode emoji by name. */}
        <div className="absolute inset-x-0 z-30" style={beside}>
          <EmojiSuggestBar text={text} caret={caret} onComplete={complete} />
        </div>
        {suggesting && (
          <SuggestionList
            suggestions={suggestions}
            active={activeIndex}
            onActive={setActive}
            onPick={accept}
            height={place.height}
            className="inset-x-0"
            style={beside}
          />
        )}
      </div>

      {!plain && text.includes("@") && <BotMentionHint text={text} className="mt-2 rounded-xl" />}
    </div>
  );
}
