import { router } from "expo-router";
import { ScanLine } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Button } from "#/components/button";
import { Page, Section } from "#/components/page";
import { TextField } from "#/components/text-field";
import { useTheme } from "#/lib/theme";
import { ContactsCard } from "./contacts-card";
import { useSendRequest } from "./data";
import { FollowSuggestions } from "./follow-suggestions";
import { InviteCard } from "./invite-card";

/** The invite code inside a link (`https://…/invite/<code>`, `tokuly://invite/<code>`) or the code itself. */
export function inviteCodeOf(input: string): string {
  const trimmed = input.trim();
  const match = trimmed.match(/invite\/([^/?#\s]+)/);
  return match?.[1] ?? trimmed;
}

/** Add a friend by handle, by their invite link or from the phone's contacts, and hand out mine. */
export function AddFriendScreen() {
  const { t } = useTranslation("mobile");
  const [handle, setHandle] = useState("");
  const [invite, setInvite] = useState("");
  const send = useSendRequest();
  const { colors } = useTheme();
  return (
    <Page testID="add-friend-screen">
      <Section title={t("friends.byHandle")}>
        <View className="gap-3 p-4">
          <TextField
            testID="add-friend-handle"
            label={t("friends.handle")}
            placeholder={t("friends.handlePlaceholder")}
            value={handle}
            onChangeText={setHandle}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Button
            testID="add-friend-send"
            block
            loading={send.isPending}
            disabled={!handle.trim()}
            onPress={() => send.mutate({ handle }, { onSuccess: () => setHandle("") })}
          >
            {t("friends.send")}
          </Button>
        </View>
      </Section>

      <Section title={t("friends.byInvite")}>
        <View className="gap-3 p-4">
          <Button
            testID="add-friend-scan"
            variant="lime"
            block
            icon={<ScanLine size={16} color={colors.ink} />}
            onPress={() => router.push("/scan-friend")}
          >
            {t("friends:scan.title")}
          </Button>
          <TextField
            label={t("friends.inviteLink")}
            placeholder={t("friends.invitePlaceholder")}
            value={invite}
            onChangeText={setInvite}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Button
            variant="secondary"
            block
            disabled={!invite.trim()}
            onPress={() =>
              router.push({ pathname: "/invite/[code]", params: { code: inviteCodeOf(invite) } })
            }
          >
            {t("friends.open")}
          </Button>
        </View>
      </Section>

      <Section title={t("friends.contacts.title")}>
        <ContactsCard />
      </Section>

      <Section title={t("friends.myInvite")}>
        <InviteCard />
      </Section>

      <FollowSuggestions />
    </Page>
  );
}
