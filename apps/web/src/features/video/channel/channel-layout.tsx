import { useQuery } from "@tanstack/react-query";
import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { common, isNotFound, type video } from "@tokuly/api";
import { Clapperboard, Pencil } from "lucide-react";
import { ABOVE_FACE, OwnBackdrop, OwnFace } from "#/components/being-checked";
import {
  UserFace,
  UserHandle,
  UserName,
  useHandleOf,
  useHeldChannel,
  useNameOf,
} from "#/components/identity";
import {
  ProfileActionLink,
  ProfileCount,
  ProfileCounts,
  ProfileFailed,
  ProfileLayout,
  ProfileMissing,
  ProfileMoreButton,
  ProfileSkeleton,
  ProfileTabs,
} from "#/components/profile";
import { EmptyState } from "#/components/ui/page";
import { useSubjectMenu } from "#/features/engagement";
import { pictureUrl } from "#/lib/picture";
import { useTranslation } from "#/lib/use-translation";
import { channelClient, videoKeys } from "../api";
import { formatCount } from "../format";
import { SubscribeButton } from "../subscribe-button";
import { CHANNEL_TABS } from "./tabs";

/** The channel page's data: header and home sections in one read, shared by the layout and every tab. */
export function useChannelPage(handle: string) {
  return useQuery({
    queryKey: videoKeys.channel(handle),
    queryFn: () => channelClient().getChannelPage({ channelId: handle }),
  });
}

/**
 * Frame of `/c/<handle>`, in the one profile layout: banner, face, name,
 * numbers, 登録 (the owner's 編集 and スタジオ), the more menu — and the tabs,
 * each a route below it.
 */
export function ChannelLayout({ handle }: { handle: string }) {
  const handleOf = useHandleOf();
  const nameOf = useNameOf();
  const { t } = useTranslation("video");
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const page = useChannelPage(handle);
  const channel = page.data?.channel;
  const summary = useHeldChannel(channel?.summary);

  const isOwner = page.data?.channel?.viewer?.isOwner ?? false;
  const more = useSubjectMenu(
    { type: common.SubjectType.CHANNEL, id: summary?.id ?? "" },
    {
      title: nameOf({ channel: summary }),
      label: summary
        ? `${nameOf({ channel: summary })} (${handleOf({ channel: summary })})`
        : undefined,
      report: !isOwner,
    },
  );

  if (page.isPending) return <ProfileSkeleton wide />;
  if ((!channel || !summary) && page.error && !isNotFound(page.error))
    return <ProfileFailed error={page.error} retry={() => void page.refetch()} namespace="video" />;
  if (!channel || !summary)
    return (
      <ProfileMissing emoji="📡" title={t("channel.notFound")} body={t("channel.notFoundBody")} />
    );

  const tabs = CHANNEL_TABS.filter((tab) => !tab.ownerOnly || isOwner);
  // `/c/<handle>/<tab>`: the segment after the handle names the open tab.
  const segment = decodeURIComponent(pathname.split("/")[3] ?? "");
  const active = tabs.find((tab) => tab.id === segment)?.id ?? "home";

  return (
    <ProfileLayout
      testId="channel-page"
      wide
      banner={{
        url: channel.banner?.url,
        color: channel.banner?.url
          ? channel.banner.dominantColor
          : `linear-gradient(120deg, ${summary.icon?.dominantColor || "var(--brand)"}, var(--pink))`,
        over: <OwnBackdrop image={channel.banner} mine={isOwner} checkedClassName={ABOVE_FACE} />,
      }}
      // Own layout, not UserRow or UserByline: the channel page's own heading: the face over the banner, the name as the title.
      face={
        <OwnFace
          image={summary.icon}
          mine={isOwner}
          url={pictureUrl(summary.icon, 96)}
          checkedClassName="rounded-[1.6rem]"
        >
          <UserFace channel={summary} link={false} size="xl" outlined />
        </OwnFace>
      }
      name={
        <span data-testid="channel-name">
          <UserName channel={summary} link={false} />
        </span>
      }
      handle={<UserHandle channel={summary} />}
      bio={
        channel.description && (
          <Link
            to="/c/$handle/$tab"
            params={{ handle: summary.handle, tab: "about" }}
            className="block truncate text-sm text-ink-soft hover:text-ink"
          >
            {channel.description.split("\n")[0]}
          </Link>
        )
      }
      counts={
        <ProfileCounts>
          <ProfileCount
            value={formatCount(summary.subscriberCount)}
            label={t("channel.subscribersLabel", { count: Number(summary.subscriberCount) })}
            testId="subscriber-count"
          />
          <ProfileCount
            value={formatCount(channel.videoCount)}
            label={t("channel.videosLabel", { count: Number(channel.videoCount) })}
            link={{ to: "/c/$handle/$tab", params: { handle: summary.handle, tab: "videos" } }}
          />
        </ProfileCounts>
      }
      primary={
        isOwner ? (
          <ProfileActionLink
            link={{ to: "/studio/channels/$channelId", params: { channelId: summary.id } }}
            icon={<Pencil className="size-4" />}
          >
            {t("channel.edit")}
          </ProfileActionLink>
        ) : (
          <SubscribeButton
            channel={summary}
            subscribed={channel.viewer?.subscribed ?? false}
            notificationLevel={channel.viewer?.notificationLevel}
          />
        )
      }
      secondary={
        isOwner && (
          <ProfileActionLink
            link={{ to: "/studio" }}
            icon={<Clapperboard className="size-4" />}
            quiet
          >
            {t("studio.title")}
          </ProfileActionLink>
        )
      }
      more={
        <>
          <ProfileMoreButton about={nameOf({ channel: summary })} actions={more.actions} />
          {more.dialogs}
        </>
      }
      tabs={
        <div>
          <ProfileTabs
            value={active}
            onChange={(next) =>
              void (next === "home"
                ? navigate({ to: "/c/$handle", params: { handle: summary.handle } })
                : navigate({
                    to: "/c/$handle/$tab",
                    params: { handle: summary.handle, tab: next },
                  }))
            }
            tabs={[{ id: "home", label: "video:channel.tabs.home" }, ...tabs]}
          />
        </div>
      }
    >
      <Outlet />
    </ProfileLayout>
  );
}

/** One of the tabs after "home": looked up by the path segment. */
export function ChannelTabPage({ handle, tab: tabId }: { handle: string; tab: string }) {
  const { t } = useTranslation("video");
  const page = useChannelPage(handle);
  const channel: video.Channel | undefined = page.data?.channel;
  if (!channel) return null;
  const tab = CHANNEL_TABS.find(
    (candidate) => candidate.id === tabId && (!candidate.ownerOnly || channel.viewer?.isOwner),
  );
  if (!tab) return <EmptyState emoji="🧭" title={t("channel.tabNotFound")} />;
  return <tab.Component channel={channel} />;
}
