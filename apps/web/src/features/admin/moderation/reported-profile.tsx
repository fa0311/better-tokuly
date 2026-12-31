import { useMutation } from "@tanstack/react-query";
import { type admin, common, create, identity } from "@tokuly/api";
import { BookHeart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { Fact, Facts } from "#/components/ui/facts";
import { ProfileBook } from "#/features/profile";
import { errorMessage } from "#/lib/errors";
import { focusOnOpen } from "#/lib/focus";
import { useTranslation } from "#/lib/use-translation";
import { moderationClient } from "../api";
import { Section } from "../ui/console-page";

/**
 * A reported account's プロフ帳 as far as it reaches anybody — fields and
 * cards whatever their audience, with the audiences, but not what the owner
 * keeps to themself — for an open case about the account. Opening it is
 * written to the audit log first, so it takes a press.
 */
export function ReportedProfile({ moderationCase }: { moderationCase: admin.ModerationCase }) {
  const { t } = useTranslation("admin");
  const look = useMutation({
    mutationFn: () => moderationClient().getReportedProfile({ caseId: moderationCase.id }),
    onError: (error) => toast.error(errorMessage(error, { namespace: "admin" })),
  });
  const data = look.data;
  const user = data?.user;
  return (
    <Section title={t("moderation.profileBook.title")}>
      {data && user ? (
        // It takes the place of the button that was pressed, and the focus with it.
        <div ref={focusOnOpen} tabIndex={-1} className="p-4 outline-none">
          <ProfileBook
            profile={create(identity.ProfileSchema, { user, extras: data.extras })}
            user={user}
            isSelf={false}
            isFriend={false}
          />
          {data.extras?.visibility && (
            <Facts className="mt-4">
              {Object.entries(data.extras.visibility)
                .filter(([field]) => !field.startsWith("$"))
                .map(([field, value]) => (
                  <Fact key={field} label={field}>
                    {common.Visibility[value as common.Visibility]}
                  </Fact>
                ))}
            </Facts>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-start gap-2 p-4">
          <p className="text-sm text-ink-soft">{t("moderation.profileBook.lead")}</p>
          <Button
            size="sm"
            variant="secondary"
            icon={<BookHeart className="size-4" />}
            loading={look.isPending}
            onClick={() => look.mutate()}
          >
            {t("moderation.profileBook.open")}
          </Button>
        </div>
      )}
    </Section>
  );
}
