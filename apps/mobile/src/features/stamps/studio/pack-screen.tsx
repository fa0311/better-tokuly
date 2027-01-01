import { useMutation, useQueryClient } from "@tanstack/react-query";
import { stamp, toDate } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import {
  dropPack,
  netEarnings,
  type PackListing,
  packChanged,
  type packChanges,
  packState,
  stampKeys,
} from "@tokuly/core/stamps";
import { STAMPS_ANSWERS } from "@tokuly/core/stamps/answers";
import { router, Stack } from "expo-router";
import {
  Clock,
  Crown,
  ExternalLink,
  MoreHorizontal,
  Pencil,
  Send,
  Trash2,
  Undo2,
} from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Card, Chip } from "#/components/card";
import { confirm } from "#/components/confirm";
import { IconButton } from "#/components/icon-button";
import { EmptyState, NotRead, notRead, Page, Skeleton } from "#/components/page";
import { Sortable } from "#/components/sortable";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { tilesAcross, useLayout } from "#/lib/layout";
import { useLeavesOnceGone } from "#/lib/once-gone";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { NS, usePack } from "../data";
import { PackCover } from "../parts";
import { StampImage } from "../stamp-image";
import { AddStamps } from "./add-stamps";
import { useCreatorProfile, useStudioWrite } from "./data";
import { PackForm } from "./pack-form";
import { coins, StatusChip } from "./parts";
import { StampEditor } from "./stamp-editor";
import { PackStats } from "./stats";

const { PackStatus } = stamp;
/** Four in a row on a phone. */
const TILES = { phone: 4, tile: 104 };

/**
 * `/stamps/studio/<pack>`: one pack of the creator: its way through review, its listing, its
 * stamps and its numbers. `packId` is its UUID or its short id.
 */
export function StudioPackScreen({ packId }: { packId: string }) {
  const { t } = useTranslation(NS);
  const query = usePack(packId);
  const { shown: pack, leaving, leave } = useLeavesOnceGone(query.data ?? undefined);
  if (!pack || (!leaving && notRead(query)))
    return (
      <NotRead
        testID="studio-pack-error"
        query={query}
        namespace={NS}
        loading={
          <Page>
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-64 w-full" />
          </Page>
        }
      />
    );
  if (!pack.summary?.viewer?.canManage)
    return (
      <EmptyState
        emoji="🗝️"
        title={t("studio.pack.notYours")}
        body={t("studio.pack.notYoursBody")}
      />
    );
  return <PackPage pack={pack} summary={pack.summary} openAs={packId} leave={leave} />;
}

interface PackProps {
  pack: stamp.Pack;
  summary: stamp.PackSummary;
  /** The id the page was opened by, whose cache holds the pack. */
  openAs: string;
}

function PackPage({ pack, summary, openAs, leave }: PackProps & { leave(go: () => void): void }) {
  const write = useStudioWrite();
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [menu, setMenu] = useState(false);
  const remove = useMutation({
    mutationFn: () =>
      write((account) =>
        account.api.service(stamp.StampStudioService).deletePack({ packId: summary.id }),
      ),
    onSuccess: (answer) => {
      if (!answer) return;
      dropPack(queryClient, summary.id);
      say(STAMPS_ANSWERS, "toast.packDeleted");
      leave(() => router.dismissTo("/stamps/studio" as never));
      void queryClient.invalidateQueries({ queryKey: stampKeys.all });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  return (
    <Page
      testID="studio-pack"
      refresh={() =>
        Promise.all([
          queryClient.refetchQueries({ queryKey: stampKeys.pack(openAs) }),
          queryClient.refetchQueries({ queryKey: stampKeys.studio, type: "active" }),
        ])
      }
    >
      <Stack.Screen
        options={{
          title: summary.name,
          headerRight: () => (
            <IconButton
              testID="studio-pack-menu"
              look="bar"
              label={t("studio.pack.menu")}
              icon={<MoreHorizontal size={22} color={colors.ink} />}
              onPress={() => setMenu(true)}
            />
          ),
        }}
      />
      <StatusPanel pack={pack} summary={summary} openAs={openAs} />
      <Listing pack={pack} summary={summary} openAs={openAs} />
      <Stamps pack={pack} summary={summary} openAs={openAs} />
      <View className="gap-3">
        <Heading>{t("stats.title")}</Heading>
        {summary.publishedAt || summary.installCount > 0n ? (
          <PackStats packId={summary.id} paid={summary.price > 0} />
        ) : (
          <Text className="rounded-2xl border-2 border-dashed border-line px-4 py-8 text-center text-sm font-bold text-ink-soft">
            {t("stats.notYet")}
          </Text>
        )}
      </View>
      <ActionSheet
        visible={menu}
        onClose={() => setMenu(false)}
        title={summary.name}
        actions={[
          {
            key: "store",
            label: t("studio.pack.viewInStore"),
            icon: <ExternalLink size={20} color={colors.ink} />,
            onPress: () => openInStore(summary),
          },
          {
            key: "delete",
            label: t("studio.pack.delete"),
            icon: <Trash2 size={22} color={colors["word-danger"]} />,
            destructive: true,
            disabled: remove.isPending,
            onPress: () =>
              void confirm({
                title: t("studio.pack.deleteTitle"),
                description: t("studio.pack.deleteBody", { name: summary.name }),
                confirmLabel: t("studio.pack.delete"),
                danger: true,
                send: () => remove.mutateAsync(),
              }),
          },
        ]}
      />
    </Page>
  );
}

const openInStore = (pack: stamp.PackSummary) =>
  router.push({ pathname: "/stamps/[packId]", params: { packId: pack.shortId || pack.id } });

const LEADS: Partial<Record<stamp.PackStatus, string>> = {
  [PackStatus.IN_REVIEW]: "studio.pack.inReviewLead",
  [PackStatus.PUBLISHED]: "studio.pack.publishedLead",
  [PackStatus.REJECTED]: "studio.pack.rejectedLead",
  [PackStatus.REMOVED]: "studio.pack.removedLead",
};

/** Where the pack is on its way to the store, and the one step that moves it on. */
function StatusPanel({ pack, summary, openAs }: PackProps) {
  const write = useStudioWrite();
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const { review } = pack;
  const { status, declined, submittable, inReview, live, pendingStamps } = packState(
    pack,
    undefined,
  );
  const submitted = toDate(review?.submittedAt);
  const failed = (error: unknown) => {
    toast.error(errorMessage(error, { namespace: NS }));
  };
  const submit = useMutation({
    mutationFn: () =>
      write((account) =>
        account.api.service(stamp.StampStudioService).submitPack({ packId: summary.id }),
      ),
    onSuccess: (answer) => {
      if (!answer) return;
      void packChanged(queryClient, answer.pack, openAs);
      say(
        STAMPS_ANSWERS,
        answer.pack?.summary?.status === PackStatus.PUBLISHED
          ? "toast.published"
          : "toast.submitted",
      );
    },
    onError: failed,
  });
  const withdraw = useMutation({
    mutationFn: () =>
      write((account) =>
        account.api.service(stamp.StampStudioService).unpublishPack({ packId: summary.id }),
      ),
    onSuccess: (answer) => {
      if (!answer) return;
      void packChanged(queryClient, answer.pack, openAs);
      say(STAMPS_ANSWERS, "toast.unpublished");
    },
    onError: failed,
  });
  const askUnpublish = () =>
    void confirm({
      title: t("studio.pack.unpublishTitle"),
      description: t("studio.pack.unpublishBody"),
      confirmLabel: t("studio.pack.unpublish"),
      send: () => withdraw.mutateAsync(),
    });

  // On a coloured paper the words take its ink instead of the theme's.
  const coloured = inReview || live;
  const words = coloured ? "text-[#17122b]" : "text-ink-soft";
  const lead =
    LEADS[status] ??
    (review?.needsReview ? "studio.pack.draftLead" : "studio.pack.draftLeadTrusted");
  return (
    <Card
      testID="pack-status"
      accessibilityLabel={t("studio.pack.status")}
      tone={inReview ? "sun" : live ? "lime" : "surface"}
      className="gap-3 p-4"
    >
      <View className="flex-row flex-wrap items-center gap-2">
        <StatusChip status={status} />
        {inReview && submitted && (
          <Text className={`text-xs font-bold ${words}`}>
            {t("studio.pack.submittedOn", {
              date: formatDate(i18n.language, submitted, "dateNumeric"),
            })}
          </Text>
        )}
      </View>
      <Text className={`text-sm leading-relaxed font-bold ${words}`}>{t(lead)}</Text>
      {declined && review?.note ? (
        <View
          testID="review-note"
          className="gap-0.5 rounded-2xl border-2 border-danger bg-surface px-3 py-2.5"
        >
          <Text className="text-xs font-black text-danger">{t("studio.pack.reason")}</Text>
          <Text className="text-sm leading-relaxed text-ink">{review.note}</Text>
        </View>
      ) : null}
      {pendingStamps > 0 && (
        <Text className={`text-xs font-bold ${words}`}>
          {t("studio.pack.pendingStamps", { count: pendingStamps })}
        </Text>
      )}
      {submittable && summary.stampCount === 0 && (
        <Text className="text-xs font-bold text-ink-soft">{t("studio.pack.needStamps")}</Text>
      )}
      <View className="flex-row flex-wrap items-center gap-3">
        {submittable ? (
          <Button
            testID="pack-submit"
            icon={<Send size={16} color={colors["on-brand"]} />}
            loading={submit.isPending}
            disabled={summary.stampCount === 0}
            onPress={() => submit.mutate()}
          >
            {t(
              declined
                ? "studio.pack.resubmit"
                : review?.needsReview
                  ? "studio.pack.submit"
                  : "studio.pack.publish",
            )}
          </Button>
        ) : (
          <Button
            testID="pack-withdraw"
            variant="secondary"
            icon={<Undo2 size={16} color={colors.ink} />}
            loading={withdraw.isPending}
            onPress={() => (live ? askUnpublish() : withdraw.mutate())}
          >
            {t(inReview ? "studio.pack.withdraw" : "studio.pack.unpublish")}
          </Button>
        )}
        {live && (
          <Pressable
            testID="pack-in-store"
            accessibilityRole="link"
            hitSlop={12}
            onPress={() => openInStore(summary)}
          >
            <Text className="text-sm font-black text-[#17122b] underline">
              {t("studio.pack.viewInStore")}
            </Text>
          </Pressable>
        )}
      </View>
    </Card>
  );
}

/** The pack as the store lists it, and its form. */
function Listing({ pack, summary, openAs }: PackProps) {
  const write = useStudioWrite();
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const profile = useCreatorProfile().data;
  const [editing, setEditing] = useState(false);
  const { editable } = packState(pack, profile ?? undefined);
  const save = async (_: PackListing, changes: ReturnType<typeof packChanges>) => {
    const answer = await write((account) =>
      account.api.service(stamp.StampStudioService).updatePack({ packId: summary.id, ...changes }),
    );
    if (!answer) return;
    void packChanged(queryClient, answer.pack, openAs);
    say(STAMPS_ANSWERS, "toast.packSaved");
  };
  return (
    <Card accessibilityLabel={t("studio.pack.listing")} className="gap-3 p-4">
      <View className="flex-row items-center gap-3">
        <PackCover pack={summary} size={80} />
        <View className="min-w-0 flex-1 gap-1">
          <Text className="text-lg leading-tight font-black text-ink">{summary.name}</Text>
          <Text className="text-sm font-bold text-ink-soft">
            {summary.price > 0 ? coins(summary.price) : t("free")}
            {summary.official ? ` · ${t("official")}` : ""}
          </Text>
        </View>
      </View>
      <Text
        className={`text-sm leading-relaxed ${pack.description ? "text-ink" : "text-ink-soft"}`}
      >
        {pack.description || t("studio.pack.noDescription")}
      </Text>
      {summary.tags.length > 0 && (
        <View className="flex-row flex-wrap gap-1.5">
          {summary.tags
            .map((tag) => `#${tag}`)
            .map((tag) => (
              <Chip key={tag}>{tag}</Chip>
            ))}
        </View>
      )}
      {summary.price > 0 && !summary.official && profile && (
        <Text className="text-xs font-bold text-ink-soft">
          {t("form.earnings", { fee: profile.feePercent })}{" "}
          <Text className="font-black text-ink">
            {coins(netEarnings(summary.price, profile.feePercent))}
          </Text>
        </Text>
      )}
      <View className="self-start">
        <Button
          testID="pack-edit"
          size="sm"
          variant="secondary"
          icon={<Pencil size={16} color={colors.ink} />}
          disabled={!editable}
          onPress={() => setEditing(true)}
        >
          {t("studio.pack.editListing")}
        </Button>
      </View>
      {editing && (
        <PackForm
          title={t("studio.pack.editListing")}
          submitLabel={t("common:actions.save")}
          initial={{
            name: summary.name,
            description: pack.description,
            tags: summary.tags,
            price: summary.price,
            adultsOnly: summary.adultsOnly,
          }}
          limits={profile}
          official={summary.official}
          onSubmit={save}
          onClose={() => setEditing(false)}
        />
      )}
    </Card>
  );
}

/** The stamps in their order: a tap edits one, holding one moves it. */
function Stamps({ pack, summary, openAs }: PackProps) {
  const write = useStudioWrite();
  const { t } = useTranslation(NS);
  const { width } = useLayout();
  const queryClient = useQueryClient();
  const profile = useCreatorProfile().data;
  const [editing, setEditing] = useState<stamp.Stamp>();
  const { inReview, live, editable, canAdd, max, room, coverId, allPending } = packState(
    pack,
    profile ?? undefined,
  );
  const reorder = useMutation({
    mutationFn: (ordered: stamp.Stamp[]) =>
      write((account) =>
        account.api.service(stamp.StampStudioService).reorderStamps({
          packId: summary.id,
          stampIds: ordered.flatMap((item) => item.stampRef?.id ?? []),
        }),
      ),
    // The grid keeps the dropped order while the server confirms it.
    onMutate: (ordered) =>
      queryClient.setQueryData<stamp.Pack>(
        stampKeys.pack(openAs),
        (current) => current && { ...current, stamps: ordered },
      ),
    onSuccess: (answer) => answer && void packChanged(queryClient, answer.pack, openAs),
    onError: (error) => {
      toast.error(errorMessage(error, { namespace: NS }));
      void queryClient.invalidateQueries({ queryKey: stampKeys.pack(openAs) });
    },
  });
  // The page's margin and the panel's padding, on both sides, and the gaps between the columns.
  const inside = width - 2 * (16 + 10);
  const columns = tilesAcross(inside, TILES);
  const cell = Math.floor((inside - (columns - 1) * 4) / columns);
  const hint = inReview
    ? "studio.pack.lockedInReview"
    : live && !canAdd
      ? "studio.pack.lockedLive"
      : pack.stamps.length > 1
        ? "studio.pack.stampsHint"
        : "studio.pack.filesHint";
  return (
    <View className="gap-3">
      <AddStamps
        packId={summary.id}
        openAs={openAs}
        room={room}
        allowed={canAdd}
        title={
          <View className="flex-row items-baseline gap-2">
            <Heading inLine="shrinks">{t("pack.stamps")}</Heading>
            <Text testID="studio-stamp-count" className="text-sm font-bold text-ink-soft">
              {summary.stampCount} / {max}
            </Text>
          </View>
        }
      />
      <Text className="px-1 text-xs leading-relaxed text-ink-soft">{t(hint)}</Text>
      {pack.stamps.length === 0 ? (
        <EmptyState
          emoji="🖼️"
          title={t("studio.pack.noStamps")}
          body={t("studio.pack.noStampsBody")}
        />
      ) : (
        <Card className="p-2">
          <Sortable
            testID="studio-stamps"
            items={pack.stamps}
            getKey={(item) => item.stampRef?.id ?? ""}
            columns={columns}
            gap={4}
            disabled={!editable}
            onReorder={(ordered) => reorder.mutate(ordered)}
          >
            {(item) => (
              <StampCell
                item={item}
                size={cell}
                cover={item.stampRef?.id === coverId}
                pending={item.pendingReview && !allPending}
                onPress={() => setEditing(item)}
              />
            )}
          </Sortable>
        </Card>
      )}
      {editing && (
        <StampEditor
          key={editing.stampRef?.id}
          item={editing}
          packId={summary.id}
          openAs={openAs}
          locked={inReview}
          isCover={editing.stampRef?.id === coverId}
          allPending={allPending}
          onClose={() => setEditing(undefined)}
        />
      )}
    </View>
  );
}

function StampCell({
  item,
  size,
  cover,
  pending,
  onPress,
}: {
  item: stamp.Stamp;
  size: number;
  cover: boolean;
  pending: boolean;
  onPress(): void;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const ref = item.stampRef;
  if (!ref) return null;
  const label = [
    ref.name || t("stamp.unnamed"),
    cover && t("studio.pack.cover"),
    pending && t("stamp.pending"),
  ];
  return (
    <Pressable
      testID={`studio-stamp-${ref.id}`}
      accessibilityRole="button"
      accessibilityLabel={label.filter(Boolean).join(", ")}
      onPress={onPress}
      style={{ width: size, height: size }}
      className="items-center justify-center rounded-2xl active:bg-surface-2"
    >
      <StampImage stamp={ref} size={size - 12} />
      {cover && (
        <View className="absolute top-0.5 left-0.5 size-5 items-center justify-center rounded-full border-2 border-ink bg-sun">
          <Crown size={10} color={INK_ON_BRIGHT} />
        </View>
      )}
      {pending && (
        <View className="absolute right-0.5 bottom-0.5 size-5 items-center justify-center rounded-full border-2 border-ink bg-surface">
          <Clock size={10} color={colors.ink} />
        </View>
      )}
    </Pressable>
  );
}
