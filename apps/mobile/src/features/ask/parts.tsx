import { ask, type common, engagement, toMillis } from "@tokuly/api";
import { charCount, hasEngagement, questionSubject } from "@tokuly/core/ask";
import type { Subject } from "@tokuly/core/engagement";
import { ENGAGEMENT_ANSWERS } from "@tokuly/core/engagement/answers";
import { compactAge } from "@tokuly/core/format";
import { Image } from "expo-image";
import { router } from "expo-router";
import { ImageDown } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { Card } from "#/components/card";
import { IconButton } from "#/components/icon-button";
import { UserFace, UserName } from "#/components/identity";
import { toast } from "#/components/toast";
import { CommentAction, ContentActions, LikeAction } from "#/features/engagement/content-actions";
import { TextLinkCard } from "#/features/engagement/link-card";
import { viewMyReports } from "#/features/engagement/report-sheet";
import { currentAccount, isActive } from "#/features/session/account";
import { StampImage } from "#/features/stamps/stamp-image";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { pictureUrl } from "#/lib/picture";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { AnswerShareSheet } from "./share";

/** An API failure in this area's words. */
export const showAskError = (error: unknown): void => {
  toast.error(errorMessage(error, { namespace: "ask" }));
};

/** A picture inside a question or an answer. */
export function Picture({ image }: { image: common.Image | undefined }) {
  const uri = image ? pictureUrl(image, 240) : undefined;
  if (!image || !uri) return null;
  const ratio = image.width && image.height ? image.width / image.height : 1;
  return (
    <Image
      source={{ uri }}
      accessibilityIgnoresInvertColors
      style={{
        width: 240,
        aspectRatio: Math.max(0.6, Math.min(ratio, 1.8)),
        borderRadius: 16,
        backgroundColor: image.dominantColor || undefined,
      }}
      contentFit="cover"
    />
  );
}

/** Who sent something: "匿名さん", or the person when they signed. */
export function Sender({
  anonymous,
  user,
}: {
  anonymous: boolean;
  user: common.UserSummary | undefined;
}) {
  const { t } = useTranslation("ask");
  if (!anonymous && user)
    return (
      <View testID="ask-sender" className="min-w-0 shrink flex-row items-center gap-1.5">
        <UserFace user={user} size="xs" />
        <UserName user={user} size="sm" />
      </View>
    );
  return (
    <View testID="ask-sender" className="flex-row items-center gap-1.5">
      <View className="size-6 items-center justify-center rounded-md bg-surface-3">
        <Text className="text-xs">🙈</Text>
      </View>
      <Text className="text-sm font-black text-ink-soft">{t("anonymous")}</Text>
    </View>
  );
}

/** When a question arrived, as "3分前". */
export function Age({ at }: { at: ask.Question["createdAt"] }) {
  const { i18n } = useTranslation();
  return <Text className="text-xs font-bold text-ink-faint">{compactAge(i18n, toMillis(at))}</Text>;
}

/** The label of an answer that is not for everyone. */
export function AudienceBadge({ audience }: { audience: ask.AnswerAudience }) {
  const { t } = useTranslation("ask");
  const label =
    audience === ask.AnswerAudience.FRIENDS
      ? `👥 ${t("answer.badge.friends")}`
      : audience === ask.AnswerAudience.PRIVATE
        ? `🔒 ${t("answer.badge.private")}`
        : null;
  if (!label) return null;
  return (
    <View
      className={`rounded-full px-2 py-0.5 ${audience === ask.AnswerAudience.FRIENDS ? "bg-sky" : "bg-sun"}`}
    >
      <Text className="text-[11px] font-black" style={{ color: INK_ON_BRIGHT }}>
        {label}
      </Text>
    </View>
  );
}

/** "12 / 300", turning red past the limit. */
export function Counter({ text, max }: { text: string; max: number }) {
  const count = charCount(text);
  return (
    <Text className={`text-xs font-bold ${count > max ? "text-danger" : "text-ink-faint"}`}>
      {`${count} / ${max}`}
    </Text>
  );
}

/**
 * One answered question as a card: the question on top (who asked, when),
 * the owner's answer below, and the like and comment count where the answer
 * is on the Q&A page. A tap on the question opens its page.
 */
export function QaCard({
  question,
  onComments,
  extra,
}: {
  question: ask.Question;
  /** On the question's own page: leads to the comments there. Elsewhere the card leads to that page. */
  onComments?(): void;
  /** More controls at the end of the footer (the owner's menu). */
  extra?: ReactNode;
}) {
  const { t } = useTranslation("ask");
  const { colors } = useTheme();
  const [sharing, setSharing] = useState(false);
  const answer = question.answer;
  const toPage = () => router.push(`/ask/q/${question.id}`);
  const text = (
    <Text className="mt-1.5 text-lg leading-6 font-black text-ink">{question.text}</Text>
  );
  return (
    <Card testID="ask-qa-card" className="overflow-hidden">
      <View className="gap-2 bg-brand-soft px-4 pt-3.5 pb-4">
        <View className="flex-row items-center gap-2">
          <Sender anonymous={question.anonymous} user={question.asker} />
          <View className="flex-1" />
          <Age at={question.createdAt} />
        </View>
        {!onComments ? (
          <Pressable accessibilityRole="link" onPress={toPage}>
            {text}
          </Pressable>
        ) : (
          text
        )}
        <Picture image={question.image} />
      </View>
      {answer && (
        <View className="flex-row gap-3 border-t-2 border-ink px-4 pt-3.5 pb-2">
          <UserFace user={question.owner} size="sm" />
          <View className="min-w-0 flex-1 gap-2">
            {answer.text ? (
              <Text testID="ask-answer" className="text-base leading-6 text-ink">
                {answer.text}
              </Text>
            ) : null}
            <TextLinkCard text={answer.text} preview={answer.linkPreview} />
            <Picture image={answer.image} />
            {answer.stamp && <StampImage stamp={answer.stamp} size={120} />}
            <View className="min-h-9 flex-row flex-wrap items-center gap-1">
              {hasEngagement(question) && (
                <ContentActions>
                  <LikeAction subject={questionSubject(question.id)} testID="ask-like" />
                  <CommentAction
                    subject={questionSubject(question.id)}
                    count={question.commentCount}
                    onOpen={onComments ?? toPage}
                    testID="ask-comments"
                  />
                </ContentActions>
              )}
              {answer.audience === ask.AnswerAudience.PUBLIC && (
                <IconButton
                  testID="ask-share-answer"
                  label={t("inbox.actions.shareAnswer")}
                  icon={<ImageDown size={18} color={colors["ink-soft"]} />}
                  onPress={() => setSharing(true)}
                />
              )}
              <AudienceBadge audience={answer.audience} />
              <View className="flex-1" />
              {answer.editedAt && (
                <Text className="text-xs font-bold text-ink-faint">{t("answer.edited")}</Text>
              )}
              {extra}
            </View>
          </View>
        </View>
      )}
      {sharing && <AnswerShareSheet question={question} onClose={() => setSharing(false)} />}
    </Card>
  );
}

const REPORT_CATEGORIES = [
  ["SPAM", engagement.ReportCategory.SPAM],
  ["HARASSMENT", engagement.ReportCategory.HARASSMENT],
  ["HATE", engagement.ReportCategory.HATE],
  ["SEXUAL", engagement.ReportCategory.SEXUAL],
  ["VIOLENCE", engagement.ReportCategory.VIOLENCE],
  ["SELF_HARM", engagement.ReportCategory.SELF_HARM],
  ["ILLEGAL", engagement.ReportCategory.ILLEGAL],
  ["OTHER", engagement.ReportCategory.OTHER],
] as const;

/**
 * Reporting an answer, a prompt or what somebody sent: the reasons rise from the bottom.
 * The server decides who is told what; an anonymous sender stays anonymous
 * to the one who reports. The report is made as the account in use when the
 * reason was tapped, and only that account hears how it went.
 */
export function ReportSheet({
  subject,
  onClose,
}: {
  /** What is reported; `null` closes the sheet. */
  subject: Subject | null;
  onClose(): void;
}) {
  const { t } = useTranslation("mobile");
  const send = async (category: engagement.ReportCategory) => {
    if (!subject) return;
    const account = currentAccount();
    const reports = (account?.api ?? api()).service(engagement.ReportService);
    const mine = () => account !== null && isActive(account);
    try {
      await reports.createReport({ subject, category, text: "" });
      if (mine()) say(ENGAGEMENT_ANSWERS, "report.sent", {}, { step: viewMyReports });
    } catch (error) {
      if (mine()) showAskError(error);
    }
  };
  return (
    <ActionSheet
      visible={subject !== null}
      title={t("ask.report.title")}
      onClose={onClose}
      actions={REPORT_CATEGORIES.map(([key, category]) => ({
        key: `report-${key}`,
        label: t(`ask.report.categories.${key}`),
        onPress: () => void send(category),
      }))}
    />
  );
}
