import { Copy } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Share, Text, View } from "react-native";
import { Button } from "#/components/button";
import { NotRead } from "#/components/page";
import { QrCode } from "#/components/qr-code";
import { canCopy, copyAndSay } from "#/lib/clipboard";
import { useTheme } from "#/lib/theme";
import { useMyInvite } from "./data";

/**
 * My invite, as on the web: its link as a QR code to scan from this screen, the link, how many
 * it brought, and the buttons that copy and share it. Add a friend and the first run.
 */
export function InviteCard() {
  const { t } = useTranslation("mobile");
  const { t: tf } = useTranslation("friends");
  const { t: tc } = useTranslation("common");
  const { colors } = useTheme();
  const invite = useMyInvite();
  const url = invite.data?.invite?.url;

  if (invite.isLoadingError)
    return <NotRead testID="my-invite-failed" query={invite} loading={null} namespace="friends" />;

  const copy = () => url && copyAndSay(url);

  return (
    <View className="items-center gap-3 p-4">
      <Text className="text-center text-sm text-ink-soft">{tf("invite.lead")}</Text>
      <QrCode testID="my-invite-qr" value={url} size={216} label={tf("invite.title")} />
      <Text
        selectable
        numberOfLines={1}
        className="max-w-full rounded-full bg-surface-2 px-4 py-2 text-sm font-bold text-ink"
        testID="my-invite-url"
      >
        {url ?? "…"}
      </Text>
      {invite.data?.invite && invite.data.invite.introCount > 0 && (
        <Text className="text-xs text-ink-soft">
          {tf("invite.intros", { count: invite.data.invite.introCount })}
        </Text>
      )}
      <View className="flex-row gap-2">
        {canCopy() && (
          <Button
            testID="my-invite-copy"
            variant="secondary"
            icon={<Copy size={16} color={colors.ink} />}
            disabled={!url}
            onPress={() => void copy()}
          >
            {tf("invite.copy")}
          </Button>
        )}
        <Button
          testID="my-invite-share"
          variant="lime"
          disabled={!url}
          onPress={() => url && void Share.share({ message: t("friends.shareMessage", { url }) })}
        >
          {tc("actions.share")}
        </Button>
      </View>
    </View>
  );
}
