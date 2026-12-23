import { useQueryClient } from "@tanstack/react-query";
import { community, errorReason } from "@tokuly/api";
import { can, communityKeys, dropFromList, reviewedPost } from "@tokuly/core/community";
import { router } from "expo-router";
import { Eye, History } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { Chip } from "#/components/card";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { NS, useReviewQueue } from "../data";
import { Byline, Notice } from "../parts";
import { PostBody, PostImages } from "../post-body";
import { StaffList } from "./list";
import { HistorySheet, ReasonDialog, RevealSheet } from "./sheets";
import { useStaffWrite } from "./write";

const { RESTORE, REMOVE } = community.ReviewDecision;

/** Hidden posts waiting for a decision: put back, or removed for good. */
export function QueueSection({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  const queue = useReviewQueue(c.id);
  return (
    <>
      <Notice>{t("manage.queue.hint")}</Notice>
      <StaffList
        testID="queue"
        query={queue}
        empty={{ emoji: "🧹", title: t("manage.queue.empty"), body: t("manage.queue.emptyBody") }}
      >
        {(item) => <QueueItem key={reviewedPost(item).value} community={c} item={item} />}
      </StaffList>
    </>
  );
}

function QueueItem({
  community: c,
  item,
}: {
  community: community.Community;
  item: community.ReviewItem;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState<"removal" | "author" | "history">();
  const post = item.post.value;
  const ref = reviewedPost(item);
  const threadId = item.post.case === "reply" ? item.post.value.threadId : (post?.id ?? "");
  const refusal = (error: unknown) =>
    errorReason(error) === "CONFLICT_OF_INTEREST"
      ? t("manage.queue.ownPost")
      : errorMessage(error, { namespace: NS });

  const review = useStaffWrite(
    `queue-${ref.value}`,
    (account, asked: { decision: community.ReviewDecision; reason: string }) =>
      account.api
        .service(community.CommunityModerationService)
        .reviewPost({ post: { post: ref }, ...asked }),
    (_, { decision }) => {
      setOpen(undefined);
      dropFromList<community.ReviewItem>(
        queryClient,
        communityKeys.queue(c.id),
        (each) => reviewedPost(each).value === ref.value,
      );
      void queryClient.invalidateQueries({ queryKey: communityKeys.threadLists(c.id) });
      void queryClient.invalidateQueries({ queryKey: communityKeys.communities });
      toast(t(decision === RESTORE ? "manage.queue.restored" : "manage.queue.removed"));
    },
    {
      once: true,
      // A removal's is said in its dialog.
      failed: (error, { decision }) => {
        if (decision === RESTORE) toast.error(refusal(error));
      },
    },
  );
  if (!post) return null;
  return (
    <View testID={`queue-${post.id}`} className="gap-3 rounded-card bg-surface p-4">
      <View className="flex-row flex-wrap gap-1.5">
        <View className="h-6 justify-center rounded-full bg-danger px-2.5">
          <Text className="text-xs font-bold text-white">
            {item.reason === community.HiddenReason.MUTED_WORD
              ? t("manage.queue.mutedWord")
              : t("manage.queue.reports", { count: item.reportCount })}
          </Text>
        </View>
        <Chip>{t(item.post.case === "thread" ? "manage.queue.thread" : "manage.queue.reply")}</Chip>
      </View>
      <Pressable
        testID="queue-open"
        accessibilityRole="link"
        onPress={() => router.push(`/g/${c.handle}/t/${threadId}`)}
      >
        <Text className="text-sm font-bold text-brand">{item.threadTitle}</Text>
      </Pressable>
      <Byline
        author={post.author}
        pseudonym={post.pseudonym}
        mine={post.viewer?.mine}
        at={post.createdAt}
      />
      <PostBody text={post.body} mentions={post.mentions} />
      <PostImages images={post.images} />
      <View className="flex-row flex-wrap justify-end gap-2">
        <Button
          testID="queue-history"
          size="sm"
          variant="ghost"
          icon={<History size={16} color={colors.ink} />}
          onPress={() => setOpen("history")}
        >
          {t("history.action")}
        </Button>
        {post.pseudonym && can(c, community.Permission.REVEAL_AUTHOR) && (
          <Button
            testID="queue-reveal"
            size="sm"
            variant="ghost"
            icon={<Eye size={16} color={colors.ink} />}
            onPress={() => setOpen("author")}
          >
            {t("reveal.action")}
          </Button>
        )}
        <Button
          testID="queue-remove"
          size="sm"
          variant="danger"
          disabled={review.isPending}
          onPress={() => {
            review.reset();
            setOpen("removal");
          }}
        >
          {t("manage.queue.remove")}
        </Button>
        <Button
          testID="queue-restore"
          size="sm"
          variant="lime"
          loading={review.asked?.decision === RESTORE}
          disabled={review.isPending}
          onPress={() => review.write({ decision: RESTORE, reason: "" })}
        >
          {t("manage.queue.restore")}
        </Button>
      </View>
      {open === "removal" && (
        <ReasonDialog
          testID="queue-removal"
          title={t("manage.queue.removeTitle")}
          description={t("manage.queue.removeBody")}
          confirmLabel={t("manage.queue.remove")}
          loading={review.isPending}
          error={review.error ? refusal(review.error) : undefined}
          onConfirm={(reason) => review.write({ decision: REMOVE, reason })}
          onClose={() => setOpen(undefined)}
        />
      )}
      {open === "author" && <RevealSheet post={ref} onClose={() => setOpen(undefined)} />}
      {open === "history" && <HistorySheet content={ref} onClose={() => setOpen(undefined)} />}
    </View>
  );
}
