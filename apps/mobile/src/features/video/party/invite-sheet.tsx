import { useQuery } from "@tanstack/react-query";
import { maxItems, social, video } from "@tokuly/api";
import { friendKeys } from "@tokuly/core/friends";
import { ownAddress } from "@tokuly/core/hosts";
import { Check, Copy, Send, Share2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FlatList, Share, Text, useWindowDimensions, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { Button } from "#/components/button";
import { UserRow } from "#/components/identity";
import { Skeleton } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { api } from "#/lib/api";
import { canCopy, copyText } from "#/lib/clipboard";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { alertError } from "../data";
import { type PartyRoom, partyLink } from "./data";

/** Friends that can be invited in one go. */
const MAX_INVITES = maxItems(video.InviteToPartyRequestSchema, "userIds") ?? Infinity;

/**
 * Bringing people into a party, as on the web: the link (as a QR code for
 * the person sitting next to you, to copy, or through the phone's share
 * sheet) and friends to notify.
 */
export function InviteSheet({
  visible,
  onClose,
  room,
  allowGuests,
}: {
  visible: boolean;
  onClose(): void;
  room: PartyRoom;
  allowGuests: boolean;
}) {
  const { t } = useTranslation("video");
  const { t: tc } = useTranslation("common");
  const { colors } = useTheme();
  const { height } = useWindowDimensions();
  const { party } = room.state;
  const link = partyLink(party.code);
  const [picked, setPicked] = useState<string[]>([]);
  const [sending, setSending] = useState(false);

  const friends = useQuery({
    queryKey: friendKeys.list(""),
    queryFn: () =>
      api()
        .service(social.FriendService)
        .listFriends({ query: "", page: { limit: 100 } }),
    enabled: visible,
  });
  const people =
    friends.data?.friends.flatMap((friend) => (friend.user ? [friend.user] : [])) ?? [];

  const copy = async () => {
    try {
      await copyText(link);
      toast(tc("actions.copied"));
    } catch {
      toast.error(t("party.invite.copyFailed"));
    }
  };
  const toggle = (userId: string) =>
    setPicked((current) =>
      current.includes(userId)
        ? current.filter((id) => id !== userId)
        : current.length < MAX_INVITES
          ? [...current, userId]
          : current,
    );
  const invite = async () => {
    setSending(true);
    try {
      await room.client.inviteToParty({ partyId: party.id, userIds: picked });
      toast.success(t("party.invite.sent", { count: picked.length }));
      setPicked([]);
    } catch (error) {
      alertError(error);
    } finally {
      setSending(false);
    }
  };

  return (
    <Sheet visible={visible} onClose={onClose} testID="party-invite-sheet">
      <View className="gap-3 px-2 pt-1">
        <View className="gap-1">
          <Text className="text-center text-lg font-black text-ink">{t("party.invite.title")}</Text>
          <Text className="text-center text-sm text-ink-soft">
            {allowGuests ? t("party.invite.leadGuests") : t("party.invite.leadMembers")}
          </Text>
        </View>
        <View className="flex-row items-center gap-3">
          {/* Dark on white whatever the theme: that is what a camera reads. */}
          <View
            testID="party-invite-qr"
            accessible
            accessibilityRole="image"
            accessibilityLabel={t("party.invite.qr")}
            className="size-32 items-center justify-center rounded-3xl bg-white p-2"
            style={sticker(colors, "sm")}
          >
            <QRCode
              value={link}
              size={100}
              color="#17122b"
              backgroundColor="#ffffff"
              quietZone={2}
            />
          </View>
          <View className="min-w-0 flex-1 gap-2">
            <Text
              selectable
              testID="party-link"
              className="rounded-2xl bg-surface-2 px-3 py-2 text-sm font-bold text-ink"
            >
              {ownAddress(link)}
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {canCopy() && (
                <Button
                  testID="party-invite-copy"
                  size="sm"
                  variant="secondary"
                  icon={<Copy size={16} color={colors.ink} />}
                  onPress={() => void copy()}
                >
                  {t("party.invite.copy")}
                </Button>
              )}
              <Button
                testID="party-invite-share"
                size="sm"
                variant="secondary"
                icon={<Share2 size={16} color={colors.ink} />}
                onPress={() => void Share.share({ message: link }).catch(() => {})}
              >
                {tc("actions.share")}
              </Button>
            </View>
          </View>
        </View>

        <View className="gap-2">
          <Text className="font-black text-ink">{t("party.invite.friends")}</Text>
          {friends.isPending ? (
            <Skeleton className="h-14 w-full" />
          ) : people.length === 0 ? (
            <Text testID="party-invite-no-friends" className="text-sm text-ink-faint">
              {friends.isError ? tc("state.notLoaded") : t("party.invite.noFriends")}
            </Text>
          ) : (
            <>
              <FlatList
                data={people}
                keyExtractor={(user) => user.id}
                style={{ maxHeight: Math.round(height * 0.3) }}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item: user }) => (
                  <UserRow
                    testID={`party-invite-${user.handle}`}
                    user={user}
                    size="sm"
                    choice="checkbox"
                    selected={picked.includes(user.id)}
                    onPress={() => toggle(user.id)}
                  >
                    <View
                      className={`size-6 items-center justify-center rounded-lg border-2 border-ink ${picked.includes(user.id) ? "bg-lime" : "bg-surface"}`}
                    >
                      {picked.includes(user.id) && (
                        <Check size={16} strokeWidth={3} color={INK_ON_BRIGHT} />
                      )}
                    </View>
                  </UserRow>
                )}
              />
              <Button
                testID="party-invite-send"
                block
                icon={<Send size={16} color={colors["on-brand"]} />}
                disabled={picked.length === 0}
                loading={sending}
                onPress={() => void invite()}
              >
                {picked.length > 0
                  ? t("party.invite.send", { count: picked.length })
                  : t("party.invite.pick")}
              </Button>
            </>
          )}
        </View>
      </View>
    </Sheet>
  );
}
