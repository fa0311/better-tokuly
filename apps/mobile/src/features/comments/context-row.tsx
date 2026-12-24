import { engagement, toMillis } from "@tokuly/api";
import { compactAge } from "@tokuly/core/format";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { OwnPicture } from "#/components/being-checked";
import { UserByline } from "#/components/identity";
import { SubjectCard } from "#/features/engagement/subject-card";
import { StampImage } from "#/features/stamps/stamp-image";
import { mediaUrl } from "#/lib/config";
import { INK_ON_BRIGHT } from "#/lib/theme";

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
        {comment.parentId !== "" && (
          <Text className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-black text-ink-soft">
            {t("row.reply")}
          </Text>
        )}
        {comment.status === CommentStatus.HELD && (
          <Text
            className="rounded-full bg-sun px-2 py-0.5 text-[11px] font-black"
            style={{ color: INK_ON_BRIGHT }}
          >
            {t("status.held")}
          </Text>
        )}
        {comment.status === CommentStatus.HIDDEN && (
          <Text className="rounded-full bg-surface-3 px-2 py-0.5 text-[11px] font-black text-ink-soft">
            {t("status.hidden")}
          </Text>
        )}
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
