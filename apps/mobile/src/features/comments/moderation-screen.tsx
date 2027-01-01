import { common, engagement } from "@tokuly/api";
import { deletionLead } from "@tokuly/core/comments";
import { RECEIVED_FILTERS } from "@tokuly/core/comments/moderation";
import {
  Ban,
  Check,
  EyeOff,
  Flag,
  MoreHorizontal,
  Trash2,
  UserSearch,
  X,
} from "lucide-react-native";
import { type ReactElement, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { ConfirmDialog } from "#/components/confirm";
import { DecisionPlace, useDecided } from "#/components/decided";
import { IconButton } from "#/components/icon-button";
import { useNameOf } from "#/components/identity";
import { FlashList } from "#/components/list";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, ListSkeleton, NotRead } from "#/components/page";
import { SearchField } from "#/components/search-field";
import { TabPages, Tabs } from "#/components/tabs";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { usePullRefresh } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";
import { ContextRow } from "./context-row";
import {
  type Asked,
  type Decision,
  DONE,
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

const writerOf = ({ author }: engagement.Comment) => author?.channel?.id ?? author?.user?.id;

/** Comments other people wrote on the viewer's content: the ones to review (`queue`), or all of them with filters. */
function Received({ queue = false }: { queue?: boolean }) {
  const nameOf = useNameOf();
  const { t } = useTranslation(["comments", "message"]);
  const { colors } = useTheme();
  const [status, setStatus] = useState<engagement.CommentStatus>(
    queue ? CommentStatus.HELD : CommentStatus.UNSPECIFIED,
  );
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [authorOf, setAuthorOf] = useState<{ commentId: string; name: string }>();
  const [menuFor, setMenuFor] = useState<engagement.Comment>();
  const [reporting, setReporting] = useState<engagement.Comment>();
  const [asking, setAsking] = useState<{
    decision: "delete" | "block";
    comment: engagement.Comment;
  }>();

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const list = useReceivedComments({
    status,
    query,
    authorOfCommentId: authorOf?.commentId ?? "",
  });
  const received = useDecided(
    list.data?.pages.flatMap((page) => page.comments) ?? [],
    ({ comment }) => comment?.id ?? "",
    JSON.stringify([status, query, authorOf?.commentId]),
  );
  /** Those that leave the list for what was decided: they keep their places in it. */
  const leaving = ({ decision, comment }: Asked) => {
    const stays: readonly engagement.CommentStatus[] =
      decision === "approve"
        ? [CommentStatus.UNSPECIFIED, CommentStatus.PUBLISHED]
        : decision === "hide"
          ? [CommentStatus.UNSPECIFIED, CommentStatus.HIDDEN]
          : [];
    if (stays.includes(status)) return [];
    return received.rows.filter(
      (entry) =>
        entry.comment &&
        (decision === "block"
          ? writerOf(entry.comment) === writerOf(comment)
          : entry.comment.id === comment.id),
    );
  };
  const decision = useDecision({
    hold: (asked, answer) => received.hold(answer, ...leaving(asked)),
    decide: (asked) => {
      const said = t(DONE[asked.decision], { name: nameOf(asked.comment) });
      for (const entry of leaving(asked)) received.decide(entry, said);
    },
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
        entries={received.rows}
        empty={empty}
        header={
          <View className="gap-3 pb-3">
            <Text className="px-1 text-sm leading-5 text-ink-soft">
              {queue ? t("moderation.queueLead") : t("moderation.receivedLead")}
            </Text>
            {!queue && (
              <>
                <SearchField
                  testID="comments-search"
                  value={search}
                  onChange={setSearch}
                  placeholder={t("moderation.searchPlaceholder")}
                  maxLength={100}
                />
                <ChoiceChips
                  testID="comments-status"
                  label={t("moderation.filter.label")}
                  value={status}
                  onChange={setStatus}
                  options={RECEIVED_FILTERS.map(({ value, key }) => ({ value, label: t(key) }))}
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
              <DecisionPlace said={received.saidOf(entry)} className="w-full">
                <View className="flex-row flex-wrap items-center justify-end gap-2">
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
                      {t("message:actions.hide")}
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
                    icon={<Trash2 size={16} color={colors["word-danger"]} />}
                    onPress={() => setAsking({ decision: "delete", comment })}
                  >
                    {t("message:actions.delete")}
                  </Button>
                  <IconButton
                    look="bar"
                    testID={`comment-more-${comment.id}`}
                    label={t("actions.moreOf", { name: nameOf(comment) })}
                    icon={<MoreHorizontal size={20} color={colors["ink-soft"]} />}
                    onPress={() => setMenuFor(comment)}
                  />
                </View>
              </DecisionPlace>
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
                  onPress: () => setReporting(menuFor),
                },
                {
                  key: "block",
                  label: t("message:actions.block"),
                  destructive: true,
                  icon: <Ban size={20} color={colors["word-danger"]} />,
                  onPress: () => setAsking({ decision: "block", comment: menuFor }),
                },
              ]
            : []
        }
      />
      <ReportSheet
        subject={reporting ? { type: common.SubjectType.COMMENT, id: reporting.id } : null}
        label={reporting && `${nameOf(reporting)}: ${reporting.text.slice(0, 80)}`}
        onClose={() => setReporting(undefined)}
      />
      <ConfirmDialog
        open={asking !== undefined}
        onOpenChange={(open) => !open && setAsking(undefined)}
        title={
          asking?.decision === "block"
            ? t("confirm.blockTitle", { name: nameOf(asking.comment) })
            : t("confirm.deleteTitle")
        }
        description={
          asking?.decision === "block"
            ? t("confirm.blockBody")
            : deletionLead(t, asking?.comment.replyCount)
        }
        confirmLabel={
          asking?.decision === "block" ? t("message:actions.block") : t("message:actions.delete")
        }
        danger
        send={async () => asking && decision.mutateAsync(asking)}
      />
    </>
  );
}

/** Everything the viewer has commented, newest first, each leading to where it was written. */
function MyComments() {
  const { t } = useTranslation(["comments", "message"]);
  const { colors } = useTheme();
  const list = useMyComments();
  const decision = useDecision();
  const [deleting, setDeleting] = useState<engagement.Comment>();
  return (
    <>
      <CommentList
        testID="comments-mine"
        list={list}
        entries={list.data?.pages.flatMap((page) => page.comments) ?? []}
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
                icon={<Trash2 size={16} color={colors["word-danger"]} />}
                onPress={() => setDeleting(comment)}
              >
                {t("message:actions.delete")}
              </Button>
            }
          />
        )}
      />
      <ConfirmDialog
        open={deleting !== undefined}
        onOpenChange={(open) => !open && setDeleting(undefined)}
        title={t("confirm.deleteTitle")}
        description={deletionLead(t, deleting?.replyCount)}
        confirmLabel={t("message:actions.delete")}
        danger
        send={async () =>
          deleting && decision.mutateAsync({ decision: "delete", comment: deleting })
        }
      />
    </>
  );
}

/** One page of comments out of their threads, with what it says while there are none. */
function CommentList({
  list,
  entries,
  header,
  empty,
  row,
  testID,
}: {
  list: ReturnType<typeof useReceivedComments> | ReturnType<typeof useMyComments>;
  entries: readonly engagement.CommentInContext[];
  header: ReactElement;
  empty: ReactElement;
  row(entry: engagement.CommentInContext, comment: engagement.Comment): ReactElement;
  testID: string;
}) {
  const refresh = usePullRefresh(() => list.refetch());
  return (
    <FlashList
      testID={testID}
      data={entries}
      keyExtractor={(entry) => entry.comment?.id ?? ""}
      contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 48 }}
      ItemSeparatorComponent={() => <View className="h-3" />}
      {...refresh}
      onEndReached={() => loadMore(list)}
      ListHeaderComponent={header}
      ListFooterComponent={<LoadMore query={list} />}
      ListEmptyComponent={
        list.isPending ? (
          <ListSkeleton rows={4} />
        ) : list.isLoadingError ? (
          <NotRead testID={`${testID}-failed`} namespace="comments" query={list} loading={null} />
        ) : (
          empty
        )
      }
      renderItem={({ item }) => (item.comment ? row(item, item.comment) : null)}
    />
  );
}
