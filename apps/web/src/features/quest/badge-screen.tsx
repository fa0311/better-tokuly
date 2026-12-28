import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { toMillis } from "@tokuly/api";
import { profileKeys } from "@tokuly/core/profile";
import {
  badgesChanged,
  formatDay,
  formatShare,
  fraction,
  isHiddenSecret,
  questQueries,
  SHOWCASE_SIZE,
  tierKey,
} from "@tokuly/core/quest";
import { QUEST_ANSWERS } from "@tokuly/core/quest/answers";
import { Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { UserName } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { ProgressBar } from "#/components/ui/progress-bar";
import { ShareToChat } from "#/features/chat";
import { useAccountTimeZone, zonedDate } from "#/lib/account-time";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { badgeClient, useLocalized, useUserBadges } from "./api";
import { BadgeMedal, RarityChip, TitlePill, useBadgeName } from "./parts";

/**
 * `/quest/badges/<key>`: one badge — how it is earned, how rare it is, how
 * far the viewer is, which friends have it — and, once earned, putting it on
 * the profile and wearing its title.
 */
export function BadgeScreen({ badgeKey }: { badgeKey: string }) {
  const { t, i18n } = useTranslation("quest");
  const text = useLocalized();
  const badgeName = useBadgeName();
  const queryClient = useQueryClient();
  const zone = useAccountTimeZone();
  const query = useQuery(questQueries.badge(badgeClient, badgeKey));
  const data = query.data;
  const mine = useUserBadges("");
  const [sharing, setSharing] = useState(false);
  const badge = data?.badge;

  const refresh = () => {
    badgesChanged(queryClient);
    void queryClient.invalidateQueries({ queryKey: profileKeys.profiles });
  };
  const onError = (failure: unknown) => toast.error(errorMessage(failure, { namespace: "quest" }));

  const showcaseKeys = mine.data?.showcase.map((item) => item.key) ?? [];
  const shown = showcaseKeys.includes(badgeKey);
  const setShowcase = useMutation({
    mutationFn: (keys: string[]) => badgeClient().setShowcase({ badgeKeys: keys }),
    onSuccess: (_, keys) => {
      refresh();
      say(QUEST_ANSWERS, keys.includes(badgeKey) ? "badge.shown" : "badge.hidden");
    },
    onError,
  });
  const wearing = mine.data?.title?.badgeKey === badgeKey;
  const setTitle = useMutation({
    mutationFn: (key: string) => badgeClient().setTitle({ badgeKey: key }),
    onSuccess: (_, key) => {
      refresh();
      say(QUEST_ANSWERS, key ? "badge.titleOn" : "badge.titleOff");
    },
    onError,
  });

  if (notRead(query) || !badge)
    return (
      <Page title={t("badge.title")} back="/quest/badges">
        <NotRead
          query={query}
          namespace="quest"
          loading={<Skeleton className="h-72" />}
          gone={
            <Link to="/quest/badges" className="font-black text-brand">
              {t("badge.toCollection")}
            </Link>
          }
        />
      </Page>
    );

  const secret = isHiddenSecret(badge);
  const name = badgeName(badge);
  const title = text(badge.title);
  const tier = tierKey(badge.tier);
  // The day it was earned, on the account's calendar.
  const earned = badge.earnedAt ? zonedDate(toMillis(badge.earnedAt), zone) : undefined;
  const counted = badge.target > 0n;
  const full = !shown && showcaseKeys.length >= SHOWCASE_SIZE;

  return (
    <Page
      title={name}
      back="/quest/badges"
      actions={
        !secret && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("badge.share")}
            onClick={() => setSharing(true)}
          >
            <Send className="size-5" />
          </Button>
        )
      }
    >
      <section className="sticker flex flex-col items-center rounded-card bg-surface px-5 pt-8 pb-6 text-center">
        <BadgeMedal badge={badge} size="xl" className="animate-pop-in" />
        <h2 className="mt-6 text-2xl font-black" data-testid="quest-badge-name">
          {name}
        </h2>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
          {tier && (
            <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-black text-ink-soft">
              {t("badge.tier", { tier: t(`tiers.${tier}`) })}
            </span>
          )}
          <RarityChip rarity={badge.rarity} />
          {badge.ownerShare > 0 && (
            <span className="text-xs font-bold text-ink-soft">
              {t("badge.ownerShare", { share: formatShare(badge.ownerShare) })}
            </span>
          )}
        </div>
        <p className="mt-4 max-w-sm leading-relaxed text-ink-soft">
          {secret ? t("badges.secretHint") : text(badge.description)}
        </p>

        {title && (
          <p className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm font-bold">
            {t("badge.unlocksTitle")}
            <TitlePill title={title} className="h-6 px-2 text-xs" />
          </p>
        )}

        {badge.owned ? (
          <p className="mt-4 rounded-full bg-lime px-4 py-1.5 text-sm font-black text-[#17122b]">
            {earned
              ? t("badge.earnedOn", { date: formatDay(earned, i18n.language, true) })
              : t("badge.earned")}
            {badge.times > 1 && ` ${t("badge.times", { count: badge.times })}`}
          </p>
        ) : (
          <p className="mt-4 rounded-full bg-surface-2 px-4 py-1.5 text-sm font-black text-ink-soft">
            {t("badge.locked")}
          </p>
        )}

        {counted && !badge.owned && (
          <div className="mt-5 w-full max-w-sm">
            <ProgressBar
              value={fraction(badge.progress, badge.target)}
              label={t("badges.progressLabel", { name })}
              valueText={`${badge.progress} / ${badge.target}`}
            />
            <p className="mt-1 text-sm font-black tabular-nums">
              {Number(badge.progress).toLocaleString()} / {Number(badge.target).toLocaleString()}
            </p>
          </div>
        )}

        {/* The showcase is sent whole, so it is changed only from the one known to be shown now. */}
        {badge.owned && (
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button
              variant={shown ? "secondary" : "lime"}
              loading={setShowcase.isPending}
              disabled={!mine.data || full}
              onClick={() =>
                setShowcase.mutate(
                  shown
                    ? showcaseKeys.filter((key) => key !== badgeKey)
                    : [...showcaseKeys, badgeKey],
                )
              }
              labels={[t("badge.hide"), t("badge.show")]}
            >
              {shown ? t("badge.hide") : t("badge.show")}
            </Button>
            {title && (
              <Button
                variant={wearing ? "secondary" : "primary"}
                loading={setTitle.isPending}
                disabled={!mine.data}
                onClick={() => setTitle.mutate(wearing ? "" : badgeKey)}
                labels={[t("badge.removeTitle"), t("badge.wearTitle", { title })]}
              >
                {wearing ? t("badge.removeTitle") : t("badge.wearTitle", { title })}
              </Button>
            )}
          </div>
        )}
        {badge.owned && full && (
          <p className="mt-2 text-sm font-bold text-ink-soft">
            {t("badge.showcaseFull", { count: SHOWCASE_SIZE })}{" "}
            <Link to="/quest/showcase" className="text-brand underline">
              {t("badges.editShowcase")}
            </Link>
          </p>
        )}
      </section>

      <section aria-label={t("badge.friends")} className="mt-6">
        <h2 className="text-lg font-black">{t("badge.friends")}</h2>
        {data.friendOwnerCount === 0 ? (
          <p className="mt-2 text-sm font-bold text-ink-soft">
            {badge.owned ? t("badge.friendsNoneOwned") : t("badge.friendsNone")}
          </p>
        ) : (
          <ul className="sticker mt-3 rounded-card bg-surface p-2">
            {data.friendOwners.map((friend) => (
              <li key={friend.id}>
                <Link
                  to="/quest/u/$handle"
                  params={{ handle: friend.handle }}
                  className="flex items-center gap-3 rounded-2xl px-3 py-2 transition-colors hover:bg-surface-2"
                >
                  <Avatar user={friend} size="sm" />
                  <span className="min-w-0 flex-1 truncate font-bold">
                    <UserName user={friend} link={false} />
                  </span>
                </Link>
              </li>
            ))}
            {data.friendOwnerCount > data.friendOwners.length && (
              <li className="px-3 py-2 text-sm font-bold text-ink-soft">
                {t("badge.friendsMore", {
                  count: data.friendOwnerCount - data.friendOwners.length,
                })}
              </li>
            )}
          </ul>
        )}
      </section>

      {/* Last on the page: nothing moves when what the buttons above wait for is read. */}
      {badge.owned && notRead(mine) && (
        <div className="mt-6">
          <NotRead compact query={mine} namespace="quest" loading={null} />
        </div>
      )}

      {/* Sent as a link: the friend sees the badge with how far they are themselves. */}
      <ShareToChat
        open={sharing}
        onOpenChange={setSharing}
        share={{ url: `${window.location.origin}/quest/badges/${badge.key}` }}
        title={name}
      />
    </Page>
  );
}
