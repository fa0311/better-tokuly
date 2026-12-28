import { useNavigate } from "@tanstack/react-router";
import type { community } from "@tokuly/api";
import { useState } from "react";
import { Dialog } from "#/components/ui/dialog";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Spinner } from "#/components/ui/spinner";
import { useTranslation } from "#/lib/use-translation";
import { useChannels, useMyCommunities } from "./api";
import { ThreadComposer } from "./composer";
import { CommunityIcon } from "./parts";

export interface ShareToThreadProps {
  /** The sheet is open. The caller owns this and closes it from `onOpenChange`. */
  open: boolean;
  onOpenChange(open: boolean): void;
  /** The link to post: the thread's text starts with it, and draws it as a card once posted. */
  url: string;
  /** Called once a community was picked: the share is on its way (the count). */
  onPicked?(): void;
}

/**
 * Sharing a link as a new thread: the person picks one of their communities,
 * then writes the thread in its composer, which opens with the link.
 */
export function ShareToThread({ open, onOpenChange, url, onPicked }: ShareToThreadProps) {
  const { t } = useTranslation("community");
  const navigate = useNavigate();
  const mine = useMyCommunities(open);
  const [picked, setPicked] = useState<community.Community>();
  const channels = useChannels(picked?.id ?? "", Boolean(picked));

  if (picked && channels.data)
    return (
      <ThreadComposer
        // A composer per community and link: it starts from this link.
        key={`${picked.id} ${url}`}
        community={picked}
        channels={channels.data}
        channelId=""
        share={url}
        open={open}
        onOpenChange={(next) => {
          if (!next) setPicked(undefined);
          onOpenChange(next);
        }}
        onCreated={(thread) => {
          setPicked(undefined);
          void navigate({
            to: "/g/$handle/t/$threadId",
            params: { handle: picked.handle, threadId: thread.shortId || thread.id },
          });
        }}
      />
    );

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setPicked(undefined);
        onOpenChange(next);
      }}
      title={t("shareTo.pick")}
    >
      {notRead(mine) ? (
        <NotRead query={mine} loading={<Spinner />} compact />
      ) : picked && notRead(channels) ? (
        <NotRead query={channels} namespace="community" loading={<Spinner />} compact />
      ) : mine.communities?.length ? (
        <ul className="flex flex-col gap-1" data-testid="share-communities">
          {mine.communities.map((each) => (
            <li key={each.id}>
              <button
                type="button"
                className="pressable flex w-full items-center gap-3 rounded-2xl p-2 text-left hover:bg-surface-2"
                onClick={() => {
                  onPicked?.();
                  setPicked(each);
                }}
              >
                <CommunityIcon community={each} size="sm" />
                <span className="min-w-0 flex-1 truncate font-black">{each.name}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-6 text-center text-sm text-ink-soft">{t("shareTo.none")}</p>
      )}
    </Dialog>
  );
}
