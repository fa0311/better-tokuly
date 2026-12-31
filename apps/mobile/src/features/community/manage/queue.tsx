import { useQueryClient } from "@tanstack/react-query";
import { community, toMillis } from "@tokuly/api";
import { can, communityKeys, dropFromList, reviewedPost } from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import { router } from "expo-router";
import { Eye, History } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { Chip } from "#/components/card";
import { Notice } from "#/components/notice";
import { useRowMenu } from "#/components/row";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { NS, useReviewQueue } from "../data";
import { Byline } from "../parts";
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
      say(
        COMMUNITY_ANSWERS,
        decision === RESTORE ? "manage.queue.restored" : "manage.queue.removed",
      );
    },
    { once: true },
  );
  const { more } = useRowMenu({
    testID: `queue-${ref.value}`,
    name: item.threadTitle,
    menu: [
      {
        key: "history",
        label: t("history.action"),
        icon: <History size={20} color={colors.ink} />,
        onPress: () => setOpen("history"),
      },
      ...(post?.pseudonym && can(c, community.Permission.REVEAL_AUTHOR)
        ? [
            {
              key: "reveal",
              label: t("reveal.action"),
              icon: <Eye size={20} color={colors.ink} />,
              onPress: () => setOpen("author"),
            },
          ]
        : []),
    ],
  });
  if (!post) return null;
  return (
    <View testID={`queue-${post.id}`} className="gap-3 rounded-card bg-surface p-4">
      <View className="flex-row items-center gap-1.5">
        <Chip tone="coral">
          {item.reason === community.HiddenReason.MUTED_WORD
            ? t("manage.queue.mutedWord")
            : t("manage.queue.reports", { count: item.reportCount })}
        </Chip>
        <Chip>{t(item.post.case === "thread" ? "manage.queue.thread" : "manage.queue.reply")}</Chip>
        <View className="-my-2.5 -mr-2 ml-auto">{more}</View>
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
        at={toMillis(post.createdAt)}
      />
      <PostBody
        text={post.body}
        mentions={post.mentions}
        preview={post.linkPreview}
        card={post.miniAppCard}
      />
      <PostImages images={post.images} />
      <View className="flex-row justify-end gap-2">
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
          onConfirm={(reason) => review.send({ decision: REMOVE, reason })}
          onClose={() => setOpen(undefined)}
        />
      )}
      {open === "author" && <RevealSheet post={ref} onClose={() => setOpen(undefined)} />}
      {open === "history" && <HistorySheet content={ref} onClose={() => setOpen(undefined)} />}
    </View>
  );
}
