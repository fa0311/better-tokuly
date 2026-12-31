import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { usePlace } from "#/components/held";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { ProfileLink } from "#/components/profile";
import { SeeAll } from "#/components/see-all";
import { Nothing } from "#/features/create/nothing";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
import { useAnswers, useBox } from "./data";
import { QaCard } from "./parts";

/** How many answers a profile shows before "more". */
const SHOWN = 3;

/** 質問する (someone whose box is open) or 質問箱 (one's own), in the profile's links. */
function ProfileAskLink({ user, isSelf }: ProfileSectionProps) {
  const { t } = useTranslation("ask");
  const read = useBox(isSelf ? "" : user.id);
  // Unread is quiet: a line of the profile that is there only for an open box, which this read tells.
  const place = usePlace(read);
  if (!isSelf && (place !== "here" || !read.data?.open)) return null;
  return (
    <ProfileLink
      testID="profile-ask"
      emoji="💌"
      label={isSelf ? t("profile.myBox") : t("profile.ask")}
      onPress={() => router.push(isSelf ? "/ask" : `/ask/u/${user.handle}`)}
    />
  );
}

/** The newest answers a person published: the profile's Q&A tab. */
function ProfileAnswers({ user, isSelf }: ProfileSectionProps) {
  const { t } = useTranslation("ask");
  const answers = useAnswers(user.id);
  const questions = answers.data?.pages[0]?.questions ?? [];
  if (notRead(answers)) return <NotRead query={answers} />;
  if (questions.length === 0)
    return isSelf ? <Nothing of="answers" /> : <EmptyState emoji="💌" title={t("profile.empty")} />;
  const more = questions.length > SHOWN || Boolean(answers.hasNextPage);
  return (
    <View testID="profile-answers" className="gap-3">
      {questions.slice(0, SHOWN).map((question) => (
        <QaCard key={question.id} question={question} />
      ))}
      {more && (
        <SeeAll under at="end" testID="profile-answers-all" href={`/ask/u/${user.handle}`} />
      )}
    </View>
  );
}

export default [
  { id: "ask", slot: "link", order: 10, Component: ProfileAskLink },
  {
    id: "ask-answers",
    slot: "tab",
    order: 60,
    label: "ask:profile.title",
    Component: ProfileAnswers,
  },
] satisfies ProfileSection[];
