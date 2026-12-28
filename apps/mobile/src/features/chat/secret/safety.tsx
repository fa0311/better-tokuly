import type { common } from "@tokuly/api";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { digitGroups, type SafetyNumber } from "@tokuly/secret-talk/safety";
import { router } from "expo-router";
import { ScanLine } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { Button } from "#/components/button";
import { useNameOf } from "#/components/identity";
import { Skeleton } from "#/components/page";
import { usePermission } from "#/components/permission";
import { SteadyText } from "#/components/steady-text";
import { currentAccount, isActive } from "#/features/session/account";
import i18n from "#/lib/i18n";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { secretTalks, useTalkDevices } from "./talk";

type Safety = SafetyNumber | "loading" | "none" | "failed";

/**
 * The safety number with another person of the talk, worked out on this phone and worked out again whenever its group moved.
 * It stays in the component: in no cache, no store, no file.
 */
function useSafety(conversationId: string, myId: string, person: string): Safety {
  const devices = useTalkDevices(conversationId);
  const [safety, setSafety] = useState<Safety>("loading");
  // `devices` is another object after every change of the group.
  useEffect(() => {
    let live = true;
    secretTalks.safety(conversationId, myId, person).then(
      (number) => live && setSafety(number ?? "none"),
      () => live && setSafety("failed"),
    );
    return () => {
      live = false;
    };
  }, [conversationId, myId, person, devices]);
  return safety;
}

/** The number, four groups of five digits a line, as one element that reads it digit by digit. */
function Digits({ digits }: { digits: string }) {
  const groups = digitGroups(digits);
  return (
    <View
      testID="safety-digits"
      accessible
      accessibilityLabel={groups.map((group) => [...group].join(" ")).join(", ")}
      className="w-full flex-row flex-wrap justify-center"
    >
      {groups.map((group, index) => (
        // A place in the number is what a group is: two may be equal.
        <View key={index} className="w-1/4 items-center py-1">
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            className="text-lg font-bold text-ink"
            style={{ fontVariant: ["tabular-nums"] }}
          >
            {group}
          </Text>
        </View>
      ))}
    </View>
  );
}

/**
 * Whether both people's phones encrypt to the same devices: the number to hold beside the other
 * phone's, as a code to scan and as digits to read to each other, and when that was last done. The
 * web has none, since its code comes from the server the number is to check (docs/domains/chat.md).
 */
export function SafetySection({
  conversationId,
  myId,
  person,
  group = false,
}: {
  conversationId: string;
  myId: string;
  /** Whose phone it is compared with. */
  person: common.UserSummary;
  /** The talk is a group's: the number says nothing of its other members, and it has a heading of its own. */
  group?: boolean;
}) {
  const { t } = useTranslation("mobile");
  const nameOf = useNameOf();
  const { colors } = useTheme();
  const safety = useSafety(conversationId, myId, person.id);
  const compared = useTalkDevices(conversationId)?.compared?.[person.id];
  const camera = usePermission("camera").state;
  const [saving, setSaving] = useState(false);
  const number = typeof safety === "object" ? safety : undefined;

  /** Read to each other and equal: this phone's own code, as if it were scanned, so a device that came meanwhile counts. */
  const sameDigits = async () => {
    const owner = currentAccount();
    if (!number || !owner) return;
    setSaving(true);
    const result = await secretTalks
      .compare(conversationId, myId, number.code)
      .catch(() => undefined);
    setSaving(false);
    if (!isActive(owner)) return;
    if (typeof result === "object") say(CHAT_ANSWERS, "mobile:safety.noted");
    else say(CHAT_ANSWERS, "mobile:safety.changed");
  };

  const never = t("safety.never");
  const since = t("safety.since");
  const on = (at: number) =>
    t("safety.compared", {
      date: new Date(at).toLocaleDateString(i18n.language, { dateStyle: "medium" }),
    });
  const hint = t("safety.scanHint");
  const denied = t("safety.denied");

  return (
    <View testID="safety">
      {!group && (
        <Text accessibilityRole="header" className="mb-1 text-sm font-black text-ink">
          {t("safety.title")}
        </Text>
      )}
      <Text className="text-sm leading-5 text-ink-soft">
        {group ? t("safety.leadGroup", { name: nameOf({ user: person }) }) : t("safety.lead")}
      </Text>
      {safety === "none" || safety === "failed" ? (
        <Text testID={`safety-${safety}`} className="py-3 text-sm text-ink-soft">
          {safety === "none"
            ? t("safety.none", { name: nameOf({ user: person }) })
            : t("safety.failed")}
        </Text>
      ) : (
        <View className="items-center gap-3 pt-3">
          <SteadyText
            testID="safety-state"
            className="text-center text-sm font-bold text-ink"
            others={[never, since, on(Date.now())]}
          >
            {!compared ? never : compared.current ? on(compared.at) : since}
          </SteadyText>
          {/* Dark on white whatever the theme: that is what a camera reads. */}
          <View
            testID="safety-qr"
            accessible
            accessibilityRole="image"
            accessibilityLabel={t("safety.qr")}
            className="size-52 items-center justify-center rounded-3xl bg-white p-3"
            style={sticker(colors, "sm")}
          >
            {number ? (
              <QRCode
                value={number.code}
                size={184}
                color={INK_ON_BRIGHT}
                backgroundColor="#ffffff"
                quietZone={4}
              />
            ) : (
              <Skeleton className="size-full rounded-2xl" />
            )}
          </View>
          {number ? (
            <Digits digits={number.digits} />
          ) : (
            <Skeleton className="h-28 w-full rounded-2xl" />
          )}
          <Button
            center
            testID="safety-scan"
            icon={<ScanLine size={16} color={colors["on-brand"]} />}
            disabled={!number}
            onPress={() => router.push(`/chat/${conversationId}/safety`)}
          >
            {t("safety.scan")}
          </Button>
          <SteadyText
            testID={camera === "denied" ? "safety-camera-denied" : "safety-scan-hint"}
            className="text-center text-sm text-ink-soft"
            others={[hint, denied]}
          >
            {camera === "denied" ? denied : hint}
          </SteadyText>
          <Button
            center
            testID="safety-same"
            variant="secondary"
            disabled={!number}
            loading={saving}
            onPress={() => void sameDigits()}
          >
            {t("safety.sameDigits")}
          </Button>
        </View>
      )}
    </View>
  );
}
