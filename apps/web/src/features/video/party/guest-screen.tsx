import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Navigate } from "@tanstack/react-router";
import type { video } from "@tokuly/api";
import { partyRoomKey } from "@tokuly/core/video";
import { GUEST_NAME_MAX, guestNameRule } from "@tokuly/core/video/rules";
import { PartyPopper } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAppForm } from "#/components/ui/form";
import { PaneSpinner } from "#/components/ui/spinner";
import { InviteLanding } from "#/features/invites";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { useSessionStatus } from "#/stores/session";
import { partyClient, videoKeys } from "../api";
import { PartyRoomView } from "./party-room";
import { PartyEnded, usePartyInvitation, usePartyPreview } from "./party-screen";
import { rememberIn, wasIn } from "./was-in";

const NAME_KEY = "tokuly.party.guestName";
const tokenKey = (code: string) => `tokuly.party.guest.${code}`;

function remembered(key: string): string {
  try {
    return window.sessionStorage.getItem(key) ?? window.localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

/**
 * `/join/party/<code>`: the landing page (`#/features/invites`) of a party, for anyone. People
 * with an account are passed on to the room inside the app; others see what
 * is playing and — when the host allows guests — join with just a name.
 * A guest's seat survives a reload of the tab.
 */
export function PartyGuestScreen({ code }: { code: string }) {
  const { t } = useTranslation("video");
  const status = useSessionStatus();
  const queryClient = useQueryClient();
  const preview = usePartyPreview(code);
  const invitation = usePartyInvitation();
  const [rememberedName] = useState(() => remembered(NAME_KEY));
  const [seat, setSeat] = useState<{ session: video.PartySession; token: string } | null>(null);
  const [left, setLeft] = useState(false);

  const join = useMutation({
    mutationFn: (input: { guestName: string; guestToken: string }) =>
      partyClient().joinParty({ code, ...input }),
    onSuccess: ({ session }, input) => {
      if (!session) return;
      const token = session.guestToken || input.guestToken;
      try {
        window.sessionStorage.setItem(tokenKey(code), token);
        if (input.guestName) window.localStorage.setItem(NAME_KEY, input.guestName);
      } catch {
        // Private mode: the seat lasts until the tab is reloaded.
      }
      // A seat taken again starts from what the server says now, not from the room that was left.
      if (session.party) queryClient.removeQueries({ queryKey: partyRoomKey(session.party.id) });
      rememberIn(code);
      setLeft(false);
      setSeat({ session, token });
    },
    onError: (error, input) => {
      // A remembered seat that is gone is no reason to complain: the form is still there.
      if (input.guestName) toast.error(errorMessage(error, { namespace: "video" }));
      try {
        window.sessionStorage.removeItem(tokenKey(code));
      } catch {
        // Nothing was stored.
      }
    },
  });

  const form = useAppForm({
    defaultValues: { name: rememberedName },
    // What went wrong is said by the joining itself.
    onSubmit: ({ value }) =>
      join.mutateAsync({ guestName: value.name.trim(), guestToken: "" }).catch(() => undefined),
  });

  // A reload of the tab takes the same seat again.
  const rejoin = join.mutate;
  useEffect(() => {
    if (status !== "signedOut") return;
    const token = remembered(tokenKey(code));
    if (token) rejoin({ guestName: "", guestToken: token });
  }, [status, code, rejoin]);

  if (status === "signedIn")
    return <Navigate to="/party/$partyId" params={{ partyId: code }} replace />;

  if (seat && !left) {
    return (
      <div className="h-dvh bg-bg">
        <PartyRoomView
          key={seat.session.self?.id}
          session={seat.session}
          guestToken={seat.token}
          standalone
          onRejoin={() =>
            join.mutate({
              guestName: seat.session.self?.name ?? form.state.values.name,
              guestToken: "",
            })
          }
          onLeft={() => {
            try {
              window.sessionStorage.removeItem(tokenKey(code));
            } catch {
              // Nothing was stored.
            }
            void queryClient.invalidateQueries({ queryKey: videoKeys.partyPreview(code) });
            setLeft(true);
          }}
        />
      </div>
    );
  }

  const party = preview.data?.party;
  if (preview.data?.ended)
    return (
      <main className="grid min-h-dvh place-items-center bg-bg p-4">
        <PartyEnded videoId={preview.data.ended.video?.shortId} wasIn={wasIn(code)} />
      </main>
    );
  // The seat of this tab is being taken again: what is under it is not shown for a moment.
  if (join.isPending && !join.variables.guestName)
    return (
      <main className="min-h-dvh bg-bg">
        <PaneSpinner />
      </main>
    );
  return (
    <InviteLanding
      query={preview}
      namespace="video"
      invitation={preview.data && invitation(preview.data, { join: () => {}, joining: false })}
      outside={{
        here: `/party/${code}`,
        says: left
          ? t("party.guest.left")
          : party?.allowGuests === false
            ? t("party.guest.membersOnly")
            : undefined,
        asGuest: party?.allowGuests && (
          <form.AppForm>
            <form.Form className="flex flex-col gap-3 text-start">
              <form.AppField name="name" validators={{ onChange: guestNameRule }}>
                {(field) => (
                  <field.TextField
                    namespace="video"
                    label={t("party.guest.name")}
                    maxLength={GUEST_NAME_MAX}
                    autoComplete="nickname"
                    placeholder={t("party.guest.namePlaceholder")}
                    hint={t("party.guest.nameHint")}
                  />
                )}
              </form.AppField>
              <form.SubmitButton size="lg" block icon={<PartyPopper className="size-5" />}>
                {t("party.guest.join")}
              </form.SubmitButton>
            </form.Form>
          </form.AppForm>
        ),
      }}
    />
  );
}
