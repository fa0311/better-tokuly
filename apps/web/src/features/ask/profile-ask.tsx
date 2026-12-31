import { Link } from "@tanstack/react-router";
import type { common } from "@tokuly/api";
import { ProfileLink } from "#/components/profile";
import { Held, usePlace } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { Nothing } from "#/features/create/nothing";
import { useTranslation } from "#/lib/use-translation";
import { useAnswers, useBox } from "./api";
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
  // Unread is quiet: a line of the profile that is there only for an open box, which this read tells.
  const read = useBox(isSelf ? undefined : user.id);
  const place = usePlace(read);
  if (isSelf)
    return (
      <ProfileLink
        emoji="💌"
        label={t("profile.myBox")}
        link={{ to: "/ask" }}
        testId="profile-ask"
      />
    );
  if (place === "waiting") return <Held />;
  if (place === "missed" || !read.data?.open) return null;
  return (
    <ProfileLink
      emoji="💌"
      label={t("profile.ask")}
      link={{ to: "/ask/u/$handle", params: { handle: user.handle } }}
      testId="profile-ask"
    />
  );
}

/** The newest published answers of a person: the Q&A tab of their profile. */
export function ProfileAnswers({
  user,
  isSelf,
}: {
  user: Pick<common.UserSummary, "id" | "handle">;
  isSelf: boolean;
}) {
  const { t } = useTranslation("ask");
  const answers = useAnswers(user.id);
  const questions = answers.data?.pages[0]?.questions ?? [];
  if (notRead(answers)) return <NotRead query={answers} loading={<Skeleton className="h-32" />} />;
  if (questions.length === 0)
    return isSelf ? <Nothing of="answers" /> : <EmptyState emoji="💌" title={t("profile.empty")} />;
  const more = questions.length > PREVIEW || Boolean(answers.hasNextPage);
  return (
    <section data-testid="profile-answers" aria-label={t("profile.title")}>
      <div className="flex flex-col gap-4">
        {questions.slice(0, PREVIEW).map((question) => (
          <QaCard key={question.id} question={question} />
        ))}
      </div>
      {more && (
        <Link
          to="/ask/u/$handle"
          params={{ handle: user.handle }}
          className="mt-4 flex min-h-11 items-center justify-center text-sm font-bold text-brand"
        >
          {t("profile.more")}
        </Link>
      )}
    </section>
  );
}
