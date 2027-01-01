import { ask, type common, toMillis } from "@tokuly/api";
import { charCount, hasEngagement, questionSubject } from "@tokuly/core/ask";
import { compactAge } from "@tokuly/core/format";
import { router } from "expo-router";
import { ImageDown } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Card, Chip } from "#/components/card";
import { IconButton } from "#/components/icon-button";
import { UserFace, UserName } from "#/components/identity";
import { toast } from "#/components/toast";
import { CommentAction, ContentActions, LikeAction } from "#/features/engagement/content-actions";
import { TextLinkCard } from "#/features/engagement/link-card";
import { LookedAtPicture } from "#/features/media/looked-at";
import { useMe } from "#/features/session/store";
import { StampImage } from "#/features/stamps/stamp-image";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { AnswerShareSheet } from "./share";

/** An API failure in this area's words. */
export const showAskError = (error: unknown): void => {
  toast.error(errorMessage(error, { namespace: "ask" }));
};

/** What is in one place in turn with something else: it keeps its room, and nobody sees, reads or presses it then. */
export function InTurn({
  shown,
  over = false,
  children,
}: {
  shown: boolean;
  over?: boolean;
  children: ReactNode;
}) {
  return (
    // Beside the one before and over it: the row is as high as the higher of the two.
    <View
      className={`w-full shrink-0 ${over ? "-ml-[100%]" : ""} ${shown ? "" : "opacity-0"}`}
      pointerEvents={shown ? "auto" : "none"}
      accessibilityElementsHidden={!shown}
      importantForAccessibility={shown ? "auto" : "no-hide-descendants"}
    >
      {children}
    </View>
  );
}

/** How wide a picture is drawn, and where it only says what is talked about. */
const WIDTH = 240;
const SMALL = 160;

/** A picture inside a question, an answer or a response; it opens full screen on tap. */
export function Picture({
  image,
  mine = false,
  small = false,
}: {
  image: common.Image | undefined;
  /** The viewer sent it: withheld, it says so. Nobody else is told. */
  mine?: boolean;
  small?: boolean;
}) {
  const width = small ? SMALL : WIDTH;
  if (!image?.url) return null;
  const ratio = image.width && image.height ? image.width / image.height : 1;
  return (
    <LookedAtPicture
      testID="ask-picture"
      image={image}
      mine={mine}
      size={width}
      style={{ width, aspectRatio: Math.max(0.6, Math.min(ratio, 1.8)) }}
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
  return <Chip tone={audience === ask.AnswerAudience.FRIENDS ? "sky" : "sun"}>{label}</Chip>;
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
  const me = useMe()?.user?.id;
  const edited = answer?.editedAt && (
    <Text className="text-xs font-bold text-ink-faint">{t("answer.edited")}</Text>
  );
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
        <Picture image={question.image} mine={question.sentByMe} />
      </View>
      {answer && (
        <View className="flex-row gap-3 border-t-2 border-ink px-4 pt-3.5 pb-2">
          <UserFace user={question.owner} size="sm" />
          <View className="min-w-0 flex-1 gap-2">
            {answer.text ? (
              <Text testID="ask-answer" className="text-base leading-6 text-ink">
                {answer.text}
                {edited && <> {edited}</>}
              </Text>
            ) : null}
            <TextLinkCard text={answer.text} preview={answer.linkPreview} />
            <Picture image={answer.image} mine={question.owner?.id === me} />
            {answer.stamp && <StampImage stamp={answer.stamp} size={120} />}
            {!answer.text && edited}
            <View className="flex-row items-start gap-1">
              <View className="min-h-11 min-w-0 flex-1 flex-row flex-wrap items-center gap-1">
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
              </View>
              {/* Beside the line, not in it: the menu keeps its corner however the line wraps. */}
              {extra && <View className="h-11 justify-center">{extra}</View>}
            </View>
          </View>
        </View>
      )}
      {sharing && <AnswerShareSheet question={question} onClose={() => setSharing(false)} />}
    </Card>
  );
}
