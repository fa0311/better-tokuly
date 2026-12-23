import { Headphones } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable } from "react-native";
import { useAppActive } from "#/lib/app-state";
import { takeHeadset } from "#/lib/livekit";
import { headsetConnected } from "#/platform/bluetooth";
import { usePermission } from "./permission";

/** How often a call or a room looks for a headset put on meanwhile; only while it could not use one. */
const LOOK_MS = 5000;

/**
 * "Use the Bluetooth headset", in a call or a room: there only while a headset is connected that
 * the app has not been allowed to use (Android 12 and later). Nobody is asked about Bluetooth
 * otherwise, and never on the way into a call. Whoever draws it keeps its place free.
 */
export function HeadsetButton({ color, className }: { color: string; className: string }) {
  const { t } = useTranslation("mobile");
  const inFront = useAppActive();
  const { state, ask } = usePermission("bluetooth", {
    title: t("headset.title"),
    reason: t("headset.body"),
    fallback: t("headset.fallback"),
  });
  const [connected, setConnected] = useState(false);
  const missing = state === "ask" || state === "denied";
  useEffect(() => {
    if (!missing || !inFront) return;
    let live = true;
    const look = () => void headsetConnected().then((now) => live && setConnected(now));
    look();
    const timer = setInterval(look, LOOK_MS);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [missing, inFront]);
  if (!missing || !connected) return null;
  return (
    <Pressable
      testID="use-headset"
      accessibilityRole="button"
      accessibilityLabel={t("headset.use")}
      onPress={() => void ask().then((allowed) => (allowed ? takeHeadset() : undefined))}
      className={`items-center justify-center rounded-full ${className}`}
    >
      <Headphones size={20} color={color} />
    </Pressable>
  );
}
