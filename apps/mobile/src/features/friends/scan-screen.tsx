import { scannedFriendPath } from "@tokuly/core/friends";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { QrScanner } from "#/components/qr-scanner";
import { SERVER_URL } from "#/lib/config";
import { screenFor } from "#/seams/links";

/**
 * Reads a friend's QR code with the camera: an invite or a profile of this server opens its
 * screen in place of the scanner; any other code is refused with a sentence and never opened.
 */
export function ScanFriendScreen() {
  const { t } = useTranslation("friends");
  const [refused, setRefused] = useState(false);
  const opened = useRef(false);
  const read = (value: string) => {
    // The camera keeps reading while the next screen comes in.
    if (opened.current) return;
    const path = scannedFriendPath(value, SERVER_URL);
    const screen = path && screenFor(path);
    if (!screen) return setRefused(true);
    opened.current = true;
    router.replace(screen as never);
  };
  return (
    <QrScanner
      testID="scan-friend-screen"
      onCode={read}
      lead={t("scan.lead")}
      refused={refused ? t("scan.refused") : undefined}
      reason={t("scan.reason")}
      unsupported={t("scan.unsupported")}
    />
  );
}
