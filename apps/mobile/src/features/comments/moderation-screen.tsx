import { FlashList } from "@shopify/flash-list";
import { common, engagement } from "@tokuly/api";
import type { Subject } from "@tokuly/core/engagement";
import {
  Ban,
  Check,
  EyeOff,
  Flag,
  MoreHorizontal,
  Search,
  Trash2,
  UserSearch,
  X,
} from "lucide-react-native";
import { type ReactElement, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, TextInput, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { ConfirmDialog } from "#/components/confirm";
import { IconButton } from "#/components/icon-button";
import { nameOf } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, ListSkeleton, LoadFailed } from "#/components/page";
import { TabPages, Tabs } from "#/components/tabs";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { usePullRefresh } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";
import { ContextRow } from "./context-row";
import {
  type Decision,
  useDecision,
  useHeldCount,
  useMyComments,
  useReceivedComments,
} from "./moderation";
import { BlockedCommenters, Rules } from "./moderation-rules";

const { CommentStatus } = engagement;

export const MODERATION_TABS = ["queue", "received", "mine", "rules", "blocked"] as const;
export type ModerationTab = (typeof MODERATION_TABS)[number];

/**
 * `/settings/comments`, as the web's: the comments that wait for the viewer's review, all they
 * received on their own content, the ones they wrote, their screening rules and the people they
 * stopped from commenting.
 */
export function CommentsScreen({ tab: initial }: { tab: ModerationTab }) {
  const { t } = useTranslation("comments");
  const [tab, setTab] = useState<ModerationTab>(initial);
  const held = useHeldCount().data;
  return (
    <View testID="comments-screen" className="flex-1 bg-bg">
      <View className="px-4 pt-3 pb-2">
        <Tabs
          testID="comments-tab"
          value={tab}
          onChange={setTab}
          items={MODERATION_TABS.map((value) => ({
            value,
            label: t(`moderation.tabs.${value}`),
            badge: value === "queue" ? held : undefined,
          }))}
        />
      </View>
      <TabPages values={MODERATION_TABS} value={tab} onChange={setTab}>
        {(page) => {
          switch (page) {
            case "queue":
              return <Received queue />;
            case "received":
              return <Received />;
            case "mine":
              return <MyComments />;
            case "rules":
              return <Rules />;
            case "blocked":
              return <BlockedCommenters />;
          }
        }}
      </TabPages>
    </View>
  );
}

const STATUS_FILTERS = [
  { value: CommentStatus.UNSPECIFIED, key: "moderation.filter.all" },
  { value: CommentStatus.PUBLISHED, key: "moderation.filter.published" },
  { value: CommentStatus.HELD, key: "moderation.filter.held" },
  { value: CommentStatus.HIDDEN, key: "moderation.filter.hidden" },
] as const;

/** Comments other people wrote on the viewer's content: the ones to review (`queue`), or all of them with filters. */
function Received({ queue = false }: { queue?: boolean }) {
  const { t } = useTranslation("comments");
  const { colors } = useTheme();
  const [status, setStatus] = useState<engagement.CommentStatus>(
    queue ? CommentStatus.HELD : CommentStatus.UNSPECIFIED,
  );
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [authorOf, setAuthorOf] = useState<{ commentId: string; name: string }>();
  const [menuFor, setMenuFor] = useState<engagement.Comment>();
  const [reporting, setReporting] = useState<Subject | null>(null);
  const [asking, setAsking] = useState<{
    decision: "delete" | "block";
    comment: engagement.Comment;
  }>();
  const decision = useDecision();

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const list = useReceivedComments({
    status,
    query,
    authorOfCommentId: authorOf?.commentId ?? "",
  });
  const running = (comment: engagement.Comment, kind: Decision) =>
    decision.isPending &&
    decision.variables.comment.id === comment.id &&
    decision.variables.decision === kind;
  const filtered =
    query !== "" || authorOf !== undefined || (!queue && status !== CommentStatus.UNSPECIFIED);
  const empty = filtered ? (
    <EmptyState emoji="🔍" title={t("moderation.emptyFiltered")} />
  ) : queue ? (
    <EmptyState
      emoji="🎉"
      title={t("moderation.emptyQueue")}
      body={t("moderation.emptyQueueBody")}
    />
  ) : (
    <EmptyState
      emoji="💌"
      title={t("moderation.emptyReceived")}
      body={t("moderation.emptyReceivedBody")}
    />
  );

  return (
    <>
      <CommentList
        testID={queue ? "comments-queue" : "comments-received"}
        list={list}
        empty={empty}
        header={
          <View className="gap-3 pb-3">
            <Text className="px-1 text-sm leading-5 text-ink-soft">
              {queue ? t("moderation.queueLead") : t("moderation.receivedLead")}
            </Text>
            {!queue && (
              <>
                <View className="h-11 flex-row items-center gap-2 rounded-full bg-surface px-4">
                  <Search size={18} color={colors["ink-faint"]} />
                  <TextInput
                    testID="comments-search"
                    accessibilityLabel={t("moderation.searchPlaceholder")}
                    placeholder={t("moderation.searchPlaceholder")}
                    placeholderTextColor={colors["ink-faint"]}
                    value={search}
                    onChangeText={setSearch}
                    maxLength={100}
                    returnKeyType="search"
                    className="flex-1 text-base text-ink"
                  />
                </View>
                <ChoiceChips
                  testID="comments-status"
                  label={t("moderation.filter.label")}
                  value={status}
                  onChange={setStatus}
                  options={STATUS_FILTERS.map(({ value, key }) => ({ value, label: t(key) }))}
                />
              </>
            )}
            {authorOf && (
              <View className="flex-row items-center self-start rounded-full bg-brand-soft pl-4">
                <Text numberOfLines={1} className="shrink text-sm font-black text-brand-strong">
                  {t("moderation.byAuthor", { name: authorOf.name })}
                </Text>
                <IconButton
                  look="bar"
                  testID="comments-clear-author"
                  label={t("moderation.clearAuthor")}
                  icon={<X size={16} color={colors["brand-strong"]} />}
                  onPress={() => setAuthorOf(undefined)}
                />
              </View>
            )}
          </View>
        }
        row={(entry, comment) => (
          <ContextRow
            entry={entry}
            showAuthor
            actions={
              <>
                {comment.status === CommentStatus.PUBLISHED ? (
                  <Button
                    testID={`comment-hide-${comment.id}`}
                    size="sm"
                    variant="secondary"
                    icon={<EyeOff size={16} color={colors.ink} />}
                    loading={running(comment, "hide")}
                    disabled={decision.isPending}
                    onPress={() => decision.mutate({ decision: "hide", comment })}
                  >
                    {t("actions.hide")}
                  </Button>
                ) : (
                  <Button
                    testID={`comment-approve-${comment.id}`}
                    size="sm"
                    icon={<Check size={16} color={colors["on-brand"]} />}
                    loading={running(comment, "approve")}
                    disabled={decision.isPending}
                    onPress={() => decision.mutate({ decision: "approve", comment })}
                  >
                    {t("actions.approve")}
                  </Button>
                )}
                <Button
                  testID={`comment-delete-${comment.id}`}
                  size="sm"
                  variant="ghost"
                  tint="danger"
                  icon={<Trash2 size={16} color={colors.danger} />}
                  onPress={() => setAsking({ decision: "delete", comment })}
                >
                  {t("actions.delete")}
                </Button>
                <IconButton
                  look="bar"
                  testID={`comment-more-${comment.id}`}
                  label={t("actions.moreOf", { name: nameOf(comment) })}
                  icon={<MoreHorizontal size={20} color={colors["ink-soft"]} />}
                  onPress={() => setMenuFor(comment)}
                />
              </>
            }
          />
        )}
      />
      <ActionSheet
        visible={menuFor !== undefined}
        title={menuFor && t("actions.moreOf", { name: nameOf(menuFor) })}
        onClose={() => setMenuFor(undefined)}
        actions={
          menuFor
            ? [
                {
                  key: "author",
                  label: t("moderation.onlyThisAuthor"),
                  icon: <UserSearch size={20} color={colors.ink} />,
                  onPress: () => setAuthorOf({ commentId: menuFor.id, name: nameOf(menuFor) }),
                },
                {
                  key: "report",
                  label: t("engagement:report.action"),
                  icon: <Flag size={20} color={colors.ink} />,
                  onPress: () => setReporting({ type: common.SubjectType.COMMENT, id: menuFor.id }),
                },
                {
                  key: "block",
                  label: t("actions.block"),
                  destructive: true,
                  icon: <Ban size={20} color={colors.danger} />,
                  onPress: () => setAsking({ decision: "block", comment: menuFor }),
                },
              ]
            : []
        }
      />
      <ReportSheet subject={reporting} onClose={() => setReporting(null)} />
      <ConfirmDialog
        open={asking !== undefined}
        onOpenChange={(open) => !open && setAsking(undefined)}
        title={
          asking?.decision === "block"
            ? t("confirm.blockTitle", { name: nameOf(asking.comment) })
            : t("confirm.deleteTitle")
        }
        description={
          asking?.decision === "block" ? t("confirm.blockBody") : deleteWarning(t, asking?.comment)
        }
        confirmLabel={
          asking?.decision === "block" ? t("friends:confirm.block.action") : t("actions.delete")
        }
        danger
        loading={decision.isPending}
        onConfirm={() =>
          asking && decision.mutate(asking, { onSettled: () => setAsking(undefined) })
        }
      />
    </>
  );
}

/** What goes with a deleted comment: the replies under it, when it has some. */
function deleteWarning(
  t: ReturnType<typeof useTranslation<"comments">>["t"],
  comment: engagement.Comment | undefined,
): string {
  return comment?.replyCount
    ? t("confirm.deleteWithReplies", { count: comment.replyCount })
    : t("confirm.deleteBody");
}

/** Everything the viewer has commented, newest first, each leading to where it was written. */
function MyComments() {
  const { t } = useTranslation("comments");
  const { colors } = useTheme();
  const list = useMyComments();
  const decision = useDecision();
  const [deleting, setDeleting] = useState<engagement.Comment>();
  return (
    <>
      <CommentList
        testID="comments-mine"
        list={list}
        header={
          <Text className="px-1 pb-3 text-sm leading-5 text-ink-soft">
            {t("moderation.mineLead")}
          </Text>
        }
        empty={
          <EmptyState
            emoji="✍️"
            title={t("moderation.emptyMine")}
            body={t("moderation.emptyMineBody")}
          />
        }
        row={(entry, comment) => (
          <ContextRow
            entry={entry}
            showAuthor={false}
            actions={
              <Button
                testID={`comment-delete-${comment.id}`}
                size="sm"
                variant="ghost"
                tint="danger"
                icon={<Trash2 size={16} color={colors.danger} />}
                onPress={() => setDeleting(comment)}
              >
                {t("actions.delete")}
              </Button>
            }
          />
        )}
      />
      <ConfirmDialog
        open={deleting !== undefined}
        onOpenChange={(open) => !open && setDeleting(undefined)}
        title={t("confirm.deleteTitle")}
        description={deleteWarning(t, deleting)}
        confirmLabel={t("actions.delete")}
        danger
        loading={decision.isPending}
        onConfirm={() =>
          deleting &&
          decision.mutate(
            { decision: "delete", comment: deleting },
            { onSettled: () => setDeleting(undefined) },
          )
        }
      />
    </>
  );
}

/** One page of comments out of their threads, with what it says while there are none. */
function CommentList({
  list,
  header,
  empty,
  row,
  testID,
}: {
  list: ReturnType<typeof useReceivedComments> | ReturnType<typeof useMyComments>;
  header: ReactElement;
  empty: ReactElement;
  row(entry: engagement.CommentInContext, comment: engagement.Comment): ReactElement;
  testID: string;
}) {
  const refresh = usePullRefresh(() => list.refetch());
  const entries: engagement.CommentInContext[] =
    list.data?.pages.flatMap((page) => page.comments) ?? [];
  return (
    <FlashList
      testID={testID}
      data={entries}
      keyExtractor={(entry) => entry.comment?.id ?? ""}
      contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 48 }}
      ItemSeparatorComponent={() => <View className="h-3" />}
      keyboardShouldPersistTaps="handled"
      {...refresh}
      onEndReached={() => loadMore(list)}
      ListHeaderComponent={header}
      ListFooterComponent={<LoadMore query={list} />}
      ListEmptyComponent={
        list.isPending ? (
          <ListSkeleton rows={4} />
        ) : list.isLoadingError ? (
          <LoadFailed
            testID={`${testID}-failed`}
            namespace="comments"
            error={list.error}
            retry={() => void list.refetch()}
          />
        ) : (
          empty
        )
      }
      renderItem={({ item }) => (item.comment ? row(item, item.comment) : null)}
    />
  );
}
