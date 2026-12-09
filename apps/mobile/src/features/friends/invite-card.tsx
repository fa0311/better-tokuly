import { Copy } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Share, Text, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { Button } from "#/components/button";
import { LoadFailed, Skeleton } from "#/components/page";
import { toast } from "#/components/toast";
import { canCopy, copyText } from "#/lib/clipboard";
import { sticker, useTheme } from "#/lib/theme";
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
  const { data, error, refetch } = useMyInvite();
  const url = data?.invite?.url;

  if (error && !data)
    return (
      <LoadFailed
        testID="my-invite-failed"
        error={error}
        namespace="friends"
        retry={() => void refetch()}
      />
    );

  const copy = async () => {
    if (!url) return;
    try {
      await copyText(url);
      toast(tc("actions.copied"));
    } catch {
      toast.error(tc("actions.copyFailed"));
    }
  };

  return (
    <View className="items-center gap-3 p-4">
      <Text className="text-center text-sm text-ink-soft">{tf("invite.lead")}</Text>
      {/* Dark on white whatever the theme: that is what a camera reads. */}
      <View
        testID="my-invite-qr"
        accessible
        accessibilityRole="image"
        accessibilityLabel={tf("invite.title")}
        className="size-60 items-center justify-center rounded-3xl bg-white p-3"
        style={sticker(colors, "sm")}
      >
        {url ? (
          <QRCode value={url} size={216} color="#17122b" backgroundColor="#ffffff" quietZone={4} />
        ) : (
          <Skeleton className="size-full rounded-2xl" />
        )}
      </View>
      <Text
        selectable
        numberOfLines={1}
        className="max-w-full rounded-full bg-surface-2 px-4 py-2 text-sm font-bold text-ink"
        testID="my-invite-url"
      >
        {url ?? "…"}
      </Text>
      {data?.invite && data.invite.introCount > 0 && (
        <Text className="text-xs text-ink-soft">
          {tf("invite.intros", { count: data.invite.introCount })}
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
