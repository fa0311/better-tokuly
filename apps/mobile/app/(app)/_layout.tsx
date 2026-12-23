import { Redirect, Stack, useIsFocused, usePathname } from "expo-router";
import { type ReactNode, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ConfirmHost } from "#/components/confirm";
import { HeaderTitle } from "#/components/offline-note";
import { ModalSheetHost } from "#/components/sheet";
import { navLabelOf } from "#/features/navigation/destinations";
import { SectionFrame } from "#/features/navigation/section-switcher";
import { routeFor, usePendingLink } from "#/features/session/routing";
import { useSessionStore } from "#/features/session/store";
import { AccountTheme } from "#/features/settings/account-theme";
import { BirthdateGate } from "#/features/settings/birthdate-gate";
import { FirstRunGate } from "#/features/settings/first-run";
import { TermsGate } from "#/features/settings/terms-gate";
import { TooYoungGate } from "#/features/settings/too-young-gate";
import { VerifyEmailGate } from "#/features/settings/verify-email-gate";
import { useTheme } from "#/lib/theme";
import { BackgroundFeatures } from "#/seams/background";
import { BadgeSourceRunner } from "#/seams/badges";
import { SCREENS } from "#/seams/screens";

/**
 * Signed in: the tabs, the screens pushed over them, and what runs on every one of them.
 * All three come from the features (`#/seams`): nothing is listed here. An
 * account without a birthdate is asked for it first (`BirthdateGate`); one under 13
 * sees nothing of the app, background work included (`TooYoungGate`), and neither does one
 * the server holds until it confirms its address (`VerifyEmailGate`). Terms the operator changed
 * are agreed to again first (`TermsGate`). Everything
 * here wears the account's colours (`AccountTheme`). A screen presented as a modal draws
 * its own sheets (`ModalSheetHost`).
 */
export const unstable_settings = { anchor: "(tabs)" };

/** Someone signed out who opened a link in here signs in first; the link waits for them. */
export default function AppLayout() {
  const status = useSessionStore((s) => s.state.status);
  const path = usePathname();
  const to = routeFor(status, "app");
  useEffect(() => {
    if (to) usePendingLink.getState().remember(path);
  }, [to, path]);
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
  // The titles are read below in the language of this render. Opted out of the React Compiler:
  // `screen.options()` has no input it could see change, so it would keep the first language's titles.
  "use no memo";
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <TooYoungGate>
      <VerifyEmailGate>
        <BackgroundFeatures />
        <BadgeSourceRunner />
        <BirthdateGate>
          <TermsGate>
            <FirstRunGate>
              <Stack
                screenOptions={{
                  headerTintColor: colors.ink,
                  headerStyle: { backgroundColor: colors.bg },
                  headerShadowVisible: false,
                  headerTitle: ({ children }) => <HeaderTitle>{children}</HeaderTitle>,
                  contentStyle: { backgroundColor: colors.bg },
                }}
                screenLayout={({ route, options, children }) =>
                  options.presentation && options.presentation !== "card" ? (
                    <ModalScreen>{children}</ModalScreen>
                  ) : (
                    <SectionFrame route={route.name}>{children}</SectionFrame>
                  )
                }
              >
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                {SCREENS.map((screen) => {
                  // A destination of the navigation is titled by the navigation: the word its hub
                  // entry and its section's pill show, the same as on the web.
                  const label = navLabelOf(screen.name);
                  const options = { ...screen.options?.(), ...(label ? { title: t(label) } : {}) };
                  return <Stack.Screen key={screen.name} name={screen.name} options={options} />;
                })}
              </Stack>
            </FirstRunGate>
          </TermsGate>
        </BirthdateGate>
      </VerifyEmailGate>
    </TooYoungGate>
  );
}

/** A screen presented as a modal: its sheets, and `confirm()` while it is in front, are drawn in it. */
function ModalScreen({ children }: { children: ReactNode }) {
  const focused = useIsFocused();
  return <ModalSheetHost focused={focused}>{children}</ModalSheetHost>;
}
