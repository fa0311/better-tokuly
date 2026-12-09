import { useTranslation } from "react-i18next";
import { Share, Text, View } from "react-native";
import { Button } from "#/components/button";
import { useMyInvite } from "./data";

/** My invite link, with how many it brought and the button that shares it. Add a friend and the first run. */
export function InviteCard() {
  const { t } = useTranslation("mobile");
  const { t: tf } = useTranslation("friends");
  const { data } = useMyInvite();
  const url = data?.invite?.url;
  return (
    <View className="gap-3 p-4">
      <Text selectable className="text-sm font-bold text-ink" testID="my-invite-url">
        {url ?? "…"}
      </Text>
      {data?.invite && data.invite.introCount > 0 && (
        <Text className="text-xs text-ink-soft">
          {tf("invite.intros", { count: data.invite.introCount })}
        </Text>
      )}
      <Button
        variant="lime"
        block
        disabled={!url}
        onPress={() => url && void Share.share({ message: t("friends.shareMessage", { url }) })}
      >
        {t("friends.shareInvite")}
      </Button>
    </View>
  );
}
