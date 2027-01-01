import { PhoneIncoming } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform } from "react-native";
import { useHeld } from "#/components/held";
import { Row, Section } from "#/components/page";
import { useOnAppActive } from "#/lib/app-state";
import { DEBUG_PUSH } from "#/lib/config";
import { useTheme } from "#/lib/theme";
import { callScreenReady, enableCallScreen } from "#/platform/call-screen";
import { usePushStatus } from "./push";

/**
 * Android: whether calls ring on the system's call screen while the app is
 * closed, like a phone call, rather than as a notification. Switching it on
 * takes the system's calling-account settings, so the row opens them; the
 * state is read again when the person comes back. Not shown where the
 * server cannot push to phones: nothing would ring.
 */
export function CallScreenSection() {
  const { t } = useTranslation("mobile");
  const { colors } = useTheme();
  const push = usePushStatus();
  const shown = Platform.OS === "android" && (push !== "unavailable" || DEBUG_PUSH);
  const [ready, setReady] = useState<boolean | null>(null);
  const read = useCallback(() => void callScreenReady().then(setReady), []);
  useEffect(read, [read]);
  useOnAppActive(read);
  // What it is now is a line of the row: until it is known, nobody knows how tall the row is.
  useHeld({ isLoading: ready === null && shown });
  if (!shown || ready === null) return null;
  return (
    <Section title={t("callScreen.title")} lead={t("callScreen.lead")}>
      <Row
        testID="call-screen-setting"
        leading={<PhoneIncoming size={20} color={colors.ink} />}
        title={t("callScreen.row")}
        note={ready ? t("callScreen.on") : t("callScreen.off")}
        onPress={() => void enableCallScreen().then(setReady)}
      />
    </Section>
  );
}
