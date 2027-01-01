import { video } from "@tokuly/api";
import { REFUSED } from "@tokuly/core/actions";
import { partyMemberPowers, partyPerson, partyRole } from "@tokuly/core/video";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import { Crown, ShieldMinus, ShieldPlus, UserX } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import type { SheetAction } from "#/components/action-sheet";
import { confirm } from "#/components/confirm";
import { RoleChip, UserRow } from "#/components/identity";
import { FlatList } from "#/components/scroll-view";
import { useRoomUnderHead } from "#/components/urgent";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { alertError } from "../data";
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
  const under = useRoomUnderHead();
  const viewer = room.state.self;
  const [busy, setBusy] = useState(false);

  const setRole = async (member: video.PartyMember, role: video.PartyRole) => {
    setBusy(true);
    try {
      await room.client.setPartyMemberRole({ partyId: party.id, memberId: member.id, role });
      void room.seat.reload();
    } catch (error) {
      alertError(error);
      return REFUSED;
    } finally {
      setBusy(false);
    }
  };
  const remove = async (member: video.PartyMember) => {
    setBusy(true);
    try {
      await room.client.removePartyMember({ partyId: party.id, memberId: member.id });
      say(VIDEO_ANSWERS, "common:people.removed", { name: member.name });
      void room.seat.reload();
    } catch (error) {
      alertError(error);
      return REFUSED;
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
              label: t("common:people.removeCohost"),
              icon: <ShieldMinus size={20} color={colors.ink} />,
              onPress: () => void setRole(member, PartyRole.MEMBER),
            }
          : {
              key: "make-cohost",
              label: t("common:people.makeCohost"),
              icon: <ShieldPlus size={20} color={colors.ink} />,
              onPress: () => void setRole(member, PartyRole.COHOST),
            },
      );
    if (powers.handOver)
      actions.push({
        key: "hand-over",
        label: t("common:people.giveHost"),
        icon: <Crown size={20} color={colors.ink} />,
        onPress: () =>
          void confirm({
            title: t("common:people.giveHostTitle", { name: member.name }),
            description: t("party.members.confirmHandOverBody"),
            confirmLabel: t("common:people.giveHost"),
            send: () => setRole(member, PartyRole.HOST),
          }),
      });
    if (powers.remove)
      actions.push({
        key: "remove",
        label: t("common:people.remove"),
        icon: <UserX size={20} color={colors["word-danger"]} />,
        destructive: true,
        onPress: () =>
          void confirm({
            title: t("common:people.removeTitle", { name: member.name }),
            description: t("party.members.confirmRemoveBody"),
            confirmLabel: t("common:people.remove"),
            danger: true,
            send: () => remove(member),
          }),
      });
    return actions;
  };

  return (
    <FlatList
      testID="party-members"
      data={members}
      keyExtractor={(member) => member.id}
      className="flex-1"
      contentContainerClassName="px-2 pb-2"
      contentContainerStyle={{ paddingTop: 8 + under }}
      ListHeaderComponent={
        <Text className="px-2 pb-1 text-xs font-bold text-ink-faint">
          {t("party.members.count", { count: members.length, max: party.maxMembers })}
        </Text>
      }
      renderItem={({ item: member }) => (
        <View testID="party-member">
          <UserRow
            testID={`party-member-${member.id}`}
            user={partyPerson(member)}
            // The row is about the party: a tap on it does not leave the room for a profile.
            link={false}
            you={member.id === viewer.id}
            personRole={partyRole(member)}
            badges={member.isGuest && <RoleChip personRole="guest" />}
            hideHandle={member.isGuest}
            menu={actionsFor(member)}
            menuBusy={busy}
          />
        </View>
      )}
    />
  );
}
