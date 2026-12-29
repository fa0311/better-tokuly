import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { common, stamp, toDate } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { stampKeys } from "@tokuly/core/stamps";
import { formatCoins } from "@tokuly/core/wallet";
import { BadgeCheck, Check, Download, Pencil } from "lucide-react";
import { useState } from "react";
import { AdultsRating } from "#/components/adults-rating";
import { UserName } from "#/components/identity";
import { HashtagLink } from "#/components/named-links";
import { Avatar } from "#/components/ui/avatar";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { CoinIcon } from "#/components/ui/coins";
import { NotRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { CommentThread } from "#/features/comments";
import {
  CommentAction,
  ContentActions,
  LikeAction,
  MoreAction,
  SaveAction,
  ShareAction,
} from "#/features/engagement";
import { useTranslation } from "#/lib/use-translation";
import { formatCount, storeClient, useInstallPack, usePack, useUninstallPack } from "./api";
import { AnimatedMark, PackCard, PackCover, StampGrid, StampTile, StatusChip } from "./parts";
import { PurchaseDialog } from "./purchase";
import { StampSheet } from "./stamp-sheet";

/** A pack in the store: what it is, who made it, every stamp, and the way to get it. */
export function PackScreen({ packId }: { packId: string }) {
  const { t, i18n } = useTranslation("stamps");
  const query = usePack(packId);
  const pack = query.data;
  const [openStamp, setOpenStamp] = useState<string>();
  const summary = pack?.summary;

  if (!pack || !summary) {
    return (
      <Page title={query.isPending ? " " : t("title")} back="/stamps" wide>
        <NotRead
          query={query}
          namespace="stamps"
          loading={
            <div className="grid gap-5 md:grid-cols-[20rem_1fr]">
              <Skeleton className="h-72" />
              <Skeleton className="h-96" />
            </div>
          }
          gone={
            <Link
              to="/stamps"
              className="pressable sticker inline-flex h-11 items-center rounded-full bg-brand px-5 font-bold text-on-brand"
            >
              {t("pack.toStore")}
            </Link>
          }
        />
      </Page>
    );
  }

  const published = toDate(summary.publishedAt);
  const subject = { type: common.SubjectType.STAMP_PACK, id: summary.id };
  const isPublished = summary.status === stamp.PackStatus.PUBLISHED;

  return (
    <Page title={summary.name} back="/stamps" wide>
      <AdultsRating on={summary.adultsOnly} />
      <div className="grid items-start gap-5 md:grid-cols-[20rem_1fr]">
        <section className="sticker flex flex-col gap-4 rounded-card bg-surface p-4 md:sticky md:top-20">
          <div className="flex items-center gap-4 md:flex-col md:items-stretch">
            <PackCover pack={summary} className="size-28 shrink-0 md:size-auto" />
            <div className="min-w-0 flex-1">
              <Heading>{summary.name}</Heading>
              <Maker summary={summary} />
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {summary.status !== stamp.PackStatus.PUBLISHED && (
                  <StatusChip status={summary.status} />
                )}
                <Chip>{t("stampCount", { count: summary.stampCount })}</Chip>
                {summary.animated && (
                  <Chip>
                    <AnimatedMark className="size-4 border-0 bg-transparent" />
                    {t("animated")}
                  </Chip>
                )}
              </div>
            </div>
          </div>

          <PackActions summary={summary} />
          {isPublished && (
            <ContentActions>
              <LikeAction subject={subject} />
              <CommentAction
                subject={subject}
                onOpen={() =>
                  document
                    .getElementById("pack-comments")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
              />
              <ShareAction
                subject={subject}
                title={summary.name}
                path={`/stamps/${summary.shortId}`}
              />
              <SaveAction subject={subject} />
              <MoreAction
                subject={subject}
                title={summary.name}
                label={summary.name}
                report={!summary.viewer?.canManage}
              />
            </ContentActions>
          )}

          {pack.description && (
            <p className="text-[15px] leading-relaxed break-words whitespace-pre-wrap">
              {pack.description}
            </p>
          )}
          {summary.tags.length > 0 && (
            <p className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
              {summary.tags.map((tag) => (
                <HashtagLink key={tag} tag={tag} scope="stamps" />
              ))}
            </p>
          )}
          <dl className="grid grid-cols-2 gap-2 border-t-2 border-line pt-3 text-center">
            <div>
              <dd className="text-lg font-black tabular-nums">
                {formatCount(summary.installCount)}
              </dd>
              <dt className="text-xs font-bold text-ink-faint">{t("pack.installs")}</dt>
            </div>
            <div>
              <dd className="text-lg font-black tabular-nums">{formatCount(summary.sendCount)}</dd>
              <dt className="text-xs font-bold text-ink-faint">{t("pack.sends")}</dt>
            </div>
          </dl>
          {published && (
            <p className="text-center text-xs text-ink-faint">
              {t("pack.publishedOn", { date: formatDate(i18n.language, published, "dateNumeric") })}
            </p>
          )}
        </section>

        <div className="flex min-w-0 flex-col gap-6">
          <section aria-label={t("pack.stamps")}>
            <Heading
              className="px-1 pb-2"
              action={<span className="text-xs font-bold text-ink-faint">{t("pack.tapHint")}</span>}
            >
              {t("pack.stamps")}
            </Heading>
            {pack.stamps.length === 0 ? (
              <EmptyState emoji="🫙" title={t("pack.noStamps")} />
            ) : (
              <StampGrid className="sticker rounded-card bg-surface p-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                {pack.stamps.map((item) => (
                  <StampTile
                    key={item.stampRef?.id}
                    item={item}
                    onPress={(pressed) => setOpenStamp(pressed.stampRef?.id)}
                  />
                ))}
              </StampGrid>
            )}
          </section>
          {isPublished && (
            <div id="pack-comments" className="scroll-mt-20">
              <CommentThread subject={subject} />
            </div>
          )}
          {summary.creator && !summary.creator.deleted && (
            <MoreByCreator creatorId={summary.creator.id} exceptPackId={summary.id} />
          )}
        </div>
      </div>
      <StampSheet stampId={openStamp} onClose={() => setOpenStamp(undefined)} />
    </Page>
  );
}

function Maker({ summary }: { summary: stamp.PackSummary }) {
  const { t } = useTranslation("stamps");
  if (summary.official) {
    return (
      <Link
        to="/stamps/browse"
        search={{ section: "official" }}
        className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-brand"
      >
        <BadgeCheck className="size-4" />
        {t("official")}
      </Link>
    );
  }
  const creator = summary.creator;
  if (!creator || creator.deleted)
    return <p className="mt-1 text-sm text-ink-soft">{t("deletedCreator")}</p>;
  return (
    <Link
      to="/stamps/creator/$userId"
      params={{ userId: creator.id }}
      className="mt-1 flex min-w-0 items-center gap-1.5 text-sm font-bold text-ink-soft hover:text-ink"
    >
      <Avatar user={creator} size="xs" />
      <span className="truncate">
        <UserName user={creator} link={false} />
      </span>
    </Link>
  );
}

/** The main button of a pack page: add, buy, or what the viewer already did. */
function PackActions({ summary }: { summary: stamp.PackSummary }) {
  const { t } = useTranslation("stamps");
  const install = useInstallPack();
  const uninstall = useUninstallPack();
  // Each opening is a confirmation of its own, at the price shown then.
  const [buying, setBuying] = useState({ open: false, times: 0 });
  const viewer = summary.viewer;

  return (
    <div className="flex flex-col gap-2">
      {viewer?.installed ? (
        <div className="flex items-center gap-2">
          <p className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-surface-2 font-bold text-success">
            <Check className="size-4" strokeWidth={3} />
            {t("state.installed")}
          </p>
          <Button
            variant="ghost"
            loading={uninstall.isPending}
            onClick={() => uninstall.mutate(summary.id)}
          >
            {t("pack.uninstall")}
          </Button>
        </div>
      ) : summary.price === 0 || viewer?.owned ? (
        <Button
          variant="lime"
          block
          icon={<Download className="size-4" />}
          loading={install.isPending}
          onClick={() => install.mutate(summary.id)}
        >
          {viewer?.owned ? t("pack.reinstall") : t("pack.installFree")}
        </Button>
      ) : (
        <Button
          block
          onClick={() => setBuying(({ times }) => ({ open: true, times: times + 1 }))}
          icon={<CoinIcon className="size-5 text-[11px]" />}
        >
          {t("pack.buy", {
            count: Number(summary.price),
            price: formatCoins(BigInt(summary.price)),
          })}
        </Button>
      )}
      {viewer?.installed && (
        <p className="text-center text-xs text-ink-faint">
          {viewer.owned ? t("pack.ownedHint") : t("pack.installedHint")}
        </p>
      )}
      {viewer?.canManage && (
        <Link
          to="/stamps/studio/$packId"
          params={{ packId: summary.shortId || summary.id }}
          className="pressable sticker inline-flex h-11 items-center justify-center gap-2 rounded-full bg-surface font-bold"
        >
          <Pencil className="size-4" />
          {t("pack.editInStudio")}
        </Link>
      )}
      <PurchaseDialog
        key={buying.times}
        pack={summary}
        open={buying.open}
        onOpenChange={(open) => setBuying((now) => ({ ...now, open }))}
      />
    </div>
  );
}

function MoreByCreator({ creatorId, exceptPackId }: { creatorId: string; exceptPackId: string }) {
  const { t } = useTranslation("stamps");
  // Unread is quiet: more by the creator is an extra under the pack, and their page has it.
  const { data } = useQuery({
    queryKey: [...stampKeys.creator(creatorId), "preview"],
    queryFn: () => storeClient().listCreatorPacks({ userId: creatorId, page: { limit: 7 } }),
  });
  const others = data?.packs.filter((pack) => pack.id !== exceptPackId).slice(0, 6) ?? [];
  if (others.length === 0) return null;
  return (
    <section aria-label={t("pack.moreByCreator")}>
      <Heading
        className="px-1 pb-2"
        action={
          <Link
            to="/stamps/creator/$userId"
            params={{ userId: creatorId }}
            className="text-sm font-bold text-brand"
          >
            {t("store.more")}
          </Link>
        }
      >
        {t("pack.moreByCreator")}
      </Heading>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {others.map((pack) => (
          <PackCard key={pack.id} pack={pack} />
        ))}
      </div>
    </section>
  );
}
