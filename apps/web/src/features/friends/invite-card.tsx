import { useQuery } from "@tanstack/react-query";
import { social } from "@tokuly/api";
import { friendQueries } from "@tokuly/core/friends";
import { Heading } from "#/components/ui/block";
import { Card } from "#/components/ui/card";
import { NotRead, notRead } from "#/components/ui/not-read";
import { LinkCard, LinkPlace } from "#/features/invites";
import { api } from "#/lib/api";
import { useTranslation } from "#/lib/use-translation";

const friendClient = () => api().service(social.FriendService);

/** My invite: its link as every invite's (`LinkCard`). The friends page and the first run. */
export function InviteCard() {
  const { t } = useTranslation("friends");
  const invite = useQuery(friendQueries.invite(friendClient));
  const mine = invite.data?.invite;
  return (
    <Card className="flex flex-col items-center gap-4 text-center">
      <Heading>{t("invite.title")}</Heading>
      <p className="max-w-xs text-sm text-ink-soft">{t("invite.lead")}</p>
      <div className="w-full max-w-sm">
        {notRead(invite) || !mine ? (
          <NotRead query={invite} compact loading={<LinkPlace terms={false} />} />
        ) : (
          <LinkCard room={{ name: "Tokuly", namespace: "friends" }} url={mine.url} />
        )}
      </div>
      {mine && mine.introCount > 0 && (
        <p className="text-sm font-bold text-brand">
          {t("invite.intros", { count: mine.introCount })}
        </p>
      )}
    </Card>
  );
}
