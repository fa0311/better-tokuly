import { createFileRoute, redirect } from "@tanstack/react-router";
import { PartyGuestScreen } from "#/features/video/party/guest-screen";
import { useSessionStore } from "#/stores/session";

/**
 * `/join/party/<join code>`: the link people share to bring others into a
 * watch party. It needs no account — guests join with a name — so it lives
 * outside the signed-in layout and renders in the browser only.
 */
export const Route = createFileRoute("/join/party/$code")({
  ssr: false,
  // Whoever is in the app stays in it: the party's page takes the place of the one they are on.
  beforeLoad: ({ params }) => {
    if (useSessionStore.getState().state.status === "signedIn")
      throw redirect({ to: "/party/$partyId", params: { partyId: params.code }, replace: true });
  },
  component: GuestPartyPage,
});

function GuestPartyPage() {
  const { code } = Route.useParams();
  return <PartyGuestScreen key={code} code={code} />;
}
