import { toDate, type video } from "@tokuly/api";
import { shownAddress } from "@tokuly/core/hosts";
import { CalendarDays, ExternalLink, Eye, Film, Users } from "lucide-react";
import { useHeldChannel } from "#/components/identity";
import { Block, Heading } from "#/components/ui/block";
import { Fact, Facts } from "#/components/ui/facts";
import { TextLinkCard } from "#/features/engagement";
import { useTranslation } from "#/lib/use-translation";
import { formatCount } from "../format";

/** The channel's about tab: what it says about itself, its links and its numbers. */
export function ChannelAbout({ channel }: { channel: video.Channel }) {
  const { t, i18n } = useTranslation("video");
  const summary = useHeldChannel(channel.summary);
  const created = toDate(channel.createdAt);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <Block card title={t("channel.about.description")}>
        {channel.description ? (
          <p className="leading-relaxed break-words whitespace-pre-wrap">{channel.description}</p>
        ) : (
          <p className="text-ink-faint">{t("channel.about.noDescription")}</p>
        )}
        <TextLinkCard text={channel.description} preview={channel.linkPreview} />
        {channel.links.length > 0 && (
          <>
            <Heading className="mt-3">{t("channel.about.links")}</Heading>
            <ul className="flex flex-col gap-1">
              {channel.links.map((link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow ugc"
                    className="flex items-center gap-3 rounded-2xl px-3 py-2 hover:bg-surface-2"
                  >
                    <ExternalLink className="size-4 shrink-0 text-brand" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">
                        {link.title || shownAddress(link.url)}
                      </span>
                      <span className="block truncate text-sm text-ink-soft">
                        {shownAddress(link.url)}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </Block>
      <Block card title={t("channel.about.stats")} className="self-start">
        <Facts>
          <Fact icon={<Users />} label={t("channel.about.subscribers")}>
            {formatCount(summary?.subscriberCount ?? 0n)}
          </Fact>
          <Fact icon={<Film />} label={t("channel.about.videos")}>
            {formatCount(channel.videoCount)}
          </Fact>
          <Fact icon={<Eye />} label={t("channel.about.views")}>
            {formatCount(channel.viewCount)}
          </Fact>
          {created && (
            <Fact icon={<CalendarDays />} label={t("channel.about.joined")}>
              {created.toLocaleDateString(i18n.language, {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </Fact>
          )}
        </Facts>
      </Block>
    </div>
  );
}
