import { video } from "@tokuly/api";
import { partyMemberPowers } from "@tokuly/core/video";
import { Crown, MoreVertical, ShieldMinus, ShieldPlus, UserX } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FlatList, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { confirm } from "#/components/confirm";
import { IconButton } from "#/components/icon-button";
import { toast } from "#/components/toast";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { alertError } from "../data";
import { MemberFace } from "./chat";
import type { PartyRoom } from "./data";

const { PartyRole } = video;

/**
 * Who is in the party, host first, as on the web. The host can make members
 * co-hosts, hand the party over and remove people; co-hosts can remove plain
 * members. Handing over and removing ask first.
 */
export function PartyMembers({ room }: { room: PartyRoom }) {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const { members, party } = room.state;
  const viewer = room.state.self;
  const [menuFor, setMenuFor] = useState<video.PartyMember | null>(null);
  const [busy, setBusy] = useState(false);

  const setRole = async (member: video.PartyMember, role: video.PartyRole) => {
    setBusy(true);
    try {
      await room.client.setPartyMemberRole({ partyId: party.id, memberId: member.id, role });
      void room.reload();
    } catch (error) {
      alertError(error);
    } finally {
      setBusy(false);
    }
  };
  const remove = async (member: video.PartyMember) => {
    setBusy(true);
    try {
      await room.client.removePartyMember({ partyId: party.id, memberId: member.id });
      toast.success(t("party.members.removed", { name: member.name }));
      void room.reload();
    } catch (error) {
      alertError(error);
    } finally {
      setBusy(false);
    }
  };

  const actionsFor = (member: video.PartyMember): SheetAction[] => {
    const powers = partyMemberPowers(viewer, member);
    const actions: SheetAction[] = [];
    if (powers.toggleCohost)
      actions.push(
        member.role === PartyRole.COHOST
          ? {
              key: "remove-cohost",
              label: t("party.members.removeCohost"),
              icon: <ShieldMinus size={20} color={colors.ink} />,
              onPress: () => void setRole(member, PartyRole.MEMBER),
            }
          : {
              key: "make-cohost",
              label: t("party.members.makeCohost"),
              icon: <ShieldPlus size={20} color={colors.ink} />,
              onPress: () => void setRole(member, PartyRole.COHOST),
            },
      );
    if (powers.handOver)
      actions.push({
        key: "hand-over",
        label: t("party.members.handOver"),
        icon: <Crown size={20} color={colors.ink} />,
        onPress: () =>
          void confirm({
            title: t("party.members.confirmHandOver", { name: member.name }),
            description: t("party.members.confirmHandOverBody"),
            confirmLabel: t("party.members.handOver"),
            onConfirm: () => void setRole(member, PartyRole.HOST),
          }),
      });
    if (powers.remove)
      actions.push({
        key: "remove",
        label: t("party.members.remove"),
        icon: <UserX size={20} color={colors.danger} />,
        destructive: true,
        onPress: () =>
          void confirm({
            title: t("party.members.confirmRemove", { name: member.name }),
            description: t("party.members.confirmRemoveBody"),
            confirmLabel: t("party.members.remove"),
            danger: true,
            onConfirm: () => void remove(member),
          }),
      });
    return actions;
  };

  return (
    <>
      <FlatList
        testID="party-members"
        data={members}
        keyExtractor={(member) => member.id}
        className="flex-1"
        contentContainerClassName="px-2 py-2"
        ListHeaderComponent={
          <Text className="px-2 pb-1 text-xs font-bold text-ink-faint">
            {t("party.members.count", { count: members.length, max: party.maxMembers })}
          </Text>
        }
        renderItem={({ item: member }) => {
          const actions = actionsFor(member);
          return (
            <View testID="party-member" className="flex-row items-center gap-3 px-2 py-2">
              <MemberFace member={member} size="md" />
              <View className="min-w-0 flex-1 gap-0.5">
                <View className="flex-row items-center gap-1.5">
                  <Text numberOfLines={1} className="shrink font-bold text-ink">
                    {member.name}
                  </Text>
                  {member.id === viewer.id && (
                    <Text className="text-xs font-bold text-ink-faint">
                      {t("party.members.you")}
                    </Text>
                  )}
                </View>
                <View className="flex-row flex-wrap gap-1.5">
                  {member.role === PartyRole.HOST && (
                    <View className="h-5 flex-row items-center gap-1 rounded-full bg-sun px-2">
                      <Crown size={12} color={INK_ON_BRIGHT} />
                      <Text className="text-xs font-black" style={{ color: INK_ON_BRIGHT }}>
                        {t("party.role.host")}
                      </Text>
                    </View>
                  )}
                  {member.role === PartyRole.COHOST && (
                    <Text
                      className="h-5 overflow-hidden rounded-full bg-sky px-2 text-xs leading-5 font-black"
                      style={{ color: INK_ON_BRIGHT }}
                    >
                      {t("party.role.cohost")}
                    </Text>
                  )}
                  {member.isGuest && (
                    <Text className="h-5 overflow-hidden rounded-full bg-surface-2 px-2 text-xs leading-5 font-black text-ink-soft">
                      {t("party.role.guest")}
                    </Text>
                  )}
                </View>
              </View>
              {actions.length > 0 && (
                <IconButton
                  testID={`party-member-menu-${member.id}`}
                  look="bar"
                  icon={<MoreVertical size={18} color={colors["ink-soft"]} />}
                  label={t("party.members.menu", { name: member.name })}
                  disabled={busy}
                  onPress={() => setMenuFor(member)}
                />
              )}
            </View>
          );
        }}
      />
      <ActionSheet
        visible={menuFor !== null}
        title={menuFor?.name}
        actions={menuFor ? actionsFor(menuFor) : []}
        onClose={() => setMenuFor(null)}
      />
    </>
  );
}
