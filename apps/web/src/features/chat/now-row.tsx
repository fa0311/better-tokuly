import { Link } from "@tanstack/react-router";
import type { common } from "@tokuly/api";
import { type TogetherKindId, togetherChips, togetherEntries } from "@tokuly/core/spaces";
import type { ReactNode } from "react";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { useFollowedThreads } from "#/features/community/api";
import { FreeRow } from "#/features/plans";
import { useTogether } from "#/features/spaces";
import { useTranslation } from "#/lib/use-translation";

/**
 * What goes on now with the people one talks with, over the conversations: a chip for each kind of
 * place somebody is in, which leads to its cards in ルーム, one for followed threads with news, and
 * who is free. One row of one height, whatever is in it (`FreeRow`).
 */
export function NowRow({ className }: { className?: string }) {
  const { t } = useTranslation("spaces");
  // Unread is quiet: both are said beside the conversations, and have pages of their own.
  const together = useTogether();
  // Unread is quiet: as above.
  const followed = useFollowedThreads();
  const chips = togetherChips(togetherEntries(together.data ?? []));
  const threads = followed.items?.filter((thread) => thread.viewer?.unread) ?? [];
  return (
    <FreeRow
      className={className}
      label={t("together.now")}
      waiting={together.isLoading || followed.isLoading}
    >
      {(chips.length > 0 || threads.length > 0) && (
        <>
          {chips.map((chip) => (
            <TogetherLink key={chip.id} {...chip} />
          ))}
          {threads.length > 0 && (
            <Link to="/communities" className={CHIP} data-testid="now-threads">
              <Words emoji="🧵" title={t("together.threads")} count={threads.length}>
                {t("together.threadsNew")}
              </Words>
            </Link>
          )}
        </>
      )}
    </FreeRow>
  );
}

const CHIP =
  "pressable sticker-sm flex h-12 max-w-64 shrink-0 items-center gap-2 rounded-full bg-surface px-3";

function TogetherLink({
  id,
  emoji,
  count,
  people,
}: {
  id: TogetherKindId;
  emoji: string;
  count: number;
  people: common.UserSummary[];
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("spaces");
  const kind = t(`together.kinds.${id}`);
  const name = nameOf({ user: people[0] });
  const more = people.length - 1;
  return (
    <Link
      to="/spaces"
      search={{ kind: id }}
      className={CHIP}
      aria-label={
        more > 0
          ? t("together.chipMore", { kind, name, count: more })
          : t("together.chip", { kind, name })
      }
      data-testid={`now-${id}`}
    >
      <Words emoji={emoji} title={kind} count={count}>
        {more > 0 ? `${name} +${more}` : name}
      </Words>
      <Avatar user={people[0]} size="xs" />
    </Link>
  );
}

function Words({
  emoji,
  title,
  count,
  children,
}: {
  emoji: string;
  title: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <>
      <span className="text-xl" aria-hidden>
        {emoji}
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-1 text-sm leading-tight font-black">
          <span className="truncate">{title}</span>
          {count > 1 && <span className="shrink-0 text-ink-soft tabular-nums">{count}</span>}
        </span>
        <span className="block truncate text-[11px] leading-tight font-bold text-ink-soft">
          {children}
        </span>
      </span>
    </>
  );
}
