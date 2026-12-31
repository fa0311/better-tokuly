import { useMutation } from "@tanstack/react-query";
import { video } from "@tokuly/api";
import { partyMemberPowers, partyPerson, partyRole } from "@tokuly/core/video";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import { Crown, ShieldMinus, ShieldPlus, UserX } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { RoleChip, UserRow } from "#/components/identity";
import { ConfirmDialog } from "#/components/ui/confirm";
import type { MenuAction } from "#/components/ui/menu";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useRoomUnderHead } from "#/lib/under-bar";
import { useTranslation } from "#/lib/use-translation";
import { partyClient } from "../api";
import type { PartyRoom } from "./use-party";

const { PartyRole } = video;

/**
 * Who is in the party, host first. The host can make members co-hosts, hand
 * the party over and remove people; co-hosts can remove plain members.
 */
export function PartyMembers({ room }: { room: PartyRoom }) {
  const { t } = useTranslation("video");
  const { members, self, party } = room.state;
  const under = useRoomUnderHead();
  const [confirming, setConfirming] = useState<{
    kind: "remove" | "handOver";
    member: video.PartyMember;
  } | null>(null);
  const onError = (error: unknown) => {
    setConfirming(null);
    toast.error(errorMessage(error, { namespace: "video" }));
  };

  const setRole = useMutation({
    mutationFn: ({ member, role }: { member: video.PartyMember; role: video.PartyRole }) =>
      partyClient().setPartyMemberRole({ partyId: party.id, memberId: member.id, role }),
    onSuccess: () => {
      void room.seat.reload();
    },
    onError,
  });
  const remove = useMutation({
    mutationFn: (member: video.PartyMember) =>
      partyClient().removePartyMember({ partyId: party.id, memberId: member.id }),
    onSuccess: (_response, member) => {
      say(VIDEO_ANSWERS, "common:people.removed", { name: member.name });
      void room.seat.reload();
    },
    onError,
  });

  const actionsFor = (member: video.PartyMember): MenuAction[] => {
    const powers = partyMemberPowers(self, member);
    const actions: MenuAction[] = [];
    if (powers.toggleCohost)
      actions.push(
        member.role === PartyRole.COHOST
          ? {
              label: t("common:people.removeCohost"),
              icon: <ShieldMinus />,
              onSelect: () => setRole.mutate({ member, role: PartyRole.MEMBER }),
            }
          : {
              label: t("common:people.makeCohost"),
              icon: <ShieldPlus />,
              onSelect: () => setRole.mutate({ member, role: PartyRole.COHOST }),
            },
      );
    if (powers.handOver)
      actions.push({
        label: t("common:people.giveHost"),
        icon: <Crown />,
        onSelect: () => setConfirming({ kind: "handOver", member }),
      });
    if (powers.remove)
      actions.push({
        label: t("common:people.remove"),
        icon: <UserX />,
        danger: true,
        onSelect: () => setConfirming({ kind: "remove", member }),
      });
    return actions;
  };

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-2" style={{ paddingTop: under + 8 }}>
      <p className="px-2 pb-1 text-xs font-bold text-ink-faint">
        {t("party.members.count", { count: members.length, max: party.maxMembers })}
      </p>
      <ul>
        {members.map((member) => (
          <li key={member.id} data-testid="party-member">
            <UserRow
              user={partyPerson(member)}
              link={false}
              you={member.id === self.id}
              personRole={partyRole(member)}
              badges={member.isGuest && <RoleChip personRole="guest" />}
              hideHandle={member.isGuest}
              menu={actionsFor(member)}
              className="rounded-2xl px-2 py-2"
            />
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={confirming?.kind === "remove"}
        onOpenChange={(open) => !open && setConfirming(null)}
        title={t("common:people.removeTitle", { name: confirming?.member.name ?? "" })}
        description={t("party.members.confirmRemoveBody")}
        confirmLabel={t("common:people.remove")}
        danger
        send={async () => confirming && remove.mutateAsync(confirming.member)}
      />
      <ConfirmDialog
        open={confirming?.kind === "handOver"}
        onOpenChange={(open) => !open && setConfirming(null)}
        title={t("common:people.giveHostTitle", { name: confirming?.member.name ?? "" })}
        description={t("party.members.confirmHandOverBody")}
        confirmLabel={t("common:people.giveHost")}
        send={async () =>
          confirming && setRole.mutateAsync({ member: confirming.member, role: PartyRole.HOST })
        }
      />
    </div>
  );
}
