import { Link } from "@tanstack/react-router";
import { type moments, toDate } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { whereQuery } from "@tokuly/core/map";
import { reactionBlocker } from "@tokuly/core/moments";
import { Suspense } from "react";
import { AdultsRating } from "#/components/adults-rating";
import { UserName, useNameOf } from "#/components/identity";
import { onDemand } from "#/components/on-demand";
import { Avatar } from "#/components/ui/avatar";
import { Heading } from "#/components/ui/block";
import { buttonLook } from "#/components/ui/button";
import { Gone } from "#/components/ui/load-failed";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { EmojiText } from "#/features/emoji";
import { ActionTiles } from "#/features/engagement";
import { usePostActions } from "#/features/engagement/post-actions";
import { pictureItems, useMediaViewer } from "#/features/media";
import { useTranslation } from "#/lib/use-translation";
import { useMoment, useReactions } from "./api";
import { Lateness } from "./lateness";
import { MomentPair } from "./pair";
import { ReactionFace, ReactionPicker } from "./reactions";

const StaticMapPreview = onDemand(
  () => import("#/features/map").then((module) => module.StaticMapPreview),
  "notice",
);

/** One moment, as the caller may see it, with everyone who reacted. */
export function MomentScreen({ momentId }: { momentId: string }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("moments");
  const read = useMoment(momentId);
  const moment = read.data;
  const reactions = useReactions(momentId, Boolean(moment && !moment.locked));
  const list = reactions.data?.pages.flatMap((page) => page.reactions) ?? [];

  const viewer = useMediaViewer(
    (["back", "front"] as const).flatMap((side) =>
      moment?.[side]?.url
        ? pictureItems([moment[side]], {
            alt: t(`card.${side}`),
            mine: moment.mine,
            said: { from: "moment", mine: moment.mine },
          })
        : [],
    ),
  );

  const onward = (
    <Link to="/moments" className={buttonLook()}>
      {t("toMoments")}
    </Link>
  );

  return (
    <Page
      title={
        moment?.mine
          ? t("card.mine")
          : moment?.author
            ? t("card.by", { name: nameOf({ user: moment.author }) })
            : t("title")
      }
      back={{ fallback: "/moments" }}
    >
      {notRead(read) ? (
        <NotRead
          query={read}
          loading={<Skeleton className="aspect-[3/4] w-full" />}
          namespace="moments"
          gone={onward}
        />
      ) : !moment ? (
        <Gone action={onward} />
      ) : (
        <div className="flex flex-col gap-4" data-testid="moment-detail">
          <AdultsRating on={moment.adultsOnly} />
          <div className="flex items-center gap-2.5">
            <Avatar user={moment.author} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-black">
                <UserName user={moment.author} link={false} />
              </p>
              <p className="text-xs text-ink-soft">
                {formatDate(i18n.language, toDate(moment.postedAt), "dateTime")}
              </p>
            </div>
            <Lateness moment={moment} />
          </div>
          <MomentPair
            moment={moment}
            width={640}
            onOpen={(side) => viewer.open(side === "front" && moment.back?.url ? 1 : 0)}
            locked={<p className="font-black">{t("locked.title")}</p>}
          />
          {viewer.node}
          {moment.caption && (
            <p className="text-lg font-bold">
              <EmojiText text={moment.caption} />
            </p>
          )}
          {moment.where?.point && (
            <Suspense fallback={<Skeleton className="aspect-video" />}>
              <Link
                to="/map"
                search={
                  whereQuery({
                    placeId: moment.where.placeId,
                    location: moment.where.point,
                  }) ?? {}
                }
                className="block rounded-2xl"
                data-testid="moment-place"
              >
                <StaticMapPreview
                  lat={moment.where.point.lat}
                  lng={moment.where.point.lng}
                  label={t("card.place")}
                  className="aspect-video w-full rounded-2xl"
                />
              </Link>
            </Suspense>
          )}
          {reactionBlocker(moment) === null && <ReactionPicker moment={moment} />}
          <MomentActions moment={moment} />
          {!moment.locked && (
            <section>
              <Heading level={3} className="mb-2">
                {t("card.reactions", { count: moment.reactionCount })}
              </Heading>
              <ul className="flex flex-col gap-2" data-testid="moment-reaction-list">
                {list.map((reaction) => (
                  <li key={reaction.id} className="flex items-center gap-3">
                    <ReactionFace reaction={reaction} size={48} />
                    <span className="min-w-0 flex-1 truncate font-bold">
                      <UserName user={reaction.user} link={false} />
                    </span>
                  </li>
                ))}
              </ul>
              {notRead(reactions) && <NotRead query={reactions} compact loading={null} />}
              <LoadMore query={reactions} />
            </section>
          )}
        </div>
      )}
    </Page>
  );
}

/** Everything else that can be done with it: answering its author, passing it on, seeing it on the map. */
function MomentActions({ moment }: { moment: moments.Moment }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("moments");
  const { offers, runs, dialogs } = usePostActions(
    {
      post: { kind: "moment", id: moment.id },
      author: moment.author,
      title: moment.caption,
      whereId: moment.where?.id,
      locked: moment.locked,
    },
    "page",
  );
  return (
    <>
      <ActionTiles
        offers={offers}
        about={
          moment.mine ? t("card.mine") : t("card.by", { name: nameOf({ user: moment.author }) })
        }
        runs={runs}
      />
      {dialogs}
    </>
  );
}
