// Before all else: what throws while the rest loads is written down, and what an earlier start left is sent.
import "#/lib/watch-client-errors";
import { LogBox } from "react-native";
// What the runtime lacks of the Intl API: everything after may format with it.
import "#/lib/intl";
// The background location task is defined before anything else: the OS may start the
// app without a screen just to deliver fixes (Android headless JS, iOS relaunch).
import "#/features/map/background-report";
// So is the call push handler: a ringing call wakes a closed app the same way.
import "#/features/chat/calls/ring-in-background";
// And the home-screen widget's: Android asks for it to be drawn with no screen of the app open.
import "#/features/widget/refresh";

// A development build walked by Maestro or a reviewer (`dev.sh metro`): the warnings' toast sits
// over the tab bar and takes its taps.
if (process.env.EXPO_PUBLIC_HIDE_LOGBOX === "1") LogBox.ignoreAllLogs();

import "expo-router/entry";
