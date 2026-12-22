import { useMutation } from "@tanstack/react-query";
import { social } from "@tokuly/api";
import { BookUser } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Share, Text, View } from "react-native";
import { Button } from "#/components/button";
import { UserRow } from "#/components/identity";
import { toast } from "#/components/toast";
import { currentAccount } from "#/features/session/account";
import { useMe } from "#/features/session/store";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { agreeToContacts, searchContacts } from "./contacts";
import { useMyInvite } from "./data";
import { FriendButton } from "./relation";

/**
 * 連絡先からさがす: who of the phone's contacts is on Tokuly, each with the usual friend button,
 * and the invite link for the ones who are not. Every search is a tap; the first one asks the
 * account to agree (`agreeToContacts`). Add a friend and the first run.
 */
export function ContactsCard() {
  const { t } = useTranslation("mobile");
  const { colors } = useTheme();
  const userId = useMe()?.user?.id;
  const invite = useMyInvite().data?.invite?.url;
  const search = useMutation({
    mutationFn: async () => {
      const owner = currentAccount();
      if (!userId || !(await agreeToContacts(userId))) return null;
      return (await searchContacts(owner)) ?? null;
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "friends" })),
  });
  const found = search.data;

  return (
    <View testID="contacts-card" className="gap-3 p-4">
      <Text className="text-sm text-ink-soft">{t("friends.contacts.lead")}</Text>
      <Button
        testID="contacts-search"
        block
        variant={found ? "secondary" : "primary"}
        loading={search.isPending}
        icon={<BookUser size={18} color={found ? colors.ink : colors["on-brand"]} />}
        onPress={() => search.mutate()}
      >
        {found ? t("friends.contacts.again") : t("friends.contacts.search")}
      </Button>

      {found && (
        <View testID="contacts-found" className="gap-3">
          {found.matches.length === 0 ? (
            <Text className="text-center text-sm font-bold text-ink">
              {found.searched === 0 ? t("friends.contacts.noEmails") : t("friends.contacts.none")}
            </Text>
          ) : (
            <View className="rounded-card bg-surface py-1">
              {found.matches.map(
                (match) =>
                  match.user && (
                    <UserRow
                      key={match.user.id}
                      testID={`contact-match-${match.user.handle}`}
                      user={match.user}
                    >
                      <FriendButton
                        user={match.user}
                        relationship={match.relationship}
                        source={social.FriendSource.CONTACTS}
                        size="sm"
                      />
                    </UserRow>
                  ),
              )}
            </View>
          )}
          {found.left > 0 && (
            <Text className="text-xs text-ink-soft">
              {t("friends.contacts.left", { count: found.left })}
            </Text>
          )}
          {found.searched > found.matches.length && (
            <View className="gap-2">
              <Text className="text-sm text-ink-soft">{t("friends.contacts.invite")}</Text>
              <Button
                testID="contacts-invite"
                block
                variant="lime"
                disabled={!invite}
                onPress={() =>
                  invite &&
                  void Share.share({ message: t("friends.shareMessage", { url: invite }) })
                }
              >
                {t("friends.contacts.inviteAction")}
              </Button>
            </View>
          )}
        </View>
      )}
    </View>
  );
}
