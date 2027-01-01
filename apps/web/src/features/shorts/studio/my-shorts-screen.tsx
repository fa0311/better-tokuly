import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { shorts } from "@tokuly/api";
import { audienceOf, PUBLISHED_FOR } from "@tokuly/core/audience";
import { beingChecked } from "@tokuly/core/media";
import { imageUrl } from "@tokuly/core/shorts";
import { SHORTS_ANSWERS } from "@tokuly/core/shorts/answers";
import {
  BarChart3,
  Eye,
  Heart,
  MessageCircle,
  Pencil,
  Pin,
  PinOff,
  Play,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AUDIENCE_ICONS } from "#/components/audience-icons";
import { BeingChecked } from "#/components/being-checked";
import { Chip } from "#/components/ui/card";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { NewLink } from "#/components/ui/new-button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { RowMore } from "#/components/ui/row-more";
import { Nothing } from "#/features/create/nothing";
import { ChannelPicker } from "#/features/creator-studio/channel-picker";
import { selectStudioChannel, useStudioChannel } from "#/features/creator-studio/channel-selection";
import { NoChannel } from "#/features/creator-studio/no-channel";
import { StudioPage } from "#/features/creator-studio/studio-page";
import { StudioTool, StudioTools } from "#/features/creator-studio/studio-tools";
import { EmojiText } from "#/features/emoji";
import { compactCount } from "#/features/engagement";
import { errorMessage, useErrorWords } from "#/lib/errors";
import { say } from "#/lib/say";
import { waitForAsset } from "#/lib/upload";
import { useTranslation } from "#/lib/use-translation";
import { useVisitState } from "#/lib/visit";
import { useOwnPicture } from "#/lib/withheld";
import {
  nextCursor,
  patchShortEverywhere,
  removeShortEverywhere,
  shortClient,
  shortKeys,
} from "../api";

const { ShortStatus } = shorts;

const STATUS_TONES = { processing: "brandSoft", published: "lime", failed: "danger" } as const;
const STATUS_KEYS: Partial<Record<shorts.ShortStatus, keyof typeof STATUS_TONES>> = {
  [ShortStatus.PROCESSING]: "processing",
  [ShortStatus.PUBLISHED]: "published",
  [ShortStatus.FAILED]: "failed",
};

/**
 * A short that is still being processed goes live by itself. The media
 * service says when its upload is done; the short follows a moment later, so
 * it is read again until it has moved on (a few tries, then the next visit).
 * True while the upload is made and only being checked.
 */
export function useProcessingWatch(short: shorts.Short | undefined): boolean {
  const queryClient = useQueryClient();
  const [checking, setChecking] = useState(false);
  const id = short?.id ?? "";
  const assetId = short?.status === ShortStatus.PROCESSING ? (short.studio?.assetId ?? "") : "";
  useEffect(() => {
    if (!id || !assetId) return;
    const controller = new AbortController();
    const refresh = async () => {
      for (let attempt = 0; attempt < 5 && !controller.signal.aborted; attempt++) {
        const current = (await shortClient().getShort({ shortId: id })).short;
        if (current && current.status !== ShortStatus.PROCESSING) {
          patchShortEverywhere(queryClient, id, () => current);
          void queryClient.invalidateQueries({ queryKey: shortKeys.lists });
          return;
        }
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
    };
    waitForAsset(assetId, (asset) => setChecking(beingChecked(asset)), controller.signal)
      .catch(() => {})
      .then(refresh)
      .catch(() => {});
    return () => controller.abort();
  }, [queryClient, id, assetId]);
  return assetId !== "" && checking;
}

/** `/shorts/studio`: everything the creator posted, in every state, with the way to each one's editor and numbers. */
export function MyShortsScreen() {
  const { t } = useTranslation("shorts");
  const { query: channelsQuery, channels, channel } = useStudioChannel();
  const [allChannels, setAllChannels] = useVisitState("my shorts channels", false);
  const channelId = allChannels ? "" : (channel?.summary?.id ?? "");
  const [status, setStatus] = useVisitState<shorts.ShortStatus>(
    "my shorts status",
    ShortStatus.UNSPECIFIED,
  );
  const query = useInfiniteQuery({
    queryKey: shortKeys.mine(channelId, status),
    queryFn: ({ pageParam }) =>
      shortClient().listMyShorts({ channelId, status, page: { limit: 20, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
    enabled: channels.length > 0,
  });
  const list = query.data?.pages.flatMap((page) => page.shorts) ?? [];

  const actions = (
    <>
      <NewLink to="/shorts/new">{t("studio.post")}</NewLink>
    </>
  );

  return (
    <StudioPage actions={actions}>
      {notRead(channelsQuery) ? (
        <NotRead
          query={channelsQuery}
          namespace="shorts"
          loading={
            <Held>
              <Skeleton className="h-40 rounded-card" />
            </Held>
          }
        />
      ) : channels.length === 0 ? (
        <NoChannel to="shorts" />
      ) : (
        <>
          <ChannelPicker
            className="mb-4"
            channels={channels}
            selectedId={channelId}
            allLabel={t("studio.allChannels")}
            onSelect={(id) => {
              setAllChannels(id === "");
              if (id) selectStudioChannel(id);
            }}
          />
          <StudioTools>
            <StudioTool
              to="/studio/analytics"
              search={{ kind: "shorts" }}
              icon={<BarChart3 />}
              label={t("studio.analytics")}
            />
          </StudioTools>
          <ChoiceChips
            className="mb-4"
            label={t("studio.filterLabel")}
            value={status}
            onChange={(next) => setStatus(next)}
            options={[
              { value: ShortStatus.UNSPECIFIED, label: t("studio.filter.all") },
              { value: ShortStatus.PUBLISHED, label: t("studio.filter.published") },
              { value: ShortStatus.PROCESSING, label: t("studio.filter.processing") },
              { value: ShortStatus.FAILED, label: t("studio.filter.failed") },
            ]}
          />
          {notRead(query) ? (
            <NotRead
              query={query}
              namespace="shorts"
              loading={
                <Held>
                  <div className="flex flex-col gap-3">
                    {Array.from({ length: 3 }, (_, index) => (
                      <Skeleton key={index} className="h-28 rounded-card" />
                    ))}
                  </div>
                </Held>
              }
            />
          ) : list.length === 0 ? (
            status === ShortStatus.UNSPECIFIED ? (
              <Nothing of="ownShorts" />
            ) : (
              <EmptyState emoji="⚡" title={t("studio.emptyFilter")} />
            )
          ) : (
            <>
              <ul className="flex flex-col gap-3">
                {list.map((short) => (
                  <li key={short.id}>
                    <MyShortRow short={short} />
                  </li>
                ))}
              </ul>
              <LoadMore query={query} />
            </>
          )}
        </>
      )}
    </StudioPage>
  );
}

function MyShortRow({ short }: { short: shorts.Short }) {
  const { t, i18n } = useTranslation(["shorts", "media"]);
  const errorWords = useErrorWords();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleting, setDeleting] = useState(false);
  const checking = useProcessingWatch(short);
  const picture = useOwnPicture(short.cover, true);
  const published = short.status === ShortStatus.PUBLISHED;
  const cover = imageUrl(short.cover, 80);
  const count = (value: bigint) => compactCount(Number(value), i18n.language);

  const pin = useMutation({
    mutationFn: async (pinned: boolean) =>
      (
        await (pinned
          ? shortClient().pinShort({ shortId: short.id })
          : shortClient().unpinShort({ shortId: short.id }))
      ).short,
    onSuccess: (updated, pinned) => {
      if (updated) patchShortEverywhere(queryClient, short.id, () => updated);
      void queryClient.invalidateQueries({ queryKey: shortKeys.lists });
      say(SHORTS_ANSWERS, pinned ? "studio.pinned" : "studio.unpinned");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "shorts" })),
  });
  const remove = useMutation({
    mutationFn: () => shortClient().deleteShort({ shortId: short.id }),
    onSuccess: () => {
      removeShortEverywhere(queryClient, short.id);
      say(SHORTS_ANSWERS, "studio.deleted");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "shorts" })),
  });

  const statusKey = STATUS_KEYS[short.status] ?? "processing";
  const audience = audienceOf(PUBLISHED_FOR, short.visibility);
  const VisibilityIcon = AUDIENCE_ICONS[audience];
  return (
    <article
      className="sticker flex gap-3 rounded-card bg-surface p-3"
      data-testid="my-short"
      data-status={statusKey}
    >
      <Link
        to="/shorts/studio/$shortId"
        params={{ shortId: short.shortId }}
        aria-label={t("studio.edit")}
        className="relative block aspect-[9/16] w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-ink bg-surface-3"
        style={short.cover?.dominantColor ? { background: short.cover.dominantColor } : undefined}
      >
        {picture.withheld ? (
          <BeingChecked />
        ) : (
          cover && (
            <img src={cover} alt="" onError={picture.onError} className="size-full object-cover" />
          )
        )}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="line-clamp-2 font-bold leading-snug">
          {short.caption ? (
            <EmojiText text={short.caption} />
          ) : (
            <span className="text-ink-faint">{t("studio.noCaption")}</span>
          )}
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          <Chip
            tone={STATUS_TONES[statusKey]}
            others={
              statusKey === "processing" ? [t("status.processing"), t("media:check.short")] : []
            }
            data-testid="my-short-status"
          >
            {statusKey === "processing" && checking
              ? t("media:check.short")
              : t(`status.${statusKey}`)}
          </Chip>
          <Chip icon={<VisibilityIcon />}>{t(`audience:who.${audience}.label`)}</Chip>
          {short.pinned && <Chip icon={<Pin aria-hidden />}>{t("tile.pinned")}</Chip>}
        </div>
        {short.status === ShortStatus.FAILED && (
          <p className="text-sm text-danger">
            {errorWords.reason(short.studio?.processingError ?? "", { namespace: "shorts" }) ??
              t("errors:PROCESSING_FAILED")}
          </p>
        )}
        {published && (
          <p className="mt-auto flex flex-wrap gap-x-3 gap-y-1 text-sm font-bold text-ink-soft">
            <span className="flex items-center gap-1" title={t("analytics.metric.views")}>
              <Eye className="size-4" aria-hidden />
              <span data-testid="my-short-views">{count(short.viewCount)}</span>
            </span>
            <span className="flex items-center gap-1" title={t("analytics.metric.likes")}>
              <Heart className="size-4" aria-hidden />
              {count(short.likeCount)}
            </span>
            <span className="flex items-center gap-1" title={t("analytics.metric.comments")}>
              <MessageCircle className="size-4" aria-hidden />
              {count(short.commentCount)}
            </span>
          </p>
        )}
      </div>
      <span className="-m-1 shrink-0">
        <RowMore
          name={short.caption || t("studio.noCaption")}
          menu={[
            {
              label: t("studio.edit"),
              icon: <Pencil />,
              onSelect: () =>
                void navigate({
                  to: "/shorts/studio/$shortId",
                  params: { shortId: short.shortId },
                }),
            },
            ...(published
              ? [
                  {
                    label: t("studio.watch"),
                    icon: <Play />,
                    onSelect: () =>
                      void navigate({ to: "/shorts/$shortId", params: { shortId: short.shortId } }),
                  },
                  {
                    label: t("studio.numbers"),
                    icon: <BarChart3 />,
                    onSelect: () =>
                      void navigate({
                        to: "/studio/analytics",
                        search: { kind: "shorts", short: short.shortId },
                      }),
                  },
                  short.pinned
                    ? {
                        label: t("studio.unpin"),
                        icon: <PinOff />,
                        onSelect: () => pin.mutate(false),
                      }
                    : { label: t("studio.pin"), icon: <Pin />, onSelect: () => pin.mutate(true) },
                ]
              : []),
            {
              label: t("studio.delete"),
              icon: <Trash2 />,
              danger: true,
              onSelect: () => setDeleting(true),
            },
          ]}
        />
      </span>
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={t("studio.deleteTitle")}
        description={t("studio.deleteBody")}
        confirmLabel={t("studio.delete")}
        danger
        send={() => remove.mutateAsync()}
      />
    </article>
  );
}
