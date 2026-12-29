import { Redirect, useUnstableGlobalHref } from "expo-router";
import { useEffect } from "react";
import { ConfirmHost } from "#/components/confirm";
import { CreateHost } from "#/features/create/create-sheet";
import { PageStack } from "#/features/navigation/page-stack";
import { TabsUnder } from "#/features/navigation/tabs-under";
import { routeFor, usePendingLink } from "#/features/session/routing";
import { useSessionStore } from "#/features/session/store";
import { AccountTheme } from "#/features/settings/account-theme";
import { BirthdateGate } from "#/features/settings/birthdate-gate";
import { FirstRunGate } from "#/features/settings/first-run";
import { TermsGate } from "#/features/settings/terms-gate";
import { TooYoungGate } from "#/features/settings/too-young-gate";
import { VerifyEmailGate } from "#/features/settings/verify-email-gate";
import { BackgroundFeatures } from "#/seams/background";
import { BadgeSourceRunner } from "#/seams/badges";

/**
 * Signed in: the tabs with their pages (`(pages)`), the screens that cover them and the tab bar
 * (`PageStack`), and what runs on every one of them.
 * All of it comes from the features (`#/seams`): nothing is listed here. An
 * account without a birthdate is asked for it first (`BirthdateGate`); one under the minimum age
 * sees nothing of the app, background work included (`TooYoungGate`), and neither does one
 * the server holds until it confirms its address (`VerifyEmailGate`). Terms the operator changed
 * are agreed to again first (`TermsGate`). Everything
 * here wears the account's colours (`AccountTheme`). A screen presented as a modal draws
 * its own sheets (`ModalSheetHost`).
 */
export const unstable_settings = { anchor: "(pages)" };

/** Someone signed out who opened a link in here signs in first; the link waits for them. */
export default function AppLayout() {
  const status = useSessionStore((s) => s.state.status);
  // The whole address, its query included: a way back from another site carries its answer there.
  const link = useUnstableGlobalHref();
  const to = routeFor(status, "app", link);
  useEffect(() => {
    if (to) usePendingLink.getState().remember(link);
  }, [to, link]);
  // Shown: where this start was to go has been opened.
  useEffect(() => {
    if (!to) usePendingLink.getState().clear();
  }, [to]);
  if (to) return <Redirect href={to} />;
  return (
    <AccountTheme>
      <SignedIn />
      <ConfirmHost />
    </AccountTheme>
  );
}

function SignedIn() {
  return (
    <>
      <TabsUnder />
      <TooYoungGate>
        <VerifyEmailGate>
          <BackgroundFeatures />
          <BadgeSourceRunner />
          <BirthdateGate>
            <TermsGate>
              <FirstRunGate>
                <PageStack first="(pages)" covering />
                {/* Over the screens that cover the tab bar too: a group's page starts things. */}
                <CreateHost />
              </FirstRunGate>
            </TermsGate>
          </BirthdateGate>
        </VerifyEmailGate>
      </TooYoungGate>
    </>
  );
}
