import { Link } from "@tanstack/react-router";
import type { community } from "@tokuly/api";
import { imageUrl } from "@tokuly/core/community";
import { type ThreadFlag, threadCard, threadFlags } from "@tokuly/core/community/posts";
import {
  BarChart3,
  Heart,
  Lock,
  Megaphone,
  MessageCircle,
  Pin,
  ShieldQuestion,
} from "lucide-react";
import type { ReactNode } from "react";
import { Chip } from "#/components/ui/card";
import { EmojiText } from "#/features/emoji";
import { compactCount } from "#/features/engagement";
import { useTranslation } from "#/lib/use-translation";
import { NS } from "./api";
import { PostAuthor } from "./parts";

const FLAGS: Record<ThreadFlag, { className?: string; icon: ReactNode }> = {
  pinned: { className: "bg-sun text-[#17122b]", icon: <Pin className="size-3" /> },
  announcement: { className: "bg-sky text-[#17122b]", icon: <Megaphone className="size-3" /> },
  locked: { icon: <Lock className="size-3" /> },
  hidden: { className: "bg-coral text-[#17122b]", icon: <ShieldQuestion className="size-3" /> },
};

/** The chips that say what state a thread is in. */
export function ThreadFlags({ thread }: { thread: community.Thread }) {
  const { t } = useTranslation(NS);
  return threadFlags(thread).map((flag) => (
    <Chip key={flag} className={FLAGS[flag].className}>
      {FLAGS[flag].icon}
      {t(`thread.${flag}`)}
    </Chip>
  ));
}

/** A thread in a list: who, the title, a glimpse of it, how busy it is. */
export function ThreadCard({
  thread,
  handle,
  channel,
}: {
  thread: community.Thread;
  /** Handle of the thread's community. */
  handle: string;
  /** Shown when the list mixes channels. */
  channel?: community.Channel;
}) {
  const { t, i18n } = useTranslation(NS);
  const { at, flags, picture, replies, likes, voters, tags, unread } = threadCard(thread);
  const thumb = imageUrl(picture, 72);
  return (
    <article className="relative rounded-card bg-surface p-4 transition-colors hover:bg-surface-2">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <PostAuthor
            size="sm"
            author={thread.author}
            pseudonym={thread.pseudonym}
            mine={thread.viewer?.mine}
            createdAtMs={at}
          />
        </div>
        {channel && (
          <Chip className="max-w-[35%] shrink-0">
            <span title={channel.name} className="truncate">
              {channel.emoji} {channel.name}
            </span>
          </Chip>
        )}
      </div>
      <div className="mt-2 flex gap-3">
        <div className="min-w-0 flex-1">
          {flags.length > 0 && (
            <div className="mb-1.5 flex flex-wrap gap-1.5">
              <ThreadFlags thread={thread} />
            </div>
          )}
          {/* Drawn by hand: the thread's title, the link that its whole card is. */}
          <h3 className="break-words text-[17px] leading-snug font-black">
            {/* The whole card opens the thread; the author's link above stays its own target. */}
            <Link
              to="/g/$handle/t/$threadId"
              params={{ handle, threadId: thread.shortId || thread.id }}
              className="after:absolute after:inset-0"
            >
              <EmojiText text={thread.title} />
            </Link>
          </h3>
          {thread.body && (
            <p className="mt-1 line-clamp-2 break-words text-sm leading-relaxed text-ink-soft">
              <EmojiText text={thread.body} />
            </p>
          )}
        </div>
        {thumb && (
          <img
            src={thumb}
            alt=""
            loading="lazy"
            className="size-18 shrink-0 rounded-2xl border-2 border-line object-cover"
          />
        )}
      </div>
      {/* One line: the tags give way to the unread mark, which comes and goes with nothing moving. */}
      <div className="mt-2.5 flex items-center gap-3 text-xs font-bold text-ink-soft">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="inline-flex shrink-0 items-center gap-1">
            <MessageCircle className="size-3.5" />
            {t("thread.replies", { count: replies })}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1">
            <Heart className="size-3.5" />
            {compactCount(likes, i18n.language)}
          </span>
          {voters !== undefined && (
            <span className="inline-flex min-w-0 items-center gap-1">
              <BarChart3 className="size-3.5 shrink-0" />
              <span className="truncate">{t("poll.voters", { count: voters })}</span>
            </span>
          )}
          {tags.length > 0 && (
            <span className="min-w-0 flex-1 truncate text-ink-faint">
              {tags.map((tag) => `#${tag}`).join(" ")}
            </span>
          )}
        </div>
        {unread && (
          <span className="inline-flex shrink-0 items-center gap-1 text-pink">
            <span className="size-2 rounded-full bg-pink" />
            {t(unread.label, { count: unread.count })}
          </span>
        )}
      </div>
    </article>
  );
}
