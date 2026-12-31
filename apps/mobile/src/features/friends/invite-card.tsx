import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { NotRead, notRead } from "#/components/page";
import { useShareLink } from "#/features/engagement/share-sheet";
import { LinkCard, LinkPlace } from "#/features/invites/link";
import { useMyInvite } from "./data";

const ROOM = { name: "Tokuly", namespace: "friends" };

/** My invite, as on the web: its link as every invite's (`LinkCard`). Add a friend and the first run. */
export function InviteCard() {
  const { t } = useTranslation("friends");
  const invite = useMyInvite();
  const mine = invite.data?.invite;
  const share = useShareLink(mine ? new URL(mine.url).pathname : "/", ROOM.name);
  return (
    <View testID="my-invite" className="gap-4 p-4">
      <Text className="text-center text-sm text-ink-soft">{t("invite.lead")}</Text>
      {notRead(invite) || !mine ? (
        <NotRead
          testID="my-invite-failed"
          query={invite}
          compact
          loading={<LinkPlace terms={false} />}
          namespace="friends"
        />
      ) : (
        <LinkCard room={ROOM} url={mine.url} onShare={share.open} />
      )}
      {mine && mine.introCount > 0 && (
        <Text className="text-center text-sm font-bold text-brand">
          {t("invite.intros", { count: mine.introCount })}
        </Text>
      )}
      {share.sheet}
    </View>
  );
}
