import { useMutation } from "@tanstack/react-query";
import { type common, maxItems, video } from "@tokuly/api";
import { ownAddress } from "@tokuly/core/hosts";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import { Check, Copy, Send } from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PeoplePicker } from "#/components/people-picker";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { Skeleton } from "#/components/ui/page";
import { copyAndSay } from "#/lib/clipboard";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { partyClient } from "../api";

/** Friends that can be invited in one go. */
const MAX_INVITES = maxItems(video.InviteToPartyRequestSchema, "userIds") ?? Infinity;

/**
 * The link people join a party with. It opens a page that works with or
 * without an account: signed-in people land in the room, others can join as
 * a guest when the party allows it.
 */
export function partyLink(code: string): string {
  return `${window.location.origin}/join/party/${code}`;
}

/**
 * Bringing people into a party: the link (to copy, or as a QR code for the
 * person sitting next to you) and — for members with an account — friends to
 * notify.
 */
export function InviteDialog({
  open,
  onOpenChange,
  partyId,
  code,
  allowGuests,
  canInviteFriends,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  partyId: string;
  code: string;
  allowGuests: boolean /** Guests have no friends list. */;
  canInviteFriends: boolean;
}) {
  const { t } = useTranslation("video");
  const link = partyLink(code);
  const [qr, setQr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [picked, setPicked] = useState<common.UserSummary[]>([]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void QRCode.toDataURL(link, {
      margin: 1,
      width: 360,
      color: { dark: "#17122b", light: "#ffffff" },
    }).then((dataUrl) => {
      if (!cancelled) setQr(dataUrl);
    });
    return () => {
      cancelled = true;
    };
  }, [open, link]);

  const invite = useMutation({
    mutationFn: () =>
      partyClient().inviteToParty({ partyId, userIds: picked.map((user) => user.id) }),
    onSuccess: () => {
      say(VIDEO_ANSWERS, "party.invite.sent", { count: picked.length });
      setPicked([]);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "video" })),
  });

  const copy = async () => {
    if (!(await copyAndSay(link))) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("party.invite.title")}
      description={allowGuests ? t("party.invite.leadGuests") : t("party.invite.leadMembers")}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
          <div className="sticker grid size-36 shrink-0 place-items-center rounded-3xl bg-white p-2">
            {qr ? (
              <img src={qr} alt={t("party.invite.qr")} className="size-full" />
            ) : (
              <Skeleton className="size-full" />
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-2 self-stretch">
            <p
              className="rounded-2xl bg-surface-2 px-3 py-2 text-sm font-bold break-all"
              data-testid="party-link"
            >
              {ownAddress(link)}
            </p>
            <Button
              variant="secondary"
              icon={copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              onClick={() => void copy()}
            >
              {t("party.invite.copy")}
            </Button>
          </div>
        </div>

        {canInviteFriends && (
          <section>
            <h3 className="font-black">{t("party.invite.friends")}</h3>
            <div className="mt-2">
              <PeoplePicker
                picked={picked}
                onChange={setPicked}
                limit={MAX_INVITES}
                className="max-h-56 overflow-y-auto"
              />
            </div>
            <Button
              className="mt-3"
              block
              icon={<Send className="size-4" />}
              disabled={picked.length === 0}
              loading={invite.isPending}
              onClick={() => invite.mutate()}
            >
              {picked.length > 0
                ? t("party.invite.send", { count: picked.length })
                : t("party.invite.pick")}
            </Button>
          </section>
        )}
      </div>
    </Dialog>
  );
}
