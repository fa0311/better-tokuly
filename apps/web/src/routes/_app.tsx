import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Outlet, useMatches, useNavigate } from "@tanstack/react-router";
import { Suspense, useEffect } from "react";
import { AppShell } from "#/components/app-shell";
import { BackgroundFeatures } from "#/components/background-features";
import { onDemand } from "#/components/on-demand";
import { LogoMark } from "#/components/ui/logo";
import { NotRead } from "#/components/ui/not-read";
import { isGuestPath } from "#/features/guest/paths";
import {
  BirthdateGate,
  FirstRunGate,
  TermsGate,
  TooYoungGate,
  useGuestViewing,
  VerifyEmailGate,
} from "#/features/settings";
import { wordsOfPath } from "#/lib/i18n";
import { BadgeSourceRunner } from "#/seams/badges";
import { useKeptQueries } from "#/stores/kept-queries";
import { useSessionRead, useSessionStatus } from "#/stores/session";

// Few see it: someone without an account on a public page.
const GuestShell = onDemand(() => import("#/features/guest/guest-shell").then((m) => m.default));

/**
 * Everything under this layout needs a signed-in user, except the pages of
 * one public thing (`isGuestPath`), which someone without an account reads
 * where the server lets guests in. Data lives behind the access token, which
 * only exists in the browser, so these routes render on the client.
 */
import { WithWords } from "#/lib/words";

export const Route = createFileRoute("/_app")({
  ssr: false,
  // Nothing here hydrates, so nothing else waits for the words of the address opened first.
  beforeLoad: ({ location }) => wordsOfPath(location.pathname),
  component: AppLayout,
});

function AppLayout() {
  const status = useSessionStatus();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const restored = useKeptQueries();

  // Cached answers belong to the account that asked: none may outlive its session.
  useEffect(() => {
    if (status === "signedOut") queryClient.clear();
  }, [status, queryClient]);

  // A public page stays open for someone without an account where the server shows such pages
  // to guests; `undefined` while it has not said, also because it does not answer: nobody is sent
  // to sign in for that.
  // The page that is drawn, which is neither the address nor the page the router last settled on:
  // on the way out of this layout (a guest pressing the logo or a way in) the address is already
  // the next page's, and on the way in the settled page is still the one before (an invitation).
  const pathname = useMatches({ select: (matches) => matches.at(-1)?.pathname ?? "" });
  const guestViewing = useGuestViewing();
  const session = useSessionRead();
  const guest = status === "signedOut" && isGuestPath(pathname) ? guestViewing.allowed : false;

  // Send signed-out visitors to the login page, remembering where they were
  // headed. This runs once per sign-out and per page a guest may not open:
  // reading the address inside the effect (not during render) keeps the
  // redirect from feeding on itself.
  useEffect(() => {
    if (status !== "signedOut" || guest !== false) return;
    const destination = window.location.pathname + window.location.search;
    void navigate({ to: "/login", search: { redirect: destination }, replace: true });
  }, [status, guest, navigate]);

  if (guest) {
    return (
      <Suspense fallback={<Splash />}>
        <GuestShell>
          <Outlet />
        </GuestShell>
      </Suspense>
    );
  }
  if (status === "unknown" || guest === undefined)
    return (
      <div className="grid h-dvh place-items-center bg-bg">
        <NotRead query={status === "unknown" ? session : guestViewing.read} loading={<Splash />} />
      </div>
    );
  // The first thing the pages show is what was last seen here, not a spinner.
  if (status !== "signedIn" || !restored) return <Splash />;
  // The page shows once the background features listen: nothing they handle is missed.
  return (
    <TooYoungGate>
      <VerifyEmailGate>
        <BirthdateGate>
          <TermsGate>
            <FirstRunGate>
              <Suspense fallback={<Splash />}>
                <AppShell>
                  <WithWords>
                    <Outlet />
                  </WithWords>
                  <BackgroundFeatures />
                  <BadgeSourceRunner />
                </AppShell>
              </Suspense>
            </FirstRunGate>
          </TermsGate>
        </BirthdateGate>
      </VerifyEmailGate>
    </TooYoungGate>
  );
}

/** Shown for the moment it takes to restore the session. */
function Splash() {
  return (
    <div className="grid h-dvh place-items-center bg-bg">
      <LogoMark className="size-20 animate-float" />
    </div>
  );
}
