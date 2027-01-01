import { BellOff, BellRing, X } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { IconButton } from "#/components/icon-button";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { openPermissionSettings } from "#/platform/permissions";
import { usePushStatus } from "./push";
import { offerLater, offersRest, usePushRest, useReadPushRest, useTurnPushOn } from "./push-rest";

/** Whether the inbox's card is there: `undefined` until that is known, and the list under it waits. */
export function useOffersPush(): "off" | "denied" | false | undefined {
  useReadPushRest();
  const status = usePushStatus();
  const resting = offersRest(usePushRest((state) => state.record));
  if (resting) return false;
  if (resting === undefined || status === "loading") return undefined;
  return status === "off" || status === "denied" ? status : false;
}

/**
 * The inbox's card while push is off on this phone, as the web's: one tap turns it on, or the phone's
 * settings open where the system says no. "Later" rests it, with the floating offer (`PushNudge`).
 */
export function PushPrompt({ of }: { of: "off" | "denied" }) {
  const { t } = useTranslation(["notifications", "mobile"]);
  const { colors } = useTheme();
  const { busy, turnOn } = useTurnPushOn();
  const denied = of === "denied";
  const ink = denied ? "text-ink" : "text-[#17122b]";
  return (
    // Drawn by hand: an offer, in the colour of the floating one.
    <View
      testID="push-prompt"
      className={`flex-row items-start gap-3 rounded-card p-4 pr-12 ${denied ? "bg-surface" : "bg-lime"}`}
      style={sticker(colors)}
    >
      <View
        className={`size-11 items-center justify-center rounded-2xl border-2 border-ink ${denied ? "bg-sun" : "bg-white"}`}
      >
        {denied ? (
          <BellOff size={22} color={INK_ON_BRIGHT} />
        ) : (
          <BellRing size={22} color={INK_ON_BRIGHT} />
        )}
      </View>
      <View className="min-w-0 flex-1 items-start">
        <Text className={`font-black ${ink}`}>
          {t(denied ? "push.prompt.blocked.title" : "push.prompt.title")}
        </Text>
        <Text className={`mt-0.5 text-sm ${denied ? "text-ink-soft" : ink}`}>
          {t(denied ? "mobile:push.lead.denied" : "push.prompt.body")}
        </Text>
        <View className="mt-3">
          {denied ? (
            <Button
              testID="push-prompt-settings"
              size="sm"
              variant="secondary"
              onPress={() => void openPermissionSettings()}
            >
              {t("mobile:sharing.openSettings")}
            </Button>
          ) : (
            <Button
              testID="push-prompt-enable"
              size="sm"
              loading={busy}
              onPress={() => void turnOn()}
            >
              {t("push.prompt.enable")}
            </Button>
          )}
        </View>
      </View>
      <View className="absolute top-1 right-1">
        <IconButton
          testID="push-prompt-later"
          look="bar"
          label={t("push.prompt.dismiss")}
          icon={<X size={20} color={denied ? colors.ink : INK_ON_BRIGHT} />}
          onPress={offerLater}
        />
      </View>
    </View>
  );
}
