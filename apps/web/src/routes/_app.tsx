import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { Suspense, useEffect } from "react";
import { AppShell } from "#/components/app-shell";
import { BackgroundFeatures } from "#/components/background-features";
import { KeptQueries } from "#/components/kept-queries";
import { onDemand } from "#/components/on-demand";
import { LogoMark } from "#/components/ui/logo";
import { isGuestPath } from "#/features/guest/paths";
import {
  BirthdateGate,
  FirstRunGate,
  TermsGate,
  TooYoungGate,
  useGuestViewing,
  VerifyEmailGate,
} from "#/features/settings";
import { APP_PAGE_HEADER } from "#/lib/app-page";
import { wordsOfPath } from "#/lib/i18n";
import { BadgeSourceRunner } from "#/seams/badges";
import { useSessionStatus, useSessionStore } from "#/stores/session";

// Few see it: someone without an account on a public page.
const GuestShell = onDemand(() => import("#/features/guest/guest-shell").then((m) => m.default));

/**
 * Everything under this layout needs a signed-in user, except the pages of
 * one public thing (`isGuestPath`), which someone without an account reads
 * where the server lets guests in. Data lives behind the access token, which
 * only exists in the browser, so these routes render on the client.
 */
export const Route = createFileRoute("/_app")({
  ssr: false,
  // Its HTML holds nobody's data: the service worker may keep it for a start offline.
  headers: () => ({ [APP_PAGE_HEADER]: "1" }),
  // Nothing here hydrates, so nothing else waits for the words of the address opened first.
  beforeLoad: ({ location }) => wordsOfPath(location.pathname),
  component: AppLayout,
});

function AppLayout() {
  const status = useSessionStatus();
  const signedIn = useSessionStore((s) => (s.state.status === "signedIn" ? s.state : null));
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Cached answers belong to the account that asked: none may outlive its session.
  useEffect(() => {
    if (status === "signedOut") queryClient.clear();
  }, [status, queryClient]);

  // A public page stays open for someone without an account where the server shows such pages
  // to guests; `undefined` while it has not said.
  // The page that is shown: on the way out of this layout (a guest pressing the logo or a way
  // in) the address is already the next page's, which is not this layout's to judge.
  const pathname = useRouterState({
    select: (state) => (state.resolvedLocation ?? state.location).pathname,
  });
  const guestViewing = useGuestViewing();
  const guest = status === "signedOut" && isGuestPath(pathname) ? guestViewing : false;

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
  if (status !== "signedIn" || !signedIn) return <Splash />;
  // The page shows once the background features listen: nothing they handle is missed.
  return (
    <KeptQueries
      key={signedIn.sessionId}
      sessionId={signedIn.sessionId}
      handle={signedIn.me.user?.handle ?? ""}
      fallback={<Splash />}
    >
      <TooYoungGate>
        <VerifyEmailGate>
          <BirthdateGate>
            <TermsGate>
              <FirstRunGate>
                <Suspense fallback={<Splash />}>
                  <AppShell>
                    <Outlet />
                    <BackgroundFeatures />
                    <BadgeSourceRunner />
                  </AppShell>
                </Suspense>
              </FirstRunGate>
            </TermsGate>
          </BirthdateGate>
        </VerifyEmailGate>
      </TooYoungGate>
    </KeptQueries>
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
