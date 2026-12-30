import "../global.css";
import { languageDirection, normalizeLanguage } from "@tokuly/i18n/language";
import { LocaleProvider, SplashScreen, Stack, usePathname } from "expo-router";
import { useEffect } from "react";
import { I18nextProvider, useTranslation } from "react-i18next";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ConfirmHost } from "#/components/confirm";
import { RootError, ScreenError } from "#/components/screen-error";
import { ScreenTop } from "#/components/screen-top";
import { SheetHost } from "#/components/sheet";
import { SystemBars } from "#/components/system-bars";
import { Toaster } from "#/components/toast";
import { AppUpdate, NoAnswer } from "#/features/app-update/app-update";
import { AccountScope } from "#/features/session/account-scope";
import { startSession } from "#/features/session/session";
import { useSessionStore } from "#/features/session/store";
import { useClientErrorRoute, watchClientErrors } from "#/lib/client-errors";
import i18n from "#/lib/i18n";
import { useTheme } from "#/lib/theme";
import { touchLogProps } from "#/lib/touch-log";
import { useOrientationByScreen } from "#/platform/orientation";

void SplashScreen.preventAutoHideAsync();
void startSession();
// What nothing catches is told to the operator of the server (`#/lib/client-errors`).
watchClientErrors();

/**
 * The root: theme, strings, and the stack of whoever is signed in. While the
 * session is being restored, and what the device kept of the account is read, the splash screen stays up, so
 * what follows it is the app in the theme of the account (`Shown`); a server that does not answer it gets
 * `NoAnswer`. Where each start
 * lands is `routeFor` (`features/session/routing.ts`): `/` and the group
 * layouts redirect by it, so a signed-in account sees `(app)`, everyone else
 * `(auth)`, whatever link opened the app.
 *
 * A screen that throws while rendering shows `ScreenError` in its place: every
 * navigator under this stack inherits it, so the tabs and the other screens stay.
 * Every `Sheet` outside a modal screen is drawn at `SheetHost`, over all of it. The app stays
 * upright on phones and turns on large windows (`useOrientationByScreen`).
 */
export default function RootLayout() {
  const theme = useTheme();
  const { i18n: strings } = useTranslation("common", { i18n });
  const direction = languageDirection(normalizeLanguage(strings.language));
  useOrientationByScreen();
  useClientErrorRoute();
  const pending = useSessionStore((s) => s.state.status === "unknown" && !s.state.unanswered);
  const unanswered = useSessionStore((s) =>
    s.state.status === "unknown" ? s.state.unanswered : undefined,
  );
  const asking = useSessionStore((s) => s.state.status === "unknown" && Boolean(s.state.asking));
  const generation = useSessionStore((s) => s.generation);
  if (pending) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1, direction }}>
      <LocaleProvider direction={direction}>
        <View style={[{ flex: 1 }, theme.variables]} {...touchLogProps}>
          <SafeAreaProvider>
            <KeyboardProvider>
              <I18nextProvider i18n={i18n}>
                {unanswered ? (
                  <>
                    <NoAnswer error={unanswered} asking={asking} />
                    <Shown />
                  </>
                ) : (
                  <AccountScope key={generation}>
                    <SystemBars />
                    <Stack
                      key={generation}
                      unstable_screenErrorBoundary={ScreenError}
                      screenOptions={{
                        headerShown: false,
                        contentStyle: { backgroundColor: theme.colors.bg },
                      }}
                      // The gates and the first run come before the app's own screens, in none of theirs.
                      screenLayout={({ children }) => (
                        <ScreenTop underHeader={false}>{children}</ScreenTop>
                      )}
                    >
                      <Stack.Screen name="index" />
                      <Stack.Screen name="(app)" />
                      <Stack.Screen name="(auth)" />
                      <Stack.Screen name="+not-found" />
                    </Stack>
                    <SheetHost />
                    <ConfirmHost />
                    <ToastsOfScreen />
                    {/* Over everything: a version too old for the server blocks the screens below. */}
                    <AppUpdate />
                    <Shown />
                  </AccountScope>
                )}
              </I18nextProvider>
            </KeyboardProvider>
          </SafeAreaProvider>
        </View>
      </LocaleProvider>
    </GestureHandlerRootView>
  );
}

/** Takes the splash screen away: what it stands beside is drawn. */
function Shown() {
  useEffect(() => void SplashScreen.hideAsync(), []);
  return null;
}

/** Of its own, so that a change of screen draws the toasts again and not the whole layout. */
function ToastsOfScreen() {
  return <Toaster screen={usePathname()} />;
}

/** What throws above the screens (this layout, a group's) shows `RootError` instead of a blank app. */
export const ErrorBoundary = RootError;
