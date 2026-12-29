import { engagement, toMillis } from "@tokuly/api";
import { compactAge } from "@tokuly/core/format";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { OwnPicture } from "#/components/being-checked";
import { Chip } from "#/components/card";
import { UserByline } from "#/components/identity";
import { SubjectCard } from "#/features/engagement/subject-card";
import { StampImage } from "#/features/stamps/stamp-image";
import { mediaUrl } from "#/lib/config";

const { CommentStatus, HoldReason } = engagement;

const HOLD_REASONS: Partial<Record<engagement.HoldReason, string>> = {
  [HoldReason.REVIEW_ALL]: "reason.reviewAll",
  [HoldReason.BLOCKED_WORD]: "reason.blockedWord",
  [HoldReason.LINK]: "reason.link",
  [HoldReason.HIDDEN_BY_OWNER]: "reason.hiddenByOwner",
  [HoldReason.BLOCKED_COMMENTER]: "reason.blockedCommenter",
};

/**
 * A comment outside its thread, in "my comments" and in the owner's comment manager: who wrote
 * it, what it says, its state and why, what it is on (a way there), and what can be done.
 */
export function ContextRow({
  entry,
  showAuthor,
  actions,
}: {
  entry: engagement.CommentInContext;
  showAuthor: boolean;
  actions: ReactNode;
}) {
  const { t, i18n } = useTranslation("comments");
  const { comment, subject } = entry;
  if (!comment) return null;
  const reason = HOLD_REASONS[comment.holdReason];
  const image = mediaUrl(
    comment.image?.variants.find((variant) => variant.size >= 240)?.url ?? comment.image?.url,
  );

  const age = (
    <Text className="text-xs text-ink-faint">{compactAge(i18n, toMillis(comment.createdAt))}</Text>
  );
  const content = (
    <View className="gap-1.5">
      <View className="flex-row flex-wrap items-center gap-2">
        {!showAuthor && age}
        {comment.parentId !== "" && <Chip>{t("row.reply")}</Chip>}
        {comment.status === CommentStatus.HELD && <Chip tone="sun">{t("status.held")}</Chip>}
        {comment.status === CommentStatus.HIDDEN && <Chip tone="gray">{t("status.hidden")}</Chip>}
        {reason && <Text className="text-xs font-bold text-ink-soft">{t(reason)}</Text>}
      </View>
      {comment.text !== "" && (
        <Text numberOfLines={4} className="text-base leading-6 text-ink">
          {comment.text}
        </Text>
      )}
      {comment.stamp && <StampImage stamp={comment.stamp} size={72} />}
      {image && (
        <View className="size-32 overflow-hidden rounded-xl">
          <OwnPicture
            image={comment.image}
            mine={comment.viewer?.isAuthor ?? false}
            source={image}
            style={{ width: "100%", height: "100%" }}
            contentFit="cover"
          />
        </View>
      )}
    </View>
  );
  return (
    <View testID={`comment-row-${comment.id}`} className="gap-3 rounded-card bg-surface p-4">
      {showAuthor ? (
        <UserByline author={comment.author} showHandle={false} meta={age}>
          {content}
        </UserByline>
      ) : (
        content
      )}
      {subject && (
        <SubjectCard
          preview={
            subject.path
              ? {
                  ...subject,
                  path: `${subject.path}${subject.path.includes("?") ? "&" : "?"}comment=${comment.id}`,
                }
              : subject
          }
        />
      )}
      <View className="flex-row flex-wrap items-center justify-end gap-2">{actions}</View>
    </View>
  );
}
