import { Link } from "@tanstack/react-router";
import type { common } from "@tokuly/api";
import { ProfileLink } from "#/components/profile";
import { useTranslation } from "#/lib/use-translation";
import { useAnswers, useBox } from "./api";
import { SectionTitle } from "./parts";
import { QaCard } from "./qa-card";

/** How many answers a profile shows before "more". */
const PREVIEW = 3;

/**
 * The profile's way into a question box, among its links: "質問する" on
 * someone whose box is open, "質問箱" on one's own profile. Renders nothing
 * when there is no box to go to.
 */
export function ProfileAskLink({
  user,
  isSelf,
}: {
  user: Pick<common.UserSummary, "id" | "handle">;
  isSelf: boolean;
}) {
  const { t } = useTranslation("ask");
  const { data: box } = useBox(isSelf ? undefined : user.id);
  if (isSelf)
    return (
      <ProfileLink
        emoji="💌"
        label={t("profile.myBox")}
        link={{ to: "/ask" }}
        testId="profile-ask"
      />
    );
  if (!box?.open) return null;
  return (
    <ProfileLink
      emoji="💌"
      label={t("profile.ask")}
      link={{ to: "/ask/u/$handle", params: { handle: user.handle } }}
      testId="profile-ask"
    />
  );
}

/** The newest published answers of a person, for their profile. Renders nothing while there are none. */
export function ProfileAnswers({ user }: { user: Pick<common.UserSummary, "id" | "handle"> }) {
  const { t } = useTranslation("ask");
  const answers = useAnswers(user.id);
  const questions = answers.data?.pages[0]?.questions ?? [];
  if (questions.length === 0) return null;
  const more = questions.length > PREVIEW || Boolean(answers.hasNextPage);
  return (
    <section data-testid="profile-answers">
      <SectionTitle
        action={
          more ? (
            <Link
              to="/ask/u/$handle"
              params={{ handle: user.handle }}
              className="text-sm font-bold text-brand"
            >
              {t("profile.more")}
            </Link>
          ) : undefined
        }
      >
        💌 {t("profile.title")}
      </SectionTitle>
      <div className="flex flex-col gap-4">
        {questions.slice(0, PREVIEW).map((question) => (
          <QaCard key={question.id} question={question} />
        ))}
      </div>
    </section>
  );
}
